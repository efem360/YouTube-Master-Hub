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
        ytd-video-masthead-ad-v3-renderer,
        ytd-statement-banner-renderer,
        ytd-popup-container yt-mealbar-promo-renderer,
        tp-yt-paper-dialog:has(yt-mealbar-promo-renderer) {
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
      description: "YouTube akışlarındaki reklam kartlarını, Premium tanıtım banner'larını ve Premium tanıtım açılır pencerelerini gizler.",
      details: "Ana sayfa, arama ve öneri akışlarında YouTube'un reklam olarak işaretlediği kartları gizler. YouTube Premium sağlamaz ve oynatıcı başlamadan önce sunucudan gelen video reklamlarını ağ katmanında engellemez. Bu modül akış reklamlarını ve verdiğiniz Premium tanıtım alanlarını gizler; oynatıcı içi reklamların engellenmesi ayrı bir davranıştır.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideFeedAdsModule = createHideFeedAdsModule;
})();