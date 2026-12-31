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
  const bootConfig = readBootConfig();
  const AD_FIELDS = ["adPlacements", "adSlots", "playerAds", "adBreakHeartbeatParams", "adBreakParams", "no_ads"];
  const TARGET_PATHS = new Set([
    "/youtubei/v1/player",
    "/youtubei/v1/get_watch",
    "/youtubei/v1/resolve_url",
    "/youtubei/v1/reel/reel_watch_sequence"
  ]);

  let enabled = bootConfig?.enabled === true;
  let videoAds = enabled && bootConfig?.videoAds === true;
  let shortsAds = enabled && bootConfig?.shortsAds === true;
  let installed = false;
  let fetchPolicyGeneration = 0;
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
    // Current uBlock Origin filters neutralize these two get_watch keys at the
    // response-text layer. This is a bounded, endpoint-only equivalent.
    if (url.pathname === "/youtubei/v1/get_watch") {
      const rewritten = text
        .replace(/"adPlacements"\s*:/g, '"no_ads":')
        .replace(/"adSlots"\s*:/g, '"no_ads":');
      if (rewritten !== text) {
        notifyFilteredResponse(url);
        return rewritten;
      }
    }
    try {
      const data = JSON.parse(text);
      if (!sanitizePayload(data, url)) return text;
      return JSON.stringify(data);
    } catch {
      return text;
    }
  }

  function patchResponse(response, url) {
    if (!response || response.__ytmhAdResponsePatched) return response;
    try {
      Object.defineProperty(response, "__ytmhAdResponsePatched", { value: true });
      const originalJson = response.json;
      const originalText = response.text;
      const originalClone = response.clone;

      if (typeof originalJson === "function") {
        Object.defineProperty(response, "json", {
          configurable: true,
          value: async function () {
            if (url.pathname === "/youtubei/v1/get_watch" && typeof originalText === "function") {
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

  // For successful get_watch JSON responses, publish the same already-scoped
  // text transformation to native body/arrayBuffer consumers. A bounded clone
  // leaves the original readable on slow, oversized, invalid or unchanged data.
  const MAX_NATIVE_JSON_BYTES = 8_000_000;
  const NATIVE_JSON_READ_TIMEOUT_MS = 1500;

  async function readBoundedResponse(response) {
    const reader = response.clone().body.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let chunks = 0;
    let text = "";
    let complete = false;
    let timeoutId;
    try {
      const deadline = new Promise(resolve => { timeoutId = setTimeout(() => resolve(null), NATIVE_JSON_READ_TIMEOUT_MS); });
      for (;;) {
        const chunk = await Promise.race([reader.read(), deadline]);
        if (!chunk) return null;
        if (chunk.done) {
          complete = true;
          return text + decoder.decode();
        }
        size += chunk.value.byteLength;
        if (++chunks > 8192 || size > MAX_NATIVE_JSON_BYTES) return null;
        text += decoder.decode(chunk.value, { stream: true });
      }
    } finally {
      clearTimeout(timeoutId);
      if (!complete) {
        // A cloned stream is a tee; awaiting cancel can wait for the original
        // reader, which is not yet returned to the page.
        try { void reader.cancel().catch(() => {}); } catch {}
      }
    }
  }

  function preserveResponseMetadata(copy, metadata) {
    // Native bodies and methods retain their normal interfaces, including clone.
    // Expose the fetched response's URL-related values on each transformed copy.
    const nativeClone = copy.clone;
    Object.defineProperties(copy, {
      url: { configurable: true, value: metadata.url },
      redirected: { configurable: true, value: metadata.redirected },
      type: { configurable: true, value: metadata.type },
      clone: { configurable: true, value() { return preserveResponseMetadata(Reflect.apply(nativeClone, this, []), metadata); } }
    });
    return copy;
  }

  async function patchFetchResponse(response, url, generation) {
    if (!isTargetEnabled(url) || generation !== fetchPolicyGeneration) return response;
    if (url.pathname !== "/youtubei/v1/get_watch" || typeof Response !== "function" ||
        !(response instanceof Response)) return patchResponse(response, url);
    if (!response.body || response.bodyUsed || response.status !== 200 ||
        typeof Headers !== "function" || typeof TextDecoder !== "function") return patchResponse(response, url);
    const mime = response.headers.get("content-type") || "";
    if (!/^(?:application\/json|application\/[a-z0-9.+-]+\+json)(?:\s*;|\s*$)/i.test(mime) ||
        response.headers.has("content-range")) return patchResponse(response, url);
    const length = response.headers.get("content-length");
    if (length && (!/^\d+$/.test(length) || Number(length) > MAX_NATIVE_JSON_BYTES)) return patchResponse(response, url);
    try {
      const raw = await readBoundedResponse(response);
      if (generation !== fetchPolicyGeneration || !isTargetEnabled(url)) return response;
      if (raw === null) return patchResponse(response, url);
      JSON.parse(raw); // Do not rewrite malformed JSON text.
      const sanitized = sanitizeJsonText(raw, url);
      if (sanitized === raw) return response;
      const headers = new Headers(response.headers);
      for (const name of ["content-length", "content-encoding", "content-md5", "digest", "etag"]) headers.delete(name);
      const copy = new Response(sanitized, { status: response.status, statusText: response.statusText, headers });
      const result = preserveResponseMetadata(copy, { url: response.url, redirected: response.redirected, type: response.type });
      // The original tee branch is no longer returned; release its queued data.
      try { void response.body.cancel().catch(() => {}); } catch {}
      return result;
    } catch {
      return generation === fetchPolicyGeneration && isTargetEnabled(url) ? patchResponse(response, url) : response;
    }
  }

  function installFetchHook() {
    if (wrappedFetch || typeof window.fetch !== "function") return;
    originalFetch = window.fetch;
    wrappedFetch = function (...args) {
      const url = parseUrl(args[0]);
      const shouldFilter = isTargetEnabled(url);
      const generation = fetchPolicyGeneration;
      const result = Reflect.apply(originalFetch, this, args);
      if (!shouldFilter || !result || typeof result.then !== "function") return result;
      return result.then(response => patchFetchResponse(response, url, generation));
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
        fetchHook: Boolean(wrappedFetch && window.fetch === wrappedFetch),
        xhrHook: Boolean(xhrPrototype && wrappedOpen && xhrPrototype.open === wrappedOpen),
        initialDataGuards: initialDataGuardsInstalled
      }, location.origin);
    } catch {}
  }

  function uninstallHooks() {
    if (!installed) return;
    installed = false;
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
    const nextEnabled = next.enabled === true;
    const nextVideoAds = nextEnabled && next.videoAds === true;
    const nextShortsAds = nextEnabled && next.shortsAds === true;
    if (enabled !== nextEnabled || videoAds !== nextVideoAds || shortsAds !== nextShortsAds) fetchPolicyGeneration++;
    enabled = nextEnabled;
    videoAds = nextVideoAds;
    shortsAds = nextShortsAds;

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
