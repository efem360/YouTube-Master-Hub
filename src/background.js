(() => {
  "use strict";
  const extensionApi = globalThis.browser || globalThis.chrome;
  const action = extensionApi?.action || extensionApi?.browserAction;
  if (!extensionApi?.runtime || !action) return;

  const makeIcon = state => Object.fromEntries([16, 32, 64, 128].map(size => [
    size,
    extensionApi.runtime.getURL(`icons/panel-${state}-${size}.png`)
  ]));
  const ICONS = {
    visible: makeIcon("active"),
    active: makeIcon("closed"),
    passive: makeIcon("passive")
  };
  const TITLES = {
    visible: "YouTube Master Hub — Panel Görünür",
    active: "YouTube Master Hub — Panel Etkin, Gizli",
    passive: "YouTube Master Hub — Panel Pasif"
  };

  let hubActive = true;
  const tabVisibility = new Map();
  const tabSupported = new Map();
  const tabTokens = new Map();
  const isSupportedTabUrl = value => /^https:\/\/(?:www|m)\.youtube\.com\//i.test(String(value || ""));

  async function waitForContentScriptAck(tabToken, requestId, timeoutMs = 900) {
    if (!tabToken) return false;
    const key = "diagnostics.syncAck." + tabToken;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      try {
        const result = await extensionApi.storage.local.get(key);
        if (result?.[key]?.id === requestId) return true;
      } catch {
        return false;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return false;
  }

  async function recoverStaleContentScript(tab) {
    if (tab?.id == null || tab.status !== "complete" || tabSupported.get(tab.id) === false) return false;
    try {
      tabTokens.delete(tab.id);
      tabVisibility.set(tab.id, false);
      await extensionApi.tabs.reload(tab.id);
      console.info("[YTMH] YouTube sekmesi eski uzantı bağlamını yenilemek için yeniden yüklendi.", tab.id);
      return true;
    } catch (error) {
      console.warn("[YTMH] Eski YouTube sekmesi otomatik yenilenemedi:", error);
      return false;
    }
  }

  // Register the toolbar click handler before the rest of the service-worker
  // initialization. A later subsystem failure must not disable the main button.
  async function handleActionClick(tab) {
    if (tab?.id == null) return;
    const tabUrl = typeof tab.url === "string" ? tab.url : "";
    if (tabUrl) {
      tabSupported.set(tab.id, isSupportedTabUrl(tabUrl));
      if (!tabSupported.get(tab.id)) {
        tabVisibility.set(tab.id, false);
        await applyTabState(tab.id);
        return;
      }
    } else {
      // The browser may omit tab.url when the extension lacks the tabs
      // permission. A toolbar click on a supported page must still be routed
      // to its content script instead of being rejected as an unsupported tab.
      tabSupported.delete(tab.id);
    }

    const requestId = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    try {
      const response = await extensionApi.tabs.sendMessage(tab.id, {
        type: "YTMH_TOGGLE_PANEL",
        requestId
      });
      if (response?.ok === true || response?.queued === true) {
        tabSupported.set(tab.id, true);
        await syncTabState(tab.id);
        return;
      }
    } catch (error) {
      console.debug("[YTMH] toolbar toggle message unavailable; using storage fallback:", error);
    }

    if (!tabSupported.has(tab.id)) {
      try {
        const refreshedTab = await extensionApi.tabs.get(tab.id);
        if (typeof refreshedTab?.url === "string") {
          tabSupported.set(tab.id, isSupportedTabUrl(refreshedTab.url));
        }
      } catch {}
    }
    if (tabSupported.get(tab.id) === false) {
      tabVisibility.set(tab.id, false);
      await applyTabState(tab.id);
      return;
    }

    const tabToken = tabTokens.get(tab.id);
    let fallbackAcknowledged = false;
    if (tabToken) {
      try {
        const startedAt = Date.now();
        await extensionApi.storage.local.set({
          "panel.toggleRequest": { id: requestId, tabToken, requestedAt: startedAt },
          "diagnostics.syncProbe": { id: requestId, startedAt }
        });
        fallbackAcknowledged = await waitForContentScriptAck(tabToken, requestId);
      } catch (error) {
        console.error("[YTMH] toolbar toggle fallback failed:", error);
      }
    }

    // A stale content script cannot regain an invalidated extension context.
    // The storage probe distinguishes a live script from a stale tab token;
    // reload only after an explicit toolbar click and only for a completed
    // YouTube tab, so normal navigation is not interrupted.
    if (!fallbackAcknowledged) {
      const recovered = await recoverStaleContentScript(tab);
      if (!recovered) {
        console.warn("[YTMH] toolbar toggle could not be delivered; content script did not acknowledge the request.", tab.id);
      }
    }
    await syncTabState(tab.id);
  }
  action.onClicked?.addListener(handleActionClick);

  // Cross-origin API requests must originate in the extension context, not
  // from a YouTube content script. Content-script fetch is subject to page
  // origin CORS rules even when the extension has host_permissions.
  const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
  const RYD_API_BASE = "https://returnyoutubedislikeapi.com";

  async function handleReturnDislikeRequest(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId)) {
      return { ok: false, error: "Invalid YouTube video ID." };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(
        RYD_API_BASE + "/votes?videoId=" + encodeURIComponent(videoId),
        {
          method: "GET",
          credentials: "omit",
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal
        }
      );
      if (!response.ok) {
        return { ok: false, error: "Return YouTube Dislike API HTTP " + response.status };
      }
      const data = await response.json();
      if (!data || typeof data.dislikes !== "number" ||
          !Number.isFinite(data.dislikes) || data.dislikes < 0) {
        return { ok: false, error: "Invalid API response." };
      }
      return {
        ok: true,
        videoId,
        dislikes: data.dislikes,
        likes: Number.isFinite(data.likes) && data.likes >= 0 ? data.likes : null
      };
    } catch (error) {
      return {
        ok: false,
        error: error?.name === "AbortError"
          ? "Return YouTube Dislike API request timed out."
          : (error?.message || "Return YouTube Dislike API request failed.")
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  const SPONSORBLOCK_CATEGORIES = new Set([
    "sponsor", "selfpromo", "exclusive_access", "interaction", "intro", "outro",
    "preview", "hook", "music_offtopic", "filler", "poi_highlight", "chapter"
  ]);

  async function handleSponsorBlockVote(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    const uuid = message?.uuid;
    const vote = message?.vote;
    const category = message?.category;
    const localUserId = message?.localUserId;
    const validVote = [0, 1].includes(vote);
    const validCategoryVote = typeof category === "string" && SPONSORBLOCK_CATEGORIES.has(category);
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        typeof uuid !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(uuid) ||
        (!validVote && !validCategoryVote) ||
        typeof localUserId !== "string" || !/^[A-Za-z0-9]{36}$/.test(localUserId)) {
      return { ok: false, error: "Invalid SponsorBlock vote request." };
    }
    const queryValues = { UUID: uuid, videoID: videoId, userID: localUserId };
    if (validCategoryVote) queryValues.category = category;
    else queryValues.type = String(vote);
    const query = new URLSearchParams(queryValues);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch("https://sponsor.ajay.app/api/voteOnSponsorTime?" + query, {
        method: "POST",
        credentials: "omit",
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      const responseText = await response.text();
      if (!response.ok) return { ok: false, status: response.status, error: responseText.slice(0, 500) };
      return { ok: true, status: response.status };
    } catch (error) {
      return { ok: false, error: error?.name === "AbortError" ? "SponsorBlock vote timed out." : (error?.message || "SponsorBlock vote failed.") };
    } finally {
      clearTimeout(timeout);
    }
  }

  function getExtensionUserAgent() {
    const api = globalThis.chrome || globalThis.browser;
    const runtime = api?.runtime;
    let version = "0.1.0-dev.56";
    try {
      version = runtime?.getManifest?.().version || version;
    } catch {}
    return (runtime?.id || "YouTube-Master-Hub") + "/v" + version;
  }

  async function handleSponsorBlockSubmit(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    const localUserId = message?.localUserId;
    const duration = Number(message?.videoDuration);
    const segments = message?.segments;
    const categories = SPONSORBLOCK_CATEGORIES;
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        typeof localUserId !== "string" || !/^[A-Za-z0-9]{36}$/.test(localUserId) ||
        !Number.isFinite(duration) || duration <= 0 || !Array.isArray(segments) ||
        segments.length < 1 || segments.length > 20) {
      return { ok: false, error: "Invalid SponsorBlock submission." };
    }
    const valid = segments.every(item => {
      if (!item || !Array.isArray(item.segment) || item.segment.length !== 2 ||
          !Number.isFinite(item.segment[0]) || !Number.isFinite(item.segment[1]) ||
          item.segment[0] < 0 || item.segment[1] < item.segment[0] ||
          item.segment[1] > duration + 0.25 || typeof item.description !== "string" ||
          item.description.length > 200 || !categories.has(item.category) ||
          !["skip", "mute", "full", "poi", "chapter"].includes(item.actionType)) return false;
      if (item.actionType === "full") return item.segment[0] === 0 && item.segment[1] === 0;
      if (item.actionType === "poi") return item.segment[0] === item.segment[1] && item.category === "poi_highlight";
      if (item.actionType === "chapter") return item.category === "chapter";
      return item.segment[1] > item.segment[0] && item.description.length === 0;
    });
    if (!valid) return { ok: false, error: "Invalid SponsorBlock segment data." };
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("https://sponsor.ajay.app/api/skipSegments", {
        method: "POST",
        credentials: "omit",
        cache: "no-store",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          videoID: videoId, userID: localUserId,
          segments, videoDuration: duration,
          userAgent: getExtensionUserAgent()
        }),
        signal: controller.signal
      });
      const responseText = await response.text();
      if (!response.ok) return { ok: false, status: response.status, error: responseText.slice(0, 500) };
      let data = null;
      try { data = responseText ? JSON.parse(responseText) : null; } catch {}
      return { ok: true, status: response.status, segments: Array.isArray(data) ? data : [] };
    } catch (error) {
      return { ok: false, error: error?.name === "AbortError" ? "SponsorBlock submission timed out." : (error?.message || "SponsorBlock submission failed.") };
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handleSponsorBlockRequest(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    const categories = message?.categories;
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        !Array.isArray(categories) || !categories.length ||
        categories.some(category => !SPONSORBLOCK_CATEGORIES.has(category))) {
      return { ok: false, error: "Invalid SponsorBlock request." };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(videoId));
      const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      const allowedActionTypes = new Set(["skip", "mute", "full", "poi", "chapter"]);
      const actionTypes = Array.isArray(message?.actionTypes) && message.actionTypes.length
        ? [...new Set(message.actionTypes)]
        : ["skip"];
      if (actionTypes.some(type => !allowedActionTypes.has(type))) {
        return { ok: false, error: "Invalid SponsorBlock action type." };
      }
      const query = new URLSearchParams({
        categories: JSON.stringify([...new Set(categories)]),
        actionTypes: JSON.stringify(actionTypes),
        trimUUIDs: "5"
      });
      const response = await fetch("https://sponsor.ajay.app/api/skipSegments/" + hash.slice(0, 5) + "?" + query, {
        method: "GET",
        credentials: "omit",
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      if (response.status === 404) return { ok: true, videoId, segments: [] };
      if (!response.ok) return { ok: false, error: "SponsorBlock API HTTP " + response.status };
      const data = await response.json();
      if (!Array.isArray(data)) return { ok: false, error: "Invalid SponsorBlock API response." };
      const record = data.find(item => item && item.videoID === videoId);
      const segments = Array.isArray(record?.segments) ? record.segments : [];
      return { ok: true, videoId, segments };
    } catch (error) {
      return {
        ok: false,
        error: error?.name === "AbortError" ? "SponsorBlock request timed out." : (error?.message || "SponsorBlock request failed.")
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  const publicIdentityCache = new Map();

  async function getPublicUserId(localUserId) {
    const cached = publicIdentityCache.get(localUserId);
    if (cached) return cached;
    let value = localUserId;
    const encoder = new TextEncoder();
    for (let i = 0; i < 5000; i++) {
      const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
      value = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    }
    publicIdentityCache.set(localUserId, value);
    if (publicIdentityCache.size > 100) publicIdentityCache.delete(publicIdentityCache.keys().next().value);
    return value;
  }

  async function handlePublicIdentityHash(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const localUserId = message?.localUserId;
    if (typeof localUserId !== "string" || !/^[A-Za-z0-9]{36}$/.test(localUserId)) {
      return { ok: false, error: "Invalid local identity." };
    }
    try {
      const publicUserId = await getPublicUserId(localUserId);
      return { ok: true, publicUserId };
    } catch (error) {
      return { ok: false, error: error?.message || "Public identity hashing failed." };
    }
  }

  const deArrowCache = new Map();
  const deArrowPending = new Map();
  const deArrowHashCache = new Map();

  async function getDeArrowVideoHash(videoId) {
    const cached = deArrowHashCache.get(videoId);
    if (cached) return cached;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(videoId));
    const hashHex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (deArrowHashCache.size >= 1000) {
      const oldest = deArrowHashCache.keys().next().value;
      if (oldest) deArrowHashCache.delete(oldest);
    }
    deArrowHashCache.set(videoId, hashHex);
    return hashHex;
  }


  const deArrowMetadataCache = new Map();
  const deArrowMetadataPending = new Map();

  async function handleDeArrowMetadataRequest(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId)) {
      return { ok: false, error: "Invalid DeArrow metadata video ID." };
    }
    const cached = deArrowMetadataCache.get(videoId);
    if (cached && Date.now() - cached.time < 30 * 60 * 1000) {
      return { ok: true, videoId, metadata: cached.metadata };
    }
    if (deArrowMetadataPending.has(videoId)) return deArrowMetadataPending.get(videoId);
    const request = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const endpoint = "https://www.youtube.com/youtubei/v1/player";
        const requestPlayer = async (url, body, headers = {}) => {
          const response = await fetch(url, {
            method: "POST",
            credentials: "omit",
            cache: "no-store",
            headers: { "Content-Type": "application/json", ...headers },
            body: JSON.stringify(body),
            signal: controller.signal
          });
          if (!response.ok) return null;
          const json = await response.json();
          return json?.videoDetails?.videoId === videoId ? json : null;
        };
        const extractPlaybackFormats = json => {
          const formats = [
            ...(Array.isArray(json?.streamingData?.adaptiveFormats) ? json.streamingData.adaptiveFormats : []),
            ...(Array.isArray(json?.streamingData?.formats) ? json.streamingData.formats : [])
          ];
          return formats
            .filter(item => typeof item?.url === "string" && /^https:\/\//i.test(item.url) &&
              typeof item.mimeType === "string" && item.mimeType.startsWith("video/") &&
              Number(item.width) > 0 && Number(item.height) > 0)
            .map(item => ({
              url: item.url,
              width: Number(item.width),
              height: Number(item.height),
              mimeType: item.mimeType
            }))
            .sort((a, b) => (b.width * b.height) - (a.width * a.height))
            .slice(0, 8);
        };

        // Follow maze-utils: try the desktop WEB player first, then Android
        // when playback URLs are absent or not directly usable.
        let json = await requestPlayer(endpoint, {
          context: { client: { clientName: "WEB", clientVersion: "2.20230327.07.00" } },
          videoId
        });
        let playbackFormats = extractPlaybackFormats(json);
        if (!json || !playbackFormats.length) {
          const apiKey = "AIzaSyA8eiZmM1FaDVjRy-df2KTyQ_vz_yYM39w";
          const clientVersion = "17.31.35";
          const androidJson = await requestPlayer(endpoint + "?key=" + apiKey, {
            context: { client: {
              clientName: "ANDROID",
              clientVersion,
              androidSdkVersion: 31,
              osName: "Android",
              osVersion: "12",
              hl: "en",
              gl: "US"
            }},
            videoId,
            params: "8AEB",
            playbackContext: { contentPlaybackContext: { html5Preference: "HTML5_PREF_WANTS" }},
            contentCheckOk: true,
            racyCheckOk: true
          }, {
            "X-Youtube-Client-Name": "3",
            "X-Youtube-Client-Version": clientVersion
          });
          const androidFormats = extractPlaybackFormats(androidJson);
          if (androidJson && (!json || androidFormats.length > playbackFormats.length)) {
            json = androidJson;
            playbackFormats = androidFormats;
          }
        }
        if (!json) return { ok: false, error: "YouTube returned no matching video metadata." };
        const metadata = {
          duration: Number(json?.videoDetails?.lengthSeconds) || null,
          isLive: json?.videoDetails?.isLiveContent === true || json?.videoDetails?.isLive === true,
          isUpcoming: json?.videoDetails?.isUpcoming === true,
          playbackFormats
        };
        deArrowMetadataCache.set(videoId, { time: Date.now(), metadata });
        if (deArrowMetadataCache.size > 250) deArrowMetadataCache.delete(deArrowMetadataCache.keys().next().value);
        return { ok: true, videoId, metadata };
      } catch (error) {
        return { ok: false, error: error?.name === "AbortError" ? "YouTube metadata request timed out." : (error?.message || "YouTube metadata request failed.") };
      } finally {
        clearTimeout(timeout);
      }
    })().finally(() => deArrowMetadataPending.delete(videoId));
    deArrowMetadataPending.set(videoId, request);
    return request;
  }

  async function handleDeArrowSubmit(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) return { ok: false, error: "Unauthorized request origin." };
    const videoId = message?.videoId;
    const localUserId = message?.localUserId;
    const title = message?.title;
    const thumbnail = message?.thumbnail;
    const duration = Number(message?.videoDuration);
    const downvote = message?.downvote === true;
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        typeof localUserId !== "string" || !/^[A-Za-z0-9]{36}$/.test(localUserId) ||
        !Number.isFinite(duration) || duration <= 0 ||
        (title !== null && (!title || typeof title.title !== "string" || !title.title.trim() || title.title.length > 200 || typeof title.original !== "boolean")) ||
        (thumbnail !== null && (!thumbnail || typeof thumbnail.original !== "boolean" ||
          (!thumbnail.original && (!Number.isFinite(thumbnail.timestamp) || thumbnail.timestamp < 0 || thumbnail.timestamp >= duration))))) {
      return { ok: false, error: "Invalid DeArrow submission." };
    }
    if (title === null && thumbnail === null) return { ok: false, error: "A title or thumbnail submission is required." };
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("https://sponsor.ajay.app/api/branding", {
        method: "POST", credentials: "omit", cache: "no-store",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          userID: localUserId, videoID: videoId, title, thumbnail, downvote,
          autoLock: false, videoDuration: duration, wasWarned: false, casualMode: false,
          userAgent: getExtensionUserAgent()
        }),
        signal: controller.signal
      });
      const responseText = await response.text();
      if (!response.ok) return { ok: false, status: response.status, error: responseText.slice(0, 500) };
      deArrowCache.delete(videoId);
      return { ok: true, status: response.status };
    } catch (error) {
      return { ok: false, error: error?.name === "AbortError" ? "DeArrow submission timed out." : (error?.message || "DeArrow submission failed.") };
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handleDeArrowCasualVote(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    const localUserId = message?.localUserId;
    const categories = message?.categories;
    const downvote = message?.downvote === true;
    const title = typeof message?.title === "string" ? message.title.trim() : "";
    const allowed = new Set(["funny", "creative", "clever", "descriptive", "other"]);
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        typeof localUserId !== "string" || !/^[A-Za-z0-9]{36}$/.test(localUserId) ||
        !Array.isArray(categories) || categories.length < 1 || categories.length > 5 ||
        categories.some(category => !allowed.has(category)) ||
        new Set(categories).size !== categories.length || !title || title.length > 200) {
      return { ok: false, error: "Invalid DeArrow casual vote." };
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("https://sponsor.ajay.app/api/casual", {
        method: "POST", credentials: "omit", cache: "no-store",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          userID: localUserId, videoID: videoId, categories, downvote, title,
          userAgent: getExtensionUserAgent()
        }),
        signal: controller.signal
      });
      const responseText = await response.text();
      if (!response.ok) return { ok: false, status: response.status, error: responseText.slice(0, 500) };
      deArrowCache.delete(videoId);
      return { ok: true, status: response.status };
    } catch (error) {
      return { ok: false, error: error?.name === "AbortError" ? "DeArrow casual vote timed out." : (error?.message || "DeArrow casual vote failed.") };
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handleDeArrowThumbnailRequest(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    const timestamp = Number(message?.timestamp);
    const title = typeof message?.title === "string" ? message.title.trim() : "";
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        !Number.isFinite(timestamp) || timestamp < 0 || timestamp > 86400 ||
        title.length > 200) {
      return { ok: false, error: "Invalid DeArrow thumbnail request." };
    }
    const query = new URLSearchParams({
      videoID: videoId,
      time: String(timestamp),
      officialTime: message?.officialTime === true ? "true" : "false",
      generateNow: message?.generateNow === true ? "true" : "false",
      isLivestream: message?.isLivestream === true ? "true" : "false"
    });
    if (title) query.set("title", title);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("https://dearrow-thumb.ajay.app/api/v1/getThumbnail?" + query, {
        method: "GET",
        credentials: "omit",
        cache: "no-store",
        headers: { Accept: "image/*" },
        signal: controller.signal
      });
      if (response.status === 204) return { ok: false, pending: true, status: 204 };
      if (!response.ok) {
        const responseText = await response.text().catch(() => "");
        return { ok: false, status: response.status, error: responseText.slice(0, 300) };
      }
      const contentType = response.headers.get("content-type") || "";
      if (!/^image\//i.test(contentType)) return { ok: false, error: "DeArrow returned a non-image response." };
      const returnedTimestamp = Number(response.headers.get("x-timestamp"));
      if (!Number.isFinite(returnedTimestamp) || Math.abs(returnedTimestamp - timestamp) > 0.05) {
        return { ok: false, error: "DeArrow returned an image for a different timestamp." };
      }
      const buffer = await response.arrayBuffer();
      if (!buffer.byteLength || buffer.byteLength > 8 * 1024 * 1024) {
        return { ok: false, error: "DeArrow thumbnail size is invalid." };
      }
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
      }
      return {
        ok: true,
        status: response.status,
        contentType,
        timestamp: returnedTimestamp,
        base64: btoa(binary)
      };
    } catch (error) {
      return {
        ok: false,
        error: error?.name === "AbortError" ? "DeArrow thumbnail request timed out." : (error?.message || "DeArrow thumbnail request failed.")
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handleDeArrowBrandingRequest(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const videoId = message?.videoId;
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId)) {
      return { ok: false, error: "Invalid DeArrow video ID." };
    }
    const cached = deArrowCache.get(videoId);
    if (cached && Date.now() - cached.time < 1800000) {
      return { ok: true, videoId, branding: cached.branding };
    }
    if (deArrowPending.has(videoId)) return await deArrowPending.get(videoId);

    const request = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6500);
      try {
        // Match DeArrow/maze-utils fetchBranding(): getHash(videoId, 1).
        const hash = await getDeArrowVideoHash(videoId);
        const url = "https://sponsor.ajay.app/api/branding/" + hash.slice(0, 4) + "?fetchAll=true";
        const response = await fetch(url, {
          method: "GET",
          credentials: "omit",
          headers: { Accept: "application/json" },
          signal: controller.signal
        });
        if (response.status === 404) {
          const empty = { titles: [], thumbnails: [], randomTime: null, videoDuration: null, casualVotes: [] };
          deArrowCache.set(videoId, { time: Date.now(), branding: empty });
          return { ok: true, videoId, branding: empty };
        }
        if (!response.ok) return { ok: false, error: "DeArrow API HTTP " + response.status };
        const data = await response.json();
        const branding = data && typeof data === "object" ? data[videoId] : null;
        const normalized = branding && typeof branding === "object" ? {
          titles: Array.isArray(branding.titles) ? branding.titles : [],
          thumbnails: Array.isArray(branding.thumbnails) ? branding.thumbnails : [],
          randomTime: Number.isFinite(branding.randomTime) ? branding.randomTime : null,
          videoDuration: Number.isFinite(branding.videoDuration) ? branding.videoDuration : null,
          casualVotes: Array.isArray(branding.casualVotes) ? branding.casualVotes : []
        } : { titles: [], thumbnails: [], randomTime: null, videoDuration: null, casualVotes: [] };
        deArrowCache.set(videoId, { time: Date.now(), branding: normalized });
        if (deArrowCache.size > 600) deArrowCache.delete(deArrowCache.keys().next().value);
        return { ok: true, videoId, branding: normalized };
      } catch (error) {
        return {
          ok: false,
          error: error?.name === "AbortError" ? "DeArrow request timed out." : (error?.message || "DeArrow request failed.")
        };
      } finally {
        clearTimeout(timeout);
        deArrowPending.delete(videoId);
      }
    })();
    deArrowPending.set(videoId, request);
    return await request;
  }

  async function refreshActiveState() {
    try {
      const stored = await extensionApi.storage.local.get("panel.active");
      hubActive = stored?.["panel.active"] !== false;
    } catch {}
    return hubActive;
  }

  function stateForTab(tabId) {
    // The content script only runs on www.youtube.com and m.youtube.com.
    // Other tabs must not look like an active-but-closed YouTube panel.
    if (tabSupported.get(tabId) === false) return "passive";
    const visible = tabVisibility.get(tabId) === true;
    return hubActive ? (visible ? "visible" : "active") : "passive";
  }

  async function applyTabState(tabId) {
    if (tabId == null) return;
    const state = stateForTab(tabId);
    let iconError = null;
    try {
      await action.setIcon({ tabId, path: ICONS[state] });
    } catch (error) {
      iconError = error;
      try {
        // Single-size fallback keeps the toolbar usable if a browser rejects
        // a multi-resolution path dictionary.
        await action.setIcon({ tabId, path: extensionApi.runtime.getURL("icons/panel-" +
          (state === "visible" ? "active" : state === "active" ? "closed" : "passive") + "-16.png") });
        iconError = null;
      } catch (fallbackError) {
        console.error("[YTMH] toolbar icon update failed:", error, fallbackError);
      }
    }
    try {
      await action.setTitle({ tabId, title: TITLES[state] });
    } catch (error) {
      if (!/tab|closed|invalid/i.test(String(error?.message || error))) {
        console.warn("[YTMH] toolbar title update failed:", error);
      }
    }
    return !iconError;
  }

  async function syncAllTabs() {
    try {
      const tabs = await extensionApi.tabs.query({});
      for (const tab of tabs || []) {
        if (tab?.id == null) continue;
        tabSupported.set(tab.id, isSupportedTabUrl(tab.url));
        if (!tabSupported.get(tab.id)) {
          tabVisibility.set(tab.id, false);
          tabTokens.delete(tab.id);
        }
      }
      await Promise.all((tabs || []).filter(tab => tab?.id != null).map(tab => syncTabState(tab.id)));
    } catch (error) {
      console.warn("[YTMH] toolbar tabs synchronization failed:", error);
    }
  }

  async function syncTabState(tabId) {
    if (tabId == null) return;
    await refreshActiveState();
    try {
      const panelState = await extensionApi.tabs.sendMessage(tabId, { type: "YTMH_GET_PANEL_STATE" });
      if (panelState && typeof panelState.visible === "boolean") {
        tabVisibility.set(tabId, panelState.visible);
        if (typeof panelState.tabToken === "string") tabTokens.set(tabId, panelState.tabToken);
      }
    } catch {
      tabVisibility.set(tabId, false);
    }
    await applyTabState(tabId);
  }

  async function syncActiveTab() {
    try {
      const tabs = await extensionApi.tabs.query({ active: true, lastFocusedWindow: true });
      if (tabs?.[0]?.id != null) await syncTabState(tabs[0].id);
    } catch {}
  }

  void refreshActiveState().then(async () => {
    const defaultState = hubActive ? "active" : "passive";
    try {
      await action.setIcon({ path: ICONS[defaultState] });
      await action.setTitle({ title: TITLES[defaultState] });
    } catch {}
    await syncAllTabs();
  });

  const ADBLOCK_RULE_IDS = [9301, 9302, 9303, 9304, 9305];
  const ADBLOCK_RULES = [
    {
      id: 9301,
      priority: 1,
      action: { type: "block" },
      condition: {
        urlFilter: "||youtube.com/pagead/",
        initiatorDomains: ["youtube.com"],
        resourceTypes: ["xmlhttprequest", "script", "image", "sub_frame"]
      }
    },
    {
      id: 9302,
      priority: 1,
      action: { type: "block" },
      condition: {
        urlFilter: "||googleads.g.doubleclick.net/pagead/",
        initiatorDomains: ["youtube.com"],
        resourceTypes: ["xmlhttprequest", "script", "image", "sub_frame"]
      }
    },
    {
      id: 9303,
      priority: 1,
      action: { type: "block" },
      condition: {
        urlFilter: "||www.google.com/pagead/1p-user-list/",
        initiatorDomains: ["youtube.com"],
        resourceTypes: ["xmlhttprequest"]
      }
    },
    {
      id: 9304,
      priority: 1,
      action: { type: "block" },
      condition: {
        urlFilter: "||googlevideo.com/initplayback?source=youtube&*c=TVHTML5&*oad=",
        initiatorDomains: ["youtube.com"],
        resourceTypes: ["xmlhttprequest"]
      }
    },
    {
      // Narrow uBlock-style video-ad request filter: XHR only, never media.
      // Ordinary googlevideo videoplayback media requests remain untouched.
      id: 9305,
      priority: 2,
      action: { type: "block" },
      condition: {
        // Exact narrow uAssets quick-fix pattern; do not block every XHR
        // videoplayback request because YouTube also transports normal media
        // segments through XHR on some clients.
        regexFilter: "\\.googlevideo\\.com/videoplayback\\?expire=(?:[02-9]\\d+|1[1-68-9]\\d+|17[1-7]\\d+)&",
        initiatorDomains: ["youtube.com"],
        domainType: "thirdParty",
        requestMethods: ["get"],
        resourceTypes: ["xmlhttprequest"]
      }
    }
  ];
  let adBlockRuleQueue = Promise.resolve();

  async function updateAdBlockRules(shouldEnable) {
    const dnr = extensionApi.declarativeNetRequest;
    if (!dnr?.updateDynamicRules) {
      return { ok: false, error: "Bu tarayıcı dinamik ağ filtrelerini desteklemiyor." };
    }
    const addRules = shouldEnable ? ADBLOCK_RULES : [];
    const update = adBlockRuleQueue.catch(() => {}).then(() =>
      dnr.updateDynamicRules({ removeRuleIds: ADBLOCK_RULE_IDS, addRules })
    );
    adBlockRuleQueue = update;
    try {
      await update;
      return { ok: true, enabled: shouldEnable, rules: addRules.length };
    } catch (error) {
      return { ok: false, error: error?.message || "Dinamik reklam filtreleri güncellenemedi." };
    }
  }

  async function handleAdBlockRules(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized ad-filter request origin." };
    }
    return updateAdBlockRules(message?.enabled === true && message?.network === true);
  }

  async function syncStoredAdBlockRules() {
    try {
      const state = await extensionApi.storage.local.get([
        "panel.active", "module.hide-feed-ads.enabled", "youtubeAdBlock.networkRules"
      ]);
      const shouldEnable = state["panel.active"] !== false &&
        state["module.hide-feed-ads.enabled"] === true &&
        state["youtubeAdBlock.networkRules"] !== false;
      const result = await updateAdBlockRules(shouldEnable);
      if (!result.ok && !/desteklemiyor/.test(result.error || "")) {
        console.warn("[YTMH] stored ad-filter rules could not be synchronized:", result.error);
      }
    } catch (error) {
      console.warn("[YTMH] stored ad-filter state could not be read:", error);
    }
  }

  void syncStoredAdBlockRules();

  extensionApi.runtime.onMessage?.addListener((message, sender, sendResponse) => {
    if (message?.type === "YTMH_ADBLOCK_RULES") {
      handleAdBlockRules(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_RETURN_DISLIKE_FETCH") {
      handleReturnDislikeRequest(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_SPONSORBLOCK_FETCH") {
      handleSponsorBlockRequest(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_SPONSORBLOCK_VOTE") {
      handleSponsorBlockVote(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_SPONSORBLOCK_SUBMIT") {
      handleSponsorBlockSubmit(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_SERVICE_IDENTITY_HASH") {
      handlePublicIdentityHash(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_DEARROW_METADATA_FETCH") {
      handleDeArrowMetadataRequest(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_DEARROW_THUMBNAIL_FETCH") {
      handleDeArrowThumbnailRequest(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_DEARROW_BRANDING_FETCH") {
      handleDeArrowBrandingRequest(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_DEARROW_BRANDING_SUBMIT") {
      handleDeArrowSubmit(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_DEARROW_CASUAL_VOTE") {
      handleDeArrowCasualVote(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type !== "YTMH_PANEL_STATE") return;
    const tabId = sender?.tab?.id;
    if (tabId == null) return;
    tabVisibility.set(tabId, message.visible === true);
    if (typeof message.tabToken === "string") tabTokens.set(tabId, message.tabToken);
    if (typeof message.active === "boolean") hubActive = message.active;
    void applyTabState(tabId);
  });

  extensionApi.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes["panel.active"]) {
      hubActive = changes["panel.active"].newValue !== false;
      void syncAllTabs();
    }
    if (changes["panel.active"] || changes["module.hide-feed-ads.enabled"] || changes["youtubeAdBlock.networkRules"]) {
      void syncStoredAdBlockRules();
    }
  });

  extensionApi.tabs?.onActivated?.addListener(({ tabId }) => {
    void syncTabState(tabId);
  });

  extensionApi.tabs?.onUpdated?.addListener((tabId, changeInfo, tab) => {
    if (changeInfo?.url || changeInfo?.status === "complete") {
      const url = tab?.url || changeInfo?.url || "";
      tabSupported.set(tabId, isSupportedTabUrl(url));
      if (changeInfo?.url) tabTokens.delete(tabId);
      // A navigation starts with a closed panel state; never carry a stale
      // visible state from the previous document into the new page.
      if (changeInfo?.url || changeInfo?.status === "complete") tabVisibility.set(tabId, false);
      void syncTabState(tabId);
    }
  });

  extensionApi.tabs?.onRemoved?.addListener(tabId => {
    tabVisibility.delete(tabId);
    tabSupported.delete(tabId);
    tabTokens.delete(tabId);
  });
  extensionApi.tabs?.onReplaced?.addListener((addedTabId, removedTabId) => {
    tabVisibility.delete(removedTabId);
    tabSupported.delete(removedTabId);
    tabTokens.delete(removedTabId);
    void syncTabState(addedTabId);
  });

})();