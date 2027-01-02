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

  // Unknown tabs remain passive until storage and a supported document are confirmed.
  let hubActive = false;
  let hubActiveRevision = 0;
  let activeStateRefresh = null;
  const tabVisibility = new Map();
  const tabSupported = new Map();
  const tabTokens = new Map();
  const isSupportedTabUrl = value => /^https:\/\/(?:www|m)\.youtube\.com\//i.test(String(value || ""));

  // The .youtube.com PREF cookie and extension ownership keys are shared
  // between desktop and mobile YouTube. Keep one extension-private FIFO.
  const preferenceLockQueue = [];
  const preferenceOwnerKeys = new Set(["preference.youtube.language.lifecycle", "preference.youtube.region.lifecycle"]);
  function validPreferenceOwner(key, owner) {
    if (!preferenceOwnerKeys.has(key)) return false;
    if (owner === null) return true;
    const safe = value => value === null || (typeof value === "string" && value.length <= 256 && !/[;&\x00-\x1f\x7f]/.test(value));
    const applied = value => typeof value === "string" && (key.includes(".language.")
      ? /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(value) : /^[A-Z]{2}$/.test(value));
    const base = value => value && safe(value.previous) && applied(value.applied);
    if (!base(owner)) return false;
    if (owner.prepared === true) {
      return Object.keys(owner).every(key => ["previous","applied","prepared","preparedFrom","prior"].includes(key)) &&
        safe(owner.preparedFrom) && (owner.prior === null ||
          (base(owner.prior) && Object.keys(owner.prior).every(key => ["previous","applied"].includes(key))));
    }
    return Object.keys(owner).every(key => ["previous","applied"].includes(key));
  }

  function handlePreferenceLockPort(port) {
    if (port.name !== "YTMH_YOUTUBE_PREFERENCE_LOCK") return;
    const sender = port.sender;
    let origin;
    try { origin = new URL(sender?.url).origin; } catch {}
    if (sender?.id !== extensionApi.runtime.id || sender?.frameId !== 0 ||
        !isSupportedTabUrl(sender?.url) || !["https://www.youtube.com","https://m.youtube.com"].includes(origin)) {
      try { port.disconnect(); } catch {}
      return;
    }
    function grantNext() {
      const next = preferenceLockQueue[0];
      if (!next || next.granted) return;
      next.granted = true;
      try { next.port.postMessage({ type: "granted" }); }
      catch { next.release(); try { next.port.disconnect(); } catch {} }
    }
    const entry = { port, granted: false, writing: false, disconnected: false, release() {
      entry.disconnected = true;
      // An ownership write dispatched by this live lease must settle before
      // another tab reads it, even if the originating tab has navigated away.
      if (entry.writing) return;
      const index = preferenceLockQueue.indexOf(entry);
      if (index < 0) return;
      preferenceLockQueue.splice(index, 1);
      if (index === 0) grantNext();
    }};
    port.onDisconnect.addListener(entry.release);
    port.onMessage.addListener(message => {
      if (!["persistOwner","readOwner"].includes(message?.type) || entry.disconnected || !entry.granted ||
          preferenceLockQueue[0] !== entry || !Number.isSafeInteger(message.id)) return;
      const respond = (ok, value = null) => {
        if (entry.disconnected) return;
        try { port.postMessage({ type: "ownerResult", id:message.id, ok, value }); }
        catch { entry.release(); }
      };
      if (entry.writing || !preferenceOwnerKeys.has(message.key) ||
          (message.type === "persistOwner" && !validPreferenceOwner(message.key, message.value))) {
        respond(false);
        return;
      }
      entry.writing = true;
      const complete = (ok, value = null) => {
        entry.writing = false;
        if (entry.disconnected) entry.release();
        else respond(ok, value);
      };
      Promise.resolve().then(async () => {
        if (message.type === "persistOwner") {
          await extensionApi.storage.local.set({[message.key]:message.value});
          return null;
        }
        const result = await extensionApi.storage.local.get(message.key);
        const owner = result?.[message.key] ?? null;
        if (!validPreferenceOwner(message.key, owner)) throw new Error("Invalid persisted preference owner.");
        return owner;
      }).then(value => complete(true, value), () => complete(false));
    });
    preferenceLockQueue.push(entry);
    grantNext();
  }
  extensionApi.runtime.onConnect?.addListener(handlePreferenceLockPort);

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
    if (tab?.id == null || tab.status !== "complete" || tabSupported.get(tab.id) !== true) return false;
    try {
      // Without tabs/activeTab permission a missing URL is not proof of
      // YouTube. A prior supported response can also become stale while a
      // toolbar request is pending. Confirm the CURRENT document before
      // refreshing it; never discard unrelated unsaved page state.
      const current = await extensionApi.tabs.get(tab.id);
      const currentUrl = typeof current?.url === "string" ? current.url : "";
      if (!isSupportedTabUrl(currentUrl)) {
        if (currentUrl) tabSupported.set(tab.id, false);
        else tabSupported.delete(tab.id);
        tabVisibility.set(tab.id, false);
        tabTokens.delete(tab.id);
        return false;
      }
      if (current.status !== "complete") return false;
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
      if (!recovered && tabSupported.get(tab.id) === true) {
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

  const localIdentityQueues = new Map();
  const localIdentityServices = Object.freeze({
    sponsorBlock: "identity.sponsorBlock",
    deArrow: "identity.deArrow"
  });

  async function handleLocalIdentity(message, sender) {
    const senderUrl = sender?.url || sender?.tab?.url || "";
    if (!/^https:\/\/(?:www\.|m\.)?youtube\.com\//i.test(senderUrl)) {
      return { ok: false, error: "Unauthorized request origin." };
    }
    const service = message?.service;
    const operation = message?.operation;
    if (!Object.hasOwn(localIdentityServices, service) || !["get", "set"].includes(operation)) {
      return { ok: false, error: "Invalid identity operation." };
    }
    const valid = value => typeof value === "string" && /^[A-Za-z0-9]{36}$/.test(value);
    if (operation === "set" && !valid(message.localUserId)) {
      return { ok: false, error: "Invalid local identity." };
    }
    // Both Chrome's worker and Firefox's background script own this queue.
    // Persist before responding so simultaneous cold tabs cannot invent IDs.
    const prefix = localIdentityServices[service];
    const key = prefix + ".localUserId";
    const area = extensionApi.storage.local;
    const previous = localIdentityQueues.get(service) || Promise.resolve();
    const pending = previous.catch(() => {}).then(async () => {
      let localUserId = message.localUserId;
      if (operation === "get") {
        localUserId = (await area.get(key))?.[key];
        if (valid(localUserId)) return localUserId;
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        localUserId = Array.from(crypto.getRandomValues(new Uint32Array(36)), value => alphabet[value % alphabet.length]).join("");
      }
      await area.set({ [key]: localUserId, [prefix + ".publicUserId"]: null });
      return localUserId;
    });
    localIdentityQueues.set(service, pending);
    try {
      return { ok: true, localUserId: await pending };
    } catch (error) {
      return { ok: false, error: error?.message || "Local identity storage failed." };
    } finally {
      if (localIdentityQueues.get(service) === pending) localIdentityQueues.delete(service);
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

  function invalidateDeArrowBranding(videoId) {
    deArrowCache.delete(videoId);
    const pending = deArrowPending.get(videoId);
    deArrowPending.delete(videoId);
    pending?.controller.abort();
  }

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
      invalidateDeArrowBranding(videoId);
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
      invalidateDeArrowBranding(videoId);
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
    const timestamp = message?.timestamp;
    const title = typeof message?.title === "string" ? message.title.trim() : "";
    if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId) ||
        typeof timestamp !== "number" || !Number.isFinite(timestamp) || timestamp < 0 || timestamp > 86400 ||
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
      const timestampHeader = response.headers.get("x-timestamp");
      const returnedTimestamp = typeof timestampHeader === "string" && timestampHeader.trim() ? Number(timestampHeader) : Number.NaN;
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
    if (deArrowPending.has(videoId)) return await deArrowPending.get(videoId).promise;

    const controller = new AbortController();
    const entry = { controller, promise: null };
    deArrowPending.set(videoId, entry);
    const isCurrent = () => deArrowPending.get(videoId) === entry;
    const invalidated = () => ({ ok: false, error: "DeArrow branding lookup invalidated." });
    entry.promise = (async () => {
      const timeout = setTimeout(() => controller.abort(), 6500);
      try {
        // Match DeArrow/maze-utils fetchBranding(): getHash(videoId, 1).
        const hash = await getDeArrowVideoHash(videoId);
        if (!isCurrent()) return invalidated();
        const url = "https://sponsor.ajay.app/api/branding/" + hash.slice(0, 4) + "?fetchAll=true";
        const response = await fetch(url, {
          method: "GET",
          credentials: "omit",
          headers: { Accept: "application/json" },
          signal: controller.signal
        });
        if (!isCurrent()) return invalidated();
        if (response.status === 404) {
          const empty = { titles: [], thumbnails: [], randomTime: null, videoDuration: null, casualVotes: [] };
          deArrowCache.set(videoId, { time: Date.now(), branding: empty });
          return { ok: true, videoId, branding: empty };
        }
        if (!response.ok) return { ok: false, status: response.status,
          retryable: [500, 502, 503, 504].includes(response.status), error: "DeArrow API HTTP " + response.status };
        const data = await response.json();
        if (!isCurrent()) return invalidated();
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
        if (!isCurrent()) return invalidated();
        return {
          ok: false,
          retryable: ["AbortError", "TypeError"].includes(error?.name),
          error: error?.name === "AbortError" ? "DeArrow request timed out." : (error?.message || "DeArrow request failed.")
        };
      } finally {
        clearTimeout(timeout);
        if (isCurrent()) deArrowPending.delete(videoId);
      }
    })();
    return await entry.promise;
  }

  function refreshActiveState() {
    const revision = hubActiveRevision;
    if (activeStateRefresh?.revision === revision) return activeStateRefresh.promise;
    const read = { revision, promise: null };
    activeStateRefresh = read;
    read.promise = Promise.resolve().then(async () => {
      try {
        const stored = await extensionApi.storage.local.get("panel.active");
        if (revision === hubActiveRevision) hubActive = stored?.["panel.active"] !== false;
      } catch {}
      return hubActive;
    }).finally(() => {
      if (activeStateRefresh === read) activeStateRefresh = null;
    });
    return read.promise;
  }

  function stateForTab(tabId) {
    // The content script only runs on www.youtube.com and m.youtube.com.
    // Other tabs must not look like an active-but-closed YouTube panel.
    if (tabSupported.get(tabId) !== true) return "passive";
    const visible = tabVisibility.get(tabId) === true;
    return hubActive ? (visible ? "visible" : "active") : "passive";
  }

  // Each tab owns the latest synchronization and a single serial icon writer.
  // A delayed reply or icon fallback must not replace a more recent report.
  const tabSyncTokens = new Map();
  const tabIconUpdates = new Map();
  // A tab may disappear while a tabs.query snapshot is outstanding, even
  // before this worker has observed that tab. Keep tombstones only while
  // queries are pending; no unbounded registry of previously closed tabs.
  const pendingTabEnumerations = new Set();
  const isMissingTabError = error => /^No tab with id:\s*\d+\.?$/i.test(String(error?.message || error));
  function retireTab(tabId) {
    for (const removed of pendingTabEnumerations) removed.add(tabId);
    tabVisibility.delete(tabId);
    tabSupported.delete(tabId);
    tabTokens.delete(tabId);
    tabSyncTokens.delete(tabId);
    tabIconUpdates.delete(tabId);
  }

  function applyTabState(tabId) {
    if (tabId == null) return Promise.resolve(false);
    const existing = tabIconUpdates.get(tabId);
    if (existing) {
      existing.pending = true;
      return existing.promise;
    }
    const update = { pending: true, promise: null };
    tabIconUpdates.set(tabId, update);
    update.promise = Promise.resolve().then(async () => {
      try {
        let result = false;
        while (update.pending && tabIconUpdates.get(tabId) === update) {
          update.pending = false;
          const state = stateForTab(tabId);
          const current = () => tabIconUpdates.get(tabId) === update && !update.pending;
          result = await writeTabState(tabId, state, current);
        }
        return result;
      } finally {
        if (tabIconUpdates.get(tabId) === update) tabIconUpdates.delete(tabId);
      }
    });
    return update.promise;
  }

  async function writeTabState(tabId, state, current) {
    let iconError = null;
    try {
      await action.setIcon({ tabId, path: ICONS[state] });
    } catch (error) {
      iconError = error;
      if (!current() || isMissingTabError(error)) return false;
      try {
        // Only the current state may dispatch a fallback.
        await action.setIcon({ tabId, path: extensionApi.runtime.getURL("icons/panel-" +
          (state === "visible" ? "active" : state === "active" ? "closed" : "passive") + "-16.png") });
        iconError = null;
      } catch (fallbackError) {
        if (isMissingTabError(fallbackError)) return false;
        console.error("[YTMH] toolbar icon update failed:", error, fallbackError);
      }
    }
    if (!current()) return false;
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
    const removed = new Set();
    pendingTabEnumerations.add(removed);
    try {
      const before = new Map(tabSyncTokens);
      const tabs = await extensionApi.tabs.query({});
      await Promise.all((tabs || []).filter(tab => tab?.id != null).map(tab => {
        // tabs.query can finish after a fresh content report or navigation.
        if (removed.has(tab.id)) return;
        if (before.has(tab.id) && !tabSyncTokens.has(tab.id)) return;
        if (before.get(tab.id) !== tabSyncTokens.get(tab.id)) return applyTabState(tab.id);
        if (typeof tab.url === "string" && tab.url) {
          tabSupported.set(tab.id, isSupportedTabUrl(tab.url));
          if (!tabSupported.get(tab.id)) {
            tabVisibility.set(tab.id, false);
            tabTokens.delete(tab.id);
          }
        }
        return syncTabState(tab.id);
      }));
    } catch (error) {
      console.warn("[YTMH] toolbar tabs synchronization failed:", error);
    } finally {
      pendingTabEnumerations.delete(removed);
    }
  }

  async function syncTabState(tabId) {
    if (tabId == null) return;
    const token = {};
    tabSyncTokens.set(tabId, token);
    const current = () => tabSyncTokens.get(tabId) === token;
    await refreshActiveState();
    if (!current()) return;
    try {
      const panelState = await extensionApi.tabs.sendMessage(tabId, { type: "YTMH_GET_PANEL_STATE" });
      if (!current()) return;
      if (panelState && typeof panelState.visible === "boolean") {
        // A response from this extension's YouTube-only content script is
        // authoritative even when Chrome omits tab.url for privacy.
        tabSupported.set(tabId, true);
        tabVisibility.set(tabId, panelState.visible);
        if (typeof panelState.tabToken === "string") tabTokens.set(tabId, panelState.tabToken);
      } else {
        tabVisibility.set(tabId, false);
      }
    } catch (error) {
      if (!current()) return;
      if (isMissingTabError(error)) {
        retireTab(tabId);
        return;
      }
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
    try {
      // The global icon is the conservative fallback for unknown or unrelated tabs.
      await action.setIcon({ path: ICONS.passive });
      await action.setTitle({ title: TITLES.passive });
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
        urlFilter: "||googlevideo.com/videoplayback",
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
    if (message?.type === "YTMH_SERVICE_IDENTITY_LOCAL") {
      handleLocalIdentity(message, sender).then(sendResponse);
      return true;
    }
    if (message?.type === "YTMH_SERVICE_IDENTITY_HASH") {
      handlePublicIdentityHash(message, sender).then(sendResponse);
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
    // The reporting content script is itself proof of a supported tab.
    tabSyncTokens.set(tabId, {});
    tabSupported.set(tabId, true);
    tabVisibility.set(tabId, message.visible === true);
    if (typeof message.tabToken === "string") tabTokens.set(tabId, message.tabToken);
    // A different tab may still be applying a prior active setting; storage
    // is the sole authority for the global enabled/disabled state.
    void applyTabState(tabId);
  });

  extensionApi.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes["panel.active"]) {
      hubActiveRevision++;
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
    if (changeInfo?.url || changeInfo?.status === "loading" || changeInfo?.status === "complete") {
      const url = changeInfo?.url || tab?.url || "";
      tabSupported.set(tabId, isSupportedTabUrl(url));
      tabSyncTokens.set(tabId, {});
      if (changeInfo?.url) tabTokens.delete(tabId);
      else if (changeInfo?.status === "loading") tabTokens.delete(tabId);
      // Never carry the previous document's visible state into a navigation.
      tabVisibility.set(tabId, false);
      if (changeInfo?.status === "loading") void applyTabState(tabId);
      else void syncTabState(tabId);
    }
  });

  extensionApi.tabs?.onRemoved?.addListener(retireTab);
  extensionApi.tabs?.onReplaced?.addListener((addedTabId, removedTabId) => {
    retireTab(removedTabId);
    void syncTabState(addedTabId);
  });

})();