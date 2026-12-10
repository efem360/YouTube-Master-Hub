(() => {
  "use strict";

  const MESSAGE = "YTMH_DEARROW_BRANDING_FETCH";
  const SUBMIT_MESSAGE = "YTMH_DEARROW_BRANDING_SUBMIT";
  const CASUAL_VOTE_MESSAGE = "YTMH_DEARROW_CASUAL_VOTE";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-rich-grid-media",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "yt-lockup-view-model",
    "ytd-reel-item-renderer"
  ].join(",");
  const TITLE_SELECTOR = [
    "a#video-title",
    "a#video-title-link",
    ".yt-lockup-metadata-view-model__title a",
    ".ytLockupMetadataViewModelTitle a",
    ".yt-lockup-metadata-view-model__title-text a",
    "#video-title",
    ".yt-lockup-metadata-view-model__title",
    ".yt-lockup-metadata-view-model__title-text",
    "h3 a",
    "h3"
  ].join(",");
  const IMAGE_SELECTOR = [
    "ytd-thumbnail img",
    "yt-thumbnail-view-model img",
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
    const settings = [
      { key: "titles", group:"Görünüm", label: "Topluluk başlıklarını uygula", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "thumbnails", group:"Görünüm", label: "Topluluk küçük resimlerini uygula", value: "on", options: [{value:"on",label:"Açık"},{value:"off",label:"Kapalı"}] },
      { key: "fallback", group:"Görünüm", label: "Gönderi yoksa küçük resim", value: "random", options: [{value:"random",label:"Rastgele zaman damgası"},{value:"original",label:"Orijinal küçük resim"}] }
    ];
    settings.push({key:"submissionEnabled",group:"Öneri gönder",type:"submission-toggle",label:"Topluluğa başlık ve küçük resim önerisi gönder",hint:"Varsayılan kapalıdır. Açılmadıkça öneri ve oylama araçları oluşturulmaz.",value:"off",mountSubmission:container=>createSubmissionControls(container)});

    function getVideoIdFromHref(href) {
      try {
        const url = new URL(href, location.origin);
        let id = url.searchParams.get("v") || "";
        if (!id) id = url.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})/)?.[1] || "";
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

    function fetchBranding(id) {
      const cached = cache.get(id);
      if (cached && Date.now() - cached.time < 1800000) return Promise.resolve(cached.data);
      if (pending.has(id)) return pending.get(id);
      const runtime = getRuntime();
      if (!runtime) return Promise.resolve(null);
      const request = enqueueRequest(() => {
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
          const response = await enqueueRequest(() => {
            if (!enabled) return null;
            return runtime.sendMessage({
              type: "YTMH_SPONSORBLOCK_FETCH",
              videoId,
              categories: ["sponsor", "selfpromo", "exclusive_access", "interaction", "intro", "outro", "preview", "hook", "filler", "music_offtopic", "poi_highlight", "chapter"],
              actionTypes: ["skip"]
            });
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

    function restoreOriginalThumbnail(imageElement, record) {
      if (!imageElement || !record.originalImage) return;
      imageElement.setAttribute("src", record.originalImageAttribute || record.originalImage);
      if (record.originalSrcset) imageElement.setAttribute("srcset", record.originalSrcset);
      else imageElement.removeAttribute("srcset");
    }

    function setCommunityThumbnail(imageElement, record) {
      if (!imageElement || !record.customImage || record.customUnavailable) return;
      imageElement.addEventListener("error", () => {
        if (imageElement.src !== record.customImage) return;
        record.customUnavailable = true;
        record.originalShown = true;
        restoreOriginalThumbnail(imageElement, record);
        if (record.button) record.button.title = "DeArrow: özgün küçük resim kullanılıyor; topluluk görseli yüklenemedi";
      }, { once: true });
      imageElement.setAttribute("src", record.customImage);
      imageElement.removeAttribute("srcset");
    }

    function addOriginalToggle(parent, titleElement, imageElement, record) {
      if (!parent || record.button?.isConnected) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ytmh-dearrow-original";
      button.textContent = "↺";
      button.title = "DeArrow: orijinal başlık ve küçük resmi göster";
      button.setAttribute("aria-label", button.title);
      button.style.cssText = "display:inline-grid;place-items:center;width:15px;height:15px;min-width:15px;margin-inline-start:3px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;font:400 11px/1 Arial,sans-serif;opacity:.58;cursor:pointer;vertical-align:middle;";
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        record.originalShown = !record.originalShown;
        if (titleElement && record.originalTitle !== null) {
          titleElement.textContent = record.originalShown ? record.originalTitle : record.customTitle;
        }
        if (imageElement && record.originalImage) {
          if (record.originalShown) restoreOriginalThumbnail(imageElement, record);
          else setCommunityThumbnail(imageElement, record);
        }
        button.title = record.customUnavailable
          ? "DeArrow: özgün küçük resim kullanılıyor; topluluk görseli yüklenemedi"
          : record.originalShown
            ? "DeArrow: topluluk başlığı ve küçük resmini göster"
            : "DeArrow: orijinal başlık ve küçük resmini göster";
      });
      const titleLink = titleElement?.matches?.("a[href]") ? titleElement : titleElement?.querySelector?.("a[href]");
      if (titleLink?.isConnected && typeof titleLink.insertAdjacentElement === "function") titleLink.insertAdjacentElement("afterend", button);
      else parent.append(button);
      record.button = button;
    }

    async function applyToCard(card, forcedId = "") {
      if (!enabled || !card?.isConnected) return;
      const link = card.matches?.("a[href]") ? card : card.querySelector("a[href*='watch?v='],a[href*='/shorts/'],a[href*='/live/']");
      const id = forcedId || getVideoIdFromHref(link?.href || "");
      if (!id || card.dataset.ytmhDeArrowPending === id) return;
      card.dataset.ytmhDeArrowPending = id;
      const branding = await fetchBranding(id);
      if (!enabled || !card.isConnected || card.dataset.ytmhDeArrowPending !== id) return;
      delete card.dataset.ytmhDeArrowPending;
      if (!branding) return;
      const titleElement = card.querySelector(TITLE_SELECTOR);
      const imageElement = card.querySelector(IMAGE_SELECTOR);
      let record = { originalTitle: null, customTitle: null, originalImage: "", originalImageAttribute: "", originalSrcset: "", customImage: "", button: null, originalShown: false, customUnavailable: false };
      let changed = false;

      const title = replaceTitles ? accepted(branding.titles) : null;
      if (title && !title.original && typeof title.title === "string" && title.title.trim() && titleElement && titleElement.dataset.ytmhDeArrowApplied !== id) {
        record.originalTitle = titleElement.textContent || "";
        record.customTitle = title.title.replace(/‹/gu, "<");
        titleElement.textContent = record.customTitle;
        titleElement.dataset.ytmhDeArrowOriginal = record.originalTitle;
        titleElement.dataset.ytmhDeArrowApplied = id;
        changed = true;
      }

      const timestamp = replaceThumbnails ? await getTimestamp(branding, card, id) : null;
      if (timestamp !== null && imageElement && imageElement.dataset.ytmhDeArrowApplied !== id) {
        record.originalImageAttribute = imageElement.getAttribute("src") || "";
        record.originalSrcset = imageElement.getAttribute("srcset") || "";
        record.originalImage = record.originalImageAttribute || imageElement.currentSrc || imageElement.src || "";
        record.customImage = makeThumbnailUrl(id, timestamp);
        if (record.originalImage && record.originalImage !== record.customImage) {
          imageElement.dataset.ytmhDeArrowOriginal = record.originalImage;
          imageElement.dataset.ytmhDeArrowApplied = id;
          setCommunityThumbnail(imageElement, record);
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
        } else tracked.add({ card, titleElement, imageElement, record });
        const titleLink = titleElement?.matches?.("a[href]") ? titleElement : titleElement?.querySelector?.("a[href]");
        const parent = titleLink?.parentElement || titleElement?.parentElement || imageElement?.closest?.("a[href]")?.parentElement || card;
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
    }

    function createSubmissionControls(container) {
      const videoId = getVideoIdFromHref(location.href);
      if (!enabled || !container || !videoId || submissionLauncher?.isConnected) return;
      const launcher = document.createElement("button");
      launcher.type = "button";
      launcher.textContent = "DeArrow +";
      launcher.title = "DeArrow başlık/küçük resim önerisi gönder";
      launcher.style.cssText = "position:relative;right:auto;bottom:auto;z-index:1;margin-top:5px;padding:7px 10px;border:1px solid rgba(255,255,255,.35);border-radius:8px;background:rgba(18,25,38,.94);color:#fff;font:600 12px Roboto,Arial,sans-serif;cursor:pointer;";
      const panel = document.createElement("div");
      panel.hidden = true;
      panel.style.cssText = "position:relative;right:auto;bottom:auto;z-index:1;display:none;width:100%;max-width:100%;margin-top:8px;padding:12px;border:1px solid rgba(255,255,255,.25);border-radius:10px;background:rgba(18,25,38,.97);color:#fff;box-shadow:0 5px 24px rgba(0,0,0,.4);font:12px Roboto,Arial,sans-serif;";
      const heading = document.createElement("strong");
      heading.textContent = "DeArrow önerisi gönder";
      heading.style.cssText = "display:block;margin-bottom:8px;";
      const title = document.createElement("input");
      title.type = "text";
      title.maxLength = 200;
      title.placeholder = "Yeni başlık (isteğe bağlı)";
      title.style.cssText = "box-sizing:border-box;width:100%;margin:5px 0;padding:7px;border:1px solid #59677c;border-radius:6px;background:#202a3b;color:#fff;";
      const timestamp = document.createElement("input");
      timestamp.type = "number";
      timestamp.min = "0";
      timestamp.step = "0.1";
      timestamp.placeholder = "Küçük resim zamanı (saniye)";
      timestamp.style.cssText = title.style.cssText;
      const useCurrent = document.createElement("button");
      useCurrent.type = "button";
      useCurrent.textContent = "Şu anki zamanı kullan";
      useCurrent.style.cssText = "margin:5px 0;padding:6px 8px;border:1px solid #60718a;border-radius:6px;background:#293d68;color:#fff;font:600 11px Roboto,Arial,sans-serif;cursor:pointer;";
      const status = document.createElement("div");
      status.style.cssText = "min-height:16px;margin:6px 0;color:#cbd5e1;";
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
        if (!titleValue && timeValue === null) { status.textContent = "Başlık veya küçük resim zamanı gir."; return; }
        if (titleValue.length > 200 || (timeValue !== null && (!Number.isFinite(timeValue) || timeValue < 0 || !Number.isFinite(duration) || timeValue >= duration))) {
          status.textContent = "Başlık veya zaman damgası geçersiz.";
          return;
        }
        try {
          const identity = globalThis.YTMH?.serviceIdentity;
          if (!identity?.getLocal) throw new Error("DeArrow kullanıcı kimliği kullanılamıyor.");
          const localUserId = await identity.getLocal(storage, "deArrow");
          const runtime = getRuntime();
          if (!runtime) throw new Error("Uzantı arka plan bağlantısı kullanılamıyor.");
          send.disabled = true;
          const response = await runtime.sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            title: titleValue ? { title: titleValue, original: false } : null,
            thumbnail: timeValue === null ? null : { timestamp: timeValue, original: false },
            videoDuration: duration
          });
          if (!response?.ok) throw new Error(response?.error || "DeArrow önerisi gönderilemedi.");
          status.textContent = "Öneri gönderildi.";
          cache.delete(videoId);
          restoreAll();
          scanPage();
        } catch (error) {
          status.textContent = error?.message || "DeArrow önerisi gönderilemedi.";
        } finally {
          send.disabled = false;
        }
      });
      const voteTitle = async downvote => {
        try {
          const branding = await fetchBranding(videoId);
          const item = accepted(branding?.titles);
          if (!item) throw new Error("Oy verilecek kabul edilmiş başlık bulunamadı.");
          const activeVideo = document.querySelector("#movie_player video");
          const localUserId = await globalThis.YTMH.serviceIdentity.getLocal(storage, "deArrow");
          const response = await getRuntime().sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            title: { title: item.title, original: !!item.original }, thumbnail: null,
            videoDuration: Number(activeVideo?.duration), downvote
          });
          if (!response?.ok) throw new Error(response?.error || "Başlık oyu gönderilemedi.");
          status.textContent = downvote ? "Başlık olumsuz oylandı." : "Başlık olumlu oylandı.";
          cache.delete(videoId);
        } catch (error) { status.textContent = error?.message || "Başlık oyu gönderilemedi."; }
      };
      const voteThumbnail = async downvote => {
        try {
          const branding = await fetchBranding(videoId);
          const item = accepted(branding?.thumbnails);
          if (!item) throw new Error("Oy verilecek kabul edilmiş küçük resim bulunamadı.");
          const activeVideo = document.querySelector("#movie_player video");
          const localUserId = await globalThis.YTMH.serviceIdentity.getLocal(storage, "deArrow");
          const response = await getRuntime().sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            title: null,
            thumbnail: item.original ? { original: true } : { timestamp: Number(item.timestamp), original: false },
            videoDuration: Number(activeVideo?.duration), downvote
          });
          if (!response?.ok) throw new Error(response?.error || "Küçük resim oyu gönderilemedi.");
          status.textContent = downvote ? "Küçük resim olumsuz oylandı." : "Küçük resim olumlu oylandı.";
          cache.delete(videoId);
        } catch (error) { status.textContent = error?.message || "Küçük resim oyu gönderilemedi."; }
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
        makeVoteButton("Başlık +1", () => voteTitle(false)),
        makeVoteButton("Başlık -1", () => voteTitle(true)),
        makeVoteButton("Küçük resim +1", () => voteThumbnail(false)),
        makeVoteButton("Küçük resim -1", () => voteThumbnail(true))
      );
      const casualCategories = document.createElement("select");
      casualCategories.multiple = true;
      casualCategories.size = 5;
      casualCategories.title = "Bir veya daha fazla kategori seç";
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
          if (!categories.length) throw new Error("Casual oy için en az bir kategori seç.");
          const localUserId = await globalThis.YTMH.serviceIdentity.getLocal(storage, "deArrow");
          const response = await getRuntime().sendMessage({
            type: CASUAL_VOTE_MESSAGE, videoId, localUserId, categories, downvote,
            title: document.title.replace(/\\s+-\\s+YouTube$/i, "").trim()
          });
          if (!response?.ok) throw new Error(response?.error || "Casual oy gönderilemedi.");
          status.textContent = downvote ? "Casual olumsuz oy gönderildi." : "Casual olumlu oy gönderildi.";
          cache.delete(videoId);
        } catch (error) {
          status.textContent = error?.message || "Casual oy gönderilemedi.";
        }
      };
      const casualVoteRow = document.createElement("div");
      casualVoteRow.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;";
      casualVoteRow.append(
        makeVoteButton("Casual +1", () => voteCasual(false)),
        makeVoteButton("Casual -1", () => voteCasual(true))
      );
      close.addEventListener("click", () => { panel.hidden = true; panel.style.display = "none"; });
      panel.append(heading,title,timestamp,useCurrent,status,send,voteRow,casualCategories,casualVoteRow,close);
      launcher.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        panel.style.display = panel.hidden ? "none" : "block";
      });
      container.append(launcher,panel);
      submissionLauncher = launcher;
      submissionPanel = panel;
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
      const watchRoot = document.querySelector("ytd-watch-metadata, ytd-watch-flexy #columns");
      if (watchId && watchRoot) {
        void applyToCard(watchRoot, watchId).catch(error => {
          if (!isInvalidExtensionContext(error)) console.debug("[YTMH] DeArrow watch processing failed:", error);
        });
      }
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
        if (titleElement?.isConnected && record.originalTitle !== null) { titleElement.textContent = record.originalTitle; delete titleElement.dataset.ytmhDeArrowApplied; delete titleElement.dataset.ytmhDeArrowOriginal; }
        if (imageElement?.isConnected && record.originalImage) {
          imageElement.setAttribute("src", record.originalImageAttribute || record.originalImage);
          if (record.originalSrcset) imageElement.setAttribute("srcset", record.originalSrcset);
          else imageElement.removeAttribute("srcset");
          delete imageElement.dataset.ytmhDeArrowApplied;
          delete imageElement.dataset.ytmhDeArrowOriginal;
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
      if(key==="submissionEnabled"&&["on","off"].includes(value)){await storage.set("dearrow.submissionEnabled",value==="on");const sub=settings.find(x=>x.key===key);if(sub)sub.value=value;if(value==="off")removeSubmissionControls();return;}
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
      removeSubmissionControls();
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
      clearQueuedRequests();
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      restoreAll();
      removeSubmissionControls();
    }

    return {
      id: "dearrow",
      storageKeys: ["dearrow.replaceTitles", "dearrow.replaceThumbnails", "dearrow.fallback", "dearrow.submissionEnabled"],
      label: "DeArrow — Başlık ve Küçük Resim",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.30",
      description: "Topluluk onaylı başlıkları ve zaman damgalı küçük resimleri uygular.",
      details: "DeArrow topluluk onaylı başlık ve küçük resimleri uygular. Başlık yanındaki küçük simge özgün başlık ve görsele döner. Öneri gönderme ve oylama araçları modül menüsünden ayrıca etkinleştirilir.",
      defaultEnabled: true,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createDeArrowModule = createDeArrowModule;
})();