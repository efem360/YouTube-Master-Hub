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
        ytd-rich-section-renderer:has(ytd-post-renderer):not(:has(ytd-rich-grid-media, ytd-video-renderer, yt-lockup-view-model)),
        ytd-rich-section-renderer:has(ytd-backstage-post-thread-renderer):not(:has(ytd-rich-grid-media, ytd-video-renderer, yt-lockup-view-model)),
        ytd-rich-section-renderer ytd-post-renderer,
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
      details: "Ana sayfada ve video listelerinde görünen topluluk gönderilerini gizler. Kanalın Topluluk sekmesini veya gönderileri silmez. YouTube gönderileri farklı göstermeye başlarsa bazıları görünmeye devam edebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideCommunityPostsModule = createHideCommunityPostsModule;
})();