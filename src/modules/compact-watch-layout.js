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
      label: "Kompakt İzleme Görünümü",
      category: "Görünüm ve kişiselleştirme",
      isNew: true,
      description: "İzleme sayfasındaki öneri küçük resimlerini küçültür ve başlıkları okunaklı tutar.",
      details: "Video izlerken sağ tarafta görünen öneri videolarının küçük resimlerini küçültür ve başlıklarını daha rahat okunur hale getirir. Yalnızca izleme sayfasındaki öneri alanını etkiler.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createCompactWatchLayoutModule = createCompactWatchLayoutModule;
})();
