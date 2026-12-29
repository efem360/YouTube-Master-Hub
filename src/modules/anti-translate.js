(() => {
  "use strict";
  const STORAGE_KEY = "antiTranslate.contentTypes";
  const TYPES = [
    { key: "title", label: "Video başlıkları" },
    { key: "description", label: "Açıklamalar" },
    { key: "chapters", label: "Video bölümleri" },
    { key: "thumbnail", label: "Küçük resimler" },
    { key: "audio", label: "Ses / otomatik dublaj" }
  ];
  const DEFAULTS = Object.freeze({ title: false, description: false, chapters: false, thumbnail: false, audio: false });
  const normalize = value => Object.fromEntries(TYPES.map(item => [item.key, value?.[item.key] === true]));

  function createAntiTranslateModule(storage) {
    let preferences = { ...DEFAULTS };
    let observer = null;
    let rootObserver = null;
    let observedRoot = null;
    let timer = null;
    let routeHandler = null;
    let original = null;
    let applying = false;
    const originalMarkup = new WeakMap();
    const originalChapterText = new WeakMap();
    const originalImageAttributes = new WeakMap();

    // Adapted audio-track parsing/default-flag strategy from YouTube-Enhancer (MIT).
    // Copyright (c) 2023 Nathaniel Farley; full notice is recorded in the feature research document.
    function parseAudioTrack(value) {
      if (!value || typeof value !== "object" || Array.isArray(value)) return null;
      const isDescriptor = item =>
        item && typeof item === "object" && !Array.isArray(item) &&
        typeof item.id === "string" && typeof item.name === "string" &&
        (typeof item.isDefault === "boolean" || typeof item.audioIsDefault === "boolean") &&
        typeof item.isAutoDubbed === "boolean";
      try {
        if (isDescriptor(value)) return { id: value.id, name: value.name, isDefault: typeof value.isDefault === "boolean" ? value.isDefault : value.audioIsDefault, isAutoDubbed: value.isAutoDubbed, track: value };
        for (const key of Object.getOwnPropertyNames(value)) {
          let candidate;
          try { candidate = value[key]; } catch { continue; }
          if (isDescriptor(candidate)) {
            return { id: candidate.id, name: candidate.name, isDefault: typeof candidate.isDefault === "boolean" ? candidate.isDefault : candidate.audioIsDefault, isAutoDubbed: candidate.isAutoDubbed, track: value };
          }
        }
      } catch {}
      return null;
    }

    function findOriginalAudioTrack(tracks) {
      if (!Array.isArray(tracks)) return null;
      const parsed = tracks.map(parseAudioTrack);
      const trueCounts = new Map();
      for (const track of tracks) {
        if (!track || typeof track !== "object") continue;
        for (const key of Object.getOwnPropertyNames(track)) {
          try {
            if (typeof track[key] === "boolean" && track[key] === true) {
              trueCounts.set(key, (trueCounts.get(key) || 0) + 1);
            }
          } catch {}
        }
      }
      const candidates = [...trueCounts.entries()].filter(([, count]) => count === 1).map(([key]) => key);
      let defaultKey = candidates[0];
      if (candidates.length > 1) {
        for (const key of candidates) {
          const candidate = tracks.find(track => {
            try { return track?.[key] === true && Array.isArray(track?.captionTracks) && track.captionTracks.length > 0; }
            catch { return false; }
          });
          if (candidate) { defaultKey = key; break; }
        }
      }
      const corrected = parsed.map((audio, index) => {
        if (!audio || !defaultKey) return audio;
        try { return { ...audio, isDefault: tracks[index]?.[defaultKey] === true }; }
        catch { return audio; }
      });
      let fallback = null;
      for (const audio of corrected) {
        if (!audio || audio.name === "Default" || audio.id === "und") continue;
        if (audio.isDefault && !audio.isAutoDubbed) return audio;
        if (fallback === null && !audio.isAutoDubbed) fallback = audio;
      }
      return fallback;
    }

    globalThis.YTMH.findOriginalAudioTrack = findOriginalAudioTrack;

    function getAudioPlayer() {
      return location.pathname.startsWith("/shorts/")
        ? document.querySelector("#shorts-player")
        : document.getElementById("movie_player");
    }

    let audioState = null;
    let manualAudio = null;
    let audioGeneration = 0;
    let audioPendingKey = "";



    const settings = TYPES.map(item => ({
      key: item.key, group: "Orijinal içeriği koru", label: item.label,
      description: item.key === "audio"
        ? "Oynatıcı API'si varsayılan/orijinal ses kanalını sunuyorsa onu seçmeyi dener; erişilemiyorsa müdahale etmez."
        : "YouTube oynatıcı yanıtında bulunan özgün değeri kullanır.",
      value: "off", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }]
    }));

    function response() { try { return window.ytInitialPlayerResponse || null; } catch { return null; } }
    function videoId() {
      try {
        const url = new URL(location.href);
        const pathMatch = url.pathname.match(/^\/(?:shorts|live)\/([^/?]+)/);
        return url.searchParams.get("v") || pathMatch?.[1] || "";
      } catch { return ""; }
    }
    function hasActiveOption() { return Object.values(preferences).some(Boolean); }

    function extractChapters(data) {
      const found = [], seen = new Set(), visited = new WeakSet();
      const walk = value => {
        if (!value || typeof value !== "object" || visited.has(value)) return;
        visited.add(value);
        if (value.chapterRenderer) {
          const chapter = value.chapterRenderer;
          const title = chapter.title?.simpleText || chapter.title?.runs?.map(run => run.text || "").join("") || "";
          const start = Number(chapter.timeRangeStartMillis) / 1000;
          if (title && Number.isFinite(start) && !seen.has(start)) { seen.add(start); found.push({ title, start }); }
        }
        for (const child of Object.values(value)) {
          if (Array.isArray(child)) child.forEach(walk);
          else if (child && typeof child === "object") walk(child);
        }
      };
      walk(data?.playerOverlays);
      walk(data?.engagementPanels);
      return found.sort((a, b) => a.start - b.start);
    }

    function snapshot() {
      const data = response();
      const details = data?.videoDetails;
      if (!details) return null;
      return {
        videoId: details.videoId || videoId(),
        title: typeof details.title === "string" ? details.title : "",
        description: typeof details.shortDescription === "string" ? details.shortDescription : "",
        thumbnails: Array.isArray(details.thumbnail?.thumbnails) ? details.thumbnail.thumbnails : [],
        chapters: extractChapters(data)
      };
    }

    function findTitle() {
      return document.querySelector("ytd-watch-metadata h1 yt-formatted-string, ytd-watch-metadata h1, #above-the-fold h1 yt-formatted-string, #above-the-fold h1");
    }
    function findDescription() {
      return document.querySelector("ytd-watch-metadata #description-inline-expander yt-attributed-string, ytd-watch-metadata #description-inline-expander, #description yt-attributed-string, #description");
    }

    function applyText(element, value, key) {
      if (!element || !value) return;
      if ((element.textContent || "").trim() === value.trim()) return;
      if (!originalMarkup.has(element)) originalMarkup.set(element, element.innerHTML);
      applying = true;
      try {
        element.textContent = value;
        element.setAttribute("data-ytmh-anti-translate", key);
      } finally {
        applying = false;
      }
    }

    function applyThumbnail() {
      if (!preferences.thumbnail || !original?.thumbnails?.length) return;
      const image = document.querySelector("ytd-watch-flexy #thumbnail img, ytd-watch-flexy #player-container img.ytp-cued-thumbnail-overlay-image");
      if (!image) return;
      const candidates = original.thumbnails
        .filter(item => typeof item?.url === "string" && /^https:\/\//i.test(item.url))
        .sort((a, b) => (Number(b.width) || 0) - (Number(a.width) || 0));
      const source = candidates[0]?.url;
      if (!source || image.getAttribute("src") === source) return;
      if (!originalImageAttributes.has(image)) {
        originalImageAttributes.set(image, {
          src: image.getAttribute("src"),
          srcset: image.getAttribute("srcset"),
          sizes: image.getAttribute("sizes")
        });
      }
      image.setAttribute("src", source);
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.setAttribute("data-ytmh-anti-translate", "thumbnail");
    }


    async function applyAudio() {
      if (!preferences.audio) return;
      const id = videoId();
      const player = getAudioPlayer();
      if (!id || !player || typeof player.getAvailableAudioTracks !== "function" ||
          typeof player.getAudioTrack !== "function" || typeof player.setAudioTrack !== "function") return;
      if (audioPendingKey === id || (manualAudio?.id === id && manualAudio.player === player)) return;
      const generation = audioGeneration;
      audioPendingKey = id;
      try {
        if (typeof player.getVideoData === "function") {
          const data = await player.getVideoData();
          if (data?.video_id && data.video_id !== id) return;
        }
        const tracks = await player.getAvailableAudioTracks();
        if (generation !== audioGeneration || !preferences.audio || videoId() !== id || getAudioPlayer() !== player) return;
        const target = findOriginalAudioTrack(tracks);
        if (!target) return;
        const current = parseAudioTrack(await player.getAudioTrack());
        if (!current || generation !== audioGeneration || videoId() !== id) return;
        if (audioState && (audioState.player !== player || audioState.videoId !== id)) audioState = null;
        if (audioState && current.id !== audioState.appliedTrackId) {
          manualAudio = { id, player };
          audioState = null;
          return;
        }
        if (current.id === target.id) return;
        if (!audioState) audioState = { player, videoId: id, originalTrack: current.track, appliedTrackId: "" };
        await player.setAudioTrack(target.track);
        if (generation !== audioGeneration || videoId() !== id || getAudioPlayer() !== player) {
          audioState = null;
          return;
        }
        audioState.appliedTrackId = target.id;
      } catch (error) {
        console.debug("[YTMH] original audio track selection unavailable:", error);
      } finally {
        if (audioPendingKey === id) audioPendingKey = "";
      }
    }

    function apply() {
      if (!hasActiveOption()) return;
      const id = videoId();
      if (!id) return;
      if (preferences.audio) void applyAudio();
      if (!original || original.videoId !== id) original = snapshot();
      if (!original || original.videoId !== id) return;
      if (preferences.title) applyText(findTitle(), original.title, "title");
      if (preferences.description) applyText(findDescription(), original.description, "description");
      if (preferences.chapters && original.chapters.length) {
        const currentTime = Number(document.querySelector("#movie_player video")?.currentTime) || 0;
        const chapter = original.chapters.filter(item => item.start <= currentTime).at(-1);
        const target = document.querySelector(".ytp-chapter-title-content");
        if (chapter && target && target.textContent.trim() !== chapter.title) {
          if (!originalChapterText.has(target)) originalChapterText.set(target, target.textContent);
          target.textContent = chapter.title;
          target.setAttribute("data-ytmh-anti-translate", "chapter");
        }
      }
      applyThumbnail();
      applyAudio();
    }

    function scheduleApply() {
      if (timer !== null || !hasActiveOption()) return;
      timer = setTimeout(() => { timer = null; apply(); }, 180);
    }

    function restoreText(key) {
      for (const element of document.querySelectorAll("[data-ytmh-anti-translate=\"" + key + "\"]")) {
        if (originalMarkup.has(element)) {
          element.innerHTML = originalMarkup.get(element);
          originalMarkup.delete(element);
        }
        element.removeAttribute("data-ytmh-anti-translate");
      }
    }

    function restoreChapters() {
      for (const element of document.querySelectorAll("[data-ytmh-anti-translate=\"chapter\"]")) {
        if (originalChapterText.has(element)) {
          element.textContent = originalChapterText.get(element);
          originalChapterText.delete(element);
        }
        element.removeAttribute("data-ytmh-anti-translate");
      }
    }

    function restoreThumbnail() {
      for (const image of document.querySelectorAll("img[data-ytmh-anti-translate=\"thumbnail\"]")) {
        const attributes = originalImageAttributes.get(image);
        if (attributes) {
          for (const [name, value] of Object.entries(attributes)) {
            if (value === null) image.removeAttribute(name);
            else image.setAttribute(name, value);
          }
          originalImageAttributes.delete(image);
        }
        image.removeAttribute("data-ytmh-anti-translate");
      }
    }


    async function restoreAudio() {
      const state = audioState;
      audioState = null;
      if (!state || videoId() !== state.videoId || getAudioPlayer() !== state.player) return;
      try {
        const current = parseAudioTrack(await state.player.getAudioTrack());
        if (current?.id === state.appliedTrackId && state.appliedTrackId) {
          await state.player.setAudioTrack(state.originalTrack);
        }
      } catch {}
    }

    function restoreType(key) {
      if (key === "title" || key === "description") restoreText(key);
      else if (key === "chapters") restoreChapters();
      else if (key === "thumbnail") restoreThumbnail();
      else if (key === "audio") return restoreAudio();
    }

    async function restoreAll() {
      for (const item of TYPES) await restoreType(item.key);
    }

    function disconnectObservers() {
      observer?.disconnect();
      observer = null;
      rootObserver?.disconnect();
      rootObserver = null;
      observedRoot = null;
    }

    function bindWatchObserver() {
      const root = document.querySelector("ytd-watch-flexy, ytd-shorts, ytd-reel-video-renderer, #shorts-player");
      if (root) {
        rootObserver?.disconnect();
        rootObserver = null;
        if (observedRoot === root && observer) return;
        observer?.disconnect();
        observedRoot = root;
        observer = new MutationObserver(() => { if (!applying) scheduleApply(); });
        observer.observe(root, { childList: true, subtree: true });
        return;
      }
      if (!rootObserver && document.documentElement) {
        rootObserver = new MutationObserver(() => {
          if (document.querySelector("ytd-watch-flexy, ytd-shorts, ytd-reel-video-renderer, #shorts-player")) bindWatchObserver();
        });
        rootObserver.observe(document.documentElement, { childList: true, subtree: true });
      }
    }

    function syncLifecycle() {
      if (!hasActiveOption() || !videoId()) {
        disconnectObservers();
        if (timer !== null) clearTimeout(timer);
        timer = null;
        if (!hasActiveOption()) {
          restoreAll();
          original = null;
        }
        return;
      }
      bindWatchObserver();
      scheduleApply();
    }

    async function loadSettings() {
      preferences = normalize(await storage?.get(STORAGE_KEY, DEFAULTS));
      for (const setting of settings) setting.value = preferences[setting.key] ? "on" : "off";
    }

    async function setSetting(key, value) {
      if (!Object.hasOwn(DEFAULTS, key) || !["on", "off"].includes(value)) {
        throw new Error("Geçersiz orijinal içerik ayarı.");
      }
      const previous = preferences[key];
      preferences[key] = value === "on";
      if (key === "audio") { audioGeneration++; audioPendingKey = ""; manualAudio = null; }
      const setting = settings.find(item => item.key === key);
      if (setting) setting.value = value;
      try {
        await storage?.set(STORAGE_KEY, { ...preferences });
      } catch (error) {
        preferences[key] = previous;
        if (setting) setting.value = previous ? "on" : "off";
        throw error;
      }
      if (!preferences[key]) await restoreType(key);
      else if (key !== "audio") original = snapshot();
      syncLifecycle();
    }

    function start() {
      if (!routeHandler) {
        routeHandler = async () => {
          if (manualAudio?.id !== videoId()) manualAudio = null;
          audioGeneration++;
          audioPendingKey = "";
          await restoreAll();
          original = null;
          disconnectObservers();
          syncLifecycle();
        };
        document.addEventListener("yt-navigate-finish", routeHandler);
      }
      syncLifecycle();
    }

    async function stop() {
      if (routeHandler) document.removeEventListener("yt-navigate-finish", routeHandler);
      routeHandler = null;
      manualAudio = null;
      audioGeneration++;
      audioPendingKey = "";
      disconnectObservers();
      if (timer !== null) clearTimeout(timer);
      timer = null;
      await restoreAll();
      original = null;
    }

    return {
      id: "anti-translate", label: "Özgün İçeriği Koru",
      category: "Görünüm ve kişiselleştirme", introducedInVersion: "0.1.0-dev.41",
      description: "YouTube'un otomatik çevirdiği başlık, açıklama ve ses yerine özgün içeriği kullanmayı dener.",
      details: "Başlık, açıklama, bölümler, video görselleri ve ses/dublaj seçeneklerini ayrı ayrı açabilirsin. YouTube özgün bilgileri sağlamıyorsa eksik içerik tahmin edilmez.",
      defaultEnabled: false, settings, storageKeys: [STORAGE_KEY], loadSettings, setSetting, start, stop
    };
  }
  globalThis.YTMH.createAntiTranslateModule = createAntiTranslateModule;
})();