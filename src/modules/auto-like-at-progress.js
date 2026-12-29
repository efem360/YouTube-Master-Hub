(() => {
  "use strict";

  const DEFAULT_PERCENT = "50";
  function createAutoLikeAtProgressModule(storage) {
    let enabled = false;
    let percent = DEFAULT_PERCENT;
    let totalLikes = 0;
    let video = null;
    let videoId = "";
    let awaitingMedia = false;
    let mediaSource = "";
    const handledVideoIds = new Set();
    let timeUpdateHandler = null;
    let endedHandler = null;
    let navigationHandler = null;
    let progressBar = null;
    let marker = null;
    let settings = [
      { key: "percent", type: "number", label: "Beğeni eşiği (%)", value: DEFAULT_PERCENT, min: 1, max: 99 },
      { key: "total", type: "info-action", label: "Toplam Sayaç", value: "0", actionKey: "resetTotal", buttonLabel: "↻", buttonTitle: "Sayacı sıfırla", successMessage: "Toplam sayaç sıfırlandı." }
    ];

    function removeProgressMarker() {
      marker?.remove();
      marker = null;
      progressBar = null;
    }

    function addProgressMarker() {
      const bar = document.querySelector(".ytp-progress-bar");
      if (!bar) { removeProgressMarker(); return; }
      if (bar !== progressBar || !marker?.isConnected) {
        removeProgressMarker();
        progressBar = bar;
        marker = document.createElement("div");
        marker.id = "ytmh-auto-like-marker";
        marker.setAttribute("aria-hidden", "true");
        marker.style.cssText = "position:absolute;top:0;left:" + percent + "%;width:2px;height:100%;background:#ff3030;z-index:100;transform:translateX(-50%);opacity:.9;pointer-events:none;";
        bar.append(marker);
      } else marker.style.left = percent + "%";
    }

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
        "button[aria-label*='bu videoyu beğen' i]"
      ].join(","));
      return [...candidates].find(button => {
        const label = button.getAttribute("aria-label") || "";
        return !button.disabled && button.getAttribute("aria-disabled") !== "true" &&
          !/dislike|beğenmeme/i.test(label) &&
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
      if (!enabled || !videoId || videoId !== getVideoId() || handledVideoIds.has(videoId)) return;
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
      if (awaitingMedia) {
        const source = video.currentSrc || video.src || "";
        if (source === mediaSource) return;
        awaitingMedia = false;
      }
      mediaSource = video.currentSrc || video.src || "";
      addProgressMarker();
      const current = (video.currentTime / video.duration) * 100;
      if (current >= Number(percent) || video.ended) void performLike();
    }

    function unbindVideo() {
      if (!video) return;
      video.removeEventListener("timeupdate", timeUpdateHandler);
      video.removeEventListener("ended", endedHandler);
      video = null;
      awaitingMedia = false;
      mediaSource = "";
      removeProgressMarker();
    }

    function bindVideo(event) {
      if (!enabled) return;
      const nextId = getVideoId();
      const nextVideo = document.querySelector("#movie_player video, #shorts-player video, video.html5-main-video");
      if (event?.type === "loadedmetadata" && event.target !== nextVideo) return;
      const changedId = videoId && videoId !== nextId;
      videoId = nextId;
      if (!nextVideo) {
        unbindVideo();
        return;
      }
      if (nextVideo === video) {
        // SPA URL can change while the previous video is still at its end.
        // New ID alone never proves that its media is currently playing.
        if (changedId) awaitingMedia = true;
        // MSE may reuse a blob source and the same element. Only accept
        // same-source metadata once playback actually reset below the threshold.
        if (event?.type === "loadedmetadata" && Number.isFinite(video.duration) &&
            video.duration > 0 && video.currentTime / video.duration * 100 < Number(percent)) awaitingMedia = false;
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
      if (!Number.isInteger(Number(percent)) || Number(percent) < 1 || Number(percent) > 99) percent = DEFAULT_PERCENT;
      totalLikes = Number(await storage.get("autoLikeAtProgress.total", 0)) || 0;
      settings[0].value = percent;
      settings[1].value = String(totalLikes);
    }

    async function setSetting(key, value) {
      if (key === "resetTotal" || key === "total") {
        totalLikes = 0;
        settings[1].value = "0";
        settings[1].onUpdate?.("0");
        await storage.set("autoLikeAtProgress.total", 0);
        return;
      }
      const numericValue = Number(value);
      if (key !== "percent" || !Number.isInteger(numericValue) || numericValue < 1 || numericValue > 99) {
        throw new Error("Beğeni eşiği 1 ile 99 arasında tam sayı olmalıdır.");
      }
      percent = String(numericValue);
      settings[0].value = percent;
      addProgressMarker();
      await storage.set("autoLikeAtProgress.percent", numericValue);
    }

    function start() {
      if (enabled) return;
      enabled = true;
      navigationHandler = bindVideo;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      document.addEventListener("loadedmetadata", navigationHandler, true);
      bindVideo();
      addProgressMarker();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      document.removeEventListener("loadedmetadata", navigationHandler, true);
      navigationHandler = null;
      unbindVideo();
      videoId = "";
      removeProgressMarker();
    }

    return {
      id: "auto-like-at-progress",
      storageKeys: ["autoLikeAtProgress.percent"],
      label: "İzlenme Yüzdesinde Otomatik Beğeni",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.13",
      description: "Belirlediğiniz izlenme yüzdesine ulaşıldığında videoyu bir kez beğenir.",
      details: "Beğeni eşiğini yüzde olarak belirle. Oynatıcı ilerleme çubuğunda eşik konumu işaretlenir; video bu noktaya ulaştığında YouTube hesabında bir kez gerçek beğeni yapılır. Toplam beğeni sayısını izleyebilir ve sayacı sıfırlayabilirsin. Beğeni işlemi için YouTube hesabında oturum açık olmalıdır.",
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