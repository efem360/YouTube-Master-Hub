(() => {
  "use strict";

  const STYLE_ID = "ytmh-square-own-avatar-style";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const ENABLED_KEY = "module.square-own-avatar.enabled";

  function createSquareOwnAvatarModule(storage) {
    let style = null;

    async function loadSettings() {
      const current = await storage.get(ENABLED_KEY, null);
      if (current !== null && current !== undefined) return;
      const legacy = await storage.get(LEGACY_SETTINGS_KEY, {});
      await storage.set(ENABLED_KEY, legacy?.squareAvatar !== false);
    }

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        #masthead #avatar-btn > yt-img-shadow,
        ytd-popup-container #header yt-img-shadow#avatar {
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
      id: "square-own-avatar",
      label: "Kendi Avatarını Kare Yap",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.54",
      description: "YouTube üst çubuğunda ve hesap menüsünde kendi profil avatarını kare biçimde gösterir.",
      details: "YouTube üst çubuğunda ve hesap menüsünde kendi profil avatarını kare biçimde gösterir.",
      defaultEnabled: false,
      storageKeys: [LEGACY_SETTINGS_KEY],
      loadSettings,
      start,
      stop
    };
  }

  globalThis.YTMH.createSquareOwnAvatarModule = createSquareOwnAvatarModule;
})();
