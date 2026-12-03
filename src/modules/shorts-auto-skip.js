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

    function checkProgress() {
      if (!enabled || !isShortsPage() || !video || !video.isConnected) return;
      if (video.ended || (Number.isFinite(video.duration) && video.duration > 0 &&
          video.currentTime / video.duration >= 0.98)) scheduleAdvance();
    }

    function unbindVideo() {
      if (!video) return;
      video.removeEventListener("timeupdate", timeUpdateHandler);
      video.removeEventListener("ended", endedHandler);
      video.removeEventListener("loadedmetadata", metadataHandler);
      video = null;
      resetAdvance();
    }

    function bindVideo() {
      if (!enabled || !isShortsPage()) {
        unbindVideo();
        return;
      }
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
    }

    return {
      id: "shorts-auto-skip",
      label: "Shorts'ları Otomatik Geç",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.13",
      description: "Shorts videosu sona yaklaşınca otomatik olarak sonraki videoya geçer.",
      details: "Kaynak Master Hub 2.2.0 içindeki Shorts otomatik geçiş işlevini taşır. Video %98'e ulaştığında veya sona erdiğinde sonraki Shorts düğmesine basar; düğme bulunamazsa Shorts akışını aşağı kaydırır. Sürekli interval taraması yerine video timeupdate/ended olaylarını kullanır. Yalnızca /shorts/ sayfasında çalışır. Geçiş gecikmesini ayarlayabilirsiniz. Özellik kapatıldığında video dinleyicileri ve bekleyen zamanlayıcı kaldırılır.",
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