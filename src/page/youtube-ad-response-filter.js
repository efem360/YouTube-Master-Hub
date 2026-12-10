(() => {
  "use strict";

  if (window.__YTMH_AD_RESPONSE_FILTER_READY__) return;
  Object.defineProperty(window, "__YTMH_AD_RESPONSE_FILTER_READY__", { value: true });

  const MESSAGE_FLAG = "__ytmhAdResponseFilter";
  const AD_FIELDS = ["adPlacements", "adSlots", "playerAds", "no_ads"];
  const TARGET_PATHS = new Set([
    "/youtubei/v1/player",
    "/youtubei/v1/get_watch",
    "/youtubei/v1/resolve_url",
    "/youtubei/v1/reel/reel_watch_sequence"
  ]);

  let enabled = false;
  let videoAds = false;
  let shortsAds = false;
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
      ["contents", "twoColumnWatchNextResults", "results", "results", "contents"]
    ];
    let changed = false;
    for (const path of paths) {
      const sections = getAt(root, path);
      if (!Array.isArray(sections)) continue;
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
    let changed = removeAdFields(root);
    if (Array.isArray(root)) return prunePlayerResponseArray(root) || changed;

    changed = removeAdFields(root.playerResponse) || changed;
    changed = removeAdFields(getAt(root, ["endpoint", "watchEndpoint", "unserializedPrefetchData", "playerResponse"])) || changed;
    changed = prunePlayerResponseArray(root.entries) || changed;
    changed = prunePlayerResponseArray(root.contents) || changed;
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
        .replace(/"adPlacements"\\s*:/g, '"no_ads":')
        .replace(/"adSlots"\\s*:/g, '"no_ads":');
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
          if (this.responseType === "json") sanitizePayload(value, url);
          else if (this.responseType === "" || this.responseType === "text") return sanitizeJsonText(value, url);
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

  function pruneInitialPlayerData() {
    if (!enabled || !videoAds) return;
    try {
      if (removeAdFields(window.ytInitialPlayerResponse)) {
        notifyFilteredResponse(new URL("/youtubei/v1/player", location.origin));
      }
    } catch {}
    try {
      const args = window.ytplayer?.config?.args;
      if (args && typeof args.player_response === "string") {
        const url = new URL("/youtubei/v1/player", location.origin);
        args.player_response = sanitizeJsonText(args.player_response, url);
      }
    } catch {}
  }

  function enable(next) {
    enabled = next.enabled === true;
    videoAds = enabled && next.videoAds === true;
    shortsAds = enabled && next.shortsAds === true;

    if (enabled && (videoAds || shortsAds)) {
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
  }

  window.addEventListener("message", event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const message = event.data;
    if (!message || message[MESSAGE_FLAG] !== true) return;
    enable(message);
  });
})();
