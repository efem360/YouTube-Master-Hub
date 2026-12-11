(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-dislike-button-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.hide-dislike-button.enabled";

  function createHideDislikeButtonModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      await storage.set(ENABLED_KEY, legacy?.hideDislikes === true);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        segmented-like-dislike-button-view-model dislike-button-view-model {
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
      id: "hide-dislike-button",
      label: "Beğenmeme Düğmesini Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.54",
      description: "YouTube video sayfasındaki beğenmeme düğmesini gizler.",
      details: "Eski YouTube Arayüzü modülünden bağımsız çalışır. Kapatıldığında yalnızca kendi stilini kaldırır; sayfayı yenilemez.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideDislikeButtonModule = createHideDislikeButtonModule;
})();
