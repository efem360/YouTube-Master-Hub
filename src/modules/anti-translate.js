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
    let rootGuard = null;
    let observedRoot = null;
    let timer = null;
    let routeHandler = null;
    let original = null;
    let applying = false;
    let enabled = false;
    let metadataGeneration = 0;
    let metadataPending = null;
    let metadataRetryId = "";
    let metadataRetryAt = 0;
    let routeVideoId = "";
    // Owned nodes must be restored even if the page detaches and later reuses
    // them. Scoped observer cleanup removes detached entries promptly.
    const originalMarkup = new Map();
    const originalChapterText = new Map();
    const originalImageAttributes = new Map();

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
    function requestPage(operation, id, fields = {}) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(id) || typeof window.postMessage !== "function") return Promise.resolve(null);
      const requestId = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
      return new Promise(resolve => {
        const finish = value => {
          clearTimeout(timeout);
          window.removeEventListener("message", receive);
          resolve(value);
        };
        const receive = event => {
          if (event.source !== window || event.origin !== location.origin) return;
          const message = event.data;
          if (message?.__ytmhAntiTranslateResponse !== true || message.requestId !== requestId || message.videoId !== id) return;
          finish(message.data && typeof message.data === "object" ? message.data : null);
        };
        const timeout = setTimeout(() => finish(null), 1200);
        window.addEventListener("message", receive);
        try {
          window.postMessage({ __ytmhAntiTranslateRequest: true, operation, requestId, videoId: id,
            ...(operation === "selectAudio" ? { trackId: fields.trackId, expectedTrackId: fields.expectedTrackId } : {}) }, location.origin);
        } catch { finish(null); }
      });
    }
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

    function isThumbnailUrl(value) {
      try {
        const url = new URL(value);
        return url.protocol === "https:" && (url.hostname === "ytimg.com" || url.hostname.endsWith(".ytimg.com") || url.hostname === "img.youtube.com");
      } catch { return false; }
    }

    function requestMetadata(id) {
      if (metadataPending?.id === id || (metadataRetryId === id && Date.now() < metadataRetryAt)) return;
      metadataRetryId = id;
      metadataRetryAt = Date.now() + 500;
      const pending = { id, generation: metadataGeneration };
      metadataPending = pending;
      void requestPage("metadata", id).then(data => {
        if (metadataPending !== pending || pending.generation !== metadataGeneration || !enabled || videoId() !== id ||
            data?.videoId !== id || typeof data.title !== "string" || data.title.length > 10000 ||
            typeof data.description !== "string" || data.description.length > 200000 ||
            !Array.isArray(data.thumbnails) || !Array.isArray(data.chapters)) return;
        const thumbnails = data.thumbnails.slice(0, 32).filter(item => typeof item?.url === "string" && isThumbnailUrl(item.url));
        const chapters = data.chapters.slice(0, 1000).filter(item => typeof item?.title === "string" && item.title.length <= 4000 && Number.isFinite(item.start) && item.start >= 0).sort((a, b) => a.start - b.start);
        original = { videoId: id, title: data.title, description: data.description, thumbnails, chapters };
        apply();
      }).finally(() => { if (metadataPending === pending) metadataPending = null; });
    }

    function findTitle() {
      // Prefer the text renderer; a selector list alone returns the earlier
      // ancestor in document order and can destroy YouTube's custom element.
      return document.querySelector("ytd-watch-metadata h1 yt-formatted-string, #above-the-fold h1 yt-formatted-string") ||
        document.querySelector("ytd-watch-metadata h1, #above-the-fold h1");
    }
    function findDescription() {
      return document.querySelector("ytd-watch-metadata #description-inline-expander yt-attributed-string, #description yt-attributed-string") ||
        document.querySelector("ytd-watch-metadata #description-inline-expander, #description");
    }

    function ownsTextChildren(element, previous) {
      const children = element.childNodes;
      return children.length === previous.appliedChildren?.length &&
        previous.appliedChildren.every((child, index) => child === children[index]);
    }

    function applyText(element, value, key) {
      if (!element || !value) return;
      // Community title selection owns only the visible watch title. Keep our
      // underlying original content ready for the user's native-title toggle.
      if (key === "title" && globalThis.YTMH?.getDeArrowWatchTitleLayer?.(element)?.owns()) return;
      const current = element.textContent || "";
      const previous = originalMarkup.get(element);
      if (current.trim() === value.trim()) {
        // Native hydration can replace our text with new DOM/handlers even
        // when its visible string is identical. That newer markup is native.
        if (previous && !ownsTextChildren(element, previous)) {
          originalMarkup.delete(element);
          if (element.getAttribute("data-ytmh-anti-translate") === key) element.removeAttribute("data-ytmh-anti-translate");
        }
        return;
      }
      // Retain actual child nodes (including native handlers), not innerHTML.
      // If YouTube updates a recycled element, its newest markup becomes the
      // rollback value instead of overwriting it with the previous video's text.
      if (!previous || previous.videoId !== videoId() || previous.key !== key ||
          current !== previous.applied || !ownsTextChildren(element, previous)) {
        originalMarkup.set(element, { children: [...element.childNodes], applied: value, videoId: videoId(), key });
      } else {
        previous.applied = value;
      }
      applying = true;
      try {
        element.textContent = value;
        originalMarkup.get(element).appliedChildren = [...element.childNodes];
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
        .filter(item => typeof item?.url === "string" && isThumbnailUrl(item.url))
        .sort((a, b) => (Number(b.width) || 0) - (Number(a.width) || 0));
      const source = candidates[0]?.url;
      if (!source) return;
      const src = image.getAttribute("src"), srcset = image.getAttribute("srcset"), sizes = image.getAttribute("sizes");
      const previous = originalImageAttributes.get(image);
      if (src === source && srcset === null && sizes === null) return;
      if (!previous || previous.videoId !== videoId() || src !== previous.appliedSource) {
        originalImageAttributes.set(image, { src: image.getAttribute("src"), srcset: image.getAttribute("srcset"), sizes: image.getAttribute("sizes"), appliedSource: source, videoId: videoId() });
      } else {
        if (srcset !== null) previous.srcset = srcset;
        if (sizes !== null) previous.sizes = sizes;
        previous.appliedSource = source;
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
      if (!id || !player) return;
      const useBridge = typeof player.getAvailableAudioTracks !== "function" ||
        typeof player.getAudioTrack !== "function" || typeof player.setAudioTrack !== "function";
      if (audioPendingKey === id || (manualAudio?.id === id && manualAudio.player === player)) return;
      const generation = audioGeneration;
      audioPendingKey = id;
      try {
        let current, target;
        if (useBridge) {
          const data = await requestPage("audioState", id);
          current = data?.current;
          target = data?.target;
        } else {
          if (typeof player.getVideoData === "function") {
            const data = await player.getVideoData();
            if (data?.video_id && data.video_id !== id) return;
          }
          const tracks = await player.getAvailableAudioTracks();
          target = findOriginalAudioTrack(tracks);
          current = parseAudioTrack(await player.getAudioTrack());
        }
        if (!target?.id || !current?.id || generation !== audioGeneration || !preferences.audio || videoId() !== id || getAudioPlayer() !== player) return;
        if (audioState && (audioState.player !== player || audioState.videoId !== id)) audioState = null;
        if (audioState && current.id !== audioState.appliedTrackId) {
          manualAudio = { id, player };
          audioState = null;
          return;
        }
        if (current.id === target.id) return;
        if (!audioState) audioState = { player, videoId: id, originalTrack: useBridge ? current.id : current.track, bridge: useBridge, appliedTrackId: target.id };
        const state = audioState;
        if (useBridge) {
          const result = await requestPage("selectAudio", id, { trackId: target.id, expectedTrackId: current.id });
          if (result?.applied !== true) {
            if (audioState === state) audioState = null;
            if (result?.applied === false) manualAudio = { id, player };
            return;
          }
        } else await player.setAudioTrack(target.track);
        if (generation !== audioGeneration || videoId() !== id || getAudioPlayer() !== player) {
          // If disabling raced a selection already in progress, restore only if
          // the extension-applied track is still selected on this same video.
          if (videoId() === id && getAudioPlayer() === player) await restoreAudioState(state);
          if (audioState === state) audioState = null;
          return;
        }
        state.appliedTrackId = target.id;
      } catch (error) {
        console.debug("[YTMH] original audio track selection unavailable:", error);
      } finally {
        if (audioPendingKey === id && generation === audioGeneration) audioPendingKey = "";
      }
    }

    function apply() {
      if (!enabled || !hasActiveOption()) return;
      const id = videoId();
      if (!id) return;
      if (preferences.audio) void applyAudio();
      if (!preferences.title && !preferences.description && !preferences.chapters && !preferences.thumbnail) return;
      if (!original || original.videoId !== id) original = snapshot();
      if (!original || original.videoId !== id) {
        requestMetadata(id);
        return;
      }
      if (preferences.title) applyText(findTitle(), original.title, "title");
      if (preferences.description) applyText(findDescription(), original.description, "description");
      if (preferences.chapters && original.chapters.length) {
        const currentTime = Number(document.querySelector("#movie_player video")?.currentTime) || 0;
        const chapter = original.chapters.filter(item => item.start <= currentTime).at(-1);
        const target = document.querySelector(".ytp-chapter-title-content");
        if (chapter && target) {
          const previousChapter = originalChapterText.get(target);
          if (target.textContent.trim() === chapter.title) {
            if (previousChapter && !ownsTextChildren(target, previousChapter)) {
              originalChapterText.delete(target);
              if (target.getAttribute("data-ytmh-anti-translate") === "chapter") target.removeAttribute("data-ytmh-anti-translate");
            }
          } else {
            if (!previousChapter || previousChapter.videoId !== id || target.textContent !== previousChapter.applied ||
                !ownsTextChildren(target, previousChapter)) {
              originalChapterText.set(target, { children: [...target.childNodes], applied: chapter.title, videoId: id });
            } else previousChapter.applied = chapter.title;
            target.textContent = chapter.title;
            originalChapterText.get(target).appliedChildren = [...target.childNodes];
            target.setAttribute("data-ytmh-anti-translate", "chapter");
          }
        }
      }
      applyThumbnail();
    }

    function scheduleApply() {
      if (timer !== null || !hasActiveOption()) return;
      timer = setTimeout(() => { timer = null; apply(); }, 180);
    }

    function restoreText(key, detachedOnly = false) {
      for (const [element, previous] of originalMarkup) {
        if (previous.key !== key || (detachedOnly && element.isConnected)) continue;
        if (element.getAttribute("data-ytmh-anti-translate") === key) {
          if (key === "title" && globalThis.YTMH?.getDeArrowWatchTitleLayer?.(element)?.restoreUnderlying(previous.appliedChildren, previous.children)) {
            // DeArrow is showing community text; restore our own underneath it.
          } else if (element.textContent?.trim() === previous.applied.trim() && ownsTextChildren(element, previous)) element.replaceChildren(...previous.children);
          element.removeAttribute("data-ytmh-anti-translate");
        }
        originalMarkup.delete(element);
      }
    }

    function restoreChapters(detachedOnly = false) {
      for (const [element, previous] of originalChapterText) {
        if (detachedOnly && element.isConnected) continue;
        if (element.getAttribute("data-ytmh-anti-translate") === "chapter") {
          if (element.textContent === previous.applied && ownsTextChildren(element, previous)) element.replaceChildren(...previous.children);
          element.removeAttribute("data-ytmh-anti-translate");
        }
        originalChapterText.delete(element);
      }
    }

    function restoreThumbnail(detachedOnly = false) {
      for (const [image, attributes] of originalImageAttributes) {
        if (detachedOnly && image.isConnected) continue;
        if (image.getAttribute("data-ytmh-anti-translate") === "thumbnail") {
          if (image.getAttribute("src") === attributes.appliedSource) {
            for (const name of ["src", "srcset", "sizes"]) {
              // Do not undo a newer responsive-image attribute supplied by YouTube.
              if (name !== "src" && image.getAttribute(name) !== null) continue;
              const value = attributes[name];
              if (value === null) image.removeAttribute(name);
              else image.setAttribute(name, value);
            }
          }
          image.removeAttribute("data-ytmh-anti-translate");
        }
        originalImageAttributes.delete(image);
      }
    }

    function restoreDetachedContent() {
      restoreText("title", true);
      restoreText("description", true);
      restoreChapters(true);
      restoreThumbnail(true);
    }

    async function restoreAudioState(state) {
      if (!state || videoId() !== state.videoId || getAudioPlayer() !== state.player || !state.appliedTrackId) return;
      try {
        if (state.bridge) {
          await requestPage("selectAudio", state.videoId, { trackId: state.originalTrack, expectedTrackId: state.appliedTrackId });
        } else {
          const current = parseAudioTrack(await state.player.getAudioTrack());
          if (current?.id === state.appliedTrackId) await state.player.setAudioTrack(state.originalTrack);
        }
      } catch {}
    }

    async function restoreAudio() {
      const state = audioState;
      audioState = null;
      await restoreAudioState(state);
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
      rootGuard?.disconnect();
      rootGuard = null;
      observedRoot = null;
    }

    function watchRoot() {
      return document.querySelector("ytd-watch-flexy, ytd-shorts, ytd-reel-video-renderer, #shorts-player");
    }

    function rootAncestors(root) {
      const ancestors = [];
      for (let ancestor = root.parentNode; ancestor; ancestor = ancestor.parentNode) ancestors.push(ancestor);
      return ancestors;
    }

    function bindRootGuard(root) {
      rootGuard?.disconnect();
      const ancestors = rootAncestors(root);
      // Only direct child changes on the root's ancestor path are relevant.
      // This catches whole-root or containing-shell replacement without a
      // permanent document-wide subtree observer.
      rootGuard = new MutationObserver(() => {
        const currentAncestors = rootAncestors(root);
        if (watchRoot() === root && currentAncestors.length === ancestors.length &&
            ancestors.every((ancestor, index) => ancestor === currentAncestors[index])) return;
        rootGuard?.disconnect();
        rootGuard = null;
        bindWatchObserver();
        scheduleApply();
      });
      for (const ancestor of ancestors) rootGuard.observe(ancestor, { childList: true });
    }

    function bindWatchObserver() {
      const root = watchRoot();
      if (root) {
        rootObserver?.disconnect();
        rootObserver = null;
        if (observedRoot === root && observer) {
          if (!rootGuard) bindRootGuard(root);
          return;
        }
        observer?.disconnect();
        restoreDetachedContent();
        observedRoot = root;
        observer = new MutationObserver(() => {
          restoreDetachedContent();
          if (!applying) scheduleApply();
        });
        observer.observe(root, { childList: true, subtree: true, characterData: true,
          attributes: true, attributeFilter: ["src", "srcset", "sizes"] });
        bindRootGuard(root);
        return;
      }
      observer?.disconnect();
      observer = null;
      rootGuard?.disconnect();
      rootGuard = null;
      observedRoot = null;
      restoreDetachedContent();
      if (!rootObserver && document.documentElement) {
        rootObserver = new MutationObserver(() => {
          if (watchRoot()) {
            bindWatchObserver();
            scheduleApply();
          }
        });
        rootObserver.observe(document.documentElement, { childList: true, subtree: true });
      }
    }

    function syncLifecycle() {
      if (!enabled) return;
      if (!hasActiveOption() || !videoId()) {
        disconnectObservers();
        if (timer !== null) clearTimeout(timer);
        timer = null;
        if (!hasActiveOption()) {
          restoreAll();
          original = null;
          metadataGeneration++;
          metadataPending = null;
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
      else if (key !== "audio") {
        const direct = snapshot();
        if (direct) original = direct;
      }
      syncLifecycle();
    }

    function start() {
      enabled = true;
      routeVideoId = videoId();
      if (!routeHandler) {
        routeHandler = async event => {
          const nextId = videoId();
          // Late player data and same-video SPA events should re-evaluate without
          // erasing a manual track selection or rolling back current DOM content.
          if (nextId === routeVideoId) {
            if (event.type === "yt-page-data-updated" && original?.videoId !== nextId) {
              // A real page-data event is stronger evidence than the debounce
              // window used for ambient DOM mutations. Re-read once.
              metadataRetryId = "";
            }
            syncLifecycle();
            return;
          }
          routeVideoId = nextId;
          if (manualAudio?.id !== nextId) manualAudio = null;
          audioGeneration++;
          audioPendingKey = "";
          const generation = ++metadataGeneration;
          metadataPending = null;
          metadataRetryId = "";
          disconnectObservers();
          await restoreAll();
          if (!enabled || generation !== metadataGeneration) return;
          original = null;
          syncLifecycle();
        };
        document.addEventListener("yt-navigate-finish", routeHandler);
        document.addEventListener("yt-page-data-updated", routeHandler);
        document.addEventListener("yt-player-updated", routeHandler);
      }
      syncLifecycle();
    }

    async function stop() {
      enabled = false;
      metadataGeneration++;
      metadataPending = null;
      if (routeHandler) {
        document.removeEventListener("yt-navigate-finish", routeHandler);
        document.removeEventListener("yt-page-data-updated", routeHandler);
        document.removeEventListener("yt-player-updated", routeHandler);
      }
      routeHandler = null;
      routeVideoId = "";
      metadataRetryId = "";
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