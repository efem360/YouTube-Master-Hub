(() => {
  "use strict";
  const STYLE_ID = "ytmh-return-dislike-style";
  const API = "https://returnyoutubedislikeapi.com";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

  function createReturnDislikeDisplayModule() {
    let enabled = false;
    let style = null;
    let currentId = "";
    let badge = null;
    let lastCount = "…";
    let scheduleTimer = null;
    let anchorTimer = null;
    let anchorAttempts = 0;
    let requestController = null;
    let buttonObserver = null;
    let observedButtonRoot = null;
    let observerFrame = null;
    const cache = new Map();

    function getVideoId() {
      const url = new URL(location.href);
      const id = url.searchParams.get("v") ||
        (url.pathname.startsWith("/shorts/") ? url.pathname.split("/")[2] : "");
      return VIDEO_ID.test(id || "") ? id : "";
    }

    function findDislikeButton() {
      const button =
        document.querySelector("dislike-button-view-model button") ||
        document.querySelector("ytd-segmented-like-dislike-button-renderer button[aria-label]");
      const label = (button?.getAttribute("aria-label") || button?.title || "").toLocaleLowerCase();
      return label.includes("beğenme") || label.includes("dislike") ? button : null;
    }

    function getButtonRoot(button = null) {
      if (location.pathname.startsWith("/shorts/")) {
        return button?.closest("ytd-reel-video-renderer, ytd-shorts") ||
          document.querySelector("ytd-reel-video-renderer, ytd-shorts");
      }
      return button?.closest("ytd-watch-metadata, ytd-watch-flexy") ||
        document.querySelector("ytd-watch-metadata, ytd-watch-flexy #columns");
    }

    function scheduleEnsureBadge() {
      if (!enabled || observerFrame !== null) return;
      observerFrame = requestAnimationFrame(() => {
        observerFrame = null;
        if (!enabled) return;
        if (!ensureBadge()) watchForButton();
      });
    }

    function attachButtonObserver(button = null) {
      const root = getButtonRoot(button);
      if (!root || root === observedButtonRoot) return;
      buttonObserver?.disconnect();
      observedButtonRoot = root;
      buttonObserver = new MutationObserver(records => {
        for (const record of records) {
          const changed = [...record.addedNodes, ...record.removedNodes];
          if (changed.some(node => node !== badge && node.nodeType === Node.ELEMENT_NODE &&
              (node.id !== "ytmh-return-dislike-count" || node.querySelector?.("#ytmh-return-dislike-count")))) {
            scheduleEnsureBadge();
            return;
          }
        }
      });
      buttonObserver.observe(root, { childList: true, subtree: true });
    }

    function ensureBadge() {
      const button = findDislikeButton();
      if (!button) {
        attachButtonObserver();
        return false;
      }
      attachButtonObserver(button);
      if (!badge || !badge.isConnected) {
        badge = document.createElement("span");
        badge.id = "ytmh-return-dislike-count";
        badge.className = "ytmh-dislike-count";
        badge.setAttribute("aria-hidden", "true");
      }
      if (badge.parentElement !== button) button.append(badge);
      badge.textContent = lastCount;
      return true;
    }

    function show(value) {
      lastCount = value;
      if (ensureBadge() && badge) badge.textContent = value;
    }

    function formatCount(value) {
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return "—";
      try {
        return new Intl.NumberFormat(undefined, {
          notation: value >= 10000 ? "compact" : "standard",
          maximumFractionDigits: 1
        }).format(value);
      } catch {
        return String(Math.round(value));
      }
    }

    function watchForButton() {
      if (!enabled || anchorTimer !== null || ensureBadge()) return;
      attachButtonObserver();
      if (anchorAttempts >= 100) return;
      anchorTimer = setTimeout(() => {
        anchorTimer = null;
        if (!enabled) return;
        if (ensureBadge()) {
          anchorAttempts = 0;
          return;
        }
        anchorAttempts++;
        watchForButton();
      }, 200);
    }

    async function loadCount(id) {
      const cached = cache.get(id);
      if (cached && Date.now() - cached.time < 900000) {
        show(formatCount(cached.dislikes));
        return;
      }

      requestController?.abort();
      const controller = new AbortController();
      requestController = controller;
      const timeout = setTimeout(() => controller.abort(), 7000);

      try {
        const response = await fetch(
          API + "/votes?videoId=" + encodeURIComponent(id),
          {
            method: "GET",
            credentials: "omit",
            cache: "default",
            headers: { Accept: "application/json" },
            signal: controller.signal
          }
        );
        if (!response.ok) throw new Error("API HTTP " + response.status);
        const data = await response.json();
        if (!enabled || getVideoId() !== id ||
            typeof data?.dislikes !== "number" ||
            !Number.isFinite(data.dislikes) || data.dislikes < 0) return;

        cache.set(id, { dislikes: data.dislikes, time: Date.now() });
        if (cache.size > 200) cache.delete(cache.keys().next().value);
        show(formatCount(data.dislikes));
      } catch (error) {
        if (enabled && getVideoId() === id) {
          show("—");
          if (badge) badge.title = error?.name === "AbortError"
            ? "Beğenmeme sayısı isteği zaman aşımına uğradı."
            : "Beğenmeme sayısı alınamadı: " + (error?.message || "API hatası");
        }
      } finally {
        clearTimeout(timeout);
        if (requestController === controller) requestController = null;
      }
    }

    function sync() {
      if (!enabled) return;
      const id = getVideoId();
      if (!id) {
        requestController?.abort();
        requestController = null;
        if (anchorTimer !== null) clearTimeout(anchorTimer);
        if (observerFrame !== null) cancelAnimationFrame(observerFrame);
        buttonObserver?.disconnect();
        buttonObserver = null;
        observedButtonRoot = null;
        observerFrame = null;
        anchorTimer = null;
        anchorAttempts = 0;
        badge?.remove();
        badge = null;
        currentId = "";
        return;
      }

      if (id !== currentId) {
        currentId = id;
        requestController?.abort();
        lastCount = "…";
        show("…");
        anchorAttempts = 0;
        if (anchorTimer !== null) clearTimeout(anchorTimer);
        anchorTimer = null;
        void loadCount(id);
      }

      if (!ensureBadge()) watchForButton();
      else {
        if (anchorTimer !== null) clearTimeout(anchorTimer);
        anchorTimer = null;
        anchorAttempts = 0;
      }
    }

    function schedule() {
      if (!enabled || scheduleTimer !== null) return;
      scheduleTimer = setTimeout(() => {
        scheduleTimer = null;
        sync();
      }, 0);
    }

    function start() {
      if (enabled) return;
      enabled = true;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent =
        "#ytmh-return-dislike-count{display:inline-block;margin-inline-start:5px;font:600 11px/1 Roboto,Arial,sans-serif;white-space:nowrap;vertical-align:middle;color:inherit}" +
        "dislike-button-view-model button:has(#ytmh-return-dislike-count){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:auto!important;min-width:44px!important;padding-inline:10px!important}";
      (document.head || document.documentElement).append(style);

      document.addEventListener("yt-navigate-finish", schedule, true);
      document.addEventListener("yt-page-data-updated", schedule, true);
      document.addEventListener("yt-page-data-fetched", schedule, true);
      window.addEventListener("popstate", schedule, true);
      sync();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", schedule, true);
      document.removeEventListener("yt-page-data-updated", schedule, true);
      document.removeEventListener("yt-page-data-fetched", schedule, true);
      window.removeEventListener("popstate", schedule, true);
      if (scheduleTimer !== null) clearTimeout(scheduleTimer);
      if (anchorTimer !== null) clearTimeout(anchorTimer);
      if (observerFrame !== null) cancelAnimationFrame(observerFrame);
      buttonObserver?.disconnect();
      buttonObserver = null;
      observedButtonRoot = null;
      observerFrame = null;
      scheduleTimer = anchorTimer = null;
      requestController?.abort();
      requestController = null;
      badge?.remove();
      badge = null;
      style?.remove();
      style = null;
      currentId = "";
      lastCount = "…";
      anchorAttempts = 0;
    }

    return {
      id: "return-dislike-display",
      label: "Beğenmeme Sayılarını Göster",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.22",
      description: "Video ve Shorts içeriklerinde tahmini beğenmeme sayısını gerçek YouTube beğenmeme butonunun içinde gösterir.",
      details: "Sayılar Return YouTube Dislike API üzerinden alınır; YouTube'un doğrulanmış verisi değildir. Mevcut YouTube beğenmeme butonu korunur; ayrı bir buton oluşturulmaz. API yanıtları 15 dakika önbellekte tutulur.",
      defaultEnabled: false,
      settings: [],
      start,
      stop
    };
  }

  globalThis.YTMH.createReturnDislikeDisplayModule = createReturnDislikeDisplayModule;
})();