(() => {
  "use strict";
  // This script runs in the page's MAIN world. Isolated WebExtension content
  // scripts cannot directly read YouTube's player objects in either browser.
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const REQUEST = "__ytmhAntiTranslateRequest";
  const RESPONSE = "__ytmhAntiTranslateResponse";
  const currentVideoId = () => {
    const url = new URL(location.href);
    return url.searchParams.get("v") || url.pathname.match(/^\/(?:shorts|live)\/([^/?]+)/)?.[1] || "";
  };
  const findPlayer = () => location.pathname.startsWith("/shorts/")
    ? document.querySelector("#shorts-player") : document.getElementById("movie_player");
  const validString = (value, limit) => typeof value === "string" && value.length <= limit ? value : "";

  function isThumbnailUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && (url.hostname === "ytimg.com" || url.hostname.endsWith(".ytimg.com") || url.hostname === "img.youtube.com");
    } catch { return false; }
  }
  function extractChapters(data) {
    const found = [], seen = new Set(), visited = new WeakSet();
    let count = 0;
    const walk = value => {
      if (!value || typeof value !== "object" || visited.has(value) || count++ > 20000) return;
      visited.add(value);
      const chapter = value.chapterRenderer;
      if (chapter) {
        const title = validString(chapter.title?.simpleText || chapter.title?.runs?.map(run => run.text || "").join("") || "", 4000);
        const start = Number(chapter.timeRangeStartMillis) / 1000;
        if (title && Number.isFinite(start) && start >= 0 && !seen.has(start) && found.length < 1000) {
          seen.add(start); found.push({ title, start });
        }
      }
      for (const child of Object.values(value)) if (child && typeof child === "object") walk(child);
    };
    walk(data?.playerOverlays);
    walk(data?.engagementPanels);
    return found.sort((a, b) => a.start - b.start);
  }

  async function metadata(id) {
    // Prefer the active player response after SPA navigation; initial response
    // may still describe the previous video. Never return a mismatched ID.
    let data;
    try { data = await findPlayer()?.getPlayerResponse?.(); } catch {}
    if (data?.videoDetails?.videoId !== id) data = window.ytInitialPlayerResponse;
    const details = data?.videoDetails;
    if (details?.videoId !== id) return null;
    const thumbnails = Array.isArray(details.thumbnail?.thumbnails) ? details.thumbnail.thumbnails
      .filter(item => typeof item?.url === "string" && item.url.length <= 4000 && isThumbnailUrl(item.url))
      .slice(0, 32).map(item => ({ url: item.url, width: Number(item.width) || 0, height: Number(item.height) || 0 })) : [];
    return { videoId: id, title: validString(details.title, 10000), description: validString(details.shortDescription, 200000), thumbnails, chapters: extractChapters(data) };
  }

  // Same audio descriptor/default strategy as the content-side resolver, adapted
  // from YouTube-Enhancer (MIT, Copyright (c) 2023 Nathaniel Farley). See research notice.
  function parseTrack(track) {
    if (!track || typeof track !== "object" || Array.isArray(track)) return null;
    const descriptor = item => item && typeof item === "object" && !Array.isArray(item) &&
      typeof item.id === "string" && typeof item.name === "string" &&
      (typeof item.isDefault === "boolean" || typeof item.audioIsDefault === "boolean") &&
      typeof item.isAutoDubbed === "boolean";
    try {
      let item = descriptor(track) ? track : null;
      if (!item) for (const key of Object.getOwnPropertyNames(track)) {
        try { if (descriptor(track[key])) { item = track[key]; break; } } catch {}
      }
      if (!item) return null;
      const id = validString(item.id, 256), name = validString(item.name, 512);
      if (!id) return null;
      return { id, name, isDefault: typeof item.isDefault === "boolean" ? item.isDefault : item.audioIsDefault, isAutoDubbed: item.isAutoDubbed, track };
    } catch { return null; }
  }
  function describe(audio) {
    return audio ? { id: audio.id, name: audio.name, isDefault: audio.isDefault, isAutoDubbed: audio.isAutoDubbed } : null;
  }
  function findOriginalTrack(tracks) {
    const parsed = tracks.map(parseTrack);
    const trueCounts = new Map();
    for (const track of tracks) {
      if (!track || typeof track !== "object") continue;
      for (const key of Object.getOwnPropertyNames(track)) {
        try { if (typeof track[key] === "boolean" && track[key] === true) trueCounts.set(key, (trueCounts.get(key) || 0) + 1); }
        catch {}
      }
    }
    const candidates = [...trueCounts.entries()].filter(([, count]) => count === 1).map(([key]) => key);
    let defaultKey = candidates[0];
    if (candidates.length > 1) {
      for (const key of candidates) {
        if (tracks.some(track => { try { return track?.[key] === true && Array.isArray(track?.captionTracks) && track.captionTracks.length > 0; } catch { return false; } })) {
          defaultKey = key; break;
        }
      }
    }
    let fallback = null;
    for (let i = 0; i < parsed.length; i++) {
      const audio = parsed[i];
      if (!audio || audio.name === "Default" || audio.id === "und") continue;
      if (defaultKey) try { audio.isDefault = tracks[i]?.[defaultKey] === true; } catch {}
      if (audio.isDefault && !audio.isAutoDubbed) return audio;
      if (!fallback && !audio.isAutoDubbed) fallback = audio;
    }
    return fallback;
  }
  async function audioPlayerState(id) {
    const player = findPlayer();
    if (!player || typeof player.getAvailableAudioTracks !== "function" || typeof player.getAudioTrack !== "function" || typeof player.setAudioTrack !== "function") return null;
    if (typeof player.getVideoData === "function") {
      const data = await player.getVideoData();
      if (data?.video_id && data.video_id !== id) return null;
    }
    const tracks = await player.getAvailableAudioTracks();
    const current = parseTrack(await player.getAudioTrack());
    if (currentVideoId() !== id || player !== findPlayer() || !Array.isArray(tracks) || !current) return null;
    return { player, tracks, current };
  }
  async function audioState(id) {
    const state = await audioPlayerState(id);
    return state ? { current: describe(state.current), target: describe(findOriginalTrack(state.tracks)) } : null;
  }
  async function selectAudio(id, trackId, expectedTrackId) {
    if (!validString(trackId, 256) || !validString(expectedTrackId, 256)) return null;
    const state = await audioPlayerState(id);
    if (!state || state.current.id !== expectedTrackId) return { applied: false };
    const target = state.tracks.map(parseTrack).find(track => track?.id === trackId);
    if (!target || currentVideoId() !== id || state.player !== findPlayer()) return { applied: false };
    await state.player.setAudioTrack(target.track);
    return { applied: currentVideoId() === id && state.player === findPlayer() };
  }

  window.addEventListener("message", async event => {
    if (event.source !== window || event.origin !== location.origin) return;
    const message = event.data;
    if (message?.[REQUEST] !== true || typeof message.requestId !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(message.requestId) ||
        !VIDEO_ID.test(message.videoId || "") || message.videoId !== currentVideoId()) return;
    let data = null;
    try {
      // No arbitrary property access or execution: only current-video public
      // metadata and local player audio controls are exposed to the content script.
      if (message.operation === "metadata") data = await metadata(message.videoId);
      else if (message.operation === "audioState") data = await audioState(message.videoId);
      else if (message.operation === "selectAudio") data = await selectAudio(message.videoId, message.trackId, message.expectedTrackId);
      else return;
    } catch {}
    if (message.videoId !== currentVideoId()) return;
    window.postMessage({ [RESPONSE]: true, requestId: message.requestId, videoId: message.videoId, data }, location.origin);
  });
})();
