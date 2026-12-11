(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-download-button-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.hide-download-button.enabled";

  function createHideDownloadButtonModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      await storage.set(ENABLED_KEY, legacy?.hideDownload === true);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        #above-the-fold ytd-download-button-renderer,
        ytd-menu-service-item-download-renderer {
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
      id: "hide-download-button",
      label: "İndir Düğmesini Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.54",
      description: "Video sayfasındaki işlem menüsünde bulunan İndir seçeneğini ve video üzerindeki İndir düğmesini gizler.",
      details: "Video menüsünü açtığında görünen İndir seçeneğini de kaldırır.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideDownloadButtonModule = createHideDownloadButtonModule;
})();
