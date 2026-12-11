(() => {
  "use strict";

  const STYLE_ID = "ytmh-square-comment-avatars-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.square-comment-avatars.enabled";

  function createSquareCommentAvatarsModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      await storage.set(ENABLED_KEY, legacy?.squareComments !== false);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        #author-thumbnail yt-img-shadow,
        ytd-creator-heart-renderer yt-img-shadow,
        #creator-thumbnail yt-img-shadow {
          border-radius: 0 !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      document.getElementById(STYLE_ID)?.remove();
      style = null;
    }

    return {
      id: "square-comment-avatars",
      label: "Yorum Avatarlarını Kare Yap",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.54",
      description: "Yorumlardaki ve içerik üreticisi kalp alanlarındaki avatarları kare biçimde gösterir.",
      details: "Eski YouTube Arayüzü modülünden bağımsız çalışır. Kapatıldığında yalnızca kendi stilini kaldırır; sayfayı yenilemez.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createSquareCommentAvatarsModule = createSquareCommentAvatarsModule;
})();
