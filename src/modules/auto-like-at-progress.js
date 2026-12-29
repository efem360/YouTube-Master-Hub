(() => {
  "use strict";

  const DEFAULT_PERCENT = "50";
  const MARKER_OWNER = "data-ytmh-auto-like-marker-owner";
  const MARKER_SELECTOR = "[" + MARKER_OWNER + '="1"]';
  function createAutoLikeAtProgressModule(storage) {
    let enabled = false;
    let percent = DEFAULT_PERCENT;
    let totalLikes = 0;
    let percentRevision = 0;
    let percentWriteQueue = Promise.resolve();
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
    let markerObserver = null;
    let markerAncestors = [];
    let settings = [
      { key: "percent", type: "number", label: "Beğeni eşiği (%)", value: DEFAULT_PERCENT, min: 1, max: 99 },
      { key: "total", type: "info-action", label: "Toplam Sayaç", value: "0", actionKey: "resetTotal", buttonLabel: "↻", buttonTitle: "Sayacı sıfırla", successMessage: "Toplam sayaç sıfırlandı." }
    ];

    function removeMarkerCopies(root, keep = null) {
      if (root !== keep && root?.getAttribute?.(MARKER_OWNER) === "1") root.remove();
      for (const copy of root?.querySelectorAll?.(MARKER_SELECTOR) || []) {
        if (copy !== keep && copy.getAttribute?.(MARKER_OWNER) === "1") copy.remove();
      }
    }

    function cleanMarkerMutations(records) {
      for (const record of records || []) {
        for (const node of [...record.addedNodes, ...record.removedNodes]) removeMarkerCopies(node, marker);
      }
    }

    function disconnectMarkerObserver() {
      if (!markerObserver) return;
      // Native cloning and stop may occur in one task before delivery.
      cleanMarkerMutations(markerObserver.takeRecords?.());
      markerObserver.disconnect();
      markerObserver = null;
      markerAncestors = [];
    }

    function guardProgressMarker(bar) {
      if (typeof MutationObserver !== "function") return;
      const ancestors = [];
      for (let node = bar; node; node = node.parentNode) ancestors.push(node);
      if (markerObserver && ancestors.length === markerAncestors.length &&
          ancestors.every((node, index) => node === markerAncestors[index])) return;
      disconnectMarkerObserver();
      markerAncestors = ancestors;
      markerObserver = new MutationObserver(records => {
        cleanMarkerMutations(records);
        if (!enabled) return;
        // The marker is a direct child. Observe only its native ancestor
        // chain; normal time updates never scan the document for copies.
        if (bar !== document.querySelector(".ytp-progress-bar") || !marker?.isConnected ||
            marker.parentNode !== bar || markerAncestors.some((node, index) =>
              index + 1 < markerAncestors.length && node.parentNode !== markerAncestors[index + 1])) {
          addProgressMarker();
        }
      });
      for (const node of ancestors) markerObserver.observe(node, { childList: true });
    }

    function removeProgressMarker() {
      disconnectMarkerObserver();
      marker?.remove();
      removeMarkerCopies(progressBar);
      marker = null;
      progressBar = null;
    }

    function addProgressMarker() {
      if (!enabled) { removeProgressMarker(); return; }
      const bar = document.querySelector(".ytp-progress-bar");
      if (!bar) { removeProgressMarker(); return; }
      if (bar !== progressBar || !marker?.isConnected || marker.parentNode !== bar) {
        removeProgressMarker();
        // YouTube may clone a progress bar containing our previous marker.
        // Remove only our explicit owned copies, not native children or ids.
        removeMarkerCopies(bar);
        progressBar = bar;
        marker = document.createElement("div");
        marker.id = "ytmh-auto-like-marker";
        marker.setAttribute(MARKER_OWNER, "1");
        marker.setAttribute("aria-hidden", "true");
        marker.style.cssText = "position:absolute;top:0;left:" + percent + "%;width:2px;height:100%;background:#ff3030;z-index:100;transform:translateX(-50%);opacity:.9;pointer-events:none;";
        bar.append(marker);
      } else marker.style.left = percent + "%";
      guardProgressMarker(bar);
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

    function commitPercent(saved) {
      percent = Number.isInteger(Number(saved)) && Number(saved) >= 1 && Number(saved) <= 99 ? String(saved) : DEFAULT_PERCENT;
      settings[0].value = percent;
      if (enabled) addProgressMarker();
    }

    async function readPercent() {
      const revision = ++percentRevision;
      const saved = String(await storage.get("autoLikeAtProgress.percent", Number(DEFAULT_PERCENT)));
      if (revision === percentRevision) commitPercent(saved);
    }

    async function loadSettings() {
      await readPercent();
      totalLikes = Number(await storage.get("autoLikeAtProgress.total", 0)) || 0;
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
      // Apply only a verified successful threshold, in explicit save order.
      // A failed save keeps the last persisted value and its visible marker.
      const save = percentWriteQueue.then(async () => {
        const revision = ++percentRevision;
        await storage.set("autoLikeAtProgress.percent", numericValue);
        if (revision === percentRevision) {
          percentRevision++;
          commitPercent(numericValue);
        } else {
          // Another verified storage read may represent a newer external
          // write. Re-read actual persisted state instead of replaying this ACK.
          await readPercent();
        }
      });
      percentWriteQueue = save.catch(() => {});
      return save;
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
      if (!enabled) { removeProgressMarker(); removeMarkerCopies(document); return; }
      enabled = false;
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      document.removeEventListener("loadedmetadata", navigationHandler, true);
      navigationHandler = null;
      unbindVideo();
      videoId = "";
      removeProgressMarker();
      removeMarkerCopies(document);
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