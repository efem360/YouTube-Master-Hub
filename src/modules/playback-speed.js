(() => {
  "use strict";
  // Behavior reference: sources/efem360 YouTube Hız Kontrol Paneli.js (v1.0.0).
  // The source declares GPL-3.0; this WebExtension implementation is independently structured.

  const SPEEDS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  const DEFAULT_INDEX = 1;
  const CONTROL_ID = "ytmh-playback-speed";
  const STYLE_ID = "ytmh-playback-speed-style";

  function createPlaybackSpeedModule(storage) {
    let index = DEFAULT_INDEX;
    let observer = null;
    let navigationHandler = null;
    let routeTimer = null;
    let mutationFrame = 0;
    let watchedVideo = null;
    let originalRate = null;
    let enabled = false;

    const currentVideo = () => document.querySelector("#movie_player video, .html5-video-player video, video");

    function injectStyle() {
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = [
        "#"+CONTROL_ID+" { display:inline-flex; align-items:center; gap:3px; margin:0 6px; height:100%; vertical-align:middle; }",
        "#"+CONTROL_ID+" button { border:0; border-radius:3px; padding:2px 7px; background:rgba(255,255,255,.12); color:#fff; cursor:pointer; font:700 15px/1 Arial,sans-serif; transition:background .15s ease; }",
        "#"+CONTROL_ID+" button:hover { background:rgba(255,255,255,.25); }",
        "#"+CONTROL_ID+" [data-speed-value] { min-width:40px; text-align:center; font-size:13px; user-select:none; }"
      ].join("\n");
      (document.head || document.documentElement).append(style);
    }

    function updateDisplay() {
      const value = document.querySelector(`#${CONTROL_ID} [data-speed-value]`);
      if (value) value.textContent = `${SPEEDS[index].toFixed(1)}x`;
    }

    function persistIndex() {
      storage.set("playbackSpeed.index", index).catch((error) => {
        console.error("[YTMH] unable to persist playback speed:", error);
      });
    }

    function releaseWatchedVideo() {
      if (!watchedVideo) return;
      watchedVideo.removeEventListener("ratechange", onRateChange);
      if (watchedVideo.isConnected && watchedVideo.playbackRate === SPEEDS[index]) {
        watchedVideo.playbackRate = originalRate;
      }
      watchedVideo = null;
      originalRate = null;
    }

    function onRateChange(event) {
      const video = event.currentTarget;
      if (index === DEFAULT_INDEX || video.playbackRate !== 1) return;
      setTimeout(() => {
        if (enabled && video === watchedVideo && video.isConnected &&
            video.playbackRate === 1 && index !== DEFAULT_INDEX) {
          video.playbackRate = SPEEDS[index];
        }
      }, 200);
    }

    function watchVideo(video) {
      if (!video || video === watchedVideo) return;
      releaseWatchedVideo();
      watchedVideo = video;
      originalRate = video.playbackRate;
      video.addEventListener("ratechange", onRateChange);
      if (index !== DEFAULT_INDEX) video.playbackRate = SPEEDS[index];
    }

    function applySpeed(nextIndex) {
      const video = currentVideo();
      // Release the previous video using the speed index that was applied to it.
      if (video && video !== watchedVideo) watchVideo(video);
      index = Math.max(0, Math.min(SPEEDS.length - 1, nextIndex));
      if (video) video.playbackRate = SPEEDS[index];
      persistIndex();
      updateDisplay();
    }

    function makeButton(label, title, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.title = title;
      button.setAttribute("aria-label", title);
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        action();
      });
      return button;
    }

    function buildControls() {
      const wrapper = document.createElement("div");
      wrapper.id = CONTROL_ID;
      wrapper.setAttribute("role", "group");
      wrapper.setAttribute("aria-label", "Playback speed");
      const minus = makeButton("−", "Decrease speed by 0.5x", () => applySpeed(index - 1));
      const value = document.createElement("button");
      value.type = "button";
      value.dataset.speedValue = "true";
      value.title = "Reset playback speed to 1.0x";
      value.setAttribute("aria-label", "Reset playback speed to 1.0x");
      value.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        applySpeed(DEFAULT_INDEX);
      });
      const plus = makeButton("+", "Increase speed by 0.5x", () => applySpeed(index + 1));
      wrapper.append(minus, value, plus);
      return wrapper;
    }

    function inject() {
      if (!enabled || document.getElementById(CONTROL_ID)) return;
      const controls = document.querySelector("#movie_player .ytp-right-controls, .html5-video-player .ytp-right-controls");
      if (!controls) return;
      controls.prepend(buildControls());
      updateDisplay();
      watchVideo(currentVideo());
    }

    function observePlayer() {
      if (observer) observer.disconnect();
      observer = null;
      const player = document.querySelector("#movie_player, .html5-video-player, ytd-watch-flexy");
      observer = new MutationObserver(() => {
        if (mutationFrame) return;
        mutationFrame = requestAnimationFrame(() => {
          mutationFrame = 0;
          if (!enabled) return;
          const nextPlayer = document.querySelector("#movie_player, .html5-video-player, ytd-watch-flexy");
          if (nextPlayer !== player) observePlayer();
          if (!nextPlayer) return;
          inject();
          watchVideo(currentVideo());
        });
      });
      observer.observe(player || document.documentElement, { childList: true, subtree: true });
      // Whole-player/ancestor replacement can happen after the navigation timer.
      // Watch only direct child lists along the existing ancestor chain, avoiding a
      // second full-page subtree observer while a player is already available.
      for (let parent = player?.parentElement; parent; parent = parent.parentElement) {
        observer.observe(parent, { childList: true });
      }
    }

    async function start() {
      if (enabled) return;
      enabled = true;
      injectStyle();
      const saved = await storage.get("playbackSpeed.index", DEFAULT_INDEX);
      if (!enabled) return;
      index = Number.isInteger(saved) ? Math.max(0, Math.min(SPEEDS.length - 1, saved)) : DEFAULT_INDEX;
      observePlayer();
      navigationHandler = () => {
        clearTimeout(routeTimer);
        routeTimer = setTimeout(() => {
          if (!enabled) return;
          document.getElementById(CONTROL_ID)?.remove();
          observePlayer();
          inject();
          watchVideo(currentVideo());
        }, 450);
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      inject();
    }

    async function stop() {
      if (!enabled) return;
      enabled = false;
      if (observer) observer.disconnect();
      observer = null;
      if (navigationHandler) document.removeEventListener("yt-navigate-finish", navigationHandler);
      navigationHandler = null;
      clearTimeout(routeTimer);
      routeTimer = null;
      if (mutationFrame) cancelAnimationFrame(mutationFrame);
      mutationFrame = 0;
      releaseWatchedVideo();
      document.getElementById(CONTROL_ID)?.remove();
      document.getElementById(STYLE_ID)?.remove();
      index = DEFAULT_INDEX;
    }

    return {
      id: "playback-speed-panel",
      storageKeys: ["playbackSpeed.index"],
      label: "Hız Kontrol Paneli",
      category: "Oynatıcı",
      isNew: false,
      onStorageChange: changes => {
        const changed = changes?.["playbackSpeed.index"];
        if (!changed) return;
        const saved = changed.newValue;
        const video = currentVideo();
        // A cross-tab update can coincide with selecting a different video.
        // Restore the old video's rate before changing the effective index.
        if (enabled && video && video !== watchedVideo) watchVideo(video);
        index = Number.isInteger(saved) ? Math.max(0, Math.min(SPEEDS.length - 1, saved)) : DEFAULT_INDEX;
        updateDisplay();
        if (enabled && video) video.playbackRate = SPEEDS[index];
      },
      description: "Video hızını 0.5x–5.0x arasında ayarlar.",
      details: "Videonun hızını 0,5x ile 5x arasında ayarlayabilirsin. Eksi ve artı düğmeleriyle hızı değiştir; ortadaki hıza dokunarak 1x'e dön. Seçtiğin hız sonraki videolarda da korunur.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createPlaybackSpeedModule = createPlaybackSpeedModule;
})();
