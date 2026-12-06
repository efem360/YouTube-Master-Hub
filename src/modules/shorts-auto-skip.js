(() => {
  "use strict";

  const DEFAULT_DELAY = "300";
  const DELAY_OPTIONS = [
    { value: "0", label: "Anında" },
    { value: "150", label: "150 ms" },
    { value: "300", label: "300 ms" },
    { value: "500", label: "500 ms" },
    { value: "750", label: "750 ms" },
    { value: "1000", label: "1 saniye" }
  ];

  function createShortsAutoSkipModule(storage) {
    let enabled = false;
    let delay = DEFAULT_DELAY;
    let video = null;
    let advanceTimer = null;
    let settings = [{ key: "delay", label: "Sonraki Shorts'a geçiş gecikmesi", value: DEFAULT_DELAY, options: DELAY_OPTIONS }];
    let navigationHandler = null;
    let timeUpdateHandler = null;
    let endedHandler = null;
    let metadataHandler = null;
    let advancing = false;
    let hud = null;

    function isShortsPage() {
      return location.pathname.startsWith("/shorts/");
    }

    function resetAdvance() {
      clearTimeout(advanceTimer);
      advanceTimer = null;
      advancing = false;
    }

    function advance() {
      if (!enabled || !isShortsPage() || advancing) return;
      advancing = true;
      const next = document.querySelector(
        "#navigation-button-down button, ytd-reel-player-overlay-renderer #navigation-button-down, button[aria-label*='Next'], button[aria-label*='Sonraki']"
      );
      if (next && !next.disabled) {
        next.click();
      } else {
        const container = document.querySelector("ytd-shorts, ytd-reel-video-renderer");
        if (container) container.scrollBy({ top: window.innerHeight, behavior: "smooth" });
      }
      advanceTimer = setTimeout(() => {
        advancing = false;
        advanceTimer = null;
      }, 650);
    }

    function scheduleAdvance() {
      if (!enabled || !isShortsPage() || advancing || advanceTimer) return;
      const wait = Math.max(0, Math.min(1000, Number(delay) || 0));
      advanceTimer = setTimeout(() => {
        advanceTimer = null;
        advance();
      }, wait);
    }

    function ensureHud() {
      if (hud?.isConnected) return;
      hud = document.createElement("div");
      hud.id = "ytmh-shorts-progress";
      hud.setAttribute("aria-live", "off");
      hud.style.cssText = "position:fixed;right:20px;bottom:82px;z-index:2147483000;padding:6px 12px;border:1px solid rgba(255,255,255,.25);border-radius:20px;background:rgba(0,0,0,.78);backdrop-filter:blur(8px);color:#fff;font:700 13px/1.2 monospace;pointer-events:none;box-shadow:0 2px 8px #0006;";
      hud.textContent = "🎬 0.0%";
      (document.body || document.documentElement).append(hud);
    }

    function updateHud(progress) {
      if (!isShortsPage()) { hud?.remove(); hud = null; return; }
      ensureHud();
      const color = progress >= 98 ? "#f44336" : progress >= 95 ? "#ff9800" : "#4caf50";
      hud.style.borderColor = color;
      hud.textContent = "🎬 " + progress.toFixed(1) + "%";
    }

    function checkProgress() {
      if (!enabled || !isShortsPage() || !video || !video.isConnected) return;
      if (Number.isFinite(video.duration) && video.duration > 0) {
        const progress = Math.min(100, Math.max(0, video.currentTime / video.duration * 100));
        updateHud(progress);
        if (video.ended || progress >= 98) scheduleAdvance();
      }
    }

    function unbindVideo() {
      if (!video) return;
      video.removeEventListener("timeupdate", timeUpdateHandler);
      video.removeEventListener("ended", endedHandler);
      video.removeEventListener("loadedmetadata", metadataHandler);
      video = null;
      resetAdvance();
      if (!isShortsPage()) { hud?.remove(); hud = null; }
    }

    function bindVideo() {
      if (!enabled || !isShortsPage()) {
        unbindVideo();
        hud?.remove(); hud = null;
        return;
      }
      ensureHud();
      const candidate = document.querySelector("#shorts-player video, ytd-shorts video, video");
      if (!candidate || candidate === video) return;
      unbindVideo();
      video = candidate;
      timeUpdateHandler = checkProgress;
      endedHandler = scheduleAdvance;
      metadataHandler = resetAdvance;
      video.addEventListener("timeupdate", timeUpdateHandler);
      video.addEventListener("ended", endedHandler);
      video.addEventListener("loadedmetadata", metadataHandler);
      checkProgress();
    }

    async function loadSettings() {
      delay = String(await storage.get("shortsAutoSkip.delay", Number(DEFAULT_DELAY)));
      if (!DELAY_OPTIONS.some(option => option.value === delay)) delay = DEFAULT_DELAY;
      settings[0].value = delay;
    }

    async function setSetting(key, value) {
      if (key !== "delay" || !DELAY_OPTIONS.some(option => option.value === value)) {
        throw new Error("Geçersiz Shorts geçiş gecikmesi.");
      }
      delay = value;
      settings[0].value = value;
      await storage.set("shortsAutoSkip.delay", Number(value));
      resetAdvance();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      bindVideo();
      navigationHandler = () => {
        unbindVideo();
        bindVideo();
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        document.removeEventListener("yt-page-data-updated", navigationHandler);
      }
      navigationHandler = null;
      unbindVideo();
      resetAdvance();
      hud?.remove();
      hud = null;
    }

    return {
      id: "shorts-auto-skip",
      storageKeys: ["shortsAutoSkip.delay"],
      label: "Shorts'ları Otomatik Geç",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.13",
      description: "Shorts videosu sona yaklaşınca otomatik olarak sonraki videoya geçer.",
      details: "Shorts videosu sona yaklaştığında veya bittiğinde otomatik olarak sonraki videoya geçer. Yüzen gösterge anlık izlenme yüzdesini gösterir; %95 seviyesinde turuncuya, %98 seviyesinde kırmızıya döner. Geçiş gecikmesini ayarlayabilirsin. Gösterge yalnızca Shorts sayfasında görünür ve özellik kapatıldığında kaldırılır.",
      defaultEnabled: false,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createShortsAutoSkipModule = createShortsAutoSkipModule;
})();