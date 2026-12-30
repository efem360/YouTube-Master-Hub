(() => {
  "use strict";
  if (globalThis.__YTMH_INITIALIZED__) return;
  globalThis.__YTMH_INITIALIZED__ = true;
  const BUILD_VERSION = "0.1.2-dev.41";
  globalThis.YTMH.version = BUILD_VERSION;
  const storage = globalThis.YTMH.storage;
  const extensionApi = globalThis.browser || globalThis.chrome;
  let panel = null;
  let manager = null;
  let pendingPanelToggle = false;
  let lastToggleRequestId = null;
  let hubActive = true;
  const diagnosticsTabToken = globalThis.crypto?.randomUUID?.() ||
    (Date.now().toString(36) + Math.random().toString(36).slice(2));

  const isPanelShortcut = event =>
    event.ctrlKey && event.altKey && !event.shiftKey && !event.metaKey &&
    event.code === "KeyY" && !event.isComposing && !event.getModifierState?.("AltGraph");
  const isEditableShortcutTarget = event => {
    const path = event.composedPath?.() || [];
    return [event.target, ...path].some(node => node?.isContentEditable === true ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(node?.tagName || ""));
  };

  // Register before YouTube's page scripts. Closed Shadow DOM retargets keyboard
  // events to the host, so the page sees them as keystrokes on a DIV and triggers
  // player shortcuts. Forward keydown into the focused panel control, then stop
  // the original event before it reaches YouTube's listeners.
  const isolatePanelKeyboard = event => {
    if (!event.isTrusted) return;
    const path = event.composedPath?.() || [];
    if (event.target?.id !== "ytmh-panel-host" &&
        !path.some(node => node?.id === "ytmh-panel-host")) return;
    if (event.type === "keydown") {
      // Opening the panel focuses an internal control. The same reserved
      // chord must close it even when the document listener cannot see it.
      if (isPanelShortcut(event)) {
        event.preventDefault();
        if (!event.repeat) panel?.toggle();
      } else panel?.handleKeydown?.(event);
    }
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
        visible: Boolean(visible),
        tabToken: diagnosticsTabToken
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
      sendResponse?.({ active: hubActive, visible: panel?.isVisible() === true, ready: Boolean(panel), tabToken: diagnosticsTabToken });
      return false;
    }
    if (message?.type === "YTMH_TOGGLE_PANEL") {
      const requestId = typeof message.requestId === "string" ? message.requestId : null;
      if (requestId && requestId === lastToggleRequestId) {
        sendResponse?.({ ok: true, duplicate: true, visible: panel?.isVisible() === true });
        return false;
      }
      if (requestId) lastToggleRequestId = requestId;
      if (panel) {
        panel.toggle();
        sendResponse?.({ ok: true, visible: panel.isVisible() });
      } else {
        pendingPanelToggle = !pendingPanelToggle;
        sendResponse?.({ queued: true, ready: false });
      }
      return false;
    }
  });

  async function boot() {
    if (document.readyState === "loading") {
      await new Promise(resolve => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
    }
    hubActive = await storage.get("panel.active", true) !== false;
    const modules = [
      globalThis.YTMH.createPlaybackSpeedModule(storage),
      globalThis.YTMH.createSubscriptionsSettingsModule(storage),
      globalThis.YTMH.createSubscribedChannelModule(storage),
      globalThis.YTMH.createSubscriptionsOnlyModule(storage),
      globalThis.YTMH.createHideMembersOnlyModule(),
      globalThis.YTMH.createCompactWatchLayoutModule(),
      globalThis.YTMH.createYouTubeLogoStyleModule(storage),
      globalThis.YTMH.createRainbowThemeModule(),
      globalThis.YTMH.createDisablePictureInPictureModule(),
      globalThis.YTMH.createYouTubeLanguageModule(storage),
      globalThis.YTMH.createYouTubeRegionModule(storage),
      globalThis.YTMH.createHideJoinButtonModule(storage),
      globalThis.YTMH.createSquareSubscriberAvatarsModule(storage),
      globalThis.YTMH.createSquareOwnAvatarModule(storage),
      globalThis.YTMH.createSquareSearchAvatarsModule(storage),
      globalThis.YTMH.createSquareCommentAvatarsModule(storage),
      globalThis.YTMH.createCommentChannelNamesModule(),
      globalThis.YTMH.createHideDislikeButtonModule(storage),
      globalThis.YTMH.createHideDownloadButtonModule(storage),
      globalThis.YTMH.createHideVoiceSearchModule(storage),
      globalThis.YTMH.createLegacyUploadIconModule(storage),
      globalThis.YTMH.createLegacyCommentViewModule(storage),
      globalThis.YTMH.createYouTubeReduxModule(storage),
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
    async function refreshImportBadges() {
      const [importedVersion, importBadgeRelease] = await Promise.all([
        storage.get("panel.settingsSourceVersion", null),
        storage.get("panel.importBadgeRelease", null)
      ]);
      const compareVersions = globalThis.YTMH.compareVersions;
      const hasImportDifference = importBadgeRelease === BUILD_VERSION &&
        compareVersions(importedVersion, BUILD_VERSION) === -1;
      const isCurrentRelease = value => typeof value === "string" && value === BUILD_VERSION;
      const wasAddedAfterBackup = value => {
        const fromCurrent = compareVersions(value, BUILD_VERSION);
        return compareVersions(value, importedVersion) === 1 && (fromCurrent === -1 || fromCurrent === 0);
      };
      for (const module of modules) {
        module.isNew = isCurrentRelease(module.introducedInVersion) ||
          isCurrentRelease(module.highlightedInVersion);
        if (hasImportDifference) module.isNew = wasAddedAfterBackup(module.introducedInVersion);
        for (const setting of module.settings || []) {
          setting.isNew = module.isNew ||
            isCurrentRelease(setting.introducedInVersion) ||
            isCurrentRelease(setting.highlightedInVersion);
          if (hasImportDifference) {
            setting.isNew = module.isNew || wasAddedAfterBackup(setting.introducedInVersion);
          }
        }
      }
    }
    await refreshImportBadges();
    const handlePanelVisibility = visible => notifyToolbarState(visible);
    manager = new globalThis.YTMH.ModuleManager(modules, storage);
    await manager.restore({ start: hubActive });

    panel = globalThis.YTMH.createPanel(
      manager.list(),
      (id, enabled) => manager.setEnabled(id, enabled),
      storage,
      async (id, key, value) => {
        const result = await manager.configure(id, key, value);
        panel?.updateModules?.(manager.list());
        return result;
      },
      BUILD_VERSION,
      applyHubState,
      hubActive,
      handlePanelVisibility
    );
    for (const module of manager.list()) panel.setModuleState(module.id, module.enabled);
    panel.setActive(hubActive);
    if (pendingPanelToggle) {
      pendingPanelToggle = false;
      panel.toggle();
    }
    manager.onChange(({ id, enabled, error }) => panel.setModuleState(id, enabled, error));
    document.addEventListener("ytmh-subscriptions-state", event => {
      panel.setPrerequisiteState(event.detail?.enabled === true, event.detail?.ready === true);
    });

    extensionApi?.storage?.onChanged?.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const probe = changes["diagnostics.syncProbe"]?.newValue;
      if (changes["panel.active"]) {
        const next = changes["panel.active"].newValue !== false;
        if (next !== hubActive) {
          applyHubState(next).catch(error => console.error("[YTMH] external active-state change failed:", error));
        }
      }

      panel?.syncStorageChanges?.(changes);

      const toggleRequest = changes["panel.toggleRequest"]?.newValue;
      if (toggleRequest && typeof toggleRequest.id === "string" &&
          toggleRequest.id !== lastToggleRequestId && toggleRequest.tabToken === diagnosticsTabToken) {
        lastToggleRequestId = toggleRequest.id;
        if (panel) panel.toggle();
        else pendingPanelToggle = !pendingPanelToggle;
      }

      if (manager && typeof manager.syncExternalChanges === "function") {
        manager.syncExternalChanges(changes).then(async () => {
          if (changes["panel.settingsSourceVersion"] || changes["panel.importBadgeRelease"]) {
            await refreshImportBadges();
          }
          panel?.updateModules?.(manager.list());
          if (probe && typeof probe.id === "string" && Number.isFinite(probe.startedAt)) {
            await storage.set("diagnostics.syncAck." + diagnosticsTabToken, {
              id: probe.id,
              receivedAt: Date.now()
            });
          }
        }).catch(error => console.error("[YTMH] cross-tab settings synchronization failed:", error));
      } else if (probe && typeof probe.id === "string" && Number.isFinite(probe.startedAt)) {
        storage.set("diagnostics.syncAck." + diagnosticsTabToken, {
          id: probe.id,
          receivedAt: Date.now()
        }).catch(() => {});
      }
    });

    document.addEventListener("keydown", event => {
      if (isPanelShortcut(event) && !isEditableShortcutTarget(event) &&
          !event.composedPath?.().some(node => node?.id === "ytmh-panel-host")) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) panel.toggle();
      }
    }, true);
    // A toolbar click can be queued before the panel is constructed. Its
    // actual visibility must survive the final bootstrap state report.
    notifyToolbarState(panel.isVisible());
  }
  boot().catch(error => console.error("[YTMH] bootstrap failed:", error));
})();