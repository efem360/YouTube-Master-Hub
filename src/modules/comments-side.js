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
        :root {
          --comment-column-width: 360px;
          --right-column-width: 340px;
          --column-spacing: 20px;
        }
        #columns #below { position: static !important; }
        #columns .watch-active-metadata { position: relative; }
        @media (min-width: 1100px) {
          #columns #primary { display: block; padding-left: 24px; }
          #columns #primary > #primary-inner,
          #columns #primary #player,
          #columns #primary #info,
          #columns #primary #meta {
            max-width: calc(100vw - var(--right-column-width) - 42px);
          }
          #columns #primary video { max-width: 100% !important; position: static; height: auto !important; }
          #columns #primary .ytp-chrome-bottom { width: calc(100% - 12px) !important; }
          #columns #primary > div { display: block; position: relative; }
          #columns #primary > div > * { width: var(--ytd-watch-flexy-player-width); }
          #columns #primary ytd-comments {
            position: absolute;
            top: -12px;
            left: calc(100% + var(--column-spacing));
            max-width: var(--comment-column-width);
            width: 100%;
            max-height: 100vh;
            overflow-y: auto;
          }
          #columns #secondary {
            margin-left: var(--comment-column-width);
            width: var(--right-column-width);
          }
        }
        @media (min-width: 1100px) and (max-width: 1250px) {
          #columns ytd-comments { left: calc(100% + 12px) !important; }
        }
        @media (min-width: 1100px) and (max-width: 1550px) {
          #columns #secondary ytd-thumbnail { width: 130px !important; }
        }
        #chips-below,
        ytd-mealbar-promo-renderer,
        #cinematics,
        div#masthead.ytd-rich-grid-renderer,
        ytd-ad-hover-text-button-renderer,
        ytd-action-companion-ad-renderer,
        .ytp-cards-teaser { display: none !important; }
        ytd-ad-slot-renderer { position: relative; }
        #content ytd-ad-slot-renderer::before {
          content: ""; position: absolute; inset: 0;
          background: var(--yt-spec-base-background, #0f0f0f); z-index: 10;
        }
      `;
      (document.head || document.documentElement).append(style);
    }
    function stop() { style?.remove(); style = null; }
    return {
      id: "comments-side",
      label: "Yorumları Yan Sütuna Taşı",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.15",
      description: "Geniş ekranlarda yorumları video ile öneriler arasındaki sütuna taşır.",
      details: "Geniş ekranlı video sayfalarında yorum alanını öneri sütununun soluna yerleştirir; öneri küçük resimlerini daraltır ve izleme alanındaki bilinen tanıtım/boş reklam alanlarını temizler. Dar ekranlarda ana sütun yerleşimi korunur. YouTube sayfa düzeni değişirse konum ve seçiciler etkilenebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createCommentsSideModule = createCommentsSideModule;
})();