(() => {
  "use strict";

  const STYLE_ID = "ytmh-rainbow-theme-style";

  function createRainbowThemeModule() {
    let enabled = false;

    function start() {
      if (enabled) return;
      enabled = true;
      if (document.getElementById(STYLE_ID)) return;

      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        @keyframes ytmh-rainbow-progress {
          0% { background-color:#ff3030; }
          16.6% { background-color:#ff9d25; }
          33.2% { background-color:#ffe34a; }
          49.8% { background-color:#35c96f; }
          66.4% { background-color:#3198ff; }
          83% { background-color:#a66cff; }
          100% { background-color:#ff3030; }
        }
        @keyframes ytmh-rainbow-glow {
          0%,100% { filter:drop-shadow(0 0 0 rgba(255,48,48,0)); }
          50% { filter:drop-shadow(0 0 5px rgba(150,100,255,.5)); }
        }
        .ytp-play-progress,
        .ytp-scrubber-button,
        .ytp-scrubber-button::before,
        .ytp-scrubber-button::after {
          animation:ytmh-rainbow-progress 10s linear infinite !important;
        }
        .ytp-scrubber-button {
          background-color:#ff3030 !important;
          box-shadow:0 0 8px rgba(255,48,48,.55) !important;
        }
        .ytp-scrubber-button::before,
        .ytp-scrubber-button::after { background-color:inherit !important; }
        .ytp-play-button,
        .ytp-settings-button,
        .ytp-fullscreen-button,
        #top-level-buttons-computed ytd-toggle-button-renderer,
        #top-level-buttons-computed like-button-view-model,
        #top-level-buttons-computed dislike-button-view-model {
          transition:filter .2s ease,transform .2s ease !important;
        }
        .ytp-play-button:hover,
        .ytp-settings-button:hover,
        .ytp-fullscreen-button:hover,
        #top-level-buttons-computed ytd-toggle-button-renderer:hover,
        #top-level-buttons-computed like-button-view-model:hover,
        #top-level-buttons-computed dislike-button-view-model:hover {
          animation:ytmh-rainbow-glow 2s ease-in-out infinite;
        }
        ytd-thumbnail,
        yt-thumbnail-view-model,
        .ytp-videowall-still {
          transition:transform .22s cubic-bezier(.2,.8,.2,1) !important;
        }
        ytd-thumbnail:hover,
        yt-thumbnail-view-model:hover,
        .ytp-videowall-still:hover {
          transform:scale(1.025);
          z-index:2;
        }
        @media(prefers-reduced-motion:reduce) {
          .ytp-play-progress,.ytp-scrubber-button,.ytp-scrubber-button::before,.ytp-scrubber-button::after,
          .ytp-play-button:hover,.ytp-settings-button:hover,
          .ytp-fullscreen-button:hover,
          #top-level-buttons-computed ytd-toggle-button-renderer:hover,
          #top-level-buttons-computed like-button-view-model:hover,
          #top-level-buttons-computed dislike-button-view-model:hover {
            animation:none !important;
          }
          ytd-thumbnail,yt-thumbnail-view-model,.ytp-videowall-still {
            transition:none !important;
          }
        }
      `;
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.getElementById(STYLE_ID)?.remove();
    }

    return {
      id:"rainbow-theme",
      label:"Gökkuşağı Teması",
      category:"Görünüm ve kişiselleştirme",
      isNew:true,
      description:"Oynatıcı ilerleme çubuğuna ve arayüz öğelerine renk geçişleri ekler.",
      details:"Kaynak klasöründeki Gökkuşağı Teması ve Animasyonlar userscript'inin temel görsel davranışları WebExtension için yeniden yazılmıştır. Oynatma ilerleme çubuğunda renk animasyonu, bazı oynatıcı düğmelerinde hover efekti ve video küçük resimlerinde hafif büyütme uygular. Kaynağın global outline ve kaydırma çubuğu kuralları taşınmadı; panel/YouTube genel görünümünü bozmamak için stil kapsamı daraltıldı. Hareket azaltma tercihi etkinse animasyonlar kapatılır.",
      defaultEnabled:false,
      start,
      stop
    };
  }

  globalThis.YTMH.createRainbowThemeModule = createRainbowThemeModule;
})();
