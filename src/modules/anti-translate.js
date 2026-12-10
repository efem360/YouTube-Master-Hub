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
    const originalAudioTrack = new WeakMap();
    const appliedAudioTrack = new WeakMap();

    const settings = TYPES.map(item => ({
      key: item.key, group: "Orijinal içeriği koru", label: item.label,
      description: item.key === "audio"
        ? "Oynatıcı API'si varsayılan/orijinal ses kanalını sunuyorsa onu seçmeyi dener; erişilemiyorsa müdahale etmez."
        : "YouTube oynatıcı yanıtında bulunan özgün değeri kullanır.",
      value: "off", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }]
    }));

    function response() { try { return window.ytInitialPlayerResponse || null; } catch { return null; } }
    function videoId() { try { return new URL(location.href).searchParams.get("v") || ""; } catch { return ""; } }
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

    function applyAudio() {
      if (!preferences.audio) return;
      const player = document.getElementById("movie_player");
      if (!player || typeof player.getAvailableAudioTracks !== "function" || typeof player.setAudioTrack !== "function") return;
      try {
        const tracks = player.getAvailableAudioTracks();
        if (!Array.isArray(tracks)) return;
        const track = tracks.find(item => item?.audioIsDefault === true);
        if (!track?.id) return;
        const current = typeof player.getAudioTrack === "function" ? player.getAudioTrack() : null;
        if (appliedAudioTrack.has(player)) {
          if (current?.id !== appliedAudioTrack.get(player)) {
            // The user or YouTube changed the track after our selection. Do not fight it.
            originalAudioTrack.delete(player);
            appliedAudioTrack.delete(player);
            return;
          }
        }
        if (!current?.id) return;
        if (!originalAudioTrack.has(player)) originalAudioTrack.set(player, current.id);
        if (current?.id !== track.id) {
          player.setAudioTrack(track.id);
          appliedAudioTrack.set(player, track.id);
        }
      } catch (error) {
        console.debug("[YTMH] original audio track selection unavailable:", error);
      }
    }

    function apply() {
      if (!hasActiveOption()) return;
      const id = videoId();
      if (!id) return;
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

    function restoreAudio() {
      const player = document.getElementById("movie_player");
      if (!player || !originalAudioTrack.has(player)) return;
      const previous = originalAudioTrack.get(player);
      const applied = appliedAudioTrack.get(player);
      try {
        const current = typeof player.getAudioTrack === "function" ? player.getAudioTrack() : null;
        if (applied && current?.id === applied && previous && typeof player.setAudioTrack === "function") {
          player.setAudioTrack(previous);
        }
      } catch {}
      originalAudioTrack.delete(player);
      appliedAudioTrack.delete(player);
    }

    function restoreType(key) {
      if (key === "title" || key === "description") restoreText(key);
      else if (key === "chapters") restoreChapters();
      else if (key === "thumbnail") restoreThumbnail();
      else if (key === "audio") restoreAudio();
    }

    function restoreAll() {
      for (const item of TYPES) restoreType(item.key);
    }

    function disconnectObservers() {
      observer?.disconnect();
      observer = null;
      rootObserver?.disconnect();
      rootObserver = null;
      observedRoot = null;
    }

    function bindWatchObserver() {
      const root = document.querySelector("ytd-watch-flexy");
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
          if (document.querySelector("ytd-watch-flexy")) bindWatchObserver();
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
      const setting = settings.find(item => item.key === key);
      if (setting) setting.value = value;
      try {
        await storage?.set(STORAGE_KEY, { ...preferences });
      } catch (error) {
        preferences[key] = previous;
        if (setting) setting.value = previous ? "on" : "off";
        throw error;
      }
      if (!preferences[key]) restoreType(key);
      else original = snapshot();
      syncLifecycle();
    }

    function start() {
      if (!routeHandler) {
        routeHandler = () => {
          restoreAll();
          original = null;
          disconnectObservers();
          syncLifecycle();
        };
        document.addEventListener("yt-navigate-finish", routeHandler);
      }
      syncLifecycle();
    }

    function stop() {
      if (routeHandler) document.removeEventListener("yt-navigate-finish", routeHandler);
      routeHandler = null;
      disconnectObservers();
      if (timer !== null) clearTimeout(timer);
      timer = null;
      restoreAll();
      original = null;
    }

    return {
      id: "anti-translate", label: "Anti-Translate · Orijinali Koru",
      category: "Görünüm ve kişiselleştirme", introducedInVersion: "0.1.0-dev.41",
      description: "YouTube'un otomatik çevirdiği video bilgileri ve ses yerine özgün içeriği korumayı dener.",
      details: "Modül ve tüm içerik seçenekleri varsayılan olarak kapalıdır. Başlık, açıklama, bölümler, küçük resim ve ses/dublaj bağımsız seçilir. Sonuç, YouTube'un özgün video verisini ve oynatıcı API'sini sunmasına bağlıdır; bulunamayan özgün veri için tahmin üretilmez.",
      defaultEnabled: false, settings, storageKeys: [STORAGE_KEY], loadSettings, setSetting, start, stop
    };
  }
  globalThis.YTMH.createAntiTranslateModule = createAntiTranslateModule;
})();