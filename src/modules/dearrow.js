(() => {
  "use strict";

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
    "ytd-compact-playlist-renderer",
    "ytd-playlist-renderer",
    "ytd-hero-playlist-thumbnail-renderer",
    "ytm-video-with-context-renderer",
    "ytm-compact-video-renderer",
    "ytm-playlist-video-renderer",
    "ytm-compact-playlist-renderer",
    "ytm-channel-featured-video-renderer",
    "ytm-video-card-renderer",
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
    "ytm-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model-v2",
    "ytd-reel-item-renderer"
  ].join(",");
  const TITLE_SELECTOR = [
    "a#video-title",
    "a#video-title-link",
    "#movie-title",
    "#description #title",
    ".yt-lockup-metadata-view-model-wiz__title .yt-core-attributed-string",
    ".yt-lockup-metadata-view-model__title .yt-core-attributed-string",
    ".ytLockupMetadataViewModelTitle .yt-core-attributed-string",
    ".ytLockupMetadataViewModelTitle .ytAttributedStringHost",
    ".shortsLockupViewModelHostMetadataTitle .ytAttributedStringHost",
    ".ShortsLockupViewModelHostMetadataTitle .yt-core-attributed-string",
    ".shortsLockupViewModelHostMetadataTitle .yt-core-attributed-string",
    ".details .media-item-headline .yt-core-attributed-string",
    ".media-item-headline .ytAttributedStringHost",
    ".reel-item-metadata h3 .yt-core-attributed-string",
    ".details > .yt-core-attributed-string",
    ".details > .ytAttributedStringHost",
    ".compact-media-item-headline .yt-core-attributed-string",
    ".YtmCompactMediaItemHeadline .ytAttributedStringHost",
    ".amsterdam-playlist-title .yt-core-attributed-string",
    ".ytPageHeaderViewModelTitle .ytAttributedStringHost",
    ".autonav-endscreen-video-title .yt-core-attributed-string",
    ".autonav-endscreen-video-title .ytAttributedStringHost",
    "h3 a",
    "h3"
  ].join(",");
  // Match upstream DeArrow/maze-utils selectors. In particular, do not
  // select YouTube's blurred placeholder image before the visible thumbnail.
  const IMAGE_SELECTOR = [
    "ytd-thumbnail:not([hidden]) img",
    "ytd-playlist-thumbnail yt-image:not(.blurred-image) img",
    "img.video-thumbnail-img",
    "img.amsterdam-playlist-thumbnail",
    ".ux-thumb-wrap img:not(.cbCustomThumbnailCanvas)",
    "yt-img-shadow.ytd-hero-playlist-thumbnail-renderer img",
    "ytm-shorts-lockup-view-model img",
    "yt-content-preview-image-view-model img",
    "yt-thumbnail-view-model *:not(.ytThumbnailViewModelBlurredImage) img"
  ].join(",");

  function createDeArrowScanScheduler(processor, concurrency = 6, onError = () => {}) {
    const limit = Math.max(1, Math.floor(Number(concurrency) || 1));
    let queue = [];
    let pending = new WeakMap();
    let active = 0;
    let maxActive = 0;
    const stats = { queued: 0, started: 0, completed: 0, failed: 0, dropped: 0, maxActive: 0 };
    const idleWaiters = [];
    function settleIdle() {
      if (active !== 0 || queue.length !== 0) return;
      for (const resolve of idleWaiters.splice(0)) resolve();
    }
    function pump() {
      while (active < limit && queue.length) {
        const job = queue.shift();
        if (pending.get(job.item) !== job.token) continue;
        active++;
        stats.started++;
        maxActive = Math.max(maxActive, active);
        stats.maxActive = maxActive;
        Promise.resolve().then(() => processor(job.item)).then(() => {
          stats.completed++;
        }).catch(error => {
          stats.failed++;
          try { onError(job.item, error); } catch {}
        }).finally(() => {
          active--;
          if (pending.get(job.item) === job.token) pending.delete(job.item);
          pump();
          settleIdle();
        });
      }
      settleIdle();
    }
    return {
      enqueue(items) {
        let added = 0;
        for (const item of items || []) {
          if (!item || (typeof item !== "object" && typeof item !== "function") || pending.has(item)) continue;
          const token = {};
          pending.set(item, token);
          queue.push({ item, token });
          stats.queued++;
          added++;
        }
        pump();
        return added;
      },
      clear() {
        stats.dropped += queue.length;
        queue = [];
        pending = new WeakMap();
        settleIdle();
      },
      idle() {
        if (active === 0 && queue.length === 0) return Promise.resolve();
        return new Promise(resolve => idleWaiters.push(resolve));
      },
      snapshot() {
        return { ...stats, active, pending: queue.length + active, concurrency: limit };
      }
    };
  }

  function createDeArrowModule(storage) {
    let enabled = false;
    let replaceTitles = true;
    let replaceThumbnails = true;
    let fallback = "random";
    let observer = null;
    let observedRoot = null;
    let frame = null;
    let navigationHandler = null;
    const cache = new Map();
    const pending = new Map();
    const tracked = new Set();
    const trackedByCard = new WeakMap();
    const originalShownByVideo = new Map();
    const scheduledNodes = new Set();
    let lifecycleGeneration = 0;
    const cardRunTokens = new WeakMap();
    const scanDiagnostics = {
      scanned: 0, recognized: 0, applied: 0, skipped: 0, failed: 0,
      byReason: Object.create(null), recent: []
    };
    const brandingQueue = createRequestQueue(4);
    const metadataQueue = createRequestQueue(2);
    const sponsorQueue = createRequestQueue(2);

    function createRequestQueue(limit) {
      const queue = [];
      let active = 0;
      function pump() {
        while (active < limit && queue.length) {
          const job = queue.shift();
          active++;
          Promise.resolve().then(job.operation).then(job.resolve, job.reject).finally(() => {
            active--;
            pump();
          });
        }
      }
      return {
        enqueue(operation) {
          return new Promise((resolve, reject) => {
            queue.push({ operation, resolve, reject });
            pump();
          });
        },
        clear() {
          for (const job of queue.splice(0)) job.resolve(null);
        }
      };
    }

    function finishScan(entry, status, reason) {
      if (entry.finished) return;
      entry.finished = true;
      entry.status = status;
      entry.reason = reason || "unspecified";
      entry.finishedAt = Date.now();
      if (status === "applied") scanDiagnostics.applied++;
      else if (status === "failed") scanDiagnostics.failed++;
      else scanDiagnostics.skipped++;
      scanDiagnostics.byReason[entry.reason] = (scanDiagnostics.byReason[entry.reason] || 0) + 1;
      scanDiagnostics.recent.push({ ...entry });
      if (scanDiagnostics.recent.length > 200) scanDiagnostics.recent.shift();
    }

    function getScanDiagnostics() {
      return {
        scanned: scanDiagnostics.scanned,
        recognized: scanDiagnostics.recognized,
        applied: scanDiagnostics.applied,
        skipped: scanDiagnostics.skipped,
        failed: scanDiagnostics.failed,
        byReason: { ...scanDiagnostics.byReason },
        recent: scanDiagnostics.recent.map(item => ({ ...item })),
        scheduler: cardScheduler?.snapshot?.() || null
      };
    }

    function clearPendingMarkers() {
      for (const card of document.querySelectorAll("[data-ytmh-de-arrow-pending]")) {
        delete card.dataset.ytmhDeArrowPending;
      }
    }
    let submissionLauncher = null;
    let submissionPanel = null;
    const settings = [
      { key: "titles", group:"Görünüm", label: "Topluluk önerisi başlıklarını göster", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "thumbnails", group:"Görünüm", label: "Topluluk önerisi görsellerini göster", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "fallback", group:"Görünüm", label: "Öneri yoksa kullanılacak görsel", value: "random", options: [{value:"random",label:"Videodan rastgele kare"},{value:"original",label:"YouTube'un kendi görseli"}] }
    ];
    settings.push({key:"submissionEnabled",group:"Öneri gönder",type:"submission-toggle",label:"Başlık veya görsel önerisi gönder",description:"Açınca bu videoya yeni başlık veya görsel önerebilir, mevcut önerileri olumlu ya da olumsuz değerlendirebilirsin.",hint:"Varsayılan kapalıdır.",value:"off",mountSubmission:container=>createSubmissionControls(container)});
    settings.push(
      { key: "resetDiagnostics", group: "Tanılama", type: "info-action", label: "DeArrow test sayaçlarını sıfırla", value: "300 kartlık yeni ölçümden önce", buttonLabel: "Sıfırla", buttonTitle: "DeArrow tarama sayaçlarını sıfırla", actionKey: "resetDiagnostics", successMessage: "DeArrow tanı sayaçları sıfırlandı." },
      { key: "copyDiagnostics", group: "Tanılama", type: "info-action", label: "DeArrow tanı verisini kopyala", value: "Kart eşleşmesi, API ve görsel sonuçları", buttonLabel: "Kopyala", buttonTitle: "Son 200 kartın DeArrow tanı verisini panoya kopyala", actionKey: "copyDiagnostics", successMessage: "DeArrow tanı verisi panoya kopyalandı.", errorMessage: "Tanı verisi kopyalanamadı." }
    );

    function findCardVideoLink(card, thumbnail, thumbnailImage) {
      const direct = [
        card?.matches?.("a[href]") ? card : null,
        card?.querySelector?.("a#thumbnail, a.reel-item-endpoint, a.yt-lockup-metadata-view-model__title, a.yt-lockup-metadata-view-model__title-link, a.yt-lockup-view-model__content-image, a.ytLockupViewModelContentImage, a.yt-lockup-metadata-view-model-wiz__title"),
        thumbnail?.matches?.("a[href]") ? thumbnail : null,
        thumbnail?.querySelector?.("a[href]"),
        thumbnail?.closest?.("a[href]"),
        thumbnailImage?.parentElement?.matches?.("a[href]") ? thumbnailImage.parentElement : null,
        thumbnailImage?.closest?.("a[href]"),
        thumbnail?.parentElement?.closest?.("a[href]"),
        card?.querySelector?.("a[href*='watch?v='],a[href*='/shorts/'],a[href*='/live/']")
      ].filter(Boolean);
      for (const anchor of direct) {
        if (getVideoIdFromHref(anchor.href || anchor.getAttribute?.("href") || "")) return anchor;
      }
      return [...(card?.querySelectorAll?.("a[href]") || [])].find(anchor =>
        getVideoIdFromHref(anchor.href || anchor.getAttribute("href") || "")) || null;
    }

    function getVideoIdFromHref(href) {
      try {
        const url = new URL(href, location.origin);
        let id = url.searchParams.get("v") || "";
        if (!id) id = url.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})/)?.[1] || "";
        return VIDEO_ID.test(id) ? id : "";
      } catch { return ""; }
    }

    function withTimeout(promise, milliseconds) {
      let timer = null;
      return Promise.race([
        promise,
        new Promise(resolve => { timer = setTimeout(() => resolve(null), milliseconds); })
      ]).finally(() => clearTimeout(timer));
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

    function fetchBranding(id) {
      const cached = cache.get(id);
      if (cached && Date.now() - cached.time < 1800000) return Promise.resolve(cached.data);
      if (pending.has(id)) return pending.get(id);
      const runtime = getRuntime();
      if (!runtime) return Promise.resolve(null);
      const request = brandingQueue.enqueue(() => {
        if (!enabled) return null;
        return runtime.sendMessage({ type: MESSAGE, videoId: id });
      }).then(response => {
          if (!response?.ok || response.videoId !== id || !response.branding) return null;
          cache.set(id, { time: Date.now(), data: response.branding });
          if (cache.size > 500) cache.delete(cache.keys().next().value);
          return response.branding;
        })
        .catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow lookup failed:", error);
          return null;
        })
        .finally(() => pending.delete(id));
      pending.set(id, request);
      return request;
    }

    function accepted(items) {
      if (!Array.isArray(items) || !items.length) return null;
      const first = items[0];
      const votes = first?.votes;
      const hasNonNegativeVotes = votes !== null && votes !== undefined &&
        Number.isFinite(Number(votes)) && Number(votes) >= 0;
      if (!first || !(first.locked === true || hasNonNegativeVotes)) return null;
      return first;
    }

    const metadataCache = new Map();
    const metadataPending = new Map();

    async function fetchVideoMetadata(videoId) {
      const cached = metadataCache.get(videoId);
      if (cached && Date.now() - cached.time < 30 * 60 * 1000) return cached.data;
      if (metadataPending.has(videoId)) return metadataPending.get(videoId);
      const runtime = getRuntime();
      if (!runtime) return null;
      const request = metadataQueue.enqueue(() => {
        if (!enabled) return null;
        return runtime.sendMessage({ type: "YTMH_DEARROW_METADATA_FETCH", videoId });
      }).then(response => {
          if (!response?.ok || response.videoId !== videoId || !response.metadata) return null;
          const data = response.metadata;
          metadataCache.set(videoId, { time: Date.now(), data });
          if (metadataCache.size > 300) metadataCache.delete(metadataCache.keys().next().value);
          return data;
        })
        .catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow metadata lookup failed:", error);
          return null;
        })
        .finally(() => metadataPending.delete(videoId));
      metadataPending.set(videoId, request);
      return request;
    }

    function normalizeTitleText(value) {
      const original = String(value || "");
      let cleaned = original;
      try {
        cleaned = cleaned
          .replace(/ ((?=\p{Extended_Pictographic}|☆)(?=[^🅰🆎🅱🆑🅾])\S(?:\uFE0F?\uFE0E?\p{Emoji_Modifier}?\u200D?)*)+(?= )/ug, "")
          .replace(/(\p{L}|[\uFE0F\uFE0E🆎🆑])(?:(?=\p{Extended_Pictographic}|☆)(?=[^🅰🆎🅱🆑🅾])\S(?:\uFE0F?\uFE0E?\p{Emoji_Modifier}?\u200D?)*)+(?=\p{L}|[🅰🆎🅱🆑🅾])/ug, "$1 ")
          .replace(/(?=\p{Extended_Pictographic}|☆)(?=[^🅰🆎🅱🆑🅾])\S(?:\uFE0F?\uFE0E?\p{Emoji_Modifier}?\u200D?)*/ug, "");
      } catch {
        cleaned = original;
      }
      if (!cleaned.trim()) cleaned = original;
      return cleaned.replace(/(^|\s)>(\S)/gu, "$1$2").replace(/\s+/gu, " ").trim();
    }

    function parseDuration(value) {
      const parts = String(value || "").match(/\d+/g)?.map(Number) || [];
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      if (parts.length === 1) return parts[0];
      return 0;
    }

    async function getDuration(branding, card, videoId) {
      const apiDuration = Number(branding?.videoDuration);
      if (Number.isFinite(apiDuration) && apiDuration > 0) return apiDuration;
      const durationElement = card?.querySelector?.(
        "ytd-thumbnail-overlay-time-status-renderer #text, .yt-badge-shape--thumbnail-duration .yt-badge-shape__text, .badge-shape-wiz--thumbnail-duration .badge-shape-wiz__text, .yt-badge-shape--thumbnail-duration, .badge-shape-wiz--thumbnail-duration, .badge-shape-wiz__text, .yt-badge-shape__text, .ytd-thumbnail-overlay-time-status-renderer"
      );
      const parsedDuration = parseDuration(durationElement?.textContent || "");
      if (parsedDuration > 0) return parsedDuration;
      const pageVideoId = window.ytInitialPlayerResponse?.videoDetails?.videoId || "";
      if (pageVideoId === videoId) {
        const pageDuration = Number(window.ytInitialPlayerResponse?.videoDetails?.lengthSeconds);
        if (Number.isFinite(pageDuration) && pageDuration > 0) return pageDuration;
        const activeVideo = document.querySelector("#movie_player video");
        if (Number.isFinite(activeVideo?.duration) && activeVideo.duration > 0) return activeVideo.duration;
      }
      const metadata = await fetchVideoMetadata(videoId);
      const metadataDuration = Number(metadata?.duration);
      return Number.isFinite(metadataDuration) && metadataDuration > 0 ? metadataDuration : 0;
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

    async function avoidSponsorSegments(videoId, duration, candidate) {
      const cacheKey = videoId + ":" + Math.round(duration);
      let ranges = sponsorSegmentCache.get(cacheKey);
      if (!ranges) {
        const runtime = getRuntime();
        if (!runtime) return candidate;
        try {
          const response = await withTimeout(sponsorQueue.enqueue(() => {
            if (!enabled) return null;
            return runtime.sendMessage({
              type: "YTMH_SPONSORBLOCK_FETCH",
              videoId,
              categories: ["sponsor", "selfpromo", "exclusive_access", "interaction", "intro", "outro", "preview", "hook", "filler", "music_offtopic", "poi_highlight", "chapter"],
              actionTypes: ["skip"]
            });
          }), 2500);
          if (!response?.ok || response.videoId !== videoId || !Array.isArray(response.segments)) return candidate;
          ranges = response.segments
            .filter(item => item?.actionType === "skip" && Array.isArray(item.segment) &&
              Number.isFinite(item.segment[0]) && Number.isFinite(item.segment[1]) && item.segment[1] > item.segment[0])
            .map(item => [Math.max(0, item.segment[0] - 1), Math.min(duration, item.segment[1] + 1)])
            .sort((a, b) => a[0] - b[0]);
          sponsorSegmentCache.set(cacheKey, ranges);
          if (sponsorSegmentCache.size > 200) sponsorSegmentCache.delete(sponsorSegmentCache.keys().next().value);
        } catch {
          return candidate;
        }
      }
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
      if (thumb && thumb.timestamp != null && Number.isFinite(Number(thumb.timestamp)) && Number(thumb.timestamp) >= 0) {
        return Number(thumb.timestamp);
      }
      if (fallback !== "random") return null;
      const duration = await getDuration(branding, card, id);
      if (!Number.isFinite(duration) || duration <= 1) return null;
      const apiRandomTime = branding?.randomTime == null ? Number.NaN : Number(branding.randomTime);
      const randomTime = Number.isFinite(apiRandomTime) && apiRandomTime >= 0 && apiRandomTime <= 1
        ? apiRandomTime
        : deterministicRandomTime(id);
      const candidate = Math.max(0, Math.min(duration - 0.1, duration * randomTime));
      return await avoidSponsorSegments(id, duration, candidate);
    }

    function makeThumbnailUrl(id, timestamp, title = "") {
      const isCurrentWatchVideo = location.pathname === "/watch" &&
        getVideoIdFromHref(location.href) === id;
      const video = document.querySelector("#movie_player video");
      const isLivestream = !!document.querySelector("#movie_player .ytp-live, ytd-watch-flexy[is-live]") ||
        (!!video && video.readyState > 0 && video.duration === Infinity);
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

    function restoreOriginalThumbnail(imageElement, record) {
      record.thumbnailRequestId = (Number(record.thumbnailRequestId) || 0) + 1;
      record.thumbnailController?.abort();
      record.thumbnailController = null;
      record.thumbnailLoading = false;
      if (imageElement && record.originalImage) {
        imageElement.setAttribute("src", record.originalImage);
        if (record.originalSrcset) imageElement.setAttribute("srcset", record.originalSrcset);
        else imageElement.removeAttribute("srcset");
      }
      if (record.customObjectUrl) {
        try { URL.revokeObjectURL(record.customObjectUrl); } catch {}
        record.customObjectUrl = "";
      }
    }

    async function renderLocalThumbnail(imageElement, record, videoId, requestId, timestamp) {
      if (!imageElement || !imageElement.isConnected || !enabled || record.originalShown) return false;
      const metadata = await fetchVideoMetadata(videoId);
      if (record.thumbnailRequestId !== requestId || !enabled || record.originalShown) return false;
      const formats = Array.isArray(metadata?.playbackFormats) ? metadata.playbackFormats : [];
      const format = formats.find(item => item && typeof item.url === "string" &&
        /^https:\/\//i.test(item.url) && Number(item.width) >= 320 && Number(item.height) >= 180) ||
        formats.find(item => item && typeof item.url === "string" && /^https:\/\//i.test(item.url));
      if (!format?.url || !Number.isFinite(Number(timestamp))) return false;

      const video = document.createElement("video");
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.setAttribute("aria-hidden", "true");
      video.style.cssText = "position:fixed;left:-10000px;top:-10000px;width:2px;height:2px;opacity:0;pointer-events:none;";
      const cleanup = () => {
        video.pause();
        video.removeAttribute("src");
        video.load();
        video.remove();
      };
      try {
        const blob = await new Promise((resolve, reject) => {
          let settled = false;
          let targetTimestamp = timestamp;
          const finish = (error, value) => {
            if (settled) return;
            settled = true;
            clearTimeout(timeout);
            video.removeEventListener("error", onError);
            video.removeEventListener("loadeddata", onReady);
            video.removeEventListener("seeked", onReady);
            error ? reject(error) : resolve(value);
          };
          const onError = () => finish(new Error("Video akışı yüklenemedi."));
          const onReady = () => {
            if (video.readyState < 2 || video.seeking || Math.abs(video.currentTime - targetTimestamp) > 0.25) return;
            try {
              const canvas = document.createElement("canvas");
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              if (!canvas.width || !canvas.height) throw new Error("Video karesi boş.");
              const context = canvas.getContext("2d");
              if (!context) throw new Error("Canvas kullanılamıyor.");
              context.drawImage(video, 0, 0, canvas.width, canvas.height);
              canvas.toBlob(result => result?.size ? finish(null, result) : finish(new Error("Video karesi dışa aktarılamadı.")), "image/webp", 0.92);
            } catch (error) { finish(error); }
          };
          const timeout = setTimeout(() => finish(new Error("Video karesi zaman aşımına uğradı.")), 12000);
          video.addEventListener("error", onError, { once: true });
          video.addEventListener("loadeddata", onReady);
          video.addEventListener("seeked", onReady);
          document.documentElement.append(video);
          video.src = format.url;
          video.load();
          video.addEventListener("loadedmetadata", () => {
            if (record.thumbnailRequestId !== requestId || !enabled || record.originalShown) {
              finish(new Error("İşlem iptal edildi."));
              return;
            }
            const duration = Number(video.duration);
            targetTimestamp = Number.isFinite(duration) && duration > 0
              ? Math.max(0, Math.min(duration - 0.05, timestamp))
              : timestamp;
            try { video.currentTime = targetTimestamp; } catch (error) { finish(error); }
          }, { once: true });
        });
        if (record.thumbnailRequestId !== requestId || !enabled || record.originalShown || !imageElement.isConnected) return false;
        const objectUrl = URL.createObjectURL(blob);
        const loaded = await new Promise(resolve => {
          let settled = false;
          const finish = value => {
            if (settled) return;
            settled = true;
            clearTimeout(timeout);
            imageElement.removeEventListener("load", onLoad);
            imageElement.removeEventListener("error", onError);
            resolve(value);
          };
          const onLoad = () => finish(imageElement.naturalWidth > 0 && imageElement.naturalHeight > 0);
          const onError = () => finish(false);
          const timeout = setTimeout(() => finish(false), 5000);
          imageElement.addEventListener("load", onLoad);
          imageElement.addEventListener("error", onError);
          imageElement.src = objectUrl;
          imageElement.removeAttribute("srcset");
        });
        if (!loaded || record.thumbnailRequestId !== requestId || !enabled || record.originalShown) {
          URL.revokeObjectURL(objectUrl);
          return false;
        }
        if (record.customObjectUrl) URL.revokeObjectURL(record.customObjectUrl);
        record.customObjectUrl = objectUrl;
        record.fallbackImageUrl = objectUrl;
        record.customImageRequest = "local:" + timestamp;
        return true;
      } catch (error) {
        console.debug("[YTMH] DeArrow local thumbnail render unavailable:", error);
        return false;
      } finally {
        cleanup();
      }
    }

    async function setCommunityThumbnail(imageElement, record) {
      if (!imageElement || !record.customImage || record.customUnavailable || !enabled || record.originalShown) return;
      record.thumbnailController?.abort();
      const controller = new AbortController();
      record.thumbnailController = controller;
      record.thumbnailLoading = true;
      const requestId = (Number(record.thumbnailRequestId) || 0) + 1;
      record.thumbnailRequestId = requestId;
      record.customImageRequest = record.customImage;
      imageElement.dataset.ytmhDeArrowRequest = record.customImage;

      // The official cache service returns HTTP 204 while a timestamp is queued.
      // Never assign that endpoint to img.src: only display a validated image
      // response, and retry the queued request with bounded backoff.
      const retryDelays = [0, 1800, 4000, 8000];
      try {
        for (let attempt = 0; attempt < retryDelays.length; attempt++) {
          if (retryDelays[attempt]) {
            await new Promise(resolve => setTimeout(resolve, retryDelays[attempt]));
          }
          if (!enabled || !imageElement.isConnected || record.originalShown ||
              record.thumbnailRequestId !== requestId || controller.signal.aborted) return;

          try {
            const runtime = getRuntime();
            if (!runtime) continue;
            const params = new URL(record.customImage).searchParams;
            const requestedTimestamp = Number(params.get("time"));
            const response = await runtime.sendMessage({
              type: "YTMH_DEARROW_THUMBNAIL_FETCH",
              videoId: record.videoId,
              timestamp: requestedTimestamp,
              title: params.get("title") || "",
              officialTime: params.get("officialTime") === "true",
              generateNow: params.get("generateNow") === "true",
              isLivestream: params.get("isLivestream") === "true"
            });
            if (response?.pending && record.thumbnailRequestId === requestId && !record.originalShown) {
              const requestedTime = Number(new URL(record.customImage).searchParams.get("time"));
              const locallyRendered = await renderLocalThumbnail(imageElement, record, record.videoId, requestId, requestedTime);
              if (locallyRendered) return;
            }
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
            const loaded = await new Promise(resolve => {
              const onLoad = () => resolve(imageElement.naturalWidth > 0 && imageElement.naturalHeight > 0);
              const onError = () => resolve(false);
              imageElement.addEventListener("load", onLoad, { once: true });
              imageElement.addEventListener("error", onError, { once: true });
              imageElement.src = objectUrl;
              imageElement.removeAttribute("srcset");
            });

            if (record.thumbnailRequestId !== requestId || controller.signal.aborted || !enabled) {
              URL.revokeObjectURL(objectUrl);
              return;
            }
            if (!loaded) {
              URL.revokeObjectURL(objectUrl);
              continue;
            }
            if (record.customObjectUrl) {
              try { URL.revokeObjectURL(record.customObjectUrl); } catch {}
            }
            record.customObjectUrl = objectUrl;
            record.thumbnailRetryCount = attempt;
            return;
          } catch (error) {
            if (controller.signal.aborted) return;
            if (attempt === retryDelays.length - 1) {
              console.debug("[YTMH] DeArrow thumbnail cache request failed:", error);
            }
          }
        }

        if (record.thumbnailRequestId === requestId && enabled && !record.originalShown) {
          record.customUnavailable = true;
          const requestedTimestamp = Number(new URL(record.customImage).searchParams.get("time"));
          const fallbackLoaded = await renderLocalThumbnail(imageElement, record, record.videoId, requestId, requestedTimestamp);
          if (fallbackLoaded) {
            record.originalShown = false;
            rememberOriginalShown(record.videoId, false);
            updateOriginalToggleButton(record);
          } else {
            record.originalShown = true;
            rememberOriginalShown(record.videoId, true);
            restoreOriginalThumbnail(imageElement, record);
            updateOriginalToggleButton(record);
          }
        }
      } finally {
        if (record.thumbnailController === controller) {
          record.thumbnailController = null;
          record.thumbnailLoading = false;
        }
      }
    }

    function rememberOriginalShown(videoId, shown) {
      if (!videoId) return;
      originalShownByVideo.delete(videoId);
      originalShownByVideo.set(videoId, shown === true);
      if (originalShownByVideo.size > 500) {
        originalShownByVideo.delete(originalShownByVideo.keys().next().value);
      }
    }

    function updateOriginalToggleButton(record) {
      const button = record?.button;
      if (!button) return;
      button.textContent = record.originalShown ? "↷" : "↶";
      button.setAttribute("aria-pressed", String(record.originalShown));
      const title = record.customUnavailable && record.originalShown
        ? "DeArrow: özgün küçük resim kullanılıyor; topluluk görseli yüklenemedi"
        : record.originalShown
          ? "DeArrow: topluluk başlığı ve küçük resmini göster"
          : "DeArrow: orijinal başlık ve küçük resmini göster";
      button.title = title;
      button.setAttribute("aria-label", title);
      button.style.color = record.originalShown ? "#aabbd3" : "#ff7187";
      button.style.background = record.originalShown ? "rgba(148,163,184,.10)" : "rgba(255,70,98,.13)";
      button.style.borderColor = record.originalShown ? "rgba(148,163,184,.24)" : "rgba(255,86,111,.38)";
    }

    function addOriginalToggle(parent, titleElement, imageElement, record, titleLink = null) {
      if (!parent || record.button?.isConnected) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ytmh-dearrow-original";
      button.textContent = "↶";
      button.title = "Özgün başlığı ve görseli göster";
      button.setAttribute("aria-label", button.title);
      button.style.cssText = "display:inline-grid;place-items:center;width:17px;height:17px;min-width:17px;margin-inline-start:4px;padding:0;border:1px solid rgba(255,86,111,.38);border-radius:50%;background:rgba(255,70,98,.13);color:#ff7187;font:700 12px/1 Arial,sans-serif;opacity:.96;cursor:pointer;vertical-align:middle;";
      updateOriginalToggleButton({ ...record, button });
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const currentItem = record.card ? trackedByCard.get(record.card) : null;
        const activeTitle = currentItem?.titleElement?.isConnected ? currentItem.titleElement : titleElement;
        const activeImage = currentItem?.imageElement?.isConnected ? currentItem.imageElement : imageElement;
        record.originalShown = !record.originalShown;
        rememberOriginalShown(record.videoId, record.originalShown);
        if (!record.originalShown) { record.customUnavailable = false; record.thumbnailRetryCount = 0; }
        if (activeTitle && record.originalTitle !== null) {
          activeTitle.textContent = record.originalShown ? record.originalTitle : record.customTitle;
        }
        if (activeImage && record.originalImage) {
          if (record.originalShown) restoreOriginalThumbnail(activeImage, record);
          else void setCommunityThumbnail(activeImage, record);
        }
        updateOriginalToggleButton(record);
      });
      if (titleLink?.isConnected && typeof titleLink.insertAdjacentElement === "function") titleLink.insertAdjacentElement("afterend", button);
      else parent.append(button);
      record.button = button;
      updateOriginalToggleButton(record);
    }

    async function applyToCard(card, forcedId = "") {
      if (!enabled || !card?.isConnected) return;
      const scanEntry = { videoId: "", status: "pending", reason: "", titleFound: false, thumbnailFound: false, branding: "not-requested", timestamp: null, startedAt: Date.now() };
      scanDiagnostics.scanned++;
      const thumbnail = card.querySelector("yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail, yt-content-preview-image-view-model, ytm-shorts-lockup-view-model, ytm-thumbnail-cover, .media-item-thumbnail-container, .video-thumbnail-container-compact, .video-thumbnail-container-vertical, .amsterdam-playlist-thumbnail-wrapper, .ux-thumb-wrap");
      const thumbnailImage = card.querySelector(IMAGE_SELECTOR);
      const link = findCardVideoLink(card, thumbnail, thumbnailImage);
      const id = forcedId || getVideoIdFromHref(link?.href || "");
      if (!id) { finishScan(scanEntry, "skipped", "no-video-id"); return; }
      scanEntry.videoId = id;
      scanDiagnostics.recognized++;
      const priorId = card.dataset.ytmhDeArrowId || "";
      const currentTitleElement = card.matches?.(TITLE_SELECTOR) ? card : card.querySelector(TITLE_SELECTOR);
      scanEntry.titleFound = Boolean(currentTitleElement);
      scanEntry.thumbnailFound = Boolean(thumbnailImage);
      const existing = trackedByCard.get(card);
      if (card.dataset.ytmhDeArrowPending === id) { finishScan(scanEntry, "skipped", "already-pending"); return; }
      if (!currentTitleElement && !thumbnailImage) { finishScan(scanEntry, "skipped", "missing-title-and-thumbnail"); return; }
      if (priorId === id && existing) {
        if (existing.titleElement === currentTitleElement && existing.imageElement === thumbnailImage) {
          const oldRecord = existing.record;
          if (currentTitleElement && oldRecord.originalTitle !== null) {
            const expectedTitle = oldRecord.originalShown ? oldRecord.originalTitle : oldRecord.customTitle;
            if (currentTitleElement.textContent !== expectedTitle) currentTitleElement.textContent = expectedTitle;
          }
          if (thumbnailImage && oldRecord.customImage && !oldRecord.originalShown &&
              !oldRecord.thumbnailLoading && !oldRecord.customUnavailable &&
              (thumbnailImage.currentSrc !== oldRecord.customObjectUrl || thumbnailImage.hasAttribute("srcset"))) {
            void setCommunityThumbnail(thumbnailImage, oldRecord);
          }
          if (!oldRecord.button?.isConnected) {
            const titleLink = currentTitleElement?.matches?.("a[href]") ? currentTitleElement :
              currentTitleElement?.querySelector?.("a[href]") || null;
            const parent = titleLink?.parentElement || currentTitleElement?.parentElement ||
              thumbnailImage?.closest?.("a[href]")?.parentElement || card;
            addOriginalToggle(parent, currentTitleElement, thumbnailImage, oldRecord, titleLink);
          }
          finishScan(scanEntry, "skipped", "already-current");
          return;
        }
        const old = existing.record;
        if (existing.titleElement?.isConnected && old.originalTitle !== null) {
          existing.titleElement.textContent = old.originalTitle;
          delete existing.titleElement.dataset.ytmhDeArrowApplied;
          delete existing.titleElement.dataset.ytmhDeArrowOriginal;
        }
        restoreOriginalThumbnail(existing.imageElement?.isConnected ? existing.imageElement : null, old);
        if (existing.imageElement?.isConnected) {
          delete existing.imageElement.dataset.ytmhDeArrowApplied;
          delete existing.imageElement.dataset.ytmhDeArrowOriginal;
          delete existing.imageElement.dataset.ytmhDeArrowRequest;
        }
        old.button?.remove();
        tracked.delete(existing);
        trackedByCard.delete(card);
      } else if (priorId && priorId !== id) {
        const previous = trackedByCard.get(card);
        if (previous) {
          const old = previous.record;
          if (previous.titleElement?.isConnected && old.originalTitle !== null) {
            previous.titleElement.textContent = old.originalTitle;
            delete previous.titleElement.dataset.ytmhDeArrowApplied;
            delete previous.titleElement.dataset.ytmhDeArrowOriginal;
          }
          restoreOriginalThumbnail(previous.imageElement?.isConnected ? previous.imageElement : null, old);
          old.button?.remove();
          tracked.delete(previous);
          trackedByCard.delete(card);
        }
        delete card.dataset.ytmhDeArrowPending;
      }
      card.dataset.ytmhDeArrowId = id;
      card.dataset.ytmhDeArrowPending = id;
      const runToken = {};
      const runGeneration = lifecycleGeneration;
      cardRunTokens.set(card, runToken);
      try {
      const brandingResponse = await fetchBranding(id);
      if (!enabled || runGeneration !== lifecycleGeneration || !card.isConnected ||
          cardRunTokens.get(card) !== runToken || card.dataset.ytmhDeArrowPending !== id) return;
      const branding = brandingResponse || {};
      scanEntry.branding = brandingResponse ? "ok" : "failed";
      if (!brandingResponse) scanEntry.reason = "branding-fetch-failed;fallback-continued";
      let record = { originalTitle: null, customTitle: null, originalImage: "", originalImageAttribute: "", originalSrcset: "", customImage: "", customImageRequest: "", customObjectUrl: "", thumbnailController: null, thumbnailRequestId: 0, thumbnailLoading: false, thumbnailRetryCount: 0, button: null, originalShown: originalShownByVideo.get(id) === true, customUnavailable: false, videoId: id, fallbackImageUrl: "" };
      let changed = false;

      const title = replaceTitles ? accepted(branding.titles) : null;
      const timestamp = replaceThumbnails ? await getTimestamp(branding, card, id) : null;
      scanEntry.timestamp = timestamp;
      if (replaceThumbnails && fallback === "random" && timestamp === null) {
        scanEntry.reason = [scanEntry.reason, "timestamp-unavailable"].filter(Boolean).join(";");
      }
      if (!enabled || runGeneration !== lifecycleGeneration || !card.isConnected ||
          cardRunTokens.get(card) !== runToken || card.dataset.ytmhDeArrowPending !== id) return;

      // Re-query after the asynchronous branding lookup and timestamp resolution.
      // YouTube can mount or replace either node while metadata or SponsorBlock loads.
      const titleElement = card.matches?.(TITLE_SELECTOR) ? card : card.querySelector(TITLE_SELECTOR);
      const imageElement = card.matches?.(IMAGE_SELECTOR) ? card : card.querySelector(IMAGE_SELECTOR);
      if (titleElement && titleElement.dataset.ytmhDeArrowApplied !== id) {
        const originalText = normalizeTitleText(titleElement.textContent || "");
        const trustedCustom = title && !title.original && typeof title.title === "string" && title.title.trim();
        const formattedText = trustedCustom
          ? normalizeTitleText(title.title.replace(/‹/gu, "<"))
          : originalText;
        if (formattedText && formattedText !== originalText) {
          record.originalTitle = originalText;
          record.customTitle = formattedText;
          titleElement.textContent = record.originalShown ? originalText : formattedText;
          titleElement.dataset.ytmhDeArrowOriginal = originalText;
          titleElement.dataset.ytmhDeArrowApplied = id;
          changed = true;
        }
      }

      if (timestamp !== null && imageElement && imageElement.dataset.ytmhDeArrowApplied !== id) {
        record.originalSrcset = imageElement.getAttribute("srcset") || "";
        record.originalImage = imageElement.currentSrc || imageElement.src || imageElement.getAttribute("src") || "";
        record.originalImageAttribute = record.originalImage;
        record.customImage = makeThumbnailUrl(id, timestamp, title?.title || "");
        if (record.originalImage && record.originalImage !== record.customImage) {
          imageElement.dataset.ytmhDeArrowOriginal = record.originalImage;
          imageElement.dataset.ytmhDeArrowApplied = id;
          if (!record.originalShown) setCommunityThumbnail(imageElement, record);
          imageElement.dataset.ytmhDeArrowFallback = "";
          changed = true;
        }
      }

      if (changed) {
        const previous = [...tracked].find(item => item.card === card && item.titleElement === titleElement);
        if (previous) {
          if (record.originalImage) {
            previous.record.originalImage = record.originalImage;
            previous.record.originalImageAttribute = record.originalImageAttribute;
            previous.record.originalSrcset = record.originalSrcset;
            previous.record.customImage = record.customImage;
            previous.imageElement = imageElement;
          }
          if (record.originalTitle !== null && previous.record.originalTitle === null) {
            previous.record.originalTitle = record.originalTitle;
            previous.record.customTitle = record.customTitle;
          }
          record = previous.record;
        } else {
          const item = { card, titleElement, imageElement, record };
          tracked.add(item);
          trackedByCard.set(card, item);
        }
        record.card = card;
        record.titleElement = titleElement;
        record.imageElement = imageElement;
        const titleLink = titleElement?.matches?.("a[href]") ? titleElement :
          titleElement?.closest?.("a[href]") || titleElement?.querySelector?.("a[href]") ||
          [...card.querySelectorAll("a[href]")].find(anchor => getVideoIdFromHref(anchor.href) === id && (anchor.matches("a#video-title,a#video-title-link,.yt-lockup-metadata-view-model__title a,.ytLockupMetadataViewModelTitle a") || anchor.closest("h3"))) ||
          [...card.querySelectorAll("a[href]")].find(anchor => getVideoIdFromHref(anchor.href) === id) || null;
        const parent = titleLink?.parentElement || titleElement?.parentElement || imageElement?.closest?.("a[href]")?.parentElement || card;
        addOriginalToggle(parent, titleElement, imageElement, record, titleLink);
      }
      finishScan(scanEntry, changed ? "applied" : "skipped",
        changed ? (scanEntry.reason || "content-changed") : (scanEntry.reason || "no-community-change"));
      } catch (error) {
        finishScan(scanEntry, "failed", "processing-error");
        throw error;
      } finally {
        if (!scanEntry.finished) finishScan(scanEntry, "skipped", "stale-or-cancelled");
        if (cardRunTokens.get(card) === runToken) {
          cardRunTokens.delete(card);
          if (card.dataset.ytmhDeArrowPending === id) delete card.dataset.ytmhDeArrowPending;
        }
      }
    }

    const cardScheduler = createDeArrowScanScheduler(
      card => applyToCard(card),
      6,
      (card, error) => {
        if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow card processing failed:", error);
      }
    );

    globalThis.YTMH.DeArrowDiagnostics = Object.freeze({
      snapshot: getScanDiagnostics,
      reset() {
        scanDiagnostics.scanned = 0;
        scanDiagnostics.recognized = 0;
        scanDiagnostics.applied = 0;
        scanDiagnostics.skipped = 0;
        scanDiagnostics.failed = 0;
        scanDiagnostics.byReason = Object.create(null);
        scanDiagnostics.recent = [];
      }
    });

    function prioritizeVisibleCards(cards) {
      const height = window.innerHeight || document.documentElement?.clientHeight || 0;
      return [...cards].map((card, index) => {
        let priority = 2;
        try {
          const rect = card.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < height) priority = 0;
          else if (rect.top >= height) priority = 1;
        } catch {}
        return { card, index, priority };
      }).sort((a, b) => a.priority - b.priority || a.index - b.index).map(item => item.card);
    }

    function collectCards(root) {
      if (!root || root.nodeType !== Node.ELEMENT_NODE) return [];
      const candidates = [];
      if (root.matches?.(CARD_SELECTOR)) candidates.push(root);
      candidates.push(...root.querySelectorAll(CARD_SELECTOR));
      // YouTube frequently nests the real video lockup inside layout wrappers.
      // Process the innermost matching card only to avoid duplicate titles/buttons.
      return candidates.filter(card => !card.querySelector(CARD_SELECTOR));
    }

    function scheduleNodes(nodes) {
      if (!enabled) return;
      for (const node of nodes) {
        if (node?.nodeType === Node.ELEMENT_NODE) scheduledNodes.add(node);
      }
      if (frame !== null || !scheduledNodes.size) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const roots = [...scheduledNodes];
        scheduledNodes.clear();
        const cards = new Set();
        for (const root of roots) {
          for (const card of collectCards(root)) cards.add(card);
          const card = root.closest?.(CARD_SELECTOR);
          if (card && !card.querySelector(CARD_SELECTOR)) cards.add(card);
        }
        cardScheduler.enqueue(prioritizeVisibleCards([...cards]));
        if (scheduledNodes.size) scheduleNodes([]);
      });
    }

    function removeSubmissionControls() {
      submissionLauncher?.remove();
      submissionPanel?.remove();
      submissionLauncher = null;
      submissionPanel = null;
    }

    function createSubmissionControls(container) {
      const videoId = getVideoIdFromHref(location.href);
      if (!enabled || !container || submissionPanel?.isConnected) return;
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
      useCurrent.addEventListener("click", () => {
        const activeVideo = document.querySelector("#movie_player video");
        if (Number.isFinite(activeVideo?.currentTime)) timestamp.value = activeVideo.currentTime.toFixed(1);
        else status.textContent = "Oynatıcı zamanı okunamadı.";
      });
      send.addEventListener("click", async () => {
        const activeVideo = document.querySelector("#movie_player video");
        const duration = Number(activeVideo?.duration);
        const titleValue = title.value.trim();
        const timeValue = timestamp.value.trim() === "" ? null : Number(timestamp.value);
        if (!titleValue && timeValue === null) { status.textContent = "Bir başlık yaz veya görselin alınacağı saniyeyi gir."; return; }
        if (titleValue.length > 200 || (timeValue !== null && (!Number.isFinite(timeValue) || timeValue < 0 || !Number.isFinite(duration) || timeValue >= duration))) {
          status.textContent = "Başlık veya görsel zamanı geçersiz.";
          return;
        }
        try {
          const identity = globalThis.YTMH?.serviceIdentity;
          if (!identity?.getLocal) throw new Error("Kullanıcı bilgisi alınamadı.");
          const localUserId = await identity.getLocal(storage, "deArrow");
          const runtime = getRuntime();
          if (!runtime) throw new Error("Gerekli bağlantı kurulamadı.");
          send.disabled = true;
          const response = await runtime.sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            title: titleValue ? { title: titleValue, original: false } : null,
            thumbnail: timeValue === null ? null : { timestamp: timeValue, original: false },
            videoDuration: duration
          });
          if (!response?.ok) throw new Error(response?.error || "Öneri gönderilemedi.");
          status.textContent = "Öneri gönderildi.";
          cache.delete(videoId);
          restoreAll();
          scanPage();
        } catch (error) {
          status.textContent = error?.message || "Öneri gönderilemedi.";
        } finally {
          send.disabled = false;
        }
      });
      const voteTitle = async downvote => {
        try {
          const branding = await fetchBranding(videoId);
          const item = accepted(branding?.titles);
          if (!item) throw new Error("Değerlendirilecek topluluk başlığı bulunamadı.");
          const activeVideo = document.querySelector("#movie_player video");
          const localUserId = await globalThis.YTMH.serviceIdentity.getLocal(storage, "deArrow");
          const response = await getRuntime().sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            title: { title: item.title, original: !!item.original }, thumbnail: null,
            videoDuration: Number(activeVideo?.duration), downvote
          });
          if (!response?.ok) throw new Error(response?.error || "Başlık oyu gönderilemedi.");
          status.textContent = downvote ? "Başlık olumsuz değerlendirildi." : "Başlık olumlu değerlendirildi.";
          cache.delete(videoId);
          restoreAll();
          scanPage();
        } catch (error) { status.textContent = error?.message || "Başlık oyu gönderilemedi."; }
      };
      const voteThumbnail = async downvote => {
        try {
          const branding = await fetchBranding(videoId);
          const item = accepted(branding?.thumbnails);
          if (!item) throw new Error("Değerlendirilecek topluluk görseli bulunamadı.");
          const activeVideo = document.querySelector("#movie_player video");
          const localUserId = await globalThis.YTMH.serviceIdentity.getLocal(storage, "deArrow");
          const response = await getRuntime().sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            title: null,
            thumbnail: item.original ? { original: true } : { timestamp: Number(item.timestamp), original: false },
            videoDuration: Number(activeVideo?.duration), downvote
          });
          if (!response?.ok) throw new Error(response?.error || "Görsel değerlendirmesi gönderilemedi.");
          status.textContent = downvote ? "Görsel olumsuz değerlendirildi." : "Görsel olumlu değerlendirildi.";
          cache.delete(videoId);
          restoreAll();
          scanPage();
        } catch (error) { status.textContent = error?.message || "Görsel değerlendirmesi gönderilemedi."; }
      };
      const voteRow = document.createElement("div");
      voteRow.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;margin-top:7px;";
      const makeVoteButton = (label, handler) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.style.cssText = useCurrent.style.cssText;
        button.addEventListener("click", () => void handler());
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
      const voteCasual = async downvote => {
        try {
          const categories = Array.from(casualCategories.selectedOptions, option => option.value);
          if (!categories.length) throw new Error("Video değerlendirmesi için en az bir konu seç.");
          const localUserId = await globalThis.YTMH.serviceIdentity.getLocal(storage, "deArrow");
          const response = await getRuntime().sendMessage({
            type: CASUAL_VOTE_MESSAGE, videoId, localUserId, categories, downvote,
            title: document.title.replace(/\\s+-\\s+YouTube$/i, "").trim()
          });
          if (!response?.ok) throw new Error(response?.error || "Video değerlendirmesi gönderilemedi.");
          status.textContent = downvote ? "Video olumsuz değerlendirildi." : "Video olumlu değerlendirildi.";
          cache.delete(videoId);
          restoreAll();
          scanPage();
        } catch (error) {
          status.textContent = error?.message || "Video değerlendirmesi gönderilemedi.";
        }
      };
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
    }

    function scanPage() {
      if (!enabled) return;
      const cards = collectCards(document.body);
      cardScheduler.enqueue(prioritizeVisibleCards(cards));
      const watchId = getVideoIdFromHref(location.href);
      const watchRoot = document.querySelector("ytd-watch-metadata, ytd-watch-flexy #columns");
      if (watchId && watchRoot) {
        void applyToCard(watchRoot, watchId).catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow watch processing failed:", error);
        });
      }
      attachObserver();
    }

    function attachObserver() {
      const root = document.querySelector("ytd-app") || document.body;
      if (!root || root === observedRoot) return;
      observer?.disconnect();
      observedRoot = root;
      observer = new MutationObserver(records => {
        const added = [];
        for (const record of records) {
          for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) added.push(node);
          if (record.type === "attributes" && record.target?.nodeType === Node.ELEMENT_NODE) {
            const target = record.target;
            if (record.attributeName === "href" && target.matches?.("a[href]") &&
                getVideoIdFromHref(target.href)) {
              added.push(target.closest?.(CARD_SELECTOR) || target);
            } else if ((record.attributeName === "src" || record.attributeName === "srcset") &&
                target.matches?.("img")) {
              added.push(target.closest?.(CARD_SELECTOR) || target);
            }
          }
        }
        if (added.length) scheduleNodes(added);
      });
      observer.observe(root, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["href", "src", "srcset"]
      });
    }

    function restoreAll() {
      for (const item of tracked) {
        const { card, titleElement, imageElement, record } = item;
        if (titleElement?.isConnected && record.originalTitle !== null) { titleElement.textContent = record.originalTitle; delete titleElement.dataset.ytmhDeArrowApplied; delete titleElement.dataset.ytmhDeArrowOriginal; }
        restoreOriginalThumbnail(imageElement?.isConnected ? imageElement : null, record);
        if (imageElement?.isConnected) {
          delete imageElement.dataset.ytmhDeArrowApplied;
          delete imageElement.dataset.ytmhDeArrowOriginal;
          delete imageElement.dataset.ytmhDeArrowRequest;
        }
        record.button?.remove();
        if (card?.isConnected) {
          delete card.dataset.ytmhDeArrowId;
          delete card.dataset.ytmhDeArrowPending;
        }
        if (card) trackedByCard.delete(card);
      }
      tracked.clear();
    }

    async function loadSettings() {
      const sub=settings.find(x=>x.key==="submissionEnabled");if(sub)sub.value=await storage.get("dearrow.submissionEnabled",false)===true?"on":"off";
      replaceTitles = await storage.get("dearrow.replaceTitles", true) !== false;
      replaceThumbnails = await storage.get("dearrow.replaceThumbnails", true) !== false;
      fallback = await storage.get("dearrow.fallback", "random");
      if (!["random", "original"].includes(fallback)) fallback = "random";
      settings[0].value = replaceTitles ? "on" : "off";
      settings[1].value = replaceThumbnails ? "on" : "off";
      settings[2].value = fallback;
    }

    async function setSetting(key, value) {
      if (key === "resetDiagnostics") {
        globalThis.YTMH?.DeArrowDiagnostics?.reset();
        return getScanDiagnostics();
      }
      if (key === "copyDiagnostics") {
        const clipboard = globalThis.navigator?.clipboard;
        if (typeof clipboard?.writeText !== "function") throw new Error("Bu tarayıcı panoya yazmaya izin vermedi.");
        const report = getScanDiagnostics();
        await clipboard.writeText(JSON.stringify(report, null, 2));
        return report;
      }
      if(key==="submissionEnabled"&&["on","off"].includes(value)){await storage.set("dearrow.submissionEnabled",value==="on");const sub=settings.find(x=>x.key===key);if(sub)sub.value=value;if(value==="off")removeSubmissionControls();return;}
      if (key === "titles" || key === "thumbnails") {
        if (!["on", "off"].includes(value)) throw new Error("Geçersiz ayar.");
        if (key === "titles") {
          replaceTitles = value === "on";
          await storage.set("dearrow.replaceTitles", replaceTitles);
          settings[0].value = value;
        } else {
          replaceThumbnails = value === "on";
          await storage.set("dearrow.replaceThumbnails", replaceThumbnails);
          settings[1].value = value;
        }
      } else if (key === "fallback" && ["random", "original"].includes(value)) {
        fallback = value;
        settings[2].value = value;
        await storage.set("dearrow.fallback", value);
      } else {
        throw new Error("Bilinmeyen ayar.");
      }
      if (enabled) {
        lifecycleGeneration++;
        cardScheduler.clear();
        clearPendingMarkers();
        restoreAll();
        cache.clear();
        scanPage();
      }
    }

    function onNavigation() {
      if (!enabled) return;
      lifecycleGeneration++;
      cardScheduler.clear();
      clearPendingMarkers();
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      scheduledNodes.clear();
      restoreAll();
      cache.clear();
      metadataCache.clear();
      sponsorSegmentCache.clear();
      removeSubmissionControls();
      scanPage();
    }

    function start() {
      if (enabled) return;
      lifecycleGeneration++;
      enabled = true;
      navigationHandler = onNavigation;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      scanPage();
    }

    function stop() {
      if (!enabled) return;
      lifecycleGeneration++;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      navigationHandler = null;
      observer?.disconnect();
      observer = null;
      observedRoot = null;
      brandingQueue.clear();
      metadataQueue.clear();
      sponsorQueue.clear();
      cardScheduler.clear();
      metadataPending.clear();
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      scheduledNodes.clear();
      clearPendingMarkers();
      restoreAll();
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

  globalThis.YTMH.createDeArrowScanScheduler = createDeArrowScanScheduler;
  globalThis.YTMH.createDeArrowModule = createDeArrowModule;
})();