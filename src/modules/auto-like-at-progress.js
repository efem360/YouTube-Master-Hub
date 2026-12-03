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
    let handledVideoId = "";
    let timeUpdateHandler = null;
    let endedHandler = null;
    let navigationHandler = null;
    let settings = [\n      { key: "percent", label: "Otomatik beğeni eşiği", value: DEFAULT_PERCENT, options: PERCENT_OPTIONS },\n      { key: "total", type: "info", label: "Toplam otomatik beğeni", value: "0" }\n    ];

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
      if (!enabled || !videoId || handledVideoId === videoId) return;
      const button = findLikeButton();
      if (!button) return;
      handledVideoId = videoId;
      if (isAlreadyLiked(button)) return;
      button.click();
      totalLikes += 1;
      settings[1].value = String(totalLikes);\n      try { await storage.set("autoLikeAtProgress.total", totalLikes); }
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
        handledVideoId = "";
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
      if (!PERCENT_OPTIONS.some(option => option.value === percent)) percent = DEFAULT_PERCENT;
      totalLikes = Number(await storage.get("autoLikeAtProgress.total", 0)) || 0;
      settings[0].value = percent;
    }

    async function setSetting(key, value) {
      if (key !== "percent" || !PERCENT_OPTIONS.some(option => option.value === value)) {
        throw new Error("Geçersiz otomatik beğeni yüzdesi.");
      }
      percent = value;
      settings[0].value = value;
      await storage.set("autoLikeAtProgress.percent", Number(value));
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
      handledVideoId = "";
    }

    return {
      id: "auto-like-at-progress",
      label: "İzlenme Yüzdesinde Otomatik Beğeni",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.13",
      description: "Belirlediğiniz izlenme yüzdesine ulaşıldığında videoyu bir kez beğenir.",
      details: "Eski Master Hub 2.2.0 içindeki Otomatik Beğeni davranışını olay odaklı WebExtension modülü olarak yeniden uygular. Video belirtilen izlenme yüzdesine ulaştığında YouTube beğeni düğmesine bir kez tıklar. Zaten beğenilmiş videoda ikinci kez tıklamaz. Eşik yüzdesi panelden seçilir; toplam otomatik beğeni sayısı eklenti yerel depolamasında tutulur. Varsayılan eşik %50'dir. Özellik varsayılan olarak kapalıdır; etkinleştirdiğinizde YouTube hesabınızda gerçek beğeni işlemi yapar. Kapatıldığında video olay dinleyicileri kaldırılır.",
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