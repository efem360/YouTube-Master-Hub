(() => {
  "use strict";
  // Behavior reference: sources/original/efem360 YouTube Hız Kontrol Paneli.js (v1.0.0).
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
    let enabled = false;
    const originalRates = new Map();

    const currentVideo = () => document.querySelector("video");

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

    function applySpeed(nextIndex) {
      index = Math.max(0, Math.min(SPEEDS.length - 1, nextIndex));
      const video = currentVideo();
      if (video) video.playbackRate = SPEEDS[index];
      storage.set("playbackSpeed.index", index).catch((error) => {
        console.error("[YTMH] unable to persist playback speed:", error);
      });
      updateDisplay();
    }

    function onRateChange(event) {
      const video = event.currentTarget;
      if (index === DEFAULT_INDEX || video.playbackRate !== 1) return;
      setTimeout(() => {
        if (enabled && video.isConnected && video.playbackRate === 1 && index !== DEFAULT_INDEX) {
          video.playbackRate = SPEEDS[index];
        }
      }, 200);
    }

    function watchVideo(video) {
      if (!video || originalRates.has(video)) return;
      originalRates.set(video, video.playbackRate);
      video.addEventListener("ratechange", onRateChange);
      if (index !== DEFAULT_INDEX) video.playbackRate = SPEEDS[index];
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
      const controls = document.querySelector(".ytp-right-controls");
      if (!controls) return;
      controls.prepend(buildControls());
      updateDisplay();
      watchVideo(currentVideo());
    }

    function observe() {
      if (observer || !document.documentElement) return;
      observer = new MutationObserver(() => {
        if (!document.getElementById(CONTROL_ID)) inject();
        watchVideo(currentVideo());
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    async function start() {
      if (enabled) return;
      enabled = true;
      injectStyle();
      const saved = await storage.get("playbackSpeed.index", DEFAULT_INDEX);
      index = Number.isInteger(saved) ? Math.max(0, Math.min(SPEEDS.length - 1, saved)) : DEFAULT_INDEX;
      observe();
      navigationHandler = () => {
        clearTimeout(routeTimer);
        routeTimer = setTimeout(() => {
          const old = document.getElementById(CONTROL_ID);
          if (old) old.remove();
          inject();
        }, 500);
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
      originalRates.forEach((originalRate, video) => {
        video.removeEventListener("ratechange", onRateChange);
        if (video.isConnected && video.playbackRate === SPEEDS[index]) {
          video.playbackRate = originalRate;
        }
      });
      originalRates.clear();
      document.getElementById(CONTROL_ID)?.remove();
      document.getElementById(STYLE_ID)?.remove();
      index = DEFAULT_INDEX;
    }

    return {
      id: "playback-speed-panel",
      label: "Hız Kontrol Paneli",
      description: "Oynatıcıya 0.5x adımlarla 0.5x–5.0x hız kontrolleri ekler.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createPlaybackSpeedModule = createPlaybackSpeedModule;
})();
