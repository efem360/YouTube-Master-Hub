(() => {
  "use strict";

  function createCompactWatchLayoutModule() {
    let style = null;

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = "ytmh-compact-watch-layout";
      style.textContent = `
        /* Keep the original sidebar treatment. On narrow watch layouts
           the same horizontal recommendations can move under #primary. */
        ytd-watch-flexy #secondary .ytLockupViewModelContentImage,
        ytd-watch-flexy #primary #related yt-lockup-view-model:has(.ytLockupMetadataViewModelCompact.ytLockupMetadataViewModelResponsiveTypography) .ytLockupViewModelContentImage {
          width: 33% !important;
        }
        ytd-watch-flexy :is(#secondary, #primary #related) .ytLockupMetadataViewModelCompact.ytLockupMetadataViewModelResponsiveTypography .ytLockupMetadataViewModelTitle {
          font-size: 1.3rem !important;
          line-height: 1.4em !important;
        }
        /* Legacy compact rows give thumbnails a fixed flex basis; width
           alone does not override that layout. Do not target stacked cards. */
        ytd-watch-flexy :is(#secondary, #primary #related) :is(ytd-compact-video-renderer, ytd-compact-radio-renderer, ytd-compact-playlist-renderer, ytd-compact-movie-renderer) :is(ytd-thumbnail, ytd-playlist-thumbnail):not(ytd-playlist-thumbnail ytd-thumbnail) {
          width: 33% !important;
          max-width: 33% !important;
          flex-basis: 33% !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      style?.remove();
      style = null;
    }

    return {
      id: "compact-watch-layout",
      label: "Küçük Kenar Önerilenler",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.16",
      isNew: true,
      description: "İzleme sayfasındaki öneri küçük resimlerini küçültür ve başlıkları okunaklı tutar.",
      details: "İzleme sayfasının sağ sütunundaki önerilen videoların küçük resimlerini daha kompakt hale getirir; dar görünümde oynatıcının altına taşınan yatay önerileri de kapsar. Başlıkların okunabilirliğini korur, ana video oynatıcısının boyutunu değiştirmez.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createCompactWatchLayoutModule = createCompactWatchLayoutModule;
})();
