(() => {
  "use strict";

  const MESSAGE = "YTMH_SPONSORBLOCK_FETCH";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const CATEGORIES = {
    sponsor: ["sponsor"],
    all: ["sponsor", "selfpromo", "interaction", "intro", "outro", "preview", "music_offtopic", "filler"]
  };

  function createSponsorBlockModule(storage) {
    let enabled = false;
    let categoryMode = "sponsor";
    let video = null;
    let videoId = "";
    let requestToken = 0;
    let segments = [];
    let observer = null;
    let playerRoot = null;
    let retryTimer = null;
    let retryCount = 0;
    let timeUpdateHandler = null;
    let metadataHandler = null;
    const cache = new Map();
    const skipped = new Set();
    const settings = [{
      key: "categories",
      label: "Atlanacak segmentler",
      value: "sponsor",
      options: [
        { value: "sponsor", label: "Yalnızca sponsor" },
        { value: "all", label: "Tüm segment kategorileri" }
      ]
    }];

    function getVideoId() {
      const match = location.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})/);
      const id = new URL(location.href).searchParams.get("v") || match?.[1] || "";
      return VIDEO_ID.test(id) ? id : "";
    }

    function getRuntime() {
      const api = globalThis.browser || globalThis.chrome;
      return api?.runtime && typeof api.runtime.sendMessage === "function" ? api.runtime : null;
    }

    function stopWatchingVideo() {
      if (!video) return;
      video.removeEventListener("timeupdate", timeUpdateHandler);
      video.removeEventListener("loadedmetadata", metadataHandler);
      video.removeEventListener("emptied", metadataHandler);
      video = null;
    }

    async function fetchSegments(id) {
      const key = id + ":" + categoryMode;
      const cached = cache.get(key);
      if (cached && Date.now() - cached.time < 600000) return cached.items;
      const runtime = getRuntime();
      if (!runtime) throw new Error("Uzantı arka plan bağlantısı kullanılamıyor.");
      const token = ++requestToken;
      const response = await runtime.sendMessage({
        type: MESSAGE,
        videoId: id,
        categories: CATEGORIES[categoryMode]
      });
      if (token !== requestToken || !enabled || getVideoId() !== id) return null;
      if (!response?.ok || !Array.isArray(response.segments)) {
        throw new Error(response?.error || "SponsorBlock yanıtı geçersiz.");
      }
      const valid = response.segments.filter(item =>
        item && Array.isArray(item.segment) &&
        Number.isFinite(item.segment[0]) && Number.isFinite(item.segment[1]) &&
        item.segment[0] >= 0 && item.segment[1] > item.segment[0] &&
        typeof item.UUID === "string"
      ).map(item => ({ id: item.UUID, start: item.segment[0], end: item.segment[1] }));
      cache.set(key, { time: Date.now(), items: valid });
      if (cache.size > 80) cache.delete(cache.keys().next().value);
      return valid;
    }

    async function syncVideo() {
      if (!enabled) return;
      const id = getVideoId();
      if (!id) {
        requestToken++;
        videoId = "";
        segments = [];
        skipped.clear();
        stopWatchingVideo();
        return;
      }
      if (id !== videoId) {
        videoId = id;
        requestToken++;
        segments = [];
        skipped.clear();
        const lookupToken = requestToken;
        try {
          const result = await fetchSegments(id);
          if (lookupToken === requestToken && enabled && getVideoId() === id && Array.isArray(result)) {
            segments = result;
          }
        } catch (error) {
          if (lookupToken === requestToken && enabled && getVideoId() === id) {
            console.warn("[YTMH] SponsorBlock lookup failed:", error);
          }
        }
      }
      bindVideo();
    }

    function onTimeUpdate() {
      if (!enabled || !video || !segments.length || !videoId || getVideoId() !== videoId) return;
      const current = video.currentTime;
      const segment = segments.find(item =>
        !skipped.has(item.id) && current >= item.start && current < item.end
      );
      if (!segment) return;
      skipped.add(segment.id);
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      try { video.currentTime = Math.min(segment.end + 0.05, Math.max(0, video.duration - 0.05)); }
      catch (error) { console.debug("[YTMH] SponsorBlock seek failed:", error); }
    }

    function bindVideo() {
      const candidate = document.querySelector("#movie_player video.html5-main-video, #shorts-player video, ytd-shorts video, video");
      if (!candidate) {
        if (retryTimer === null && retryCount < 6) {
          retryCount++;
          retryTimer = setTimeout(() => {
            retryTimer = null;
            bindVideo();
          }, 200);
        }
        return;
      }
      retryCount = 0;
      if (candidate === video) return;
      stopWatchingVideo();
      video = candidate;
      timeUpdateHandler = onTimeUpdate;
      metadataHandler = onTimeUpdate;
      video.addEventListener("timeupdate", timeUpdateHandler);
      video.addEventListener("loadedmetadata", metadataHandler);
      video.addEventListener("emptied", metadataHandler);
      onTimeUpdate();
    }

    function attachPlayerObserver() {
      const root = document.querySelector("#movie_player, #shorts-player, ytd-shorts, ytd-reel-video-renderer");
      if (!root || root === playerRoot) return;
      observer?.disconnect();
      playerRoot = root;
      observer = new MutationObserver(() => bindVideo());
      observer.observe(root, { childList: true, subtree: true });
    }

    async function loadSettings() {
      categoryMode = await storage.get("sponsorBlock.categories", "sponsor");
      if (!Object.hasOwn(CATEGORIES, categoryMode)) categoryMode = "sponsor";
      settings[0].value = categoryMode;
    }

    async function setSetting(key, value) {
      if (key !== "categories" || !Object.hasOwn(CATEGORIES, value)) {
        throw new Error("Geçersiz SponsorBlock kategori seçimi.");
      }
      categoryMode = value;
      settings[0].value = value;
      await storage.set("sponsorBlock.categories", value);
      cache.clear();
      if (enabled) {
        videoId = "";
        await syncVideo();
      }
    }

    function onNavigation() {
      if (!enabled) return;
      videoId = "";
      segments = [];
      skipped.clear();
      requestToken++;
      syncVideo();
      attachPlayerObserver();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      document.addEventListener("yt-navigate-finish", onNavigation);
      document.addEventListener("yt-page-data-updated", onNavigation);
      document.addEventListener("yt-player-updated", onNavigation);
      onNavigation();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", onNavigation);
      document.removeEventListener("yt-page-data-updated", onNavigation);
      document.removeEventListener("yt-player-updated", onNavigation);
      requestToken++;
      stopWatchingVideo();
      observer?.disconnect();
      observer = null;
      playerRoot = null;
      clearTimeout(retryTimer);
      retryTimer = null;
      retryCount = 0;
      videoId = "";
      segments = [];
      skipped.clear();
    }

    return {
      id: "sponsorblock",
      label: "Sponsor ve Segment Atlayıcı",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.28",
      isNew: true,
      description: "SponsorBlock topluluk segmentlerini otomatik atlar.",
      details: "SponsorBlock topluluk veritabanındaki sponsor segmentlerini veya seçilen tüm segment kategorilerini otomatik atlar. Video kimliği ve kategoriye göre sonuçları 10 dakika önbelleğe alır. Yalnızca video zaman çizelgesini ileri alır; oy göndermez veya video verisini başka bir servise yüklemez.",
      defaultEnabled: false,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createSponsorBlockModule = createSponsorBlockModule;
})();
