(() => {
  "use strict";
  if (globalThis.__YTMH_INITIALIZED__) return;
  globalThis.__YTMH_INITIALIZED__ = true;
  const BUILD_VERSION = "0.1.0-dev.42";
  const storage = globalThis.YTMH.storage;
  const extensionApi = globalThis.browser || globalThis.chrome;
  let panel = null;
  let manager = null;
  let hubActive = true;
  const diagnosticsTabToken = (() => {
    try {
      const key = "ytmh-diagnostics-tab-token";
      let token = sessionStorage.getItem(key);
      if (!token) {
        token = globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + Math.random().toString(36).slice(2));
        sessionStorage.setItem(key, token);
      }
      return token;
    } catch {
      return globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + Math.random().toString(36).slice(2));
    }
  })();

  // Register before YouTube's page scripts. Closed Shadow DOM retargets keyboard
  // events to the host, so the page sees them as keystrokes on a DIV and triggers
  // player shortcuts. Forward keydown into the focused panel control, then stop
  // the original event before it reaches YouTube's listeners.
  const isolatePanelKeyboard = event => {
    if (!event.isTrusted) return;
    const path = event.composedPath?.() || [];
    if (event.target?.id !== "ytmh-panel-host" &&
        !path.some(node => node?.id === "ytmh-panel-host")) return;
    if (event.type === "keydown") panel?.handleKeydown?.(event);
    event.stopImmediatePropagation();
  };
  for (const type of ["keydown", "keyup", "keypress"]) {
    window.addEventListener(type, isolatePanelKeyboard, true);
  }

  function notifyToolbarState(visible = false) {
    try {
      const runtime = extensionApi?.runtime;
      if (!runtime?.id || typeof runtime.sendMessage !== "function") return;
      const result = runtime.sendMessage({
        type: "YTMH_PANEL_STATE",
        active: hubActive,
        visible: Boolean(visible)
      });
      result?.catch?.(() => {});
    } catch {}
  }

  async function applyHubState(nextActive) {
    const next = Boolean(nextActive);
    if (next === hubActive) return;
    if (next) {
      hubActive = true;
      try {
        await storage.set("panel.active", true);
        await manager.resume();
      } catch (error) {
        hubActive = false;
        try { await storage.set("panel.active", false); } catch {}
        throw error;
      }
    } else {
      await manager.suspend();
      hubActive = false;
      try {
        await storage.set("panel.active", false);
      } catch (error) {
        hubActive = true;
        await manager.resume();
        throw error;
      }
    }
    panel?.setActive(hubActive);
    notifyToolbarState(panel?.isVisible() === true);
  }

  extensionApi?.runtime?.onMessage?.addListener((message, sender, sendResponse) => {
    if (message?.type === "YTMH_GET_PANEL_STATE") {
      sendResponse?.({ active: hubActive, visible: panel?.isVisible() === true });
      return false;
    }
    if (message?.type === "YTMH_TOGGLE_PANEL") panel?.toggle();
  });

  async function boot() {
    if (document.readyState === "loading") {
      await new Promise(resolve => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
    }
    hubActive = await storage.get("panel.active", true) !== false;
    let settingsSourceVersion = await storage.get("panel.settingsSourceVersion", "0.1.0-dev.37");
    let importBadgePending = await storage.get("panel.importBadgePending", false) === true;
    let importBadgeOpened = await storage.get("panel.importBadgeOpened", false) === true;
    let importBadgeSource = await storage.get("panel.importBadgeSource", "") === "backup-import-v1";
    // Earlier dev builds also raised this flag during ordinary version upgrades.
    // Only a marker written by the explicit import flow is trusted from now on.
    if (importBadgePending && !importBadgeSource) {
      importBadgePending = false;
      importBadgeOpened = false;
      await storage.set("panel.importBadgePending", false);
      await storage.set("panel.importBadgeOpened", false);
    }
    let badgeStateWrite = Promise.resolve();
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
      globalThis.YTMH.createHideCommentsModule(storage),
      globalThis.YTMH.createHideMastheadModule(),
      globalThis.YTMH.createShortsAutoSkipModule(storage),
      globalThis.YTMH.createAutoLikeAtProgressModule(storage),
      globalThis.YTMH.createHideShortsModule(),
      globalThis.YTMH.createCommentsSideModule(storage),
      globalThis.YTMH.createTabbedWatchLayoutModule(storage),
      globalThis.YTMH.createCustomWallpaperModule(storage),
      globalThis.YTMH.createBlacklistManagerModule(storage),
      globalThis.YTMH.createReturnDislikeDisplayModule(),
      globalThis.YTMH.createSponsorBlockModule(storage),
      globalThis.YTMH.createDeArrowModule(storage),
      globalThis.YTMH.createAntiTranslateModule(storage),
      globalThis.YTMH.createHideCommunityPostsModule(),
      globalThis.YTMH.createHideFeedAdsModule(storage)
    ];
    const compareVersions = (left, right) => {
      const parse = value => {
        const match = String(value || "0").match(/^(\d+(?:\.\d+)*)(?:-dev\.(\d+))?$/);
        if (!match) return [0, 0, 0, 0];
        return [...match[1].split(".").map(Number), match[2] == null ? Number.MAX_SAFE_INTEGER : Number(match[2])];
      };
      const a = parse(left), b = parse(right);
      for (let i = 0; i < 4; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0);
      return 0;
    };
    for (const module of modules) {
      module.isNew = importBadgePending === true && (
        (Boolean(module.introducedInVersion) && compareVersions(module.introducedInVersion, settingsSourceVersion) > 0) ||
        (Boolean(module.highlightedInVersion) && compareVersions(module.highlightedInVersion, settingsSourceVersion) > 0)
      );
      for (const setting of module.settings || []) {
        setting.isNew = importBadgePending === true &&
          Boolean(setting.introducedInVersion) &&
          compareVersions(setting.introducedInVersion, settingsSourceVersion) > 0;
      }
    }
    const handlePanelVisibility = visible => {
      notifyToolbarState(visible);
      if (!importBadgePending) return;
      if (visible && !importBadgeOpened) {
        importBadgeOpened = true;
        badgeStateWrite = badgeStateWrite
          .then(() => storage.set("panel.importBadgeOpened", true))
          .catch(() => {});
      } else if (!visible && importBadgeOpened) {
        importBadgePending = false;
        importBadgeOpened = false;
        panel?.clearImportBadges?.();
        badgeStateWrite = badgeStateWrite
          .then(async () => {
            await storage.set("panel.importBadgePending", false);
            await storage.set("panel.importBadgeOpened", false);
            await storage.set("panel.importBadgeSource", false);
            await storage.set("panel.settingsSourceVersion", BUILD_VERSION);
          })
          .catch(() => {});
      }
    };
    manager = new globalThis.YTMH.ModuleManager(modules, storage);
    await manager.restore({ start: hubActive });

    panel = globalThis.YTMH.createPanel(
      manager.list(),
      (id, enabled) => manager.setEnabled(id, enabled),
      storage,
      async (id, key, value) => {
        await manager.configure(id, key, value);
        panel?.updateModules?.(manager.list());
      },
      BUILD_VERSION,
      applyHubState,
      hubActive,
      handlePanelVisibility
    );
    for (const module of manager.list()) panel.setModuleState(module.id, module.enabled);
    panel.setActive(hubActive);
    manager.onChange(({ id, enabled, error }) => panel.setModuleState(id, enabled, error));
    document.addEventListener("ytmh-subscriptions-state", event => {
      panel.setPrerequisiteState(event.detail?.enabled === true, event.detail?.ready === true);
    });

    extensionApi?.storage?.onChanged?.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const probe = changes["diagnostics.syncProbe"]?.newValue;
      if (probe && typeof probe.id === "string" && Number.isFinite(probe.startedAt)) {
        storage.set("diagnostics.syncAck." + diagnosticsTabToken, {
          id: probe.id,
          receivedAt: Date.now()
        }).catch(() => {});
      }
      if (changes["panel.active"]) {
        const next = changes["panel.active"].newValue !== false;
        if (next !== hubActive) {
          applyHubState(next).catch(error => console.error("[YTMH] external active-state change failed:", error));
        }
      }

      panel?.syncStorageChanges?.(changes);

      if (changes["panel.settingsSourceVersion"] || changes["panel.importBadgePending"] ||
          changes["panel.importBadgeOpened"] || changes["panel.importBadgeSource"]) {
        if (changes["panel.settingsSourceVersion"]) {
          settingsSourceVersion = typeof changes["panel.settingsSourceVersion"].newValue === "string"
            ? changes["panel.settingsSourceVersion"].newValue : BUILD_VERSION;
        }
        if (changes["panel.importBadgePending"]) {
          importBadgePending = changes["panel.importBadgePending"].newValue === true;
        }
        if (changes["panel.importBadgeOpened"]) {
          importBadgeOpened = changes["panel.importBadgeOpened"].newValue === true;
        }
        if (changes["panel.importBadgeSource"]) {
          importBadgeSource = changes["panel.importBadgeSource"].newValue === "backup-import-v1";
        }
        importBadgePending = importBadgePending && importBadgeSource;
        for (const module of modules) {
          module.isNew = importBadgePending && (
            (Boolean(module.introducedInVersion) && compareVersions(module.introducedInVersion, settingsSourceVersion) > 0) ||
            (Boolean(module.highlightedInVersion) && compareVersions(module.highlightedInVersion, settingsSourceVersion) > 0)
          );
          for (const setting of module.settings || []) {
            setting.isNew = importBadgePending &&
              Boolean(setting.introducedInVersion) &&
              compareVersions(setting.introducedInVersion, settingsSourceVersion) > 0;
          }
        }
        panel?.updateModules?.(manager.list());
        if (importBadgePending && panel?.isVisible() && !importBadgeOpened) {
          importBadgeOpened = true;
          badgeStateWrite = badgeStateWrite
            .then(() => storage.set("panel.importBadgeOpened", true))
            .catch(() => {});
        }
      }

      if (manager && typeof manager.syncExternalChanges === "function") {
        manager.syncExternalChanges(changes).then(() => {
          panel?.updateModules?.(manager.list());
        }).catch(error => console.error("[YTMH] cross-tab settings synchronization failed:", error));
      }
    });

    document.addEventListener("keydown", event => {
      if (event.ctrlKey && event.altKey && !event.shiftKey && !event.metaKey &&
          event.code === "KeyY" && !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "") &&
          !event.composedPath?.().some(node => node?.id === "ytmh-panel-host")) {
        event.preventDefault();
        event.stopPropagation();
        panel.toggle();
      }
    }, true);
    notifyToolbarState(false);
  }
  boot().catch(error => console.error("[YTMH] bootstrap failed:", error));
})();