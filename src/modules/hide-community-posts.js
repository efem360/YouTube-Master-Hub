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
      const post = ":is(ytd-post-renderer, ytd-backstage-post-thread-renderer, ytm-post-renderer)";
      // Only collapse a container if it contains posts and no independent
      // media cards. A video attached to a post is part of that post, not an
      // ordinary neighbouring feed item. Include classic and modern renderers
      // so late-loaded Shorts, playlists and recycled sections stay visible.
      // Unknown card renderers may expose canonical absolute or
      // protocol-relative YouTube endpoints rather than relative links.
      // Recognize direct media routes only, never foreign lookalikes or
      // video paths appearing merely inside a query/fragment.
      const mediaLinks = ["", "https://www.youtube.com", "https://m.youtube.com",
        "https://youtube.com", "//www.youtube.com", "//m.youtube.com", "//youtube.com"]
        .flatMap(origin => ["/watch?", "/playlist?", "/shorts/", "/live/"]
          .map(path => `a[href^="${origin}${path}"]`)).join(", ");
      const media = ":is(ytd-rich-grid-media, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer, " +
        "yt-lockup-view-model, ytd-playlist-renderer, ytd-grid-playlist-renderer, ytd-compact-playlist-renderer, " +
        "ytd-playlist-video-renderer, ytd-playlist-panel-video-renderer, ytd-reel-item-renderer, ytd-reel-shelf-renderer, " +
        "yt-shorts-lockup-view-model, ytd-rich-shelf-renderer[is-shorts], ytm-video-with-context-renderer, " +
        "ytm-compact-video-renderer, ytm-playlist-renderer, ytm-shorts-lockup-view-model, ytm-reel-item-renderer, " +
        mediaLinks + ")";
      const independentMedia = media + ":not(" + post + " *)";
      const postOnly = ":has(" + post + "):not(:has(" + independentMedia + "))";
      style.textContent = `
        ${scope}ytd-rich-section-renderer${postOnly},
        ${scope}ytd-rich-item-renderer${postOnly},
        ${scope}ytm-rich-item-renderer${postOnly},
        ${scope}ytd-post-renderer,
        ${scope}ytd-backstage-post-thread-renderer,
        ${scope}ytm-post-renderer {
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
