(() => {
  "use strict";

  const DEFAULT_PERCENT = "50";
  const PERCENT_OPTIONS = [25, 40, 50, 60, 75, 90, 95].map(value => ({
    value: String(value), label: "%" + value
  }));

  function createAutoLikeAtProgressModule(storage) {
    let enabled = false;
    let percent = DEFAULT_PERCENT;
    let totalLikes = 0;
    let video = null;
    let videoId = "";
    const handledVideoIds = new Set();
    let timeUpdateHandler = null;
    let endedHandler = null;
    let navigationHandler = null;
    let settings = [
      { key: "percent", type: "number", label: "Beğeni eşiği (%)", value: DEFAULT_PERCENT, min: 1, max: 100 },
      { key: "total", type: "info", label: "Toplam otomatik beğeni", value: "0" },
      { key: "resetTotal", type: "action", label: "Sayaç", buttonLabel: "Sıfırla" }
    ];

    function getVideoId() {
      const url = new URL(location.href);
      return url.searchParams.get("v") || (url.pathname.startsWith("/shorts/") ? url.pathname.split("/")[2] : "");
    }

    function findLikeButton() {
      const candidates = document.querySelectorAll([
        "#segmented-like-button button",
        "like-button-view-model button",
        "ytd-segmented-like-dislike-button-renderer #like-button button",
        "#top-level-buttons-computed ytd-like-button-renderer button",
        "button[aria-label*='like this video' i]",
        "button[aria-label*='beğen' i]"
      ].join(","));
      return [...candidates].find(button => {
        const label = button.getAttribute("aria-label") || "";
        return !/dislike|beğenmeme/i.test(label) &&
          !button.closest("#segmented-dislike-button, dislike-button-view-model, ytd-dislike-button-renderer");
      }) || null;
    }

    function isAlreadyLiked(button) {
      if (!button) return false;
      return button.getAttribute("aria-pressed") === "true" ||
        button.getAttribute("aria-checked") === "true" ||
        button.closest("ytd-segmented-like-dislike-button-renderer")?.querySelector("#like-button")?.getAttribute("aria-pressed") === "true";
    }

    async function performLike() {
      if (!enabled || !videoId || handledVideoIds.has(videoId)) return;
      const button = findLikeButton();
      if (!button) return;
      handledVideoIds.add(videoId);
      if (isAlreadyLiked(button)) return;
      button.click();
      totalLikes += 1;
      settings[1].value = String(totalLikes);
      settings[1].onUpdate?.(settings[1].value);
      try { await storage.set("autoLikeAtProgress.total", totalLikes); }
      catch (error) { console.warn("[YTMH] automatic like counter could not be saved:", error); }
    }

    function checkProgress() {
      if (!enabled || !video || !video.isConnected || !video.duration || !Number.isFinite(video.duration)) return;
      if (video.currentTime / video.duration >= Number(percent) / 100 || video.ended) {
        void performLike();
      }
    }

    function unbindVideo() {
      if (!video) return;
      video.removeEventListener("timeupdate", timeUpdateHandler);
      video.removeEventListener("ended", endedHandler);
      video = null;
    }

    function bindVideo() {
      if (!enabled) return;
      const nextId = getVideoId();
      const nextVideo = document.querySelector("#movie_player video, #shorts-player video, video.html5-main-video");
      if (nextId !== videoId) {
        videoId = nextId;

      }
      if (!nextVideo || nextVideo === video) {
        checkProgress();
        return;
      }
      unbindVideo();
      video = nextVideo;
      timeUpdateHandler = checkProgress;
      endedHandler = checkProgress;
      video.addEventListener("timeupdate", timeUpdateHandler);
      video.addEventListener("ended", endedHandler);
      checkProgress();
    }

    async function loadSettings() {
      percent = String(await storage.get("autoLikeAtProgress.percent", Number(DEFAULT_PERCENT)));
      if (!Number.isInteger(Number(percent)) || Number(percent) < 1 || Number(percent) > 100) percent = DEFAULT_PERCENT;
      totalLikes = Number(await storage.get("autoLikeAtProgress.total", 0)) || 0;
      settings[0].value = percent;
    }

    async function setSetting(key, value) {
      if (key === "resetTotal") {
        totalLikes = 0;
        settings[1].value = "0";
        settings[1].onUpdate?.("0");
        await storage.set("autoLikeAtProgress.total", 0);
        return;
      }
      const numericValue = Number(value);
      if (key !== "percent" || !Number.isInteger(numericValue) || numericValue < 1 || numericValue > 100) {
        throw new Error("Beğeni eşiği 1 ile 100 arasında tam sayı olmalıdır.");
      }
      percent = String(numericValue);
      settings[0].value = percent;
      await storage.set("autoLikeAtProgress.percent", numericValue);
    }

    function start() {
      if (enabled) return;
      enabled = true;
      navigationHandler = bindVideo;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      bindVideo();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      navigationHandler = null;
      unbindVideo();
      videoId = "";

    }

    return {
      id: "auto-like-at-progress",
      label: "İzlenme Yüzdesinde Otomatik Beğeni",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.13",
      description: "Belirlediğiniz izlenme yüzdesine ulaşıldığında videoyu bir kez beğenir.",
      details: "Video, belirlediğin izlenme yüzdesine ulaştığında otomatik olarak beğenilir. Her video yalnızca bir kez beğenilir. Beğeni eşiğini kendin belirleyebilir ve toplam kaç videonun otomatik beğenildiğini görebilirsin. Varsayılan eşik %50’dir. Özelliği açtığında YouTube hesabında gerçek beğeni işlemi yapılır.",
      defaultEnabled: false,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createAutoLikeAtProgressModule = createAutoLikeAtProgressModule;
})();