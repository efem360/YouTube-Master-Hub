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
        ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
        ytd-rich-section-renderer:has(a[href^="/shorts/"]),
        ytd-rich-item-renderer:has(a[href^="/shorts/"]),
        ytd-video-renderer:has(a[href*="/shorts/"]),
        ytd-compact-video-renderer:has(a[href*="/shorts/"]),
        ytm-rich-item-renderer:has(a[href*="/shorts/"]) {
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
      description: "Ana sayfa ve video listelerindeki Shorts bölümlerini gizler.",
      details: "Ana sayfa, arama sonuçları ve öneri listelerinde Shorts olarak tanımlanan bölümleri gizler. Shorts oynatıcısını veya YouTube hesabındaki içerikleri silmez. YouTube'un kart yapısı değişirse bazı Shorts alanları görünmeye devam edebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideShortsModule = createHideShortsModule;
})();