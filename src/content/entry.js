(() => {
  "use strict";
  if (globalThis.__YTMH_INITIALIZED__) return;
  globalThis.__YTMH_INITIALIZED__ = true;
  const storage = globalThis.YTMH.storage;
  const modules = [
    globalThis.YTMH.createPlaybackSpeedModule(storage),
    globalThis.YTMH.createSubscribedChannelModule(storage),
    globalThis.YTMH.createSubscriptionsOnlyModule(storage),
    globalThis.YTMH.createHideMembersOnlyModule(),
    globalThis.YTMH.createCompactWatchLayoutModule(),
    globalThis.YTMH.createPremiumStyleLogoModule(),
    globalThis.YTMH.createRainbowThemeModule(),
    globalThis.YTMH.createDisablePictureInPictureModule(),
    globalThis.YTMH.createYouTubeLanguageModule(storage),
    globalThis.YTMH.createYouTubeRegionModule(storage),
    globalThis.YTMH.createViewerModeModule()
  ];
  const manager = new globalThis.YTMH.ModuleManager(modules, storage);
  async function boot() {
    await manager.restore();
    const panel = globalThis.YTMH.createPanel(manager.list(), (id, enabled) =>
      manager.setEnabled(id, enabled), storage,
      (id, key, value) => manager.configure(id, key, value),
      "0.1.0-dev.12"
    );
    for (const module of manager.list()) panel.setModuleState(module.id, module.enabled);
    manager.onChange(({ id, enabled, error }) => panel.setModuleState(id, enabled, error));
    const extensionApi = globalThis.browser || globalThis.chrome;
    extensionApi?.runtime?.onMessage?.addListener(message => {
      if (message?.type === "YTMH_TOGGLE_PANEL") panel.toggle();
    });
    document.addEventListener("keydown", event => {
      if (event.ctrlKey && event.altKey && !event.shiftKey && !event.metaKey &&
          event.code === "KeyY" && !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) {
        event.preventDefault();
        event.stopPropagation();
        panel.toggle();
      }
    }, true);
  }
  boot().catch(error => console.error("[YTMH] bootstrap failed:", error));
})();
