(() => {
  "use strict";

  // Only watch-page title layers are shared with Anti-Translate. The map
  // stays private; other modules can ask whether the currently rendered
  // community layer owns the title and restore their own saved children.
  const watchTitleLayers = new WeakMap();
  const sameTitleChildren = (left, right) => Boolean(left && right && left.length === right.length &&
    left.every((child, index) => child === right[index]));
  globalThis.YTMH.getDeArrowWatchTitleLayer = element => watchTitleLayers.get(element)?.interface;
  function createTitleLayer(element, customTitle, inherited = null) {
    const layer = { children: inherited || [...element.childNodes], applied: null };
    if (inherited) {
      if (element.textContent !== customTitle) element.textContent = customTitle;
      layer.applied = [...element.childNodes];
    }
    layer.owns = () => element.textContent === customTitle && sameTitleChildren(layer.applied, [...element.childNodes]);
    layer.cloneNativeForCopiedDisplay = candidate => {
      const children = [...candidate.childNodes];
      if (!layer.owns() || candidate.textContent !== customTitle ||
          children.length !== layer.applied.length ||
          !layer.applied.every((node, index) => node.isEqualNode(children[index]))) return null;
      // The old renderer retains its real native children. A native clone
      // gets corresponding cloned originals, just as if it were cloned
      // before the community display was applied.
      return layer.children.map(node => node.cloneNode(true));
    };
    layer.interface = Object.freeze({
      owns: layer.owns,
      restoreUnderlying(expected, restored) {
        if (!layer.owns() || !sameTitleChildren(layer.children, expected)) return false;
        layer.children = [...restored];
        return true;
      }
    });
    layer.show = original => {
      if (original) { if (layer.owns()) element.replaceChildren(...layer.children); layer.applied = null; }
      else {
        if (!layer.owns()) {
          layer.children = [...element.childNodes];
          element.textContent = customTitle;
          layer.applied = [...element.childNodes];
        }
      }
    };
    return layer;
  }
  function createWatchTitleLayer(element, customTitle) {
    const layer = createTitleLayer(element, customTitle);
    watchTitleLayers.set(element, layer);
    return layer;
  }

  function prepareTitleOwnership(element, id, customTitle, previousItem, forcedId, restoreOnly = false) {
    const previous = previousItem?.record;
    const inherited = !forcedId && previous?.videoId === id && previousItem.titleElement !== element &&
      element.dataset.ytmhDeArrowApplied === id && !previous.originalShown
      ? previous.titleLayer?.cloneNativeForCopiedDisplay(element) || null : null;
    const originalTitle = inherited ? inherited.map(node => node.textContent || "").join("") : element.textContent || "";
    const titleLayer = forcedId ? createWatchTitleLayer(element, customTitle) : createTitleLayer(element, customTitle, inherited);
    if (restoreOnly || previous?.originalShown) titleLayer.show(true);
    else titleLayer.show(false);
    element.dataset.ytmhDeArrowOriginal = originalTitle;
    element.dataset.ytmhDeArrowApplied = id;
    return { originalTitle, customTitle, titleLayer };
  }

  const MESSAGE = "YTMH_DEARROW_BRANDING_FETCH";
  const SUBMIT_MESSAGE = "YTMH_DEARROW_BRANDING_SUBMIT";
  const CASUAL_VOTE_MESSAGE = "YTMH_DEARROW_CASUAL_VOTE";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-rich-grid-media",
    "ytd-rich-grid-slim-media",
    "ytd-video-renderer",
    "ytd-movie-renderer",
    "ytd-radio-renderer",
    "ytd-grid-movie-renderer",
    "ytd-compact-radio-renderer",
    "ytd-compact-movie-renderer",
    "ytd-playlist-video-renderer",
    "ytd-playlist-panel-video-renderer",
    "ytd-grid-playlist-renderer",
    "ytd-grid-show-renderer",
    "ytd-structured-description-video-lockup-renderer",
    ".lohp-large-shelf-container",
    ".lohp-medium-shelf",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "yt-lockup-view-model",
    "yt-lockup-view-model--wrapper",
    ".yt-lockup-video",
    ".related-video",
    "yt-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model-v2",
    "ytd-reel-item-renderer"
  ].join(",");
  const TITLE_SELECTOR = [
    "a#video-title",
    "a#video-title-link",
    "a.yt-lockup-metadata-view-model__title",
    "a.yt-lockup-metadata-view-model__title-link",
    "a.yt-lockup-metadata-view-model-wiz__title",
    ".yt-lockup-metadata-view-model-wiz__title",
    ".yt-lockup-metadata-view-model__title a",
    ".ytLockupMetadataViewModelTitle a",
    ".yt-lockup-metadata-view-model__title-text a",
    "#video-title",
    ".yt-lockup-metadata-view-model__title",
    ".yt-lockup-metadata-view-model__title-text",
    "h3 a",
    "h3"
  ].join(",");
  // Match upstream DeArrow/maze-utils selectors. In particular, do not
  // select YouTube's blurred placeholder image before the visible thumbnail.
  const IMAGE_SELECTOR = [
    "ytd-thumbnail:not([hidden]) img",
    "ytd-playlist-thumbnail yt-image img",
    "yt-img-shadow.ytd-hero-playlist-thumbnail-renderer img",
    "yt-shorts-lockup-view-model img",
    "ytm-shorts-lockup-view-model img",
    "ytm-shorts-lockup-view-model-v2 img",
    "yt-content-preview-image-view-model img",
    "yt-thumbnail-view-model img"
  ].join(",");

  function createDeArrowModule(storage) {
    let enabled = false;
    let replaceTitles = true;
    let replaceThumbnails = true;
    let fallback = "random";
    let observer = null;
    let observedRoot = null;
    let boundaryObserver = null;
    let observedAncestors = [];
    let frame = null;
    let navigationHandler = null;
    let activeRoute = "";
    const preferenceRevisions = new Map();
    const preferenceWriteTails = new Map();
    const cache = new Map();
    const pending = new Map();
    const tracked = new Set();
    const trackedByCard = new WeakMap();
    const requestQueue = [];
    let activeRequests = 0;
    const MAX_CONCURRENT_REQUESTS = 3;

    function enqueueRequest(operation) {
      return new Promise((resolve, reject) => {
        requestQueue.push({ operation, resolve, reject });
        pumpRequestQueue();
      });
    }

    function pumpRequestQueue() {
      while (activeRequests < MAX_CONCURRENT_REQUESTS && requestQueue.length) {
        const job = requestQueue.shift();
        activeRequests++;
        Promise.resolve().then(job.operation).then(job.resolve, job.reject).finally(() => {
          activeRequests--;
          pumpRequestQueue();
        });
      }
    }

    function clearQueuedRequests() {
      for (const job of requestQueue.splice(0)) job.resolve(null);
    }
    let submissionLauncher = null;
    let submissionPanel = null;
    let submissionBusyUpdater = null;
    const activeContributions = new Map();
    const settings = [
      { key: "titles", group:"Görünüm", label: "Topluluk önerisi başlıklarını göster", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "thumbnails", group:"Görünüm", label: "Topluluk önerisi görsellerini göster", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "fallback", group:"Görünüm", label: "Öneri yoksa kullanılacak görsel", value: "random", options: [{value:"random",label:"Videodan rastgele kare"},{value:"original",label:"YouTube'un kendi görseli"}] }
    ];
    settings.push({key:"submissionEnabled",group:"Öneri gönder",type:"submission-toggle",label:"Başlık veya görsel önerisi gönder",description:"Açınca bu videoya yeni başlık veya görsel önerebilir, mevcut önerileri olumlu ya da olumsuz değerlendirebilirsin.",hint:"Varsayılan kapalıdır.",value:"off",mountSubmission:container=>createSubmissionControls(container)});

    function getVideoIdFromHref(href) {
      if (typeof href !== "string" || !href.trim()) return "";
      try {
        const url = new URL(href, location.origin);
        const supportedOrigin = url.origin === location.origin ||
          ["https://www.youtube.com", "https://m.youtube.com", "https://youtube.com"].includes(url.origin);
        if (!supportedOrigin || !/^https?:$/.test(url.protocol) || url.username || url.password) return "";
        const id = /^\/watch\/?$/.test(url.pathname)
          ? url.searchParams.get("v") || ""
          : url.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || "";
        return VIDEO_ID.test(id) ? id : "";
      } catch { return ""; }
    }

    function getRuntime() {
      try {
        const api = globalThis.browser || globalThis.chrome;
        const runtime = api?.runtime;
        return runtime?.id && typeof runtime.sendMessage === "function" ? runtime : null;
      } catch {
        return null;
      }
    }

    function isInvalidExtensionContext(error) {
      return /extension context invalidated|context invalidated/i.test(String(error?.message || error || ""));
    }

    function invalidateBranding(id) {
      cache.delete(id);
      pending.delete(id);
    }

    function fetchBranding(id) {
      const cached = cache.get(id);
      if (cached?.retryAfter > Date.now()) return Promise.resolve(null);
      if (cached?.data && Date.now() - cached.time < 1800000) return Promise.resolve(cached.data);
      if (pending.has(id)) return pending.get(id);
      const runtime = getRuntime();
      if (!runtime) return Promise.resolve(null);
      const isCurrent = () => enabled && pending.get(id) === request;
      const request = Promise.resolve().then(async () => {
        for (let attempt = 0; attempt < 2; attempt++) {
          if (attempt) await new Promise(resolve => setTimeout(resolve, 1200));
          if (!isCurrent()) return null;
          const response = await enqueueRequest(() => {
            if (!isCurrent()) return null;
            return runtime.sendMessage({ type: MESSAGE, videoId: id });
          });
          if (!isCurrent()) return null;
          if (response?.ok && response.videoId === id && response.branding) {
            cache.set(id, { time: Date.now(), data: response.branding });
            if (cache.size > 500) cache.delete(cache.keys().next().value);
            return response.branding;
          }
          if (!attempt && response?.retryable === true) continue;
          // A stationary card gets one bounded retry for transient failures.
          // A mutation-heavy feed must not immediately repeat exhausted or
          // rate-limited lookups; a contribution invalidates this entry too.
          if (response?.retryable === true || Number.isInteger(response?.status)) {
            cache.set(id, { retryAfter: Date.now() + (response.status === 429 ? 60000 : 30000) });
            if (cache.size > 500) cache.delete(cache.keys().next().value);
          }
          return null;
        }
        return null;
      }).catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow lookup failed:", error);
          return null;
        })
        .finally(() => { if (pending.get(id) === request) pending.delete(id); });
      pending.set(id, request);
      return request;
    }

    function accepted(items) {
      if (!Array.isArray(items)) return null;
      // The service ranks submissions; the first result determines the
      // community choice. A rejected highest-ranked entry must not expose a
      // lower-ranked suggestion or bypass the configured original fallback.
      const first = items[0];
      return first && (first.locked || Number(first.votes) >= 0) ? first : null;
    }

    function parseDuration(value) {
      const text = String(value || "").trim();
      if (!/^\d+(?::[0-5]\d){1,2}$/.test(text)) return 0;
      const parts = text.split(":").map(Number);
      return parts.reduce((duration, part) => duration * 60 + part, 0);
    }

    const DURATION_SELECTOR = "ytd-thumbnail-overlay-time-status-renderer #text, .yt-badge-shape--thumbnail-duration .yt-badge-shape__text, .badge-shape-wiz--thumbnail-duration .badge-shape-wiz__text, .yt-badge-shape--thumbnail-duration, .badge-shape-wiz--thumbnail-duration, ytd-thumbnail-overlay-time-status-renderer";

    function getDuration(branding, card, id) {
      const apiDuration = Number(branding?.videoDuration);
      if (Number.isFinite(apiDuration) && apiDuration > 0) return apiDuration;
      const durationElement = card?.querySelector?.(DURATION_SELECTOR);
      const cardDuration = parseDuration(durationElement?.textContent || "");
      if (cardDuration > 0) return cardDuration;
      const activeVideo = card?.querySelector?.("video");
      if (getCardVideoId(card) === id && Number.isFinite(activeVideo?.duration) && activeVideo.duration > 0) return activeVideo.duration;
      // Watch-page data belongs only to the video whose identity can be
      // confirmed; never borrow the playing video's duration for feed cards.
      if (location.pathname !== "/watch" || getVideoIdFromHref(location.href) !== id) return 0;
      const details = window.ytInitialPlayerResponse?.videoDetails;
      const pageDuration = Number(details?.lengthSeconds);
      if (details?.videoId === id && Number.isFinite(pageDuration) && pageDuration > 0) return pageDuration;
      const watch = document.querySelector("ytd-watch-flexy[video-id]");
      const playerVideo = document.querySelector("#movie_player video");
      if (watch?.getAttribute("video-id") === id && Number.isFinite(playerVideo?.duration) && playerVideo.duration > 0) return playerVideo.duration;
      return 0;
    }

    function aleaRandom(seed) {
      // Match DeArrow's official seedrandom.alea(videoID) result so clients
      // without a submitted thumbnail choose the same deterministic frame.
      let n = 0xefc8249d;
      const mash = data => {
        data = String(data);
        for (let i = 0; i < data.length; i++) {
          n += data.charCodeAt(i);
          let h = 0.02519603282416938 * n;
          n = h >>> 0;
          h -= n;
          h *= n;
          n = h >>> 0;
          h -= n;
          n += h * 0x100000000;
        }
        return (n >>> 0) * 2.3283064365386963e-10;
      };
      let s0 = mash(" ");
      let s1 = mash(" ");
      let s2 = mash(" ");
      const textSeed = String(seed);
      s0 -= mash(textSeed); if (s0 < 0) s0 += 1;
      s1 -= mash(textSeed); if (s1 < 0) s1 += 1;
      s2 -= mash(textSeed); if (s2 < 0) s2 += 1;
      let carry = 1;
      return () => {
        const value = 2091639 * s0 + carry * 2.3283064365386963e-10;
        s0 = s1;
        s1 = s2;
        s2 = value - (carry = value | 0);
        return s2;
      };
    }

    function deterministicRandomTime(id) {
      let value = aleaRandom(id)();
      if (value > 0.9) value -= 0.9;
      return value;
    }

    const sponsorSegmentCache = new Map();
    const sponsorSegmentPending = new Map();

    function fetchSponsorRanges(videoId, duration) {
      const cacheKey = videoId + ":" + Math.round(duration);
      if (sponsorSegmentCache.has(cacheKey)) return Promise.resolve(sponsorSegmentCache.get(cacheKey));
      if (sponsorSegmentPending.has(cacheKey)) return sponsorSegmentPending.get(cacheKey);
      const runtime = getRuntime();
      if (!runtime || !enabled) return Promise.resolve(null);
      const isCurrent = () => enabled && sponsorSegmentPending.get(cacheKey) === request;
      // Concurrent fallback cards must use one segment reply, not race to
      // cache different outcomes. Queued/active departed-route work cannot
      // dispatch or publish ranges into the current route's cache.
      const request = Promise.resolve().then(async () => {
        if (!isCurrent()) return null;
        const response = await enqueueRequest(() => {
          if (!isCurrent()) return null;
          return runtime.sendMessage({
            type: "YTMH_SPONSORBLOCK_FETCH",
            videoId,
            categories: ["sponsor", "selfpromo", "exclusive_access", "interaction", "intro", "outro", "preview", "hook", "filler", "music_offtopic", "poi_highlight", "chapter"],
            actionTypes: ["skip"]
          });
        });
        if (!isCurrent() || !response?.ok || response.videoId !== videoId || !Array.isArray(response.segments)) return null;
        const ranges = response.segments
          .filter(item => item?.actionType === "skip" && Array.isArray(item.segment) &&
            Number.isFinite(item.segment[0]) && Number.isFinite(item.segment[1]) && item.segment[1] > item.segment[0])
          .map(item => [Math.max(0, item.segment[0] - 1), Math.min(duration, item.segment[1] + 1)])
          .sort((a, b) => a[0] - b[0]);
        sponsorSegmentCache.set(cacheKey, ranges);
        if (sponsorSegmentCache.size > 200) sponsorSegmentCache.delete(sponsorSegmentCache.keys().next().value);
        return ranges;
      }).catch(() => null).finally(() => {
        if (sponsorSegmentPending.get(cacheKey) === request) sponsorSegmentPending.delete(cacheKey);
      });
      sponsorSegmentPending.set(cacheKey, request);
      return request;
    }

    async function avoidSponsorSegments(videoId, duration, candidate) {
      const ranges = await fetchSponsorRanges(videoId, duration);
      if (!ranges) return candidate;
      if (!ranges.some(([start, end]) => candidate >= start && candidate <= end)) return candidate;
      const gaps = [];
      let cursor = 2;
      for (const [start, end] of ranges) {
        const safeEnd = Math.min(duration - 2, start);
        if (safeEnd - cursor >= 2) gaps.push([cursor, safeEnd]);
        cursor = Math.max(cursor, end);
      }
      if (duration - 2 - cursor >= 2) gaps.push([cursor, duration - 2]);
      const total = gaps.reduce((sum, [start, end]) => sum + end - start, 0);
      if (total <= 0) return null;
      let offset = deterministicRandomTime(videoId) * total;
      for (const [start, end] of gaps) {
        const length = end - start;
        if (offset <= length) return start + offset;
        offset -= length;
      }
      return gaps[gaps.length - 1][1];
    }

    async function getTimestamp(branding, card, id) {
      const thumb = accepted(branding?.thumbnails);
      if (thumb?.original) return null;
      if (thumb) {
        const timestamp = thumb.timestamp;
        const apiDuration = Number(branding?.videoDuration);
        if (typeof timestamp === "number" && Number.isFinite(timestamp) && timestamp >= 0 && timestamp <= 86400 &&
            (!Number.isFinite(apiDuration) || apiDuration <= 0 || timestamp < apiDuration)) return timestamp;
        // Do not request an invalid community frame or silently substitute it.
        return null;
      }
      if (fallback !== "random") return null;
      const duration = getDuration(branding, card, id);
      if (!Number.isFinite(duration) || duration <= 1) return null;
      const apiRandomTime = branding?.randomTime == null ? Number.NaN : Number(branding.randomTime);
      const randomTime = Number.isFinite(apiRandomTime) && apiRandomTime >= 0 && apiRandomTime <= 1
        ? apiRandomTime
        : deterministicRandomTime(id);
      const candidate = Math.max(0, Math.min(duration - 0.1, duration * randomTime));
      return await avoidSponsorSegments(id, duration, candidate);
    }

    function makeThumbnailUrl(id, timestamp, title = "", card = null) {
      const isCurrentWatchVideo = location.pathname === "/watch" &&
        getVideoIdFromHref(location.href) === id;
      const video = document.querySelector("#movie_player video");
      const watchIdentity = document.querySelector("ytd-watch-flexy[video-id]")?.getAttribute("video-id");
      const pageIdentity = window.ytInitialPlayerResponse?.videoDetails?.videoId;
      const watchIsLive = isCurrentWatchVideo &&
        (watchIdentity ? watchIdentity === id : pageIdentity === id) &&
        (!!document.querySelector("#movie_player .ytp-live, ytd-watch-flexy[is-live]") ||
          (!!video && video.readyState > 0 && video.duration === Infinity));
      const cardIsLive = !!card?.querySelector?.(
        'ytd-thumbnail-overlay-time-status-renderer[overlay-style="LIVE"], .yt-badge-shape--live, .badge-shape-wiz--live'
      );
      const isLivestream = watchIsLive || cardIsLive;
      const params = new URLSearchParams({
        videoID: id,
        time: String(timestamp),
        officialTime: "true",
        generateNow: String(isCurrentWatchVideo),
        isLivestream: String(isLivestream)
      });
      if (title) params.set("title", title);
      return "https://dearrow-thumb.ajay.app/api/v1/getThumbnail?" + params.toString();
    }

    function restoreOriginalThumbnail(imageElement, record, keepDecoded = false) {
      record.thumbnailRequestId = (Number(record.thumbnailRequestId) || 0) + 1;
      record.thumbnailController?.abort();
      record.thumbnailController = null;
      record.thumbnailLoading = false;
      writeOriginalThumbnail(imageElement, record);
      const retained = keepDecoded ? record.customObjectUrl : "";
      for (const objectUrl of new Set([record.customObjectUrl, record.pendingObjectUrl])) {
        if (objectUrl && objectUrl !== retained) {
          try { URL.revokeObjectURL(objectUrl); } catch {}
        }
      }
      record.customObjectUrl = retained;
      record.pendingObjectUrl = "";
      if (!keepDecoded || !record.fallbackDecoded) {
        record.fallbackImageUrl = "";
        record.fallbackDecoded = false;
      }
    }

    function writeOriginalThumbnail(imageElement, record) {
      if (!imageElement || !record.originalImage) return;
      // The browser's selected currentSrc may differ from the native fallback
      // attribute. Preserve the authored attributes, including absent vs empty,
      // and let the browser select the appropriate responsive image again.
      const src = record.originalImageAttribute;
      if (src == null) imageElement.removeAttribute("src");
      else imageElement.setAttribute("src", src);
      if (record.originalSrcset == null) imageElement.removeAttribute("srcset");
      else imageElement.setAttribute("srcset", record.originalSrcset);
    }

    function ownsThumbnailSource(imageElement, record) {
      const src = imageElement?.getAttribute("src");
      return Boolean(src && (src === record.customObjectUrl || src === record.pendingObjectUrl || src === record.fallbackImageUrl));
    }

    function rememberNativeThumbnail(imageElement, record) {
      if (!imageElement || !record.originalImage) return false;
      const src = imageElement.getAttribute("src");
      const srcset = imageElement.getAttribute("srcset");
      const owned = ownsThumbnailSource(imageElement, record);
      if (owned && srcset === null) return false;
      // currentSrc can still describe the previous blob while a new native
      // source is loading. Read the changed native attribute, not that blob.
      // Track its exact presence separately from the known resolved image.
      if (!owned && src !== record.originalImageAttribute) {
        if (src) record.originalImage = imageElement.src || src;
        else if (imageElement.currentSrc && ![record.customObjectUrl, record.pendingObjectUrl,
          record.fallbackImageUrl].includes(imageElement.currentSrc)) record.originalImage = imageElement.currentSrc;
        record.originalImageAttribute = src;
      }
      if (!owned || srcset !== null) record.originalSrcset = srcset;
      imageElement.dataset.ytmhDeArrowOriginal = record.originalImage;
      return true;
    }

    function clearThumbnailMarkers(imageElement) {
      if (!imageElement) return;
      delete imageElement.dataset.ytmhDeArrowApplied;
      delete imageElement.dataset.ytmhDeArrowOriginal;
      delete imageElement.dataset.ytmhDeArrowRequest;
      delete imageElement.dataset.ytmhDeArrowFallback;
    }

    function thumbnailIsCurrent(imageElement, record, requestId, controller) {
      const item = trackedByCard.get(record.card);
      return enabled && !controller.signal.aborted && record.thumbnailRequestId === requestId &&
        !record.originalShown && imageElement.isConnected && item?.record === record &&
        item.imageElement === imageElement && record.card.isConnected &&
        (record.forcedId ? getVideoIdFromHref(location.href) === record.videoId :
          getCardVideoId(record.card) === record.videoId);
    }

    function loadThumbnail(imageElement, url, signal, minWidth = 0) {
      return new Promise(resolve => {
        let settled = false;
        let deadline = null;
        const finish = loaded => {
          if (settled) return;
          settled = true;
          if (deadline !== null) clearTimeout(deadline);
          imageElement.removeEventListener("load", onLoad);
          imageElement.removeEventListener("error", onError);
          signal.removeEventListener("abort", onAbort);
          resolve(loaded);
        };
        const isDisplayed = () => imageElement.getAttribute("src") === url &&
          (typeof imageElement.currentSrc !== "string" || imageElement.currentSrc === url) &&
          imageElement.naturalWidth > minWidth && imageElement.naturalHeight > 0;
        const onLoad = () => finish(isDisplayed());
        const onError = () => finish(false);
        const onAbort = () => finish(false);
        if (signal.aborted) return finish(false);
        imageElement.addEventListener("load", onLoad);
        imageElement.addEventListener("error", onError);
        signal.addEventListener("abort", onAbort, { once: true });
        // Lazy or replaced native renderers can leave a decode without any
        // terminal event. Never keep the owned URL or loading state pending
        // forever; the existing failure/retry path will restore native media.
        deadline = setTimeout(() => finish(isDisplayed()), 10000);
        imageElement.src = url;
        imageElement.removeAttribute("srcset");
        // A decoded cached URL may already be displayed; a second assignment
        // does not necessarily emit another native load event.
        if (imageElement.complete && isDisplayed()) finish(true);
      });
    }

    async function setAutogeneratedFallback(imageElement, record, videoId, requestId, controller) {
      if (!record.randomFallback || !thumbnailIsCurrent(imageElement, record, requestId, controller)) return false;
      const fallbackUrl = "https://i.ytimg.com/vi_webp/" + encodeURIComponent(videoId) + "/hq1.webp";
      // Record ownership before decode, so recycling can restore this image
      // even if the fallback's load event has not fired yet.
      rememberNativeThumbnail(imageElement, record);
      record.fallbackImageUrl = fallbackUrl;
      record.fallbackDecoded = false;
      const loaded = await loadThumbnail(imageElement, fallbackUrl, controller.signal, 120);
      if (loaded && thumbnailIsCurrent(imageElement, record, requestId, controller)) {
        record.customImageRequest = fallbackUrl;
        record.fallbackDecoded = true;
        return true;
      }
      return false;
    }

    function createThumbnailRequestQueue(limit = 3) {
      const waiting = [];
      let active = 0;
      function removeWaiting(job) {
        const index = waiting.indexOf(job);
        if (index >= 0) waiting.splice(index, 1);
        job.signal.removeEventListener("abort", job.onAbort);
      }
      function pump() {
        while (active < limit && waiting.length) {
          let index = 0;
          for (let i = 1; i < waiting.length; i++) {
            if (waiting[i].priority > waiting[index].priority) index = i;
          }
          const job = waiting[index];
          removeWaiting(job);
          if (job.signal.aborted || !job.isCurrent()) { job.resolve(null); continue; }
          active++;
          try {
            // Start immediately when a slot exists; in-flight runtime requests
            // hold their slot until reply/timeout even if their owner retires.
            Promise.resolve(job.operation()).then(job.resolve, job.reject).finally(() => {
              active--;
              pump();
            });
          } catch (error) {
            active--;
            job.reject(error);
          }
        }
      }
      return {
        enqueue(operation, signal, isCurrent, priority = 0) {
          if (signal.aborted || !isCurrent()) return Promise.resolve(null);
          return new Promise((resolve, reject) => {
            const job = { operation, signal, isCurrent, priority, resolve, reject, onAbort: null };
            job.onAbort = () => { removeWaiting(job); resolve(null); pump(); };
            waiting.push(job);
            signal.addEventListener("abort", job.onAbort, { once: true });
            pump();
          });
        },
        clear() {
          for (const job of [...waiting]) { removeWaiting(job); job.resolve(null); }
        }
      };
    }

    const thumbnailRequestQueue = createThumbnailRequestQueue();

    function thumbnailRequestPriority(imageElement, userRequested) {
      if (userRequested) return 2;
      const rect = imageElement.getBoundingClientRect?.();
      return rect && rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 &&
        rect.left < globalThis.innerWidth && rect.top < globalThis.innerHeight ? 1 : 0;
    }

    async function setCommunityThumbnail(imageElement, record, userRequested = false) {
      const decodedUrl = record.customObjectUrl || (record.fallbackDecoded ? record.fallbackImageUrl : "");
      if (!imageElement || !record.customImage || (record.customUnavailable && !decodedUrl) || !enabled || record.originalShown) return;
      record.thumbnailController?.abort();
      const controller = new AbortController();
      record.thumbnailController = controller;
      record.thumbnailLoading = true;
      const requestId = (Number(record.thumbnailRequestId) || 0) + 1;
      record.thumbnailRequestId = requestId;
      const isCurrent = () => thumbnailIsCurrent(imageElement, record, requestId, controller);
      record.customImageRequest = record.customImage;
      imageElement.dataset.ytmhDeArrowRequest = record.customImage;

      // The official cache service returns HTTP 204 while a timestamp is queued.
      // Never assign that endpoint to img.src: only display a validated image
      // response, and retry the queued request with bounded backoff.
      const retryDelays = [0, 1800, 4000, 8000, 14000];
      try {
        // Keep a successfully decoded image for this card/request while the
        // user switches views. Otherwise every click would re-query the
        // service and might temporarily show the native image on a 204/error.
        if (decodedUrl && isCurrent()) {
          const isFallback = decodedUrl === record.fallbackImageUrl;
          rememberNativeThumbnail(imageElement, record);
          let loaded = false;
          try {
            loaded = await loadThumbnail(imageElement, decodedUrl, controller.signal, isFallback ? 120 : 0);
          } catch {}
          if (!isCurrent()) return;
          if (loaded) {
            record.customUnavailable = isFallback;
            if (isFallback && record.button) record.button.title = "Önerilen görsel henüz hazır değil; videodan alınan kare gösteriliyor.";
            return;
          }
          if (imageElement.getAttribute("src") === decodedUrl) writeOriginalThumbnail(imageElement, record);
          if (record.customObjectUrl === decodedUrl) {
            try { URL.revokeObjectURL(decodedUrl); } catch {}
            record.customObjectUrl = "";
          }
          if (record.fallbackImageUrl === decodedUrl) {
            record.fallbackImageUrl = "";
            record.fallbackDecoded = false;
          }
          record.customUnavailable = false;
        }
        for (let attempt = 0; attempt < retryDelays.length; attempt++) {
          if (retryDelays[attempt]) {
            await new Promise(resolve => setTimeout(resolve, retryDelays[attempt]));
          }
          if (!isCurrent()) return;

          try {
            const runtime = getRuntime();
            if (!runtime) continue;
            const params = new URL(record.customImage).searchParams;
            const requestedTimestamp = Number(params.get("time"));
            const response = await thumbnailRequestQueue.enqueue(() => runtime.sendMessage({
              type: "YTMH_DEARROW_THUMBNAIL_FETCH",
              videoId: record.videoId,
              timestamp: requestedTimestamp,
              title: params.get("title") || "",
              officialTime: params.get("officialTime") === "true",
              generateNow: params.get("generateNow") === "true",
              isLivestream: params.get("isLivestream") === "true"
            }), controller.signal, isCurrent, thumbnailRequestPriority(imageElement, userRequested));
            if (!isCurrent()) return;
            if (!response?.ok || response.status !== 200) continue;
            const contentType = response.contentType || "";
            if (!/^image\//i.test(contentType)) continue;
            const returnedTimestamp = Number(response.timestamp);
            if (!Number.isFinite(returnedTimestamp) || !Number.isFinite(requestedTimestamp) ||
                Math.abs(returnedTimestamp - requestedTimestamp) > 0.05 ||
                typeof response.base64 !== "string" || !response.base64) continue;

            const binary = atob(response.base64);
            const bytes = new Uint8Array(binary.length);
            for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
            const blob = new Blob([bytes], { type: contentType });
            if (!blob.size) continue;
            const objectUrl = URL.createObjectURL(blob);
            rememberNativeThumbnail(imageElement, record);
            record.pendingObjectUrl = objectUrl;
            const loaded = await loadThumbnail(imageElement, objectUrl, controller.signal);

            if (!isCurrent() || !loaded) {
              // Never leave an owned, rejected blob as a candidate native source
              // during backoff or when its renderer is replaced mid-decode.
              if (record.pendingObjectUrl === objectUrl && imageElement.getAttribute("src") === objectUrl) {
                writeOriginalThumbnail(imageElement, record);
              }
              URL.revokeObjectURL(objectUrl);
              if (record.pendingObjectUrl === objectUrl) record.pendingObjectUrl = "";
              if (!isCurrent()) return;
              continue;
            }
            if (record.customObjectUrl) {
              try { URL.revokeObjectURL(record.customObjectUrl); } catch {}
            }
            record.customObjectUrl = objectUrl;
            record.pendingObjectUrl = "";
            record.thumbnailRetryCount = attempt;
            return;
          } catch (error) {
            if (controller.signal.aborted) return;
            if (attempt === retryDelays.length - 1) {
              console.debug("[YTMH] DeArrow thumbnail cache request failed:", error);
            }
          }
        }

        if (isCurrent()) {
          record.customUnavailable = true;
          const fallbackLoaded = await setAutogeneratedFallback(imageElement, record, record.videoId, requestId, controller);
          if (!isCurrent()) return;
          if (fallbackLoaded) {
            record.originalShown = false;
            if (record.button) {
              record.button.title = "Önerilen görsel henüz hazır değil; videodan alınan kare gösteriliyor.";
            }
          } else {
            // A failed image does not mean the user chose the original title.
            // Keep the title toggle in community mode until explicitly clicked.
            restoreOriginalThumbnail(imageElement, record);
            if (record.button) {
              updateOriginalToggle(record.button, record);
            }
          }
        }
      } finally {
        if (record.thumbnailController === controller) {
          record.thumbnailController = null;
          record.thumbnailLoading = false;
        }
      }
    }

    function updateOriginalToggle(button, record) {
      button.textContent = record.originalShown ? "↷" : "↶";
      button.setAttribute("aria-pressed", String(record.originalShown));
      button.style.color = record.originalShown ? "#aabbd3" : "#ff7187";
      button.style.background = record.originalShown ? "rgba(148,163,184,.10)" : "rgba(255,70,98,.13)";
      button.style.borderColor = record.originalShown ? "rgba(148,163,184,.24)" : "rgba(255,86,111,.38)";
      const label = record.originalShown
        ? "DeArrow: topluluk başlığı ve küçük resmini göster"
        : "DeArrow: orijinal başlık ve küçük resmini göster";
      button.title = record.customUnavailable && !record.originalShown
        ? "Önerilen görsel alınamadı; " + label : label;
      button.setAttribute("aria-label", label);
    }

    function placeOriginalToggle(button, parent, titleLink) {
      if (titleLink?.isConnected && typeof titleLink.insertAdjacentElement === "function") {
        if (button.parentElement !== titleLink.parentElement || button.previousElementSibling !== titleLink) {
          titleLink.insertAdjacentElement("afterend", button);
        }
      } else if (button.parentElement !== parent) parent.append(button);
    }

    function reconcileCurrentCardTitle(item, restoreOnly = false) {
      const { card, record } = item;
      if (record.forcedId || !record.titleLayer || record.originalTitle === null || !record.customTitle ||
          (restoreOnly && card.contains(item.titleElement))) return;
      const titleElement = findCardTitle(card);
      if (!titleElement || titleElement === item.titleElement || getCardVideoId(card) !== record.videoId) return;
      // A physical click or stop can precede the mutation observer frame.
      // Resolve the same-video replacement now, not the detached old title.
      const next = prepareTitleOwnership(titleElement, record.videoId, record.customTitle, item, "", restoreOnly);
      restoreOwnedTitle(item.titleElement, record);
      item.titleElement = titleElement;
      Object.assign(record, next);
      if (!restoreOnly && record.button) {
        const link = titleElement.matches?.("a[href]") ? titleElement : titleElement.querySelector?.("a[href]");
        placeOriginalToggle(record.button, link?.parentElement || titleElement.parentElement || card, link);
      }
    }

    function reconcileCopiedCardThumbnail(item) {
      const { card, record, imageElement: retired } = item;
      if (record.forcedId || !record.originalImage || !record.customImage) return false;
      const current = findCardImage(card);
      if (!current || current === retired || current.dataset.ytmhDeArrowApplied !== record.videoId || getCardVideoId(card) !== record.videoId) return false;
      // Native hydration may clone an applied image, including its marker and
      // blob URL. It is not independently tracked. Transfer the same video's
      // existing ownership rather than toggling the detached retired image.
      const copiedSource = ownsThumbnailSource(current, record);
      const copiedSrcset = current.getAttribute("srcset");
      const decoded = record.customObjectUrl || (record.fallbackDecoded ? record.fallbackImageUrl : "");
      const keepDisplayed = copiedSource && !record.originalShown && current.getAttribute("src") === decoded && !copiedSrcset;
      rememberNativeThumbnail(retired, record);
      restoreOriginalThumbnail(ownsThumbnailSource(retired, record) ? retired : null, record, true);
      clearThumbnailMarkers(retired);
      item.imageElement = current;
      if (copiedSource) {
        if (copiedSrcset !== null) record.originalSrcset = copiedSrcset;
        // Pending (not decoded) URLs were revoked above. Never leave their
        // clones pointing at them. A known decoded URL stays cached.
        if (!keepDisplayed) writeOriginalThumbnail(current, record);
      } else {
        // A copied marker alone does not make fresh native hydration ours.
        rememberNativeThumbnail(current, record);
      }
      current.dataset.ytmhDeArrowOriginal = record.originalImage;
      return true;
    }

    function addOriginalToggle(parent, item, titleLink = null) {
      const { record } = item;
      if (!parent) return;
      // Native layout hydration may leave the old title wrapper connected but
      // hidden. Move the existing control (and its event handler) to the new
      // title rather than keeping a visually/keyboard inaccessible button.
      if (record.button) {
        placeOriginalToggle(record.button, parent, titleLink);
        return;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ytmh-dearrow-original";
      button.style.cssText = "display:inline-grid;place-items:center;width:17px;height:17px;min-width:17px;margin-inline-start:4px;padding:0;border:1px solid rgba(255,86,111,.38);border-radius:50%;background:rgba(255,70,98,.13);color:#ff7187;font:700 12px/1 Arial,sans-serif;opacity:.96;cursor:pointer;vertical-align:middle;";
      updateOriginalToggle(button, record);
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        reconcileCurrentCardTitle(item);
        reconcileCopiedCardThumbnail(item);
        const { titleElement, imageElement } = item;
        record.originalShown = !record.originalShown;
        if (!record.originalShown) { record.customUnavailable = false; record.thumbnailRetryCount = 0; }
        if (titleElement && record.originalTitle !== null) {
          if (record.titleLayer) record.titleLayer.show(record.originalShown);
          else titleElement.textContent = record.originalShown ? record.originalTitle : record.customTitle;
        }
        if (imageElement && record.originalImage) {
          rememberNativeThumbnail(imageElement, record);
          if (record.originalShown) restoreOriginalThumbnail(imageElement, record, true);
          else setCommunityThumbnail(imageElement, record, true);
        }
        updateOriginalToggle(button, record);
      });
      placeOriginalToggle(button, parent, titleLink);
      record.button = button;
    }

    function queryOwned(card, selector) {
      const first = card.querySelector(selector);
      if (!first || first.closest(CARD_SELECTOR) === card) return first;
      return [...card.querySelectorAll(selector)].find(node => node.closest(CARD_SELECTOR) === card) || null;
    }

    function findCardImage(card) {
      // A generic ancestor can match before a nested blurred placeholder.
      // Exclude the entire blurred-image subtree, not just one ancestor in
      // the selector, so the toggle changes the actual cover image.
      const candidates = card.matches?.(IMAGE_SELECTOR) ? [card] : card.querySelectorAll(IMAGE_SELECTOR);
      const owned = [...candidates].filter(image => image.closest(CARD_SELECTOR) === card &&
        !image.closest(".ytThumbnailViewModelBlurredImage, .yt-thumbnail-view-model__blurred-image, .blurred-image"));
      // Preserve the ordinary single/lazy-image path with no geometry reads.
      // Hydration can leave an older unclassified image beside the actual
      // cover. Prefer the physically rendered sibling, not DOM order. Offscreen
      // images still have layout geometry and remain eligible.
      if (owned.length < 2) return owned[0] || null;
      const eligible = owned.filter(image => !image.closest("[hidden]"));
      const rendered = eligible.find(image => {
        const rect = image.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && !["hidden", "collapse"].includes(getComputedStyle(image).visibility);
      });
      return rendered || eligible[0] || owned[0] || null;
    }

    function findCardTitle(card) {
      // A selector list returns the first matching DOM node, not the most
      // specific selector. Preserve clickable links nested in h3/wrappers.
      return queryOwned(card, "a#video-title, a#video-title-link, a.yt-lockup-metadata-view-model__title, a.yt-lockup-metadata-view-model__title-link, a.yt-lockup-metadata-view-model-wiz__title, .yt-lockup-metadata-view-model__title a, .ytLockupMetadataViewModelTitle a, .yt-lockup-metadata-view-model__title-text a, h3 a") ||
        (card.matches?.(TITLE_SELECTOR) ? card : queryOwned(card, TITLE_SELECTOR));
    }

    function getCardVideoId(card) {
      const thumbnail = queryOwned(card, "yt-thumbnail-view-model, ytd-thumbnail, yt-content-preview-image-view-model, ytm-shorts-lockup-view-model");
      const thumbnailImage = findCardImage(card);
      const thumbnailLink = card.matches?.("a[href]") ? card :
        queryOwned(card, "a#thumbnail, a.reel-item-endpoint, a.yt-lockup-view-model__content-image, a.ytLockupViewModelContentImage, a.yt-lockup-view-model-wiz__content-image") ||
        thumbnailImage?.closest?.("a[href]") || thumbnail?.parentElement?.closest?.("a[href]");
      const title = findCardTitle(card);
      const titleLink = title?.matches?.("a[href]") ? title :
        title?.querySelector?.("a[href]") || title?.closest?.("a[href]");
      const hrefs = [thumbnailLink, titleLink].filter(Boolean).map(link => link.getAttribute("href")).filter(href => href?.trim());
      if (hrefs.length) {
        const ids = hrefs.map(getVideoIdFromHref);
        // YouTube recycles native title and thumbnail links independently.
        // Do not apply a community title/image until both identify the same
        // genuine video (or the one available native link is unambiguous).
        if (ids.some(id => !id) || new Set(ids).size !== 1) return "";
        return ids[0];
      }
      const fallbackLink = queryOwned(card, "a[href*='/watch?'],a[href*='/shorts/'],a[href*='/live/'],a[href*='/embed/']");
      return getVideoIdFromHref(fallbackLink?.getAttribute("href") || "");
    }

    let cardRequests = new WeakMap();
    const pendingRoots = new Set();

    async function applyToCard(card, forcedId = "") {
      if (!enabled || !card?.isConnected) return;
      const id = forcedId || getCardVideoId(card);
      const trackedItem = trackedByCard.get(card);
      if (trackedItem && trackedItem.record.videoId !== id) restoreCard(trackedItem);
      else if (trackedItem && reconcileCopiedCardThumbnail(trackedItem) && !trackedItem.record.originalShown) {
        void setCommunityThumbnail(trackedItem.imageElement, trackedItem.record);
      }
      if (!id || cardRequests.get(card)?.id === id) return;
      const request = { id };
      cardRequests.set(card, request);
      const isCurrent = () => enabled && card.isConnected && cardRequests.get(card) === request &&
        (forcedId ? getVideoIdFromHref(location.href) === id : getCardVideoId(card) === id);
      let branding, timestamp;
      try {
        branding = await fetchBranding(id);
        if (!branding || !isCurrent()) return;
        // Forced watch roots are title-only; #columns can contain unrelated
        // recommendation thumbnails, which each have their own card identity.
        timestamp = replaceThumbnails && !forcedId ? await getTimestamp(branding, card, id) : null;
        if (!isCurrent()) return;
      } finally {
        if (cardRequests.get(card) === request) cardRequests.delete(card);
      }
      const titleElement = forcedId
        ? card.querySelector("#title h1 yt-formatted-string, h1.ytd-watch-metadata yt-formatted-string") ||
          card.querySelector("#title h1, h1.ytd-watch-metadata")
        : findCardTitle(card);
      // Re-query after the asynchronous branding lookup: YouTube often inserts or lazy-loads the thumbnail while the API request is pending.
      const imageElement = forcedId ? null : findCardImage(card);
      const previousItem = trackedByCard.get(card);
      if (previousItem && imageElement && previousItem.imageElement === imageElement &&
          rememberNativeThumbnail(imageElement, previousItem.record) &&
          (previousItem.record.customObjectUrl || previousItem.record.fallbackDecoded) &&
          !previousItem.record.thumbnailLoading &&
          !previousItem.record.originalShown) {
        setCommunityThumbnail(imageElement, previousItem.record);
      }
      let record = { originalTitle: null, customTitle: null, originalImage: "", originalImageAttribute: null, originalSrcset: null, customImage: "", customImageRequest: "", customObjectUrl: "", thumbnailController: null, thumbnailRequestId: 0, thumbnailLoading: false, thumbnailRetryCount: 0, button: null, originalShown: false, customUnavailable: false, randomFallback: !accepted(branding?.thumbnails) && fallback === "random", videoId: id, fallbackImageUrl: "", fallbackDecoded: false, pendingObjectUrl: "", card, forcedId };
      let changed = false;

      const title = replaceTitles ? accepted(branding.titles) : null;
      const previousTitle = previousItem?.titleElement === titleElement ? previousItem.record : null;
      const currentTitle = titleElement?.textContent || "";
      const refreshedTitle = previousTitle && !previousTitle.originalShown &&
        previousTitle.customTitle !== null && (currentTitle !== previousTitle.customTitle ||
          (previousTitle.titleLayer && !previousTitle.titleLayer.owns()));
      const replacedCardTitle = !forcedId && previousItem?.record.videoId === id &&
        previousItem.titleElement !== titleElement && previousItem.record.titleLayer;
      if (title && !title.original && typeof title.title === "string" && title.title.trim() && titleElement &&
          (titleElement.dataset.ytmhDeArrowApplied !== id || refreshedTitle || replacedCardTitle)) {
        // A new title renderer for the same video must preserve the user's
        // view choice and never mistake a copied community marker for an
        // already owned title node.
        Object.assign(record, prepareTitleOwnership(titleElement, id, title.title.replace(/‹/gu, "<"), previousItem, forcedId));
        changed = true;
      }

      if (timestamp !== null && imageElement && imageElement.dataset.ytmhDeArrowApplied !== id) {
        record.originalSrcset = imageElement.getAttribute("srcset");
        record.originalImage = imageElement.currentSrc || imageElement.src || imageElement.getAttribute("src") || "";
        record.originalImageAttribute = imageElement.getAttribute("src");
        record.customImage = makeThumbnailUrl(id, timestamp, title?.title || "", card);
        if (record.originalImage && record.originalImage !== record.customImage) {
          imageElement.dataset.ytmhDeArrowOriginal = record.originalImage;
          imageElement.dataset.ytmhDeArrowApplied = id;
          imageElement.dataset.ytmhDeArrowFallback = "";
          changed = true;
        }
      }

      if (changed) {
        const updateThumbnail = Boolean(record.originalImage);
        const previous = previousItem?.record.videoId === id ? previousItem : null;
        if (previous) {
          if (record.originalImage) {
            if (previous.imageElement !== imageElement) {
              rememberNativeThumbnail(previous.imageElement, previous.record);
              const sameRequest = previous.record.customImage === record.customImage;
              restoreOriginalThumbnail(ownsThumbnailSource(previous.imageElement, previous.record) ? previous.imageElement : null, previous.record, sameRequest);
              clearThumbnailMarkers(previous.imageElement);
            }
            previous.record.originalImage = record.originalImage;
            previous.record.originalImageAttribute = record.originalImageAttribute;
            previous.record.originalSrcset = record.originalSrcset;
            previous.record.customImage = record.customImage;
            previous.imageElement = imageElement;
          }
          if (record.originalTitle !== null) {
            if (previous.titleElement !== titleElement) restoreOwnedTitle(previous.titleElement, previous.record);
            previous.titleElement = titleElement;
            previous.record.originalTitle = record.originalTitle;
            previous.record.customTitle = record.customTitle;
            previous.record.titleLayer = record.titleLayer;
          }
          record = previous.record;
        }
        const item = previous || { card, titleElement, imageElement, record };
        if (!previous) {
          tracked.add(item);
          trackedByCard.set(card, item);
        }
        const ownLinks = forcedId ? [] : [...card.querySelectorAll("a[href]")].filter(anchor => anchor.closest(CARD_SELECTOR) === card);
        const titleLink = titleElement?.matches?.("a[href]") ? titleElement :
          titleElement?.querySelector?.("a[href]") ||
          ownLinks.find(anchor => getVideoIdFromHref(anchor.href) === id && (anchor.matches("a#video-title,a#video-title-link,.yt-lockup-metadata-view-model__title a,.ytLockupMetadataViewModelTitle a") || anchor.closest("h3"))) ||
          ownLinks.find(anchor => getVideoIdFromHref(anchor.href) === id) || null;
        const parent = titleLink?.parentElement || titleElement?.parentElement || imageElement?.closest?.("a[href]")?.parentElement || card;
        addOriginalToggle(parent, item, titleLink);
        if (updateThumbnail) void setCommunityThumbnail(imageElement, record);
      }
    }

    function collectCards(root) {
      if (!root || root.nodeType !== Node.ELEMENT_NODE) return [];
      const result = [];
      if (root.matches?.(CARD_SELECTOR)) result.push(root);
      result.push(...root.querySelectorAll(CARD_SELECTOR));
      return result;
    }

    function scheduleNodes(nodes) {
      if (!enabled) return;
      for (const node of nodes) if (node?.nodeType === Node.ELEMENT_NODE) pendingRoots.add(node);
      if (frame !== null || !pendingRoots.size) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const roots = [...pendingRoots];
        pendingRoots.clear();
        const cards = new Set();
        const watchRoot = document.querySelector("ytd-watch-metadata") || document.querySelector("ytd-watch-flexy #columns");
        const watchId = getVideoIdFromHref(location.href);
        for (const root of roots) {
          if (!root.isConnected) continue;
          if (root === watchRoot && watchId) {
            void applyToCard(watchRoot, watchId).catch(error => {
              if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow watch processing failed:", error);
            });
          }
          for (const card of collectCards(root)) cards.add(card);
          const card = root.closest?.(CARD_SELECTOR);
          if (card) cards.add(card);
        }
        for (const card of cards) {
          void applyToCard(card).catch(error => {
            if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow queued card processing failed:", error);
          });
        }
      });
    }

    function removeSubmissionControls() {
      submissionLauncher?.remove();
      submissionPanel?.remove();
      submissionLauncher = null;
      submissionPanel = null;
      submissionBusyUpdater = null;
    }

    function createSubmissionControls(container) {
      const videoId = getVideoIdFromHref(location.href);
      if (!enabled || !container || submissionPanel?.isConnected || settings.find(item => item.key === "submissionEnabled")?.value !== "on") return;
      if (!videoId) {
        const note = document.createElement("p");
        note.textContent = "Öneri göndermek için önce bir YouTube video sayfası aç.";
        note.style.cssText = "margin:2px 0;color:#aebfdd;font:9px/1.4 Inter,Segoe UI,Arial,sans-serif;";
        container.append(note);
        submissionPanel = note;
        return;
      }
      const launcher = document.createElement("button");
      launcher.type = "button";
      launcher.textContent = "Başlık/Görsel +";
      launcher.title = "Topluluk için başlık veya görsel öner";
      launcher.style.cssText = "position:relative;right:auto;bottom:auto;z-index:1;margin-top:5px;padding:7px 10px;border:1px solid rgba(255,255,255,.35);border-radius:8px;background:rgba(18,25,38,.94);color:#fff;font:600 12px Roboto,Arial,sans-serif;cursor:pointer;";
      const panel = document.createElement("div");
      panel.hidden = false;
      panel.style.cssText = "position:relative;right:auto;bottom:auto;z-index:1;display:grid;gap:6px;width:100%;max-width:100%;margin:0;padding:0;border:0;border-radius:0;background:transparent;color:#fff;box-shadow:none;font:10px/1.4 Roboto,Arial,sans-serif;";
      const heading = document.createElement("strong");
      heading.textContent = "Topluluk önerisi gönder";
      heading.style.cssText = "display:block;margin:1px 0 2px;color:#dce7ff;font-size:9px;font-weight:800;";
      const title = document.createElement("input");
      title.type = "text";
      title.maxLength = 200;
      title.placeholder = "Yeni başlık (isteğe bağlı)";
      title.style.cssText = "box-sizing:border-box;width:100%;margin:0;padding:5px 7px;border:1px solid #59677c;border-radius:6px;background:#202a3b;color:#fff;font:10px Roboto,Arial,sans-serif;";
      const timestamp = document.createElement("input");
      timestamp.type = "number";
      timestamp.min = "0";
      timestamp.step = "0.1";
      timestamp.placeholder = "Görselin alınacağı saniye";
      timestamp.style.cssText = title.style.cssText;
      const useCurrent = document.createElement("button");
      useCurrent.type = "button";
      useCurrent.textContent = "Şu anki zamanı kullan";
      useCurrent.style.cssText = "margin:0;padding:5px 7px;border:1px solid #60718a;border-radius:6px;background:#293d68;color:#fff;font:600 9px Roboto,Arial,sans-serif;cursor:pointer;";
      const status = document.createElement("div");
      status.style.cssText = "min-height:0;margin:2px 0;color:#cbd5e1;font-size:9px;";
      const send = document.createElement("button");
      send.type = "button";
      send.textContent = "Gönder";
      send.style.cssText = useCurrent.style.cssText;
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "Kapat";
      close.style.cssText = useCurrent.style.cssText;
      const writeButtons = [send];
      function updateContributionButtons() {
        for (const button of writeButtons) button.disabled = activeContributions.has(videoId);
      }
      function isCurrentForm() {
        return enabled && submissionPanel === panel && panel.isConnected &&
          settings.find(item => item.key === "submissionEnabled")?.value === "on" &&
          getVideoIdFromHref(location.href) === videoId;
      }
      function requireCurrentForm() {
        if (!isCurrentForm()) throw new Error("Video veya öneri paneli değişti.");
        const watchId = document.querySelector("ytd-watch-flexy[video-id]")?.getAttribute("video-id");
        if (location.pathname === "/watch" && watchId && watchId !== videoId) {
          throw new Error("Oynatıcı henüz bu videoya geçmedi.");
        }
      }
      function currentPlayer() {
        requireCurrentForm();
        const video = document.querySelector("#movie_player video");
        if (!video?.isConnected || !Number.isFinite(video.duration) || video.duration <= 0) {
          throw new Error("Oynatıcı süresi okunamadı.");
        }
        return video;
      }
      async function contributionIdentity() {
        requireCurrentForm();
        const identity = globalThis.YTMH?.serviceIdentity;
        if (!identity?.getLocal) throw new Error("Kullanıcı bilgisi alınamadı.");
        const localUserId = await identity.getLocal(storage, "deArrow");
        requireCurrentForm();
        return localUserId;
      }
      async function runContribution(operation, failureMessage) {
        if (activeContributions.has(videoId) || !isCurrentForm()) return;
        const token = {};
        activeContributions.set(videoId, token);
        updateContributionButtons();
        try {
          const successMessage = await operation();
          // A request already dispatched belongs to the old video even when
          // the user has since navigated. Invalidate that cache, but do not
          // rerender or reset the new page/form on its late acknowledgement.
          invalidateBranding(videoId);
          if (isCurrentForm()) {
            status.textContent = successMessage;
            restoreAll();
            scanPage();
          }
        } catch (error) {
          if (isCurrentForm()) status.textContent = error?.message || failureMessage;
        } finally {
          if (activeContributions.get(videoId) === token) activeContributions.delete(videoId);
          updateContributionButtons();
          submissionBusyUpdater?.();
        }
      }
      async function dispatchContribution(message, failureMessage) {
        requireCurrentForm();
        const runtime = getRuntime();
        if (!runtime) throw new Error("Gerekli bağlantı kurulamadı.");
        const response = await runtime.sendMessage(message);
        if (!response?.ok) throw new Error(response?.error || failureMessage);
      }

      useCurrent.addEventListener("click", () => {
        try {
          const video = currentPlayer();
          if (!Number.isFinite(video.currentTime)) throw new Error("Oynatıcı zamanı okunamadı.");
          timestamp.value = video.currentTime.toFixed(1);
        } catch (error) { if (isCurrentForm()) status.textContent = error.message; }
      });
      send.addEventListener("click", () => void runContribution(async () => {
        const titleValue = title.value.trim();
        const timeValue = timestamp.value.trim() === "" ? null : Number(timestamp.value);
        if (!titleValue && timeValue === null) throw new Error("Bir başlık yaz veya görselin alınacağı saniyeyi gir.");
        const validTime = duration => timeValue === null ||
          (Number.isFinite(timeValue) && timeValue >= 0 && timeValue < duration);
        if (titleValue.length > 200 || !validTime(currentPlayer().duration)) {
          throw new Error("Başlık veya görsel zamanı geçersiz.");
        }
        const localUserId = await contributionIdentity();
        const duration = currentPlayer().duration;
        if (!validTime(duration)) throw new Error("Başlık veya görsel zamanı geçersiz.");
        await dispatchContribution({
          type: SUBMIT_MESSAGE, videoId, localUserId,
          title: titleValue ? { title: titleValue, original: false } : null,
          thumbnail: timeValue === null ? null : { timestamp: timeValue, original: false },
          videoDuration: duration
        }, "Öneri gönderilemedi.");
        return "Öneri gönderildi.";
      }, "Öneri gönderilemedi."));
      const voteTitle = downvote => runContribution(async () => {
        requireCurrentForm();
        const branding = await fetchBranding(videoId);
        requireCurrentForm();
        const item = accepted(branding?.titles);
        if (!item) throw new Error("Değerlendirilecek topluluk başlığı bulunamadı.");
        const localUserId = await contributionIdentity();
        const duration = currentPlayer().duration;
        await dispatchContribution({
          type: SUBMIT_MESSAGE, videoId, localUserId,
          title: { title: item.title, original: !!item.original }, thumbnail: null,
          videoDuration: duration, downvote
        }, "Başlık oyu gönderilemedi.");
        return downvote ? "Başlık olumsuz değerlendirildi." : "Başlık olumlu değerlendirildi.";
      }, "Başlık oyu gönderilemedi.");
      const voteThumbnail = downvote => runContribution(async () => {
        requireCurrentForm();
        const branding = await fetchBranding(videoId);
        requireCurrentForm();
        const item = accepted(branding?.thumbnails);
        if (!item) throw new Error("Değerlendirilecek topluluk görseli bulunamadı.");
        const localUserId = await contributionIdentity();
        const duration = currentPlayer().duration;
        await dispatchContribution({
          type: SUBMIT_MESSAGE, videoId, localUserId,
          title: null,
          thumbnail: item.original ? { original: true } : { timestamp: Number(item.timestamp), original: false },
          videoDuration: duration, downvote
        }, "Görsel değerlendirmesi gönderilemedi.");
        return downvote ? "Görsel olumsuz değerlendirildi." : "Görsel olumlu değerlendirildi.";
      }, "Görsel değerlendirmesi gönderilemedi.");
      const voteRow = document.createElement("div");
      voteRow.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;margin-top:7px;";
      const makeVoteButton = (label, handler) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.style.cssText = useCurrent.style.cssText;
        button.addEventListener("click", () => void handler());
        writeButtons.push(button);
        return button;
      };
      voteRow.append(
        makeVoteButton("Başlığı beğen", () => voteTitle(false)),
        makeVoteButton("Başlığı beğenme", () => voteTitle(true)),
        makeVoteButton("Görseli beğen", () => voteThumbnail(false)),
        makeVoteButton("Görseli beğenme", () => voteThumbnail(true))
      );
      const casualCategories = document.createElement("select");
      casualCategories.multiple = true;
      casualCategories.size = 2;
      casualCategories.title = "Videoyu hangi yönden değerlendirdiğini seç";
      casualCategories.style.cssText = "box-sizing:border-box;width:100%;margin-top:9px;padding:6px;border:1px solid #59677c;border-radius:6px;background:#202a3b;color:#fff;";
      for (const [value, label] of [["funny","Komik"],["creative","Yaratıcı"],["clever","Zekice"],["descriptive","Açıklayıcı"],["other","Diğer"]]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        casualCategories.append(option);
      }
      const voteCasual = downvote => runContribution(async () => {
        requireCurrentForm();
        const categories = Array.from(casualCategories.selectedOptions, option => option.value);
        if (!categories.length) throw new Error("Video değerlendirmesi için en az bir konu seç.");
        const videoTitle = document.title.replace(/\s+-\s+YouTube$/i, "").trim();
        const localUserId = await contributionIdentity();
        await dispatchContribution({
          type: CASUAL_VOTE_MESSAGE, videoId, localUserId, categories, downvote,
          title: videoTitle
        }, "Video değerlendirmesi gönderilemedi.");
        return downvote ? "Video olumsuz değerlendirildi." : "Video olumlu değerlendirildi.";
      }, "Video değerlendirmesi gönderilemedi.");
      const casualVoteRow = document.createElement("div");
      casualVoteRow.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;";
      casualVoteRow.append(
        makeVoteButton("Videoyu beğen", () => voteCasual(false)),
        makeVoteButton("Videoyu beğenme", () => voteCasual(true))
      );
      close.hidden = true;
      panel.append(heading,title,timestamp,useCurrent,status,send,voteRow,casualCategories,casualVoteRow);
      container.append(panel);
      submissionLauncher = null;
      submissionPanel = panel;
      submissionBusyUpdater = updateContributionButtons;
      updateContributionButtons();
    }

    function scanPage() {
      if (!enabled) return;
      const cards = document.querySelectorAll(CARD_SELECTOR);
      for (const card of cards) {
        void applyToCard(card).catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow card processing failed:", error);
        });
      }
      const watchId = getVideoIdFromHref(location.href);
      const watchRoot = document.querySelector("ytd-watch-metadata") || document.querySelector("ytd-watch-flexy #columns");
      if (watchId && watchRoot) {
        void applyToCard(watchRoot, watchId).catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow watch processing failed:", error);
        });
      }
      attachObserver();
    }

    function cleanupRemovedCards(node) {
      if (node?.nodeType !== Node.ELEMENT_NODE) return;
      const removed = collectCards(node);
      const watchSelector = "ytd-watch-metadata, ytd-watch-flexy #columns";
      if (trackedByCard.has(node) || node.matches?.(watchSelector)) removed.push(node);
      removed.push(...node.querySelectorAll(watchSelector));
      for (const card of removed) {
        if (card.isConnected) continue; // A same-batch move keeps its ownership.
        cardRequests.delete(card);
        const item = trackedByCard.get(card);
        if (item) restoreCard(item);
      }
    }

    function onNativeThumbnailLoad(event) {
      const image = event.target;
      if (!enabled || !replaceThumbnails || image?.tagName !== "IMG" ||
          !image.isConnected || !image.currentSrc || image.dataset.ytmhDeArrowApplied) return;
      const card = image.closest(CARD_SELECTOR);
      if (card && findCardImage(card) === image) scheduleNodes([card]);
    }

    function watchRootBoundary(root) {
      // A scoped observer on the app cannot see its own removal. Watch only
      // direct children of its ancestor chain, not a second document subtree.
      const ancestors = [];
      for (let parent = root?.parentNode || (!root ? document.documentElement || document : null);
        parent; parent = parent.parentNode) ancestors.push(parent);
      if (ancestors.length === observedAncestors.length && ancestors.every((node, i) => node === observedAncestors[i])) return;
      boundaryObserver?.disconnect();
      boundaryObserver = null;
      observedAncestors = ancestors;
      if (!ancestors.length) return;
      boundaryObserver = new MutationObserver(() => {
        if (!enabled) return;
        const current = document.querySelector("ytd-app") || document.body;
        if (current !== observedRoot) scanPage();
        else watchRootBoundary(current); // Same-root reparent: keep current ownership.
      });
      for (const parent of ancestors) boundaryObserver.observe(parent, { childList: true });
    }

    function attachObserver() {
      const root = document.querySelector("ytd-app") || document.body;
      watchRootBoundary(root);
      if (root === observedRoot) return;
      observer?.disconnect();
      observer = null;
      const previous = observedRoot;
      previous?.removeEventListener("load", onNativeThumbnailLoad, true);
      if (previous) {
        cleanupRemovedCards(previous);
        // The retired root can be emptied before its parent observer runs.
        // Restore any detached tracked owner even if it is no longer a child.
        for (const item of tracked) if (!item.card.isConnected) {
          cardRequests.delete(item.card);
          restoreCard(item);
        }
      }
      observedRoot = root;
      if (!root) return;
      // Lazy srcset-only images can acquire currentSrc without mutating any
      // attributes. Capture the native load to revisit the owning card.
      root.addEventListener("load", onNativeThumbnailLoad, true);
      observer = new MutationObserver(records => {
        const added = [];
        for (const record of records) {
          if (record.type === "attributes" && record.target.closest(CARD_SELECTOR)) added.push(record.target);
          if (record.type === "characterData" || record.type === "childList") {
            const parent = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
            // A feed card can render its duration after the initial branding
            // lookup through a text-only hydration. Random fallback needs that
            // duration; revisit only the owning card with no existing cover.
            if (replaceThumbnails && fallback === "random") {
              const durationNode = parent?.closest?.(DURATION_SELECTOR);
              const durationCard = durationNode?.closest?.(CARD_SELECTOR);
              if (durationCard && parseDuration(durationNode.textContent) > 1 &&
                  !trackedByCard.get(durationCard)?.record.originalImage) added.push(durationCard);
            }
            // The watch title may be a nested yt-formatted-string and has no
            // video-card ancestor. Check the actual tracked title node instead
            // of guessing it from the list of clickable card-title selectors.
            const watchRoot = parent?.closest("ytd-watch-metadata") || parent?.closest("ytd-watch-flexy #columns");
            const managed = new Set();
            if (watchRoot) {
              managed.add(watchRoot);
              const watchItem = trackedByCard.get(watchRoot);
              if (record.type === "childList" && watchItem?.titleElement &&
                  !watchItem.titleElement.isConnected) added.push(watchRoot);
            }
            for (let card = parent?.closest(CARD_SELECTOR); card; card = card.parentElement?.closest(CARD_SELECTOR)) managed.add(card);
            for (const card of managed) {
              const item = trackedByCard.get(card);
              if (!item?.titleElement?.contains(parent)) continue;
              const { record, titleElement } = item;
              const text = titleElement.textContent || "";
              if (record.originalShown) {
                // Native updates must not switch the user's view or preserve a
                // stale title for subsequent toggling/restoration.
                if (text !== record.originalTitle) {
                  record.originalTitle = text;
                  titleElement.dataset.ytmhDeArrowOriginal = text;
                }
              } else if (text !== record.customTitle || (record.titleLayer && !record.titleLayer.owns())) added.push(card);
              break;
            }
          }
          for (const node of record.removedNodes || []) cleanupRemovedCards(node);
          for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) added.push(node);
        }
        // A body fallback already observes its descendants. If an app root
        // appears within it, move the scoped observer to that app immediately.
        if (root === document.body && document.querySelector("ytd-app")) {
          scanPage();
          return;
        }
        if (added.length) scheduleNodes(added);
      });
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["src", "srcset", "href"]
      });
    }

    function restoreOwnedTitle(titleElement, record) {
      if (!titleElement || record.originalTitle === null) return;
      if (record.titleLayer) {
        record.titleLayer.show(true);
        if (watchTitleLayers.get(titleElement) === record.titleLayer) watchTitleLayers.delete(titleElement);
      } else if (titleElement.textContent === record.customTitle) titleElement.textContent = record.originalTitle;
      delete titleElement.dataset.ytmhDeArrowApplied;
      delete titleElement.dataset.ytmhDeArrowOriginal;
    }

    function restoreCard(item) {
      if (item.record.titleLayer) reconcileCurrentCardTitle(item, true);
      reconcileCopiedCardThumbnail(item);
      const { card, titleElement, imageElement, record } = item;
      restoreOwnedTitle(titleElement, record);
      rememberNativeThumbnail(imageElement, record);
      restoreOriginalThumbnail(ownsThumbnailSource(imageElement, record) ? imageElement : null, record);
      clearThumbnailMarkers(imageElement);
      record.button?.remove();
      trackedByCard.delete(card);
      tracked.delete(item);
    }

    function restoreAll() {
      cardRequests = new WeakMap();
      for (const item of tracked) restoreCard(item);
    }

    const preferenceKeys = {
      titles: "dearrow.replaceTitles", thumbnails: "dearrow.replaceThumbnails",
      fallback: "dearrow.fallback", submissionEnabled: "dearrow.submissionEnabled"
    };
    const nextRevision = key => {
      const revision = (preferenceRevisions.get(key) || 0) + 1;
      preferenceRevisions.set(key, revision);
      return revision;
    };
    function commitPreference(key, value) {
      if (key === "titles") replaceTitles = value === "on";
      else if (key === "thumbnails") replaceThumbnails = value === "on";
      else if (key === "fallback") fallback = value;
      const setting = settings.find(item => item.key === key);
      if (setting) setting.value = value;
    }

    const preferenceDefaults = { titles: true, thumbnails: true, fallback: "random", submissionEnabled: false };
    function refreshPreference(key, value) {
      if (key === "submissionEnabled") {
        if (value === "off") removeSubmissionControls();
        return;
      }
      if (enabled) {
        restoreAll();
        cache.clear();
        scanPage();
      }
    }

    async function readPreference(key, refresh = false) {
      const revision = nextRevision(key);
      const saved = await storage.get(preferenceKeys[key], preferenceDefaults[key]);
      if (revision !== preferenceRevisions.get(key)) return;
      const value = key === "fallback" ? (["random", "original"].includes(saved) ? saved : "random") :
        key === "submissionEnabled" ? (saved === true ? "on" : "off") : (saved !== false ? "on" : "off");
      commitPreference(key, value);
      if (refresh) refreshPreference(key, value);
    }

    async function loadSettings() {
      await Promise.all(Object.keys(preferenceKeys).map(key => readPreference(key)));
    }

    async function setSetting(key, value) {
      if (!Object.hasOwn(preferenceKeys, key) ||
          !(key === "fallback" ? ["random", "original"] : ["on", "off"]).includes(value)) {
        throw new Error("Bilinmeyen veya geçersiz ayar.");
      }
      // Serialize only writes to the same preference. A later rejected save
      // must not invalidate an earlier successfully persisted preference.
      const previous = preferenceWriteTails.get(key) || Promise.resolve();
      const work = previous.then(async () => {
        const revision = preferenceRevisions.get(key) || 0;
        await storage.set(preferenceKeys[key], key === "fallback" ? value : value === "on");
        if (revision === (preferenceRevisions.get(key) || 0)) {
          nextRevision(key);
          commitPreference(key, value);
          refreshPreference(key, value);
        } else {
          // A cross-tab read raced the acknowledgment. Read the actual
          // current persisted setting, not the obsolete local write value.
          try { await readPreference(key, true); }
          catch (error) { console.warn("[YTMH] DeArrow preference reconciliation failed:", error); }
        }
      });
      const tail = work.catch(() => {});
      preferenceWriteTails.set(key, tail);
      void tail.then(() => {
        if (preferenceWriteTails.get(key) === tail) preferenceWriteTails.delete(key);
      });
      await work;
    }

    function currentRouteKey() {
      const videoId = getVideoIdFromHref(location.href);
      // Watch time and playlist query changes do not change the actual video.
      if (videoId && (location.pathname === "/watch" || /^\/(?:shorts|live|embed)\//.test(location.pathname))) {
        return location.pathname + ":" + videoId;
      }
      return location.pathname + location.search;
    }

    function onNavigation() {
      if (!enabled) return;
      const nextRoute = currentRouteKey();
      // Same-document data/locale updates are frequent. Preserve an explicit
      // original-view selection and only reset ownership on a new route.
      if (nextRoute !== activeRoute) {
        activeRoute = nextRoute;
        pending.clear(); // Cancel deferred branding retries for the departed route.
        sponsorSegmentPending.clear();
        restoreAll();
        removeSubmissionControls();
      }
      scanPage();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      activeRoute = currentRouteKey();
      navigationHandler = onNavigation;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      scanPage();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      activeRoute = "";
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      navigationHandler = null;
      observer?.disconnect();
      observer = null;
      boundaryObserver?.disconnect();
      boundaryObserver = null;
      observedAncestors = [];
      observedRoot?.removeEventListener("load", onNativeThumbnailLoad, true);
      observedRoot = null;
      sponsorSegmentPending.clear();
      clearQueuedRequests();
      pending.clear();
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      pendingRoots.clear();
      restoreAll();
      thumbnailRequestQueue.clear();
      removeSubmissionControls();
    }

    return {
      id: "dearrow",
      highlightedInVersion: "0.1.0-dev.40",
      storageKeys: ["dearrow.replaceTitles", "dearrow.replaceThumbnails", "dearrow.fallback", "dearrow.submissionEnabled"],
      label: "Topluluk Başlık ve Görsel Önerileri",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.30",
      description: "Videolarda topluluğun önerdiği daha açıklayıcı başlıkları ve video içinden seçilmiş görselleri kullanır.",
      details: "Topluluk önerisi bulunan videolarda önerilen başlık ve görseli gösterir. Görünüm değiştiğinde özgün başlık ve görsele dönme düğmesi çıkar. Öneri yoksa istersen videodan rastgele bir kare gösterilir. Yeni başlık veya görsel önerebilir, mevcut önerilere oy verebilirsin.",
      defaultEnabled: false,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createDeArrowModule = createDeArrowModule;
})();