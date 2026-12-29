(() => {
  "use strict";
  const STYLE_ID = "ytmh-hide-shorts-style";
  function createHideShortsModule() {
    let style = null;
    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        ytd-reel-shelf-renderer,
        yt-shorts-lockup-view-model,
        ytm-shorts-lockup-view-model,
        ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
        ytd-rich-item-renderer:has(a[href^="/shorts/"]),
        ytd-video-renderer:has(a[href*="/shorts/"]),
        ytd-compact-video-renderer:has(a[href*="/shorts/"]),
        ytd-playlist-video-renderer:has(a[href^="/shorts/"]),
        ytd-playlist-panel-video-renderer:has(a[href^="/shorts/"]),
        yt-lockup-view-model:has(a[href^="/shorts/"]),
        ytm-rich-item-renderer:has(a[href*="/shorts/"]),
        ytd-guide-entry-renderer:has(a#endpoint[title="Shorts"]),
        ytd-guide-entry-renderer:has(a#endpoint[href="/shorts"]),
        ytd-mini-guide-entry-renderer:has(a[href="/shorts"]),
        ytd-mini-guide-entry-renderer:has(a[title="Shorts"]) {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }
    function stop() {
      style?.remove();
      style = null;
    }
    return {
      id: "hide-shorts",
      label: "Shorts İçeriklerini Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.15",
      description: "Ana sayfa ve video listelerindeki Shorts içeriklerini ve sol menüdeki Shorts girişini gizler.",
      details: "Ana sayfada, arama sonuçlarında ve önerilerde görünen Shorts videolarını ve Shorts raflarını gizler. Sol menüdeki Shorts bağlantısını da kaldırır.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideShortsModule = createHideShortsModule;
})();