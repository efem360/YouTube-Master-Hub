(() => {
  "use strict";

  function createCompactWatchLayoutModule() {
    let style = null;

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = "ytmh-compact-watch-layout";
      style.textContent = `
        ytd-watch-flexy #secondary .ytLockupViewModelContentImage {
          width: 33% !important;
        }
        ytd-watch-flexy #secondary .ytLockupMetadataViewModelCompact.ytLockupMetadataViewModelResponsiveTypography .ytLockupMetadataViewModelTitle {
          font-size: 1.3rem !important;
          line-height: 1.4em !important;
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
      details: "İzleme sayfasının sağ sütunundaki önerilen videoların küçük resimlerini daha kompakt hale getirir; başlıkların okunabilirliğini korur. Ana video oynatıcısının boyutunu değiştirmez.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createCompactWatchLayoutModule = createCompactWatchLayoutModule;
})();
