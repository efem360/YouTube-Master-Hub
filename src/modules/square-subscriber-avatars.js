(() => {
  "use strict";

  const STYLE_ID = "ytmh-square-subscriber-avatars-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.square-subscriber-avatars.enabled";

  function createSquareSubscriberAvatarsModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      // The upstream Redux default was enabled; preserve it on fresh installs too.
      await storage.set(ENABLED_KEY, legacy?.squareSubs !== false);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        yt-img-shadow.ytd-guide-entry-renderer {
          border-radius: 0% !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      document.getElementById(STYLE_ID)?.remove();
      style = null;
    }

    return {
      id: "square-subscriber-avatars",
      label: "Abone Olduklarının Avatarını Kare Yap",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.54",
      description: "Abone olduğun kanalların avatarlarını abonelik listesinde kare biçimde gösterir.",
      details: "Abone olduğun kanalların avatarlarını abonelik listesinde kare biçimde gösterir.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createSquareSubscriberAvatarsModule = createSquareSubscriberAvatarsModule;
})();
