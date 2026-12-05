(() => {
  "use strict";
  if (globalThis.__YTMH_INITIALIZED__) return;
  globalThis.__YTMH_INITIALIZED__ = true;
  const BUILD_VERSION = "0.1.0-dev.18";
  const storage = globalThis.YTMH.storage;
  const extensionApi = globalThis.browser || globalThis.chrome;
  let panel = null;

  // Pasif modda yalnızca uzantı araç çubuğundan yeniden etkinleştirme mesajı dinlenir.
  extensionApi?.runtime?.onMessage?.addListener(message => {
    if (message?.type !== "YTMH_TOGGLE_PANEL") return;
    (async () => {
      const active = await storage.get("panel.active", true);
      if (active === false) {
        await storage.set("panel.active", true);
        location.reload();
        return;
      }
      panel?.toggle();
    })().catch(error => console.error("[YTMH] panel action failed:", error));
  });

  async function boot() {
    const active = await storage.get("panel.active", true);
    if (active === false) return;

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
    for (const module of modules) module.isNew = module.introducedInVersion === BUILD_VERSION;
    const manager = new globalThis.YTMH.ModuleManager(modules, storage);
    await manager.restore();

    panel = globalThis.YTMH.createPanel(
      manager.list(),
      (id, enabled) => manager.setEnabled(id, enabled),
      storage,
      (id, key, value) => manager.configure(id, key, value),
      BUILD_VERSION,
      async () => {
        await storage.set("panel.active", false);
        location.reload();
      }
    );
    for (const module of manager.list()) panel.setModuleState(module.id, module.enabled);
    manager.onChange(({ id, enabled, error }) => panel.setModuleState(id, enabled, error));
    document.addEventListener("ytmh-subscriptions-state", event => {
      panel.setPrerequisiteState(event.detail?.enabled === true, event.detail?.ready === true);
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