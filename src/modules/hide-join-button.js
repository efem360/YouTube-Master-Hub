(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-join-button-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.hide-join-button.enabled";

  function createHideJoinButtonModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      await storage.set(ENABLED_KEY, legacy?.hideJoinButton === true);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        #sponsor-button.ytd-video-owner-renderer {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      document.getElementById(STYLE_ID)?.remove();
      style = null;
    }

    return {
      id: "hide-join-button",
      label: "Katıl Düğmesini Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.54",
      description: "Kanal üyeliği için kullanılan Katıl düğmesini YouTube arayüzünden gizler.",
      details: "Eski YouTube Arayüzü modülünden bağımsız çalışır. Kapatıldığında yalnızca kendi stilini kaldırır; sayfayı yenilemez.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideJoinButtonModule = createHideJoinButtonModule;
})();
