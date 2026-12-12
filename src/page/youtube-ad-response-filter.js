(() => {
  "use strict";

  if (window.__YTMH_AD_RESPONSE_FILTER_READY__) return;
  Object.defineProperty(window, "__YTMH_AD_RESPONSE_FILTER_READY__", { value: true });

  const MESSAGE_FLAG = "__ytmhAdResponseFilter";
  const BOOT_CONFIG_KEY = "__ytmh_ad_response_filter_config__";

  function readBootConfig() {
    try {
      const value = JSON.parse(window.localStorage?.getItem(BOOT_CONFIG_KEY) || "null");
      if (!value || typeof value !== "object") return null;
      return {
        enabled: value.enabled === true,
        videoAds: value.videoAds === true,
        shortsAds: value.shortsAds === true
      };
    } catch {
      return null;
    }
  }

  // Content scripts persist only these non-sensitive booleans in page storage.
  // Reading them synchronously lets MAIN-world hooks install before YouTube's
  // first player request on reload, instead of racing asynchronous extension storage.
  // The module is default-enabled. Bootstrap before YouTube's first player/get_watch
  // fetch; an explicit stored false value still disables the hooks.
  const bootConfig = readBootConfig() || { enabled: true, videoAds: true, shortsAds: true };
  const AD_FIELDS = ["adPlacements", "adSlots", "playerAds", "adBreakHeartbeatParams", "adBreakParams"];
  const TARGET_PATHS = new Set([
    "/youtubei/v1/player",
    "/youtubei/v1/get_watch",
    "/youtubei/v1/resolve_url",
    "/youtubei/v1/reel/reel_watch_sequence"
  ]);
  const RAW_RESPONSE_REWRITE_PATHS = new Set([
    "/youtubei/v1/player",
    "/youtubei/v1/get_watch",
    "/youtubei/v1/resolve_url"
  ]);

  let enabled = bootConfig?.enabled === true;
  let videoAds = enabled && bootConfig?.videoAds === true;
  let shortsAds = enabled && bootConfig?.shortsAds === true;
  let installed = false;
  let originalFetch = null;
  let wrappedFetch = null;
  let xhrPrototype = null;
  let originalOpenDescriptor = null;
  let wrappedOpen = null;
  let responseDescriptor = null;
  let wrappedResponseDescriptor = null;
  let responseTextDescriptor = null;
  let wrappedResponseTextDescriptor = null;
  let navigationHandler = null;
  const xhrUrls = new WeakMap();

  const TARGET_PATH_HINT = /\/youtubei\/v1\/(?:player|get_watch|resolve_url|reel\/reel_watch_sequence)(?:[?#]|$)/;

  function parseUrl(value) {
    try {
      const raw = typeof value === "string" ? value : value?.url;
      if (typeof raw !== "string" || !raw || !TARGET_PATH_HINT.test(raw)) return null;
      const url = new URL(raw, location.href);
      if (!/(^|\.)youtube\.com$/i.test(url.hostname)) return null;
      return TARGET_PATHS.has(url.pathname) ? url : null;
    } catch {
      return null;
    }
  }

  function isTargetEnabled(url) {
    if (!enabled || !url) return false;
    if (url.pathname === "/youtubei/v1/reel/reel_watch_sequence") return shortsAds;
    return videoAds;
  }

  function notifyFilteredResponse(url) {
    try {
      window.postMessage({
        __ytmhAdResponseStats: true,
        endpoint: url.pathname
      }, location.origin);
    } catch {}
  }

  function removeAdFields(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    let changed = false;
    for (const key of AD_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        try { delete value[key]; changed = true; } catch {}
      }
    }
    return changed;
  }

  function getAt(root, path) {
    let value = root;
    for (const key of path) {
      if (!value || typeof value !== "object") return null;
      value = value[key];
    }
    return value;
  }

  function pruneAdSlotArrays(root) {
    const paths = [
      ["contents", "tvBrowseRenderer", "content", "tvSurfaceContentRenderer", "content", "sectionListRenderer", "contents"],
      ["contents", "twoColumnBrowseResultsRenderer", "tabs", 0, "tabRenderer", "content", "sectionListRenderer", "contents"],
      ["contents", "twoColumnSearchResultsRenderer", "primaryContents", "sectionListRenderer", "contents"],
      ["contents", "twoColumnWatchNextResults", "results", "results", "contents"],
      ["contents", "twoColumnBrowseResultsRenderer", "tabs", 0, "tabRenderer", "content", "richGridRenderer", "contents"],
      ["contents", "twoColumnBrowseResultsRenderer", "tabs", 0, "tabRenderer", "content", "richGridRenderer", "contents", 0, "richSectionRenderer", "content", "richShelfRenderer", "contents"]
    ];
    let changed = false;
    for (const path of paths) {
      const sections = getAt(root, path);
      if (!Array.isArray(sections)) continue;
      for (let index = sections.length - 1; index >= 0; index--) {
        if (sections[index]?.adSlotRenderer) { sections.splice(index, 1); changed = true; }
      }
      for (const section of sections) {
        const items = section?.itemSectionRenderer?.contents;
        if (!Array.isArray(items)) continue;
        const filtered = items.filter(item => !item?.adSlotRenderer);
        if (filtered.length !== items.length) {
          section.itemSectionRenderer.contents = filtered;
          changed = true;
        }
      }
    }
    return changed;
  }

  function pruneShorts(root) {
    const entries = root?.reelWatchSequenceResponse?.entries || root?.entries;
    if (!Array.isArray(entries)) return false;
    let changed = false;
    for (const entry of entries) {
      const params = entry?.command?.reelWatchEndpoint?.adClientParams;
      if (params && Object.prototype.hasOwnProperty.call(params, "isAd")) {
        try { delete params.isAd; changed = true; } catch {}
      }
    }
    return changed;
  }

  function prunePlayerResponseArray(value) {
    if (!Array.isArray(value)) return false;
    let changed = false;
    for (const entry of value) {
      if (!entry || typeof entry !== "object") continue;
      changed = removeAdFields(entry) || changed;
      changed = removeAdFields(entry.playerResponse) || changed;
      changed = removeAdFields(getAt(entry, ["endpoint", "watchEndpoint", "unserializedPrefetchData", "playerResponse"])) || changed;
    }
    return changed;
  }

  function pruneKnownPlayerResponses(root) {
    if (!root || typeof root !== "object") return false;

    // Player responses have moved ad markers between nested response objects
    // across YouTube releases. Walk only these explicitly targeted API payloads,
    // with strict depth/node bounds, and remove only known ad keys/renderers.
    let changed = false;
    let visited = 0;
    const seen = new WeakSet();
    const stack = [{ value: root, depth: 0 }];
    while (stack.length && visited < 16000) {
      const current = stack.pop();
      const value = current?.value;
      if (!value || typeof value !== "object" || seen.has(value)) continue;
      seen.add(value);
      visited++;

      if (!Array.isArray(value)) {
        changed = removeAdFields(value) || changed;
        const items = value.itemSectionRenderer?.contents;
        if (Array.isArray(items)) {
          const filtered = items.filter(item => !item?.adSlotRenderer);
          if (filtered.length !== items.length) {
            value.itemSectionRenderer.contents = filtered;
            changed = true;
          }
        }
      }

      if (current.depth >= 14) continue;
      const children = Array.isArray(value) ? value : Object.values(value);
      for (const child of children) {
        if (child && typeof child === "object" && !seen.has(child)) {
          stack.push({ value: child, depth: current.depth + 1 });
        }
      }
    }
    return changed;
  }

  function sanitizePayload(data, url) {
    if (!isTargetEnabled(url) || !data || typeof data !== "object") return false;
    let changed = false;
    const path = url.pathname;

    if (path === "/youtubei/v1/reel/reel_watch_sequence") {
      const changed = pruneShorts(data);
      if (changed) notifyFilteredResponse(url);
      return changed;
    }

    changed = pruneKnownPlayerResponses(data) || changed;

    if (path === "/youtubei/v1/get_watch") {
      changed = pruneAdSlotArrays(data) || changed;
    }

    if (changed) notifyFilteredResponse(url);
    return changed;
  }

  function sanitizeJsonText(text, url) {
    if (!isTargetEnabled(url) || typeof text !== "string" || text.length === 0 || text.length > 8_000_000) return text;
    // uAssets uses raw-response key neutralization on player/get_watch and
    // resolve_url, in addition to parsed-object pruning. Preserve the "no_ads"
    // sentinel: it replaces the ad keys and must not be pruned as an ad field.
    const rewritten = RAW_RESPONSE_REWRITE_PATHS.has(url.pathname)
      ? text
          .replace(/"adPlacements"\s*:/g, '"no_ads":')
          .replace(/"adSlots"\s*:/g, '"no_ads":')
      : text;
    try {
      const data = JSON.parse(rewritten);
      const changed = rewritten !== text || sanitizePayload(data, url);
      if (!changed) return text;
      if (rewritten !== text) sanitizePayload(data, url);
      notifyFilteredResponse(url);
      return JSON.stringify(data);
    } catch {
      return text;
    }
  }

  async function patchResponse(response, url) {
    if (!response) return response;

    // Return a new Response whose actual body is filtered. Wrapping only
    // response.json()/text() is insufficient when YouTube reads body streams,
    // arrayBuffer(), or clones the response before parsing it.
    if (typeof Response === "function" && response instanceof Response &&
        response.body && response.status > 0) {
      try {
        const raw = await response.clone().text();
        const sanitized = sanitizeJsonText(raw, url);
        if (sanitized === raw) return response;

        const headers = new Headers(response.headers);
        for (const name of ["content-length", "content-encoding", "content-md5", "digest"]) {
          headers.delete(name);
        }
        const filtered = new Response(sanitized, {
          status: response.status,
          statusText: response.statusText,
          headers
        });
        try {
          Object.defineProperties(filtered, {
            url: { configurable: true, value: response.url },
            redirected: { configurable: true, value: response.redirected },
            type: { configurable: true, value: response.type }
          });
        } catch {}
        return filtered;
      } catch {
        return response;
      }
    }

    // Compatibility fallback for test doubles and non-standard response objects.
    if (response.__ytmhAdResponsePatched) return response;
    try {
      Object.defineProperty(response, "__ytmhAdResponsePatched", { value: true });
      const originalJson = response.json;
      const originalText = response.text;
      const originalClone = response.clone;

      if (typeof originalJson === "function") {
        Object.defineProperty(response, "json", {
          configurable: true,
          value: async function () {
            if (typeof originalText === "function") {
              const raw = await Reflect.apply(originalText, this, []);
              const sanitized = sanitizeJsonText(raw, url);
              try { return JSON.parse(sanitized); }
              catch { return {}; }
            }
            const data = await Reflect.apply(originalJson, this, []);
            sanitizePayload(data, url);
            return data;
          }
        });
      }

      if (typeof originalText === "function") {
        Object.defineProperty(response, "text", {
          configurable: true,
          value: async function () {
            return sanitizeJsonText(await Reflect.apply(originalText, this, []), url);
          }
        });
      }

      if (typeof originalClone === "function") {
        Object.defineProperty(response, "clone", {
          configurable: true,
          value: function () {
            return patchResponse(Reflect.apply(originalClone, this, []), url);
          }
        });
      }
    } catch {}
    return response;
  }

  let originalStringifyDescriptor = null;
  let wrappedStringify = null;

  function editTrustedYouTubeRequest(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const attestation = value.attestationRequest;
    const embeddedConfig = value.serializedThirdPartyEmbedConfig;
    const embeddedPlayer = value.context?.thirdParty?.embeddedPlayerContext;
    if ((!attestation || typeof attestation !== "object") &&
        (!embeddedConfig || typeof embeddedConfig !== "object") &&
        (!embeddedPlayer || typeof embeddedPlayer !== "object")) return false;
    let changed = false;

    const patchClientContext = (context, requestRoot, userAgentOverride) => {
      const client = context?.client;
      const userAgent = String(userAgentOverride ?? client?.userAgent ?? "");
      if (!client || !userAgent) return;
      if (/channel/i.test(userAgent) && client.clientName === "WEB" &&
          client.clientScreen !== "CHANNEL") {
        client.clientScreen = "CHANNEL";
        changed = true;
      }
      if (requestRoot && /oaeb/i.test(userAgent) &&
          requestRoot.params !== "oAEBogYBLg") {
        requestRoot.params = "oAEBogYBLg";
        changed = true;
      } else if (requestRoot && /eafg/i.test(userAgent) &&
          requestRoot.params !== "eAFgAQ") {
        requestRoot.params = "eAFgAQ";
        changed = true;
      }
      const contentPlayback = requestRoot?.playbackContext?.contentPlaybackContext;
      if (contentPlayback && /channel|oaeb|eafg|yaf4/i.test(userAgent) &&
          typeof contentPlayback.referer === "string") {
        const referer = contentPlayback.referer.replace(/(?:#reloadxhr)?$/, "#reloadxhr");
        if (referer !== contentPlayback.referer) {
          contentPlayback.referer = referer;
          changed = true;
        }
      }
    };

    if (attestation && typeof attestation === "object") {
      patchClientContext(attestation.context, attestation);
    }

    if (embeddedConfig && typeof embeddedConfig === "object") {
      patchClientContext(embeddedConfig.context, embeddedConfig);
    }

    if (embeddedPlayer && typeof embeddedPlayer === "object") {
      const userAgent = embeddedPlayer.context?.client?.userAgent;
      const contentPlayback = embeddedPlayer.playbackContext?.contentPlaybackContext;
      if (/channel|eafg|yaf4/i.test(String(userAgent || "")) &&
          typeof contentPlayback?.referer === "string") {
        const referer = contentPlayback.referer.replace(/(?:#reloadxhr)?$/, "#reloadxhr");
        if (referer !== contentPlayback.referer) {
          contentPlayback.referer = referer;
          changed = true;
        }
      }
    }

    return changed;
  }

  function installStringifyHook() {
    if (wrappedStringify || !videoAds || typeof JSON.stringify !== "function") return;
    originalStringifyDescriptor = Object.getOwnPropertyDescriptor(JSON, "stringify");
    const original = originalStringifyDescriptor?.value || JSON.stringify;
    if (typeof original !== "function") return;
    wrappedStringify = function (value, replacer, space) {
      if (enabled && videoAds) {
        try { editTrustedYouTubeRequest(value); } catch {}
      }
      return Reflect.apply(original, this, [value, replacer, space]);
    };
    try {
      Object.defineProperty(JSON, "stringify", {
        ...(originalStringifyDescriptor || { configurable: true, writable: true }),
        value: wrappedStringify
      });
    } catch {
      wrappedStringify = null;
      originalStringifyDescriptor = null;
    }
  }

  function uninstallStringifyHook() {
    if (!wrappedStringify) return;
    if (JSON.stringify === wrappedStringify && originalStringifyDescriptor) {
      try { Object.defineProperty(JSON, "stringify", originalStringifyDescriptor); } catch {}
    }
    wrappedStringify = null;
    originalStringifyDescriptor = null;
  }

  function installFetchHook() {
    if (wrappedFetch || typeof window.fetch !== "function") return;
    originalFetch = window.fetch;
    wrappedFetch = function (...args) {
      const url = parseUrl(args[0]);
      const shouldFilter = isTargetEnabled(url);
      const result = Reflect.apply(originalFetch, this, args);
      if (!shouldFilter || !result || typeof result.then !== "function") return result;
      return result.then(response => patchResponse(response, url));
    };
    try { window.fetch = wrappedFetch; }
    catch {
      originalFetch = null;
      wrappedFetch = null;
    }
  }

  function installXhrHooks() {
    const proto = window.XMLHttpRequest?.prototype;
    if (!proto || wrappedOpen) return;
    xhrPrototype = proto;
    originalOpenDescriptor = Object.getOwnPropertyDescriptor(proto, "open");
    const originalOpen = originalOpenDescriptor?.value;
    if (typeof originalOpen !== "function") return;

    wrappedOpen = function (method, url, ...rest) {
      try { xhrUrls.set(this, parseUrl(String(url))); } catch {}
      return Reflect.apply(originalOpen, this, [method, url, ...rest]);
    };
    try {
      Object.defineProperty(proto, "open", { ...originalOpenDescriptor, value: wrappedOpen });
    } catch {
      wrappedOpen = null;
      xhrPrototype = null;
      return;
    }

    responseDescriptor = Object.getOwnPropertyDescriptor(proto, "response");
    if (responseDescriptor?.get && responseDescriptor.configurable) {
      wrappedResponseDescriptor = {
        ...responseDescriptor,
        get() {
          const value = Reflect.apply(responseDescriptor.get, this, []);
          const url = xhrUrls.get(this);
          if (!isTargetEnabled(url)) return value;
          if (this.responseType === "json") {
            if (url.pathname === "/youtubei/v1/get_watch") {
              try { return JSON.parse(sanitizeJsonText(JSON.stringify(value), url)); }
              catch { return value; }
            }
            sanitizePayload(value, url);
          } else if (this.responseType === "" || this.responseType === "text") {
            return sanitizeJsonText(value, url);
          }
          return value;
        }
      };
      try { Object.defineProperty(proto, "response", wrappedResponseDescriptor); }
      catch { wrappedResponseDescriptor = null; }
    }

    responseTextDescriptor = Object.getOwnPropertyDescriptor(proto, "responseText");
    if (responseTextDescriptor?.get && responseTextDescriptor.configurable) {
      wrappedResponseTextDescriptor = {
        ...responseTextDescriptor,
        get() {
          const value = Reflect.apply(responseTextDescriptor.get, this, []);
          const url = xhrUrls.get(this);
          return isTargetEnabled(url) ? sanitizeJsonText(value, url) : value;
        }
      };
      try { Object.defineProperty(proto, "responseText", wrappedResponseTextDescriptor); }
      catch { wrappedResponseTextDescriptor = null; }
    }
  }

  function installHooks() {
    if (installed || (!videoAds && !shortsAds)) return;
    installed = true;
    installStringifyHook();
    installFetchHook();
    installXhrHooks();
  }

  function notifyStatus() {
    try {
      window.postMessage({
        __ytmhAdResponseFilterStatus: true,
        enabled,
        videoAds,
        shortsAds,
        requestHook: Boolean(wrappedStringify && JSON.stringify === wrappedStringify),
        fetchHook: Boolean(wrappedFetch && window.fetch === wrappedFetch),
        xhrHook: Boolean(xhrPrototype && wrappedOpen && xhrPrototype.open === wrappedOpen),
        initialDataGuards: initialDataGuardsInstalled
      }, location.origin);
    } catch {}
  }

  function uninstallHooks() {
    if (!installed) return;
    installed = false;
    uninstallStringifyHook();
    if (wrappedFetch && window.fetch === wrappedFetch && originalFetch) {
      try { window.fetch = originalFetch; } catch {}
    }
    originalFetch = null;
    wrappedFetch = null;

    if (xhrPrototype && wrappedOpen && xhrPrototype.open === wrappedOpen && originalOpenDescriptor) {
      try { Object.defineProperty(xhrPrototype, "open", originalOpenDescriptor); } catch {}
    }
    if (xhrPrototype && wrappedResponseDescriptor &&
        Object.getOwnPropertyDescriptor(xhrPrototype, "response")?.get === wrappedResponseDescriptor.get &&
        responseDescriptor) {
      try { Object.defineProperty(xhrPrototype, "response", responseDescriptor); } catch {}
    }
    if (xhrPrototype && wrappedResponseTextDescriptor &&
        Object.getOwnPropertyDescriptor(xhrPrototype, "responseText")?.get === wrappedResponseTextDescriptor.get &&
        responseTextDescriptor) {
      try { Object.defineProperty(xhrPrototype, "responseText", responseTextDescriptor); } catch {}
    }

    xhrPrototype = null;
    originalOpenDescriptor = null;
    wrappedOpen = null;
    responseDescriptor = null;
    wrappedResponseDescriptor = null;
    responseTextDescriptor = null;
    wrappedResponseTextDescriptor = null;
  }

  function sanitizeInitialValue(key, value) {
    if (!value || typeof value !== "object") return value;
    let changed = pruneKnownPlayerResponses(value);
    if (key === "ytInitialData") changed = pruneAdSlotArrays(value) || changed;
    if (changed) {
      notifyFilteredResponse(new URL(
        key === "ytInitialPlayerResponse" ? "/youtubei/v1/player" : "/youtubei/v1/browse",
        location.origin
      ));
    }
    return value;
  }

  let initialDataGuardsInstalled = false;
  function installInitialDataGuards() {
    if (initialDataGuardsInstalled) return;
    initialDataGuardsInstalled = true;
    for (const key of ["ytInitialPlayerResponse", "ytInitialData"]) {
      try {
        const descriptor = Object.getOwnPropertyDescriptor(window, key);
        if (descriptor && descriptor.configurable === false) continue;
        const originalGetter = descriptor?.get;
        const originalSetter = descriptor?.set;
        let currentValue = originalGetter
          ? Reflect.apply(originalGetter, window, [])
          : window[key];
        Object.defineProperty(window, key, {
          configurable: true,
          enumerable: descriptor?.enumerable ?? true,
          get() {
            return originalGetter ? Reflect.apply(originalGetter, this, []) : currentValue;
          },
          set(value) {
            if (originalSetter) Reflect.apply(originalSetter, this, [value]);
            else currentValue = value;
            if (enabled && videoAds) {
              const current = originalGetter ? Reflect.apply(originalGetter, this, []) : currentValue;
              sanitizeInitialValue(key, current);
            }
          }
        });
      } catch {}
    }
  }

  function pruneInitialPlayerData() {
    if (!enabled) return;
    if (videoAds) {
      try { sanitizeInitialValue("ytInitialPlayerResponse", window.ytInitialPlayerResponse); } catch {}
      try {
        const args = window.ytplayer?.config?.args;
        if (args && typeof args.player_response === "string") {
          const url = new URL("/youtubei/v1/player", location.origin);
          args.player_response = sanitizeJsonText(args.player_response, url);
        }
      } catch {}
    }
    if (videoAds) {
      try { sanitizeInitialValue("ytInitialData", window.ytInitialData); } catch {}
    }
  }

  function enable(next) {
    enabled = next.enabled === true;
    videoAds = enabled && next.videoAds === true;
    shortsAds = enabled && next.shortsAds === true;

    if (enabled && (videoAds || shortsAds)) {
      installInitialDataGuards();
      installHooks();
      if (!navigationHandler) {
        navigationHandler = pruneInitialPlayerData;
        document.addEventListener("yt-navigate-finish", navigationHandler);
        document.addEventListener("yt-page-data-updated", navigationHandler);
      }
      pruneInitialPlayerData();
    } else {
      uninstallHooks();
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        document.removeEventListener("yt-page-data-updated", navigationHandler);
      }
      navigationHandler = null;
    }
    notifyStatus();
  }

  if (bootConfig?.enabled && (bootConfig.videoAds || bootConfig.shortsAds)) {
    enable(bootConfig);
  } else {
    notifyStatus();
  }

  window.addEventListener("message", event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const message = event.data;
    if (!message || typeof message !== "object") return;
    if (message.__ytmhAdResponseFilterPing === true) {
      notifyStatus();
      return;
    }
    if (message[MESSAGE_FLAG] !== true) return;
    enable(message);
  });
})();
