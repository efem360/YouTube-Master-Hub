(() => {
  "use strict";
  const STYLE_ID = "ytmh-comments-side-style";
  function createCommentsSideModule() {
    let style = null;
    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        @media (min-width: 1100px) {
          ytd-watch-flexy #columns {
            --ytmh-comment-column-width: 360px;
            --ytmh-right-column-width: 340px;
          }
          ytd-watch-flexy #columns #below { position: static !important; }
          ytd-watch-flexy #columns #primary { display: block; padding-right: 18px; }
          ytd-watch-flexy #columns #primary #primary-inner,
          ytd-watch-flexy #columns #primary #player,
          ytd-watch-flexy #columns #primary #info,
          ytd-watch-flexy #columns #primary #meta {
            max-width: calc(100vw - var(--ytmh-right-column-width) - 420px) !important;
          }
          ytd-watch-flexy #columns #primary ytd-comments {
            position: absolute;
            top: 0;
            left: calc(100% - var(--ytmh-right-column-width) - var(--ytmh-comment-column-width));
            width: var(--ytmh-comment-column-width);
            max-width: var(--ytmh-comment-column-width);
            max-height: calc(100vh - 24px);
            overflow-y: auto;
          }
          ytd-watch-flexy #columns #secondary {
            width: var(--ytmh-right-column-width);
            min-width: var(--ytmh-right-column-width);
            margin-left: var(--ytmh-comment-column-width);
          }
        }
      `;
      (document.head || document.documentElement).append(style);
    }
    function stop() {
      style?.remove();
      style = null;
    }
    return {
      id: "comments-side",
      label: "Yorumları Yan Sütuna Taşı",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.15",
      description: "Geniş ekranlarda yorumları video ile öneriler arasındaki sütuna taşır.",
      details: "Yalnızca geniş ekranlı video sayfalarında yorum alanını öneri sütununun soluna yerleştirir. Dar ekranlarda YouTube'un normal düzeni korunur. YouTube sayfa düzeni değişirse sütun konumu etkilenebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createCommentsSideModule = createCommentsSideModule;
})();