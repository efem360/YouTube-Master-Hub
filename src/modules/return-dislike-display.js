(() => {
  "use strict";
  const STYLE_ID = "ytmh-return-dislike-style";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const RUNTIME_MESSAGE = "YTMH_RETURN_DISLIKE_FETCH";

  function createReturnDislikeDisplayModule() {
    let enabled = false;
    let style = null;
    let currentId = "";
    let badge = null;
    let lastCount = "…";
    let scheduleTimer = null;
    let anchorTimer = null;
    let anchorAttempts = 0;
    let requestToken = 0;
    let retryTimer = null;
    let pendingRequest = false;
    let lastFailureAt = 0;
    const RETRY_COOLDOWN_MS = 1000;
    let buttonObserver = null;
    let observedButtonRoot = null;
    let observerFrame = null;
    const cache = new Map();

    function getVideoId() {
      if (location.pathname.startsWith("/shorts/")) return "";
      const id = new URL(location.href).searchParams.get("v") || "";
      return VIDEO_ID.test(id) ? id : "";
    }

    function getExtensionRuntime() {
      const api = globalThis.browser || globalThis.chrome;
      return api?.runtime && typeof api.runtime.sendMessage === "function" ? api.runtime : null;
    }

    function isRendered(element) {
      if (!element?.isConnected) return false;
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 &&
        rect.bottom > 0 && rect.right > 0 &&
        rect.top < (window.innerHeight || document.documentElement.clientHeight) &&
        rect.left < (window.innerWidth || document.documentElement.clientWidth);
    }

    function findDislikeButton() {
      if (location.pathname.startsWith("/shorts/")) return null;

      // The userscript's selectors identify the action-bar container, not the
      // dislike control itself. Always resolve and return the native dislike
      // button so the count cannot become a sibling of Share/other actions.
      const preferredContainers = [
        document.querySelector("#segmented-like-button")?.parentElement,
        document.querySelector("ytd-segmented-like-dislike-button-renderer #top-level-buttons-computed"),
        document.querySelector("#top-level-buttons-computed")
      ].filter(Boolean);

      const dislikeSelectors = [
        "dislike-button-view-model button",
        "#segmented-dislike-button button",
        "#dislike-button button",
        "ytd-segmented-like-dislike-button-renderer button:nth-of-type(2)",
        ".segmented-buttons > :nth-child(2) button"
      ].join(", ");

      for (const container of preferredContainers) {
        const candidate = container.matches?.("button") ? container : container.querySelector(dislikeSelectors);
        if (candidate && isRendered(candidate)) return candidate;
      }

      const roots = Array.from(new Set(document.querySelectorAll(
        "#menu-container #top-level-buttons-computed, " +
        "ytd-menu-renderer.ytd-watch-metadata > div, " +
        "ytd-menu-renderer.ytd-video-primary-info-renderer > div, " +
        ".slim-video-action-bar-actions .segmented-buttons, " +
        ".slim-video-action-bar-actions"
      ))).filter(root => root.querySelector(
        "dislike-button-view-model, ytd-segmented-like-dislike-button-renderer, " +
        "like-button-view-model, ytm-like-button-renderer, #segmented-like-button, #dislike-button"
      ));

      const ranked = roots.map((root, index) => ({
        root, index, visible: isRendered(root),
        rect: root.getBoundingClientRect()
      })).sort((a, b) =>
        Number(b.visible) - Number(a.visible) ||
        (b.rect.width * b.rect.height) - (a.rect.width * a.rect.height) ||
        a.index - b.index
      );

      for (const { root, visible } of ranked) {
        if (!visible) continue;
        const candidate = root.querySelector(dislikeSelectors);
        if (!candidate || !isRendered(candidate)) continue;
        const label = [
          candidate.getAttribute("aria-label"),
          candidate.getAttribute("title"),
          candidate.closest("dislike-button-view-model")?.getAttribute("aria-label"),
          candidate.closest("ytd-segmented-like-dislike-button-renderer")?.getAttribute("aria-label")
        ].filter(Boolean).join(" ").toLocaleLowerCase();

        if (!label || /dislike|beğenm|beğenme/.test(label) ||
            candidate.closest("dislike-button-view-model, #segmented-dislike-button, #dislike-button")) {
          return candidate;
        }
      }
      return null;
    }

    function getButtonRoot(button = null) {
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
          if (changed.some(node => node !== badge &&
              node.nodeType === Node.ELEMENT_NODE &&
              (node.id !== "ytmh-return-dislike-count" || node.querySelector?.("#ytmh-return-dislike-count")))) {
            scheduleEnsureBadge();
            return;
          }
        }
      });
      buttonObserver.observe(root, { childList: true, subtree: true });
    }

    function ensureBadge() {
      if (location.pathname.startsWith("/shorts/")) return false;
      const button = findDislikeButton();
      if (!button) { attachButtonObserver(); return false; }
      attachButtonObserver(button);
      if (!badge || !badge.isConnected) {
        badge = document.createElement("div");
        badge.id = "ytmh-return-dislike-count";
        badge.className = "ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent ytmh-dislike-count";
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
        return new Intl.NumberFormat(document.documentElement.lang || navigator.language, {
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
      if (anchorAttempts >= 20) return;
      anchorTimer = setTimeout(() => {
        anchorTimer = null;
        if (!enabled) return;
        if (ensureBadge()) {
          anchorAttempts = 0;
          return;
        }
        anchorAttempts++;
        watchForButton();
      }, 250);
    }

    async function loadCount(id, allowRetry = true) {
      const cached = cache.get(id);
      if (cached && Date.now() - cached.time < 900000) {
        if (enabled && getVideoId() === id) show(formatCount(cached.dislikes));
        return;
      }

      const token = ++requestToken;
      const runtime = getExtensionRuntime();
      if (!runtime) {
        if (enabled && getVideoId() === id) {
          lastFailureAt = Date.now();
          show("—");
          if (badge) badge.title = "Uzantı arka plan bağlantısı kullanılamıyor.";
        }
        return;
      }

      pendingRequest = true;
      try {
        const response = await runtime.sendMessage({ type: RUNTIME_MESSAGE, videoId: id });
        if (token !== requestToken || !enabled || getVideoId() !== id) return;
        if (!response?.ok || response.videoId !== id ||
            typeof response.dislikes !== "number" ||
            !Number.isFinite(response.dislikes) || response.dislikes < 0) {
          throw new Error(response?.error || "API yanıtı geçersiz.");
        }
        lastFailureAt = 0;
        cache.set(id, { dislikes: response.dislikes, time: Date.now() });
        if (cache.size > 200) cache.delete(cache.keys().next().value);
        show(formatCount(response.dislikes));
        badge?.removeAttribute("title");
      } catch (error) {
        if (token === requestToken && enabled && getVideoId() === id) {
          lastFailureAt = Date.now();
          show("—");
          const title = "Beğenmeme sayısı alınamadı: " + (error?.message || "API hatası");
          if (badge) badge.title = title;
          if (allowRetry) {
            retryTimer = setTimeout(() => {
              retryTimer = null;
              if (token === requestToken && enabled && getVideoId() === id) void loadCount(id, false);
            }, RETRY_COOLDOWN_MS);
          }
        }
      } finally {
        if (token === requestToken) pendingRequest = false;
      }
    }

    function sync() {
      if (!enabled) return;
      const id = getVideoId();
      if (!id) {
        clearTimeout(retryTimer);
        retryTimer = null;
        requestToken++;
        pendingRequest = false;
        lastFailureAt = 0;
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
        clearTimeout(retryTimer);
        retryTimer = null;
        currentId = id;
        requestToken++;
        pendingRequest = false;
        lastFailureAt = 0;
        lastCount = "…";
        if (badge) {
          badge.textContent = lastCount;
          badge.removeAttribute("title");
        }
        anchorAttempts = 0;
        if (anchorTimer !== null) clearTimeout(anchorTimer);
        anchorTimer = null;
        void loadCount(id);
      } else if (lastCount === "—" && !pendingRequest && retryTimer === null &&
                 Date.now() - lastFailureAt >= RETRY_COOLDOWN_MS) {
        // A later YouTube page-data/navigation event can recover the same video
        // after both original and bounded automatic retry failed. No polling loop.
        void loadCount(id, false);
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
        "#ytmh-return-dislike-count{display:inline-block!important;margin-inline-start:5px!important;white-space:nowrap!important;vertical-align:middle!important;color:inherit!important;font:inherit!important;font-weight:inherit!important;letter-spacing:inherit!important}" +
        "dislike-button-view-model button:has(#ytmh-return-dislike-count){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:auto!important;min-width:44px!important;padding-inline:10px!important}" +
        "";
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
      clearTimeout(retryTimer);
      retryTimer = null;
      if (anchorTimer !== null) clearTimeout(anchorTimer);
      if (observerFrame !== null) cancelAnimationFrame(observerFrame);
      buttonObserver?.disconnect();
      buttonObserver = null;
      observedButtonRoot = null;
      observerFrame = null;
      scheduleTimer = anchorTimer = null;
      requestToken++;
      pendingRequest = false;
      lastFailureAt = 0;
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
      introducedInVersion: "0.1.0-dev.26",
      description: "Normal video sayfalarında tahmini beğenmeme sayısını YouTube beğenmeme kontrolünün yanında gösterir.",
      details: "Video sayfasında Beğenmeme düğmesinin yanında topluluk verilerinden alınan tahmini beğenmeme sayısını gösterir. Shorts videolarında gösterilmez. Sayı bulunamazsa düğmeye sahte bir değer eklenmez.",
      defaultEnabled: false,
      settings: [],
      start,
      stop
    };
  }

  globalThis.YTMH.createReturnDislikeDisplayModule = createReturnDislikeDisplayModule;
})();