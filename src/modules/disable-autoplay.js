(() => {
  "use strict";

  const AUTOPLAY_ACK_TIMEOUT = 1000;
  const PREVIEW_STYLE_ID = "ytmh-disable-autoplay-preview-style";

  function createDisableAutoplayModule() {
    let observer = null;
    let navigationHandler = null;
    let pageDataHandler = null;
    let popupHandler = null;
    let timer = null;
    let enabled = false;
    let discoveryObserver = null;
    let playlistManager = null;
    let previousAutoAdvance = null;
    let playerAutoplayButton = null;
    let playerAutoplayChanged = false;
    let internalAutoplayClick = false;
    let pendingAutoplay = null;
    let confirmedAutoplay = null;
    const watchedShorts = new Map();
    let guardedPreview = null;
    let previewGuard = null;
    const previewStyle = document.createElement("style");
    previewStyle.id = PREVIEW_STYLE_ID;
    previewStyle.textContent = "#video-preview{display:none!important}";

    function findPlayerAutoplayButton() {
      return document.querySelector(
        "#autoplay-button button, button.ytp-autonav-toggle-button, .ytp-autonav-toggle-button"
      ) || document.querySelector("#autoplay-button")?.querySelector("button") || null;
    }

    function readPlayerAutoplay(button) {
      const value = button?.getAttribute("aria-checked") ?? button?.getAttribute("aria-pressed");
      return value === "true" ? true : value === "false" ? false : null;
    }

    function onPlayerAutoplayClick() {
      // Physical or other user-facing controls may explicitly choose a state.
      // Do not restore over that choice when the module is disabled.
      if (!internalAutoplayClick) {
        cancelPlayerAutoplayAck();
        clearConfirmedPlayerAutoplay();
        if (!enabled) releasePlayerAutoplay();
      }
    }

    function cancelPlayerAutoplayAck() {
      if (!pendingAutoplay) return;
      pendingAutoplay.observer.disconnect();
      clearTimeout(pendingAutoplay.timer);
      if (pendingAutoplay.cleanupNavigation) {
        document.removeEventListener("yt-navigate-finish", pendingAutoplay.cleanupNavigation);
      }
      pendingAutoplay = null;
    }

    function currentAutoplayButton(button) {
      return button?.isConnected && button === playerAutoplayButton &&
        findPlayerAutoplayButton() === button;
    }

    function clearConfirmedPlayerAutoplay() {
      confirmedAutoplay?.observer.disconnect();
      confirmedAutoplay = null;
      playerAutoplayChanged = false;
    }

    function validPlayerAutoplayHistory(button, records, accept) {
      const values = {
        "aria-checked": button.getAttribute("aria-checked"),
        "aria-pressed": button.getAttribute("aria-pressed")
      };
      const state = () => values["aria-checked"] ?? values["aria-pressed"];
      if (!accept(state())) return false;
      // Review old values too: native hydration may pass through an unknown or
      // on state and finish at false within one task, including while detached.
      for (const record of [...records].reverse()) {
        if (record.type !== "attributes" || !Object.hasOwn(values, record.attributeName)) continue;
        values[record.attributeName] = record.oldValue;
        if (!accept(state())) return false;
      }
      return true;
    }

    function checkConfirmedPlayerAutoplay(entry, records = []) {
      if (!entry || confirmedAutoplay !== entry) return false;
      const valid = entry.route === (globalThis.location?.href || "") &&
        validPlayerAutoplayHistory(entry.button,
          [...records, ...(entry.observer.takeRecords?.() || [])], value => value === "false");
      if (!valid) clearConfirmedPlayerAutoplay();
      return valid;
    }

    function confirmPlayerAutoplay(button) {
      clearConfirmedPlayerAutoplay();
      if (!currentAutoplayButton(button) || readPlayerAutoplay(button) !== false) return;
      const entry = { button, route: globalThis.location?.href || "", observer: null };
      confirmedAutoplay = entry;
      playerAutoplayChanged = true;
      // Observe only the owned native button's state, even during temporary
      // same-route reparenting. No broad DOM observer or polling is needed.
      entry.observer = new MutationObserver(records => checkConfirmedPlayerAutoplay(entry, records));
      entry.observer.observe(button, { attributes: true, attributeOldValue: true,
        attributeFilter: ["aria-checked", "aria-pressed"] });
    }

    function checkPlayerAutoplayAck(entry, records = []) {
      if (pendingAutoplay !== entry) return;
      // Drain queued direct removals before a synchronous stop/ack as well:
      // the same node could already have been detached and reused in this task.
      const mutations = [...records, ...(entry.observer.takeRecords?.() || [])];
      const detached = mutations.some(record =>
        record.type === "childList" && Array.from(record.removedNodes).some(node =>
          node === entry.button || node.contains?.(entry.button)));
      if (detached || !currentAutoplayButton(entry.button) || entry.route !== (globalThis.location?.href || "") ||
          !validPlayerAutoplayHistory(entry.button, mutations, value => value === "true" || value === "false")) {
        cancelPlayerAutoplayAck();
        clearConfirmedPlayerAutoplay();
        if (!enabled) releasePlayerAutoplay();
        return;
      }
      if (readPlayerAutoplay(entry.button) !== (entry.kind === "restore")) return;
      const { cleanup, button, kind } = entry;
      cancelPlayerAutoplayAck();
      if (kind === "restore") {
        // A restarted module may be waiting for the already-dispatched undo.
        // Reconcile only its observed true acknowledgement on this same control.
        if (enabled) disablePlayerAutoplay();
        else releasePlayerAutoplay();
      } else if (cleanup && !enabled) {
        // Stop raced an already-dispatched native toggle. A bounded, same-
        // control acknowledgement permits undo; never click a new/unknown button.
        restorePlayerAutoplay(button);
      } else if (enabled) confirmPlayerAutoplay(button);
    }

    function watchCleanupNavigation(entry) {
      if (entry.cleanupNavigation) return;
      entry.cleanupNavigation = () => {
        if (pendingAutoplay === entry && !enabled) releasePlayerAutoplay();
      };
      document.addEventListener("yt-navigate-finish", entry.cleanupNavigation);
    }

    function awaitPlayerAutoplayAck(button, kind = "disable") {
      cancelPlayerAutoplayAck();
      const entry = { button, kind, route: globalThis.location?.href || "", cleanup: false,
        cleanupNavigation: null, observer: null, timer: null };
      pendingAutoplay = entry;
      entry.observer = new MutationObserver(records => checkPlayerAutoplayAck(entry, records));
      entry.observer.observe(button, { attributes: true, attributeOldValue: true, attributeFilter: ["aria-checked", "aria-pressed"] });
      for (let parent = button.parentNode; parent; parent = parent.parentNode) {
        entry.observer.observe(parent, { childList: true });
      }
      entry.timer = setTimeout(() => {
        if (pendingAutoplay !== entry) return;
        checkPlayerAutoplayAck(entry);
        if (pendingAutoplay !== entry) return;
        cancelPlayerAutoplayAck();
        if (!enabled) releasePlayerAutoplay();
      }, AUTOPLAY_ACK_TIMEOUT);
      if (!enabled) watchCleanupNavigation(entry);
      checkPlayerAutoplayAck(entry);
    }

    function restorePlayerAutoplay(button) {
      if (!currentAutoplayButton(button) || readPlayerAutoplay(button) !== false) {
        releasePlayerAutoplay();
        return;
      }
      clearConfirmedPlayerAutoplay();
      internalAutoplayClick = true;
      try {
        button.click();
        if (currentAutoplayButton(button) && readPlayerAutoplay(button) === false) {
          awaitPlayerAutoplayAck(button, "restore");
        } else releasePlayerAutoplay();
      } catch (error) { releasePlayerAutoplay(); throw error; }
      finally { internalAutoplayClick = false; }
    }

    function releasePlayerAutoplay() {
      cancelPlayerAutoplayAck();
      playerAutoplayButton?.removeEventListener("click", onPlayerAutoplayClick, true);
      playerAutoplayButton = null;
      clearConfirmedPlayerAutoplay();
    }

    function disablePlayerAutoplay() {
      const button = findPlayerAutoplayButton();
      if (button !== playerAutoplayButton) {
        releasePlayerAutoplay();
        if (button) {
          playerAutoplayButton = button;
          button.addEventListener("click", onPlayerAutoplayClick, true);
        }
      }
      if (pendingAutoplay) {
        checkPlayerAutoplayAck(pendingAutoplay);
        if (pendingAutoplay) return; // wait for this native action, not another click
      }
      checkConfirmedPlayerAutoplay(confirmedAutoplay);
      const state = readPlayerAutoplay(button);
      if (state === null) {
        clearConfirmedPlayerAutoplay();
        return;
      }
      if (state !== true) return;
      // Only this still-current control owns the state change. Never inherit
      // an earlier renderer's original preference across replacement.
      internalAutoplayClick = true;
      clearConfirmedPlayerAutoplay();
      try {
        button.click();
        if (readPlayerAutoplay(button) === false) confirmPlayerAutoplay(button);
        else if (currentAutoplayButton(button) && readPlayerAutoplay(button) === true) {
          awaitPlayerAutoplayAck(button);
        }
      } catch (error) { clearConfirmedPlayerAutoplay(); throw error; }
      finally { internalAutoplayClick = false; }
    }

    function disablePlaylistAdvance() {
      const manager = document.querySelector("yt-playlist-manager");
      if (!manager) return;
      if (manager !== playlistManager) {
        if (playlistManager && typeof previousAutoAdvance === "boolean") {
          try {
            if (typeof playlistManager.set === "function") {
              playlistManager.set("canAutoAdvance_", previousAutoAdvance);
            } else playlistManager.canAutoAdvance_ = previousAutoAdvance;
          } catch {}
        }
        playlistManager = manager;
        previousAutoAdvance = manager.canAutoAdvance_;
      }
      try {
        if (typeof manager.set === "function") manager.set("canAutoAdvance_", false);
        else manager.canAutoAdvance_ = false;
      } catch (error) {
        console.warn("[YTMH] playlist autoplay could not be disabled:", error);
      }
    }

    function disableShortsLoop() {
      const video = document.querySelector("#shorts-player video");
      for (const [previous, state] of watchedShorts) {
        if (previous === video) continue;
        state.observer.disconnect();
        previous.loop = Boolean(state.loop);
        watchedShorts.delete(previous);
      }
      if (!video || watchedShorts.has(video)) return;
      const originalLoop = video.loop;
      video.loop = false;
      const shortsObserver = new MutationObserver(() => {
        if (enabled && video.loop) video.loop = false;
      });
      shortsObserver.observe(video, { attributes: true, attributeFilter: ["loop"] });
      watchedShorts.set(video, { loop: originalLoop, observer: shortsObserver });
    }

    function releaseChannelPreview() {
      if (guardedPreview && previewGuard) {
        guardedPreview.removeEventListener("play", previewGuard, true);
        if (guardedPreview.__ytmhAutoPlayGuard === previewGuard) {
          delete guardedPreview.__ytmhAutoPlayGuard;
        }
      }
      guardedPreview = null;
      previewGuard = null;
    }

    function isChannelPage() {
      return /^\/(?:@[^/]+|(?:channel|c|user)\/[^/]+)(?:\/|$)/.test(globalThis.location?.pathname || "");
    }

    function currentChannelPreview() {
      if (!isChannelPage()) return null;
      return document.querySelector("ytd-channel-video-player-renderer")?.player || null;
    }

    function pauseChannelPreview() {
      const video = currentChannelPreview();
      if (guardedPreview && guardedPreview !== video) releaseChannelPreview();
      if (!video || video.__ytmhAutoPlayGuard) return;
      const handler = event => {
        // The retained channel renderer can still point to a video reused by
        // Watch or Shorts after SPA navigation. Revalidate at the play event,
        // not only at the delayed enforcement pass.
        if (enabled && event.currentTarget === guardedPreview &&
            currentChannelPreview() === event.currentTarget) event.currentTarget.pause();
        releaseChannelPreview();
      };
      guardedPreview = video;
      previewGuard = handler;
      video.__ytmhAutoPlayGuard = handler;
      video.addEventListener("play", handler, true);
    }

    function onPopupOpened(event) {
      if (!enabled || event.target?.is !== "ytd-sponsorships-offer-renderer") return;
      event.target.playerElement?.pause?.();
    }

    function enforce() {
      timer = null;
      if (!enabled) return;
      disablePlaylistAdvance();
      disablePlayerAutoplay();
      disableShortsLoop();
      pauseChannelPreview();
      if (!previewStyle.isConnected) (document.head || document.documentElement).append(previewStyle);
    }

    function schedule() {
      if (!enabled) return;
      if (!isChannelPage()) releaseChannelPreview();
      if (timer) return;
      timer = setTimeout(enforce, 120);
    }

    function start() {
      if (enabled) return;
      enabled = true;
      // Restart during a same-control acknowledgement adopts the in-flight
      // disable instead of undoing it after the module has been enabled again.
      if (pendingAutoplay) {
        if (currentAutoplayButton(pendingAutoplay.button) &&
            pendingAutoplay.route === (globalThis.location?.href || "")) {
          if (pendingAutoplay.cleanupNavigation) document.removeEventListener("yt-navigate-finish", pendingAutoplay.cleanupNavigation);
          pendingAutoplay.cleanupNavigation = null;
          pendingAutoplay.cleanup = false;
        } else releasePlayerAutoplay();
      }
      // Only watch until YouTube creates its playlist manager. Disconnect
      // immediately after discovery; normal SPA updates use YouTube events.
      if (!document.querySelector("yt-playlist-manager")) {
        discoveryObserver = new MutationObserver(() => {
          if (!document.querySelector("yt-playlist-manager")) return;
          discoveryObserver.disconnect();
          discoveryObserver = null;
          schedule();
        });
        discoveryObserver.observe(document.documentElement, {
          childList: true, subtree: true
        });
      }
      navigationHandler = schedule;
      pageDataHandler = schedule;
      popupHandler = onPopupOpened;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", pageDataHandler);
      document.addEventListener("yt-player-updated", pageDataHandler);
      document.addEventListener("yt-popup-opened", popupHandler);
      schedule();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      if (navigationHandler) document.removeEventListener("yt-navigate-finish", navigationHandler);
      if (pageDataHandler) {
        document.removeEventListener("yt-page-data-updated", pageDataHandler);
        document.removeEventListener("yt-player-updated", pageDataHandler);
      }
      discoveryObserver?.disconnect();
      discoveryObserver = null;
      if (popupHandler) document.removeEventListener("yt-popup-opened", popupHandler);
      navigationHandler = pageDataHandler = popupHandler = null;
      clearTimeout(timer);
      timer = null;
      if (playlistManager && typeof previousAutoAdvance === "boolean") {
        try {
          if (typeof playlistManager.set === "function") {
            playlistManager.set("canAutoAdvance_", previousAutoAdvance);
          } else playlistManager.canAutoAdvance_ = previousAutoAdvance;
        } catch {}
      }
      playlistManager = null;
      previousAutoAdvance = null;
      // The old control may have been detached without a navigation event.
      // Restore only a known, currently connected control we actually changed.
      if (pendingAutoplay) {
        const entry = pendingAutoplay;
        if (entry.kind === "disable") entry.cleanup = true;
        watchCleanupNavigation(entry);
        checkPlayerAutoplayAck(entry);
      }
      checkConfirmedPlayerAutoplay(confirmedAutoplay);
      const restoreButton = playerAutoplayButton;
      const restore = playerAutoplayChanged && restoreButton?.isConnected &&
        findPlayerAutoplayButton() === restoreButton && readPlayerAutoplay(restoreButton) === false;
      if (restore) restorePlayerAutoplay(restoreButton);
      else if (!pendingAutoplay) releasePlayerAutoplay();
      for (const [video, state] of watchedShorts) {
        if (state && typeof state === "object") {
          state.observer?.disconnect();
          video.loop = Boolean(state.loop);
        } else video.loop = Boolean(state);
      }
      watchedShorts.clear();
      releaseChannelPreview();
      previewStyle.remove();
    }

    return {
      id: "disable-autoplay",
      label: "Otomatik Oynatmayı Kapat",
      category: "Oynatıcı",
      isNew: true,
      description: "Videoların kendiliğinden başlamasını ve sıradaki videoya geçmesini engeller.",
      details: "Oynatma listelerinde videodan sonraki videoya otomatik geçişi kapatır, ana sayfa video önizlemelerini gizler, kanal tanıtım videosunun ve Shorts tekrarının otomatik çalışmasını engeller. YouTube'un desteklediği oynatıcı öğeleri bulunduğunda canlı yayın/üyelik tanıtımı penceresindeki videonun da kendiliğinden başlamasını durdurur. Özelliği kapattığınızda değiştirdiği oynatma listesi ve Shorts ayarlarını önceki durumuna döndürür.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createDisableAutoplayModule = createDisableAutoplayModule;
})();
