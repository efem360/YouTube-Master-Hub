(() => {
  "use strict";
  if (globalThis.__YTMH_INITIALIZED__) return;
  globalThis.__YTMH_INITIALIZED__ = true;
  const BUILD_VERSION = "0.1.0-dev.18";
  const storage = globalThis.YTMH.storage;
  const modules = [
    globalThis.YTMH.createPlaybackSpeedModule(storage),
    globalThis.YTMH.createSubscriptionsSettingsModule(storage),
    globalThis.YTMH.createSubscribedChannelModule(storage),
    globalThis.YTMH.createSubscriptionsOnlyModule(storage),
    globalThis.YTMH.createHideMembersOnlyModule(),
    globalThis.YTMH.createCompactWatchLayoutModule(),
    globalThis.YTMH.createPremiumStyleLogoModule(),
    globalThis.YTMH.createRainbowThemeModule(),
    globalThis.YTMH.createDisablePictureInPictureModule(),
    globalThis.YTMH.createYouTubeLanguageModule(storage),
    globalThis.YTMH.createYouTubeRegionModule(storage),
    globalThis.YTMH.createViewerModeModule(),
    globalThis.YTMH.createHideCommentsModule(),
    globalThis.YTMH.createHideMastheadModule(),
    globalThis.YTMH.createShortsAutoSkipModule(storage),
    globalThis.YTMH.createAutoLikeAtProgressModule(storage),
    globalThis.YTMH.createHideShortsModule(),
    globalThis.YTMH.createCommentsSideModule(),
    globalThis.YTMH.createHideCommunityPostsModule(),
    globalThis.YTMH.createHideFeedAdsModule()
  ];
  // Kırmızı işaret yalnızca bu sürümde ilk kez eklenen özelliklerde görünür.
  for (const module of modules) module.isNew = module.introducedInVersion === BUILD_VERSION;
  const manager = new globalThis.YTMH.ModuleManager(modules, storage);
  async function boot() {
    await manager.restore();
    const panel = globalThis.YTMH.createPanel(manager.list(), (id, enabled) =>
      manager.setEnabled(id, enabled), storage,
      (id, key, value) => manager.configure(id, key, value),
      BUILD_VERSION
    );
    for (const module of manager.list()) panel.setModuleState(module.id, module.enabled);
    manager.onChange(({ id, enabled, error }) => panel.setModuleState(id, enabled, error));
    document.addEventListener("ytmh-subscriptions-state", event => {
      panel.setPrerequisiteState(event.detail?.enabled === true, event.detail?.ready === true);
    });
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
