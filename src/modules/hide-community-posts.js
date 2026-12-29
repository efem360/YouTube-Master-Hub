(() => {
  "use strict";
  const STYLE_ID = "ytmh-hide-community-posts-style";
  const ACTIVE_CLASS = "ytmh-hide-community-posts-active";
  function createHideCommunityPostsModule() {
    let style = null;
    const isDedicatedPostPage = () => /^(?:\/@[^/]+|\/(?:channel|c|user)\/[^/]+)\/(?:posts|community)(?:\/|$)/i.test(location.pathname) ||
      /^\/post(?:\/|$)/i.test(location.pathname);
    function syncRoute() {
      document.documentElement?.classList.toggle(ACTIVE_CLASS, !isDedicatedPostPage());
    }
    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      // The module filters feed cards, not deliberately opened channel Posts
      // (formerly Community) pages or individual post detail pages.
      const scope = ":root." + ACTIVE_CLASS + " ";
      style.textContent = `
        ${scope}ytd-rich-section-renderer:has(ytd-post-renderer):not(:has(ytd-rich-grid-media, ytd-video-renderer, yt-lockup-view-model)),
        ${scope}ytd-rich-section-renderer:has(ytd-backstage-post-thread-renderer):not(:has(ytd-rich-grid-media, ytd-video-renderer, yt-lockup-view-model)),
        ${scope}ytd-rich-section-renderer ytd-post-renderer,
        ${scope}ytd-backstage-post-thread-renderer,
        ${scope}ytm-pivot-bar-item-renderer[tab-identifier="FEsubscriptions"] + ytm-section-list-renderer ytm-post-renderer {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
      syncRoute();
      document.addEventListener("yt-navigate-finish", syncRoute);
      document.addEventListener("yt-page-data-updated", syncRoute);
      window.addEventListener("popstate", syncRoute);
    }
    function stop() {
      document.removeEventListener("yt-navigate-finish", syncRoute);
      document.removeEventListener("yt-page-data-updated", syncRoute);
      window.removeEventListener("popstate", syncRoute);
      document.documentElement?.classList.remove(ACTIVE_CLASS);
      style?.remove();
      style = null;
    }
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
