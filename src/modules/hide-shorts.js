(() => {
  "use strict";
  const STYLE_ID = "ytmh-hide-shorts-style";
  // Match an actual Shorts path, not an unrelated URL's query/fragment or
  // another origin containing the same text. The stylesheet remains CSS-only.
  const YOUTUBE_ORIGINS = [
    "", "https://www.youtube.com", "https://m.youtube.com", "https://youtube.com",
    "//www.youtube.com", "//m.youtube.com", "//youtube.com"
  ];
  const YOUTUBE_SHORTS_BASES = YOUTUBE_ORIGINS.map(origin => origin + "/shorts");
  const SHORTS_VIDEO_LINK = `:is(${YOUTUBE_SHORTS_BASES.map(base => `a[href^="${base}/"]`).join(",")})`;
  const SHORTS_MENU_LINK = `:is(${YOUTUBE_SHORTS_BASES.flatMap(base =>
    [`a[href="${base}"]`, `a[href="${base}/"]`, `a[href^="${base}?"]`, `a[href^="${base}#"]`]
  ).join(",")})`;
  // Actual card title and thumbnail endpoints take precedence over links
  // in metadata or descriptions. During recycling, conflicting endpoints
  // fail open until the new card has a consistent Shorts identity.
  const PRIMARY_LINK = `:is(
    a#thumbnail, a#video-title, a#video-title-link, a.reel-item-endpoint,
    a.yt-lockup-view-model__content-image, a.ytLockupViewModelContentImage,
    a.yt-lockup-view-model-wiz__content-image,
    a.yt-lockup-metadata-view-model__title, a.yt-lockup-metadata-view-model__title-link,
    a.yt-lockup-metadata-view-model-wiz__title,
    .yt-lockup-metadata-view-model__title a, .yt-lockup-metadata-view-model-wiz__title a,
    .ytLockupMetadataViewModelTitle a, .yt-lockup-metadata-view-model__title-text a,
    h3 a, a.media-item-thumbnail-container, a.compact-media-item-image
  )[href]`;
  const NORMAL_VIDEO_LINK = `:is(${YOUTUBE_ORIGINS.flatMap(origin => [
    `a[href="${origin}/watch"]`, `a[href^="${origin}/watch?"]`,
    `a[href^="${origin}/watch#"]`, `a[href^="${origin}/live/"]`,
    `a[href^="${origin}/embed/"]`
  ]).join(",")})`;
  const CARD_SELECTORS = [
    "ytd-rich-item-renderer", "ytd-video-renderer", "ytd-compact-video-renderer",
    "ytd-playlist-video-renderer", "ytd-playlist-panel-video-renderer",
    "yt-lockup-view-model", "ytm-rich-item-renderer"
  ];
  const SHORTS_CARD_SELECTORS = CARD_SELECTORS.flatMap(card => [
    `${card}:has(${PRIMARY_LINK}${SHORTS_VIDEO_LINK}):not(:has(${PRIMARY_LINK}:not(${SHORTS_VIDEO_LINK})))`,
    // Legacy cards with no recognizable primary anchors retain the path
    // fallback, but never hide a card that also contains a normal video link.
    `${card}:not(:has(${PRIMARY_LINK})):has(${SHORTS_VIDEO_LINK}):not(:has(${NORMAL_VIDEO_LINK}))`
  ]).join(",\n");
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
        ${SHORTS_CARD_SELECTORS},
        ytd-guide-entry-renderer:has(a#endpoint[title="Shorts"]),
        ytd-guide-entry-renderer:has(#endpoint${SHORTS_MENU_LINK}),
        ytd-mini-guide-entry-renderer:has(${SHORTS_MENU_LINK}),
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