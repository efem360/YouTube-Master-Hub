(() => {
  "use strict";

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
    let previousPlayerAutoplay = null;
    const watchedShorts = new Map();
    let guardedPreview = null;
    let previewGuard = null;
    const previewStyle = document.createElement("style");
    previewStyle.id = PREVIEW_STYLE_ID;
    previewStyle.textContent = "#video-preview{display:none!important}";

    function disablePlayerAutoplay() {
      const button = document.querySelector(
        "#autoplay-button button, button.ytp-autonav-toggle-button, .ytp-autonav-toggle-button"
      ) || document.querySelector("#autoplay-button")?.querySelector("button");
      if (!button) return;
      if (button !== playerAutoplayButton) {
        playerAutoplayButton = button;
        if (previousPlayerAutoplay === null) {
          const state = button.getAttribute("aria-checked") ?? button.getAttribute("aria-pressed");
          previousPlayerAutoplay = state === "true" ? true : state === "false" ? false : null;
        }
      }
      const checked = button.getAttribute("aria-checked");
      const pressed = button.getAttribute("aria-pressed");
      if (checked === "true" || pressed === "true") button.click();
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

    function pauseChannelPreview() {
      const renderer = document.querySelector("ytd-channel-video-player-renderer");
      const video = renderer?.player;
      if (guardedPreview && guardedPreview !== video) releaseChannelPreview();
      if (!video || video.__ytmhAutoPlayGuard) return;
      const handler = event => {
        if (enabled && event.currentTarget === guardedPreview) event.currentTarget.pause();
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
      if (!enabled || timer) return;
      timer = setTimeout(enforce, 120);
    }

    function start() {
      if (enabled) return;
      enabled = true;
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
      if (playerAutoplayButton && typeof previousPlayerAutoplay === "boolean") {
        const current = playerAutoplayButton.getAttribute("aria-checked") ??
          playerAutoplayButton.getAttribute("aria-pressed");
        if ((current === "true") !== previousPlayerAutoplay) playerAutoplayButton.click();
      }
      playerAutoplayButton = null;
      previousPlayerAutoplay = null;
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
