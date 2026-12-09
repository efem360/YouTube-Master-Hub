(() => {
  "use strict";

  const MESSAGE = "YTMH_DEARROW_BRANDING_FETCH";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "yt-lockup-view-model",
    "ytd-reel-item-renderer"
  ].join(",");
  const TITLE_SELECTOR = [
    "#video-title",
    "a#video-title",
    ".yt-lockup-metadata-view-model__title a",
    ".ytLockupMetadataViewModelTitle a",
    "h3 a"
  ].join(",");
  const IMAGE_SELECTOR = [
    "ytd-thumbnail img",
    "#thumbnail img",
    ".ytCoreImageHost img",
    "yt-image img"
  ].join(",");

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
    const settings = [
      { key: "titles", label: "Topluluk başlıklarını uygula", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "thumbnails", label: "Topluluk küçük resimlerini uygula", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "fallback", label: "Gönderi yoksa küçük resim", value: "random", options: [{value:"random",label:"Rastgele zaman damgası"},{value:"original",label:"Orijinal küçük resim"}] }
    ];

    function getVideoIdFromHref(href) {
      try {
        const url = new URL(href, location.origin);
        let id = url.searchParams.get("v") || "";
        if (!id) id = url.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})/)?.[1] || "";
        return VIDEO_ID.test(id) ? id : "";
      } catch { return ""; }
    }

    function getRuntime() {
      const api = globalThis.browser || globalThis.chrome;
      return api?.runtime && typeof api.runtime.sendMessage === "function" ? api.runtime : null;
    }

    function fetchBranding(id) {
      const cached = cache.get(id);
      if (cached && Date.now() - cached.time < 1800000) return Promise.resolve(cached.data);
      if (pending.has(id)) return pending.get(id);
      const runtime = getRuntime();
      if (!runtime) return Promise.resolve(null);
      const request = runtime.sendMessage({ type: MESSAGE, videoId: id })
        .then(response => {
          if (!response?.ok || response.videoId !== id || !response.branding) return null;
          cache.set(id, { time: Date.now(), data: response.branding });
          if (cache.size > 500) cache.delete(cache.keys().next().value);
          return response.branding;
        })
        .catch(error => {
          console.debug("[YTMH] DeArrow lookup failed:", error);
          return null;
        })
        .finally(() => pending.delete(id));
      pending.set(id, request);
      return request;
    }

    function accepted(items) {
      if (!Array.isArray(items)) return null;
      return items.find(item => item && (item.locked || Number(item.votes) >= 0)) || null;
    }

    function parseDuration(value) {
      const parts = String(value || "").match(/\d+/g)?.map(Number) || [];
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      if (parts.length === 1) return parts[0];
      return 0;
    }

    function getDuration(branding, card) {
      const apiDuration = Number(branding?.videoDuration);
      if (Number.isFinite(apiDuration) && apiDuration > 0) return apiDuration;
      const activeVideo = card?.querySelector?.("video") || document.querySelector("#movie_player video");
      if (Number.isFinite(activeVideo?.duration) && activeVideo.duration > 0) return activeVideo.duration;
      const durationElement = card?.querySelector?.(
        "ytd-thumbnail-overlay-time-status-renderer #text, .badge-shape-wiz__text, .yt-badge-shape__text, .ytd-thumbnail-overlay-time-status-renderer"
      );
      return parseDuration(durationElement?.textContent || "");
    }

    function deterministicRandomTime(id) {
      let hash = 2166136261;
      for (let i = 0; i < id.length; i++) {
        hash ^= id.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      let value = (hash >>> 0) / 4294967296;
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
          const response = await runtime.sendMessage({
            type: "YTMH_SPONSORBLOCK_FETCH",
            videoId,
            categories: ["sponsor", "selfpromo", "exclusive_access", "interaction", "intro", "outro", "preview", "hook", "filler", "music_offtopic", "poi_highlight", "chapter"],
            actionTypes: ["skip"]
          });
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
      const duration = getDuration(branding, card);
      if (!Number.isFinite(duration) || duration <= 1) return null;
      const apiRandomTime = branding?.randomTime == null ? Number.NaN : Number(branding.randomTime);
      const randomTime = Number.isFinite(apiRandomTime) && apiRandomTime >= 0 && apiRandomTime <= 1
        ? apiRandomTime
        : deterministicRandomTime(id);
      const candidate = Math.max(0, Math.min(duration - 0.1, duration * randomTime));
      return await avoidSponsorSegments(id, duration, candidate);
    }

    function makeThumbnailUrl(id, timestamp) {
      return "https://dearrow-thumb.ajay.app/api/v1/getThumbnail?videoID=" +
        encodeURIComponent(id) + "&time=" + encodeURIComponent(String(timestamp));
    }

    function addOriginalToggle(parent, titleElement, imageElement, record) {
      if (!parent || parent.querySelector(":scope > .ytmh-dearrow-original")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ytmh-dearrow-original";
      button.textContent = "↺";
      button.title = "DeArrow: orijinal başlık ve küçük resmi göster";
      button.setAttribute("aria-label", button.title);
      button.style.cssText = "margin-inline-start:5px;padding:1px 5px;border:1px solid currentColor;border-radius:5px;background:transparent;color:inherit;font:600 11px/1.5 Arial,sans-serif;opacity:.72;cursor:pointer;vertical-align:middle;";
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        record.originalShown = !record.originalShown;
        if (titleElement && record.originalTitle !== null) titleElement.textContent =
          record.originalShown ? record.originalTitle : record.customTitle;
        if (imageElement && record.originalImage) {
          imageElement.src = record.originalShown ? record.originalImage : record.customImage;
          if (record.originalShown && record.originalSrcset) imageElement.setAttribute("srcset", record.originalSrcset);
          else imageElement.removeAttribute("srcset");
        }
        button.title = record.originalShown
          ? "DeArrow: topluluk başlığı ve küçük resmini göster"
          : "DeArrow: orijinal başlık ve küçük resmi göster";
      });
      if (titleElement?.isConnected && typeof titleElement.insertAdjacentElement === "function") titleElement.insertAdjacentElement("afterend", button);
      else parent.append(button);
      record.button = button;
    }

    async function applyToCard(card, forcedId = "") {
      if (!enabled || !card?.isConnected) return;
      const link = card.matches?.("a[href]") ? card : card.querySelector("a[href*='watch?v='],a[href*='/shorts/'],a[href*='/live/']");
      const id = forcedId || getVideoIdFromHref(link?.href || "");
      if (!id || card.dataset.ytmhDeArrowId === id || card.dataset.ytmhDeArrowPending === id) return;
      card.dataset.ytmhDeArrowPending = id;
      const branding = await fetchBranding(id);
      if (!enabled || !card.isConnected || card.dataset.ytmhDeArrowPending !== id) return;
      delete card.dataset.ytmhDeArrowPending;
      card.dataset.ytmhDeArrowId = id;
      if (!branding) return;

      const titleElement = card.querySelector(TITLE_SELECTOR);
      const imageElement = card.querySelector(IMAGE_SELECTOR);
      const record = { originalTitle: null, customTitle: null, originalImage: "", originalSrcset: "", customImage: "", button: null, originalShown: false };
      let changed = false;

      const title = replaceTitles ? accepted(branding.titles) : null;
      if (title && !title.original && typeof title.title === "string" && title.title.trim() && titleElement) {
        record.originalTitle = titleElement.textContent || "";
        record.customTitle = title.title.replace(/‹/gu, "<");
        titleElement.textContent = record.customTitle;
        titleElement.dataset.ytmhDeArrowOriginal = record.originalTitle;
        changed = true;
      }

      const timestamp = replaceThumbnails ? await getTimestamp(branding, card, id) : null;
      if (timestamp !== null && imageElement) {
        record.originalImage = imageElement.currentSrc || imageElement.src || "";
        record.originalSrcset = imageElement.getAttribute("srcset") || "";
        record.customImage = makeThumbnailUrl(id, timestamp);
        if (record.originalImage && record.originalImage !== record.customImage) {
          imageElement.dataset.ytmhDeArrowOriginal = record.originalImage;
          imageElement.src = record.customImage;
          imageElement.removeAttribute("srcset");
          changed = true;
        }
      }

      if (changed) {
        tracked.add({ card, titleElement, imageElement, record });
        const parent = titleElement?.parentElement;
        addOriginalToggle(parent, titleElement, imageElement, record);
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
      if (!enabled || frame !== null) return;
      const roots = [...nodes].filter(node => node?.nodeType === Node.ELEMENT_NODE);
      frame = requestAnimationFrame(() => {
        frame = null;
        const cards = new Set();
        for (const root of roots) {
          for (const card of collectCards(root)) cards.add(card);
          const card = root.closest?.(CARD_SELECTOR);
          if (card) cards.add(card);
        }
        for (const card of cards) void applyToCard(card);
      });
    }

    function scanPage() {
      if (!enabled) return;
      const cards = document.querySelectorAll(CARD_SELECTOR);
      for (const card of cards) void applyToCard(card);
      const watchId = getVideoIdFromHref(location.href);
      const watchRoot = document.querySelector("ytd-watch-metadata, ytd-watch-flexy #columns");
      if (watchId && watchRoot) void applyToCard(watchRoot, watchId);
      attachObserver();
    }

    function attachObserver() {
      const root = document.querySelector("#contents, ytd-watch-flexy #columns, ytd-app") || document.body;
      if (!root || root === observedRoot) return;
      observer?.disconnect();
      observedRoot = root;
      observer = new MutationObserver(records => {
        const added = [];
        for (const record of records) {
          for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) added.push(node);
        }
        if (added.length) scheduleNodes(added);
      });
      observer.observe(root, { childList: true, subtree: true });
    }

    function restoreAll() {
      for (const item of tracked) {
        const { card, titleElement, imageElement, record } = item;
        if (titleElement?.isConnected && record.originalTitle !== null) titleElement.textContent = record.originalTitle;
        if (imageElement?.isConnected && record.originalImage) {
          imageElement.src = record.originalImage;
          if (record.originalSrcset) imageElement.setAttribute("srcset", record.originalSrcset);
          else imageElement.removeAttribute("srcset");
        }
        record.button?.remove();
        if (card?.isConnected) {
          delete card.dataset.ytmhDeArrowId;
          delete card.dataset.ytmhDeArrowPending;
        }
      }
      tracked.clear();
    }

    async function loadSettings() {
      replaceTitles = await storage.get("dearrow.replaceTitles", true) !== false;
      replaceThumbnails = await storage.get("dearrow.replaceThumbnails", true) !== false;
      fallback = await storage.get("dearrow.fallback", "random");
      if (!["random", "original"].includes(fallback)) fallback = "random";
      settings[0].value = replaceTitles ? "on" : "off";
      settings[1].value = replaceThumbnails ? "on" : "off";
      settings[2].value = fallback;
    }

    async function setSetting(key, value) {
      if (key === "titles" || key === "thumbnails") {
        if (!["on", "off"].includes(value)) throw new Error("Geçersiz DeArrow seçeneği.");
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
        throw new Error("Bilinmeyen DeArrow ayarı.");
      }
      if (enabled) {
        restoreAll();
        cache.clear();
        scanPage();
      }
    }

    function onNavigation() {
      if (!enabled) return;
      restoreAll();
      scanPage();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      navigationHandler = onNavigation;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      scanPage();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      navigationHandler = null;
      observer?.disconnect();
      observer = null;
      observedRoot = null;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      restoreAll();
    }

    return {
      id: "dearrow",
      storageKeys: ["dearrow.replaceTitles", "dearrow.replaceThumbnails", "dearrow.fallback"],
      label: "DeArrow — Başlık ve Küçük Resim",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.29",
      description: "Topluluk onaylı başlıkları ve zaman damgalı küçük resimleri uygular.",
      details: "DeArrow topluluk veritabanından kabul edilmiş başlık ve küçük resim önerilerini alır. Gönderi yoksa seçime bağlı olarak orijinal küçük resmi korur veya topluluğun rastgele zaman damgasını kullanır. Orijinale dönmek için ↺ düğmesini kullanabilirsin. Katkı gönderimi ve oylama bu ilk entegrasyona dahil değildir.",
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