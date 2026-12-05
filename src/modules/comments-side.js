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
          --comment-column-width: 320px;
          --right-column-width: clamp(280px, 25vw, 380px);
          --column-spacing: 18px;
        }
        #columns #below { position: static !important; }
        #columns .watch-active-metadata { position: relative; }
        @media (min-width: 1100px) {
          #columns { display: flex !important; align-items: flex-start !important; gap: var(--column-spacing) !important; }
          #columns #primary {
            position: relative !important;
            flex: 1 1 0 !important;
            min-width: 0 !important;
            width: auto !important;
            max-width: none !important;
            box-sizing: border-box !important;
            padding-left: calc(var(--comment-column-width) + var(--column-spacing)) !important;
          }
          #columns #primary > #primary-inner,
          #columns #primary #player,
          #columns #primary #info,
          #columns #primary #meta {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
          }
          #columns #primary #player,
          #columns #primary #player-container-outer,
          #columns #primary #player-container-inner {
            max-width: 100% !important;
          }
          #columns #primary video {
            max-width: 100% !important;
            height: auto !important;
          }
          #columns #primary .ytp-chrome-bottom { width: calc(100% - 12px) !important; }
          #columns #primary ytd-comments {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: var(--comment-column-width) !important;
            max-width: var(--comment-column-width) !important;
            height: calc(100vh - 88px) !important;
            max-height: calc(100vh - 88px) !important;
            margin: 0 !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            overscroll-behavior: contain;
            scrollbar-width: thin;
          }
          #columns #secondary {
            flex: 0 0 var(--right-column-width) !important;
            width: var(--right-column-width) !important;
            min-width: 0 !important;
            max-width: var(--right-column-width) !important;
            height: calc(100vh - 88px) !important;
            max-height: calc(100vh - 88px) !important;
            margin: 0 !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            position: sticky !important;
            top: 72px !important;
          }
          #columns #secondary > * { max-width: 100%; }
          #columns #secondary ytd-compact-video-renderer,
          #columns #secondary ytd-compact-radio-renderer,
          #columns #secondary ytd-compact-playlist-renderer,
          #columns #secondary yt-lockup-view-model { width: 100%; max-width: 100%; }
        }
        @media (min-width: 1100px) and (max-width: 1350px) {
          :root { --comment-column-width: 270px; --right-column-width: 280px; --column-spacing: 12px; }
        }
        @media (max-width: 1099px) {
          #columns #primary { padding-left: 0 !important; }
          #columns ytd-comments { position: static !important; width: auto !important; max-width: none !important; height: auto !important; }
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
      label: "Yorumları Video Yanına Taşı",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.18",
      description: "Geniş ekranlarda yorumları videonun soluna, önerileri sağına yerleştirir; iki sütun da bağımsız kaydırılır.",
      details: "Geniş ekranlarda yorumlar videonun solunda, video ana alanda ve öneriler sağda kalır. Video alanı yorum sütunu için daraltılmaz; oynatıcı ve kontroller kendi kullanılabilir genişliğini korur. Yorum ve öneri sütunları ayrı ayrı kaydırılabilir. Dar ekranlarda YouTube'un varsayılan yerleşimine dönülür.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createCommentsSideModule = createCommentsSideModule;
})();