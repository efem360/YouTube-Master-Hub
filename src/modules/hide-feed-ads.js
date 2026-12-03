(() => {
  "use strict";
  const STYLE_ID = "ytmh-hide-feed-ads-style";
  function createHideFeedAdsModule() {
    let style = null;
    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        ytd-ad-slot-renderer,
        ytd-in-feed-ad-layout-renderer,
        ytd-promoted-sparkles-web-renderer,
        ytd-action-companion-ad-renderer,
        ytd-ad-hover-text-button-renderer,
        ytd-display-ad-renderer,
        ytd-video-masthead-ad-v3-renderer {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }
    function stop() { style?.remove(); style = null; }
    return {
      id: "hide-feed-ads",
      label: "Akış Reklamlarını Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.15",
      description: "YouTube video listelerindeki reklam kartlarını gizler.",
      details: "Ana sayfa, arama ve öneri akışlarında YouTube'un reklam olarak işaretlediği kartları gizler. YouTube Premium sağlamaz, oynatıcı içi reklamların tamamını engelleme garantisi vermez. Reklam işaretleyicileri değişirse bazı reklamlar görünmeye devam edebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideFeedAdsModule = createHideFeedAdsModule;
})();