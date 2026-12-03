(() => {
  "use strict";
  const STYLE_ID = "ytmh-hide-community-posts-style";
  function createHideCommunityPostsModule() {
    let style = null;
    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        ytd-rich-section-renderer:has(ytd-post-renderer),
        ytd-rich-section-renderer:has(ytd-backstage-post-thread-renderer),
        ytd-backstage-post-thread-renderer,
        ytm-pivot-bar-item-renderer[tab-identifier="FEsubscriptions"] + ytm-section-list-renderer ytm-post-renderer {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }
    function stop() { style?.remove(); style = null; }
    return {
      id: "hide-community-posts",
      label: "Topluluk Gönderilerini Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.15",
      description: "Video akışlarında topluluk gönderilerini gizler.",
      details: "Ana sayfa ve video akışlarında topluluk gönderisi olarak tanımlanan alanları gizler. Kanalın topluluk sekmesini veya gönderileri silmez. YouTube'un kart yapısı değişirse bazı gönderiler görünmeye devam edebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideCommunityPostsModule = createHideCommunityPostsModule;
})();