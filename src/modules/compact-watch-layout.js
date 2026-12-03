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
      details: "Yalnızca video izleme sayfasının yan sütunundaki öneri kartlarına uygulanır. Küçük resim alanını daraltır, başlık yazısını daha rahat okunur boyutta tutar. Zamanlayıcı veya DOM gözlemcisi kullanmaz; tek bir CSS kural kümesi ekler. Özellik kapatıldığında eklediği stil tamamen kaldırılır.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createCompactWatchLayoutModule = createCompactWatchLayoutModule;
})();
