(() => {
  "use strict";

  const STYLE_ID = "ytmh-square-search-avatars-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.square-search-avatars.enabled";

  function createSquareSearchAvatarsModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      await storage.set(ENABLED_KEY, legacy?.squareSearch !== false);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        yt-img-shadow.ytd-video-renderer {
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
      id: "square-search-avatars",
      label: "Arama Avatarlarını Kare Yap",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.54",
      description: "Arama sonuçlarındaki kanal avatarlarını kare biçimde gösterir.",
      details: "Eski YouTube Arayüzü modülünden bağımsız çalışır. Kapatıldığında yalnızca kendi stilini kaldırır; sayfayı yenilemez.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createSquareSearchAvatarsModule = createSquareSearchAvatarsModule;
})();
