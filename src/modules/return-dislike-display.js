(() => {
  "use strict";
  const STYLE_ID = "ytmh-return-dislike-style";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const RUNTIME_MESSAGE = "YTMH_RETURN_DISLIKE_FETCH";
  const SHORTS_PATH = /^\/shorts\/[A-Za-z0-9_-]{11}/;

  function createReturnDislikeDisplayModule() {
    let enabled = false;
    let style = null;
    let currentId = "";
    let badge = null;
    let shortsDisplay = null;
    let lastCount = "…";
    let scheduleTimer = null;
    let anchorTimer = null;
    let anchorAttempts = 0;
    let requestToken = 0;
    let buttonObserver = null;
    let observedButtonRoot = null;
    let observerFrame = null;
    const cache = new Map();

    function getVideoId() {
      const url = new URL(location.href);
      const shortId = SHORTS_PATH.test(url.pathname) ? url.pathname.split("/")[2] : "";
      const id = url.searchParams.get("v") || shortId;
      return VIDEO_ID.test(id || "") ? id : "";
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

    function getActiveDesktopShortsActionBar() {
      const currentId = getVideoId();
      const candidates = Array.from(document.querySelectorAll("ytd-reel-video-renderer"))
        .filter(renderer => isRendered(renderer))
        .map(renderer => {
          const actionBar = renderer.querySelector("reel-action-bar-view-model");
          const ids = new Set();
          const attrId = renderer.getAttribute("video-id") || renderer.getAttribute("data-video-id");
          if (attrId) ids.add(attrId);
          for (const link of renderer.querySelectorAll("a[href*='/shorts/']")) {
            try {
              const id = new URL(link.href, location.href).pathname.match(/^\/shorts\/([^/]+)\/?$/)?.[1];
              if (id) ids.add(id);
            } catch {}
          }
          return { renderer, actionBar, ids };
        })
        .filter(item => item.actionBar);

      const matching = candidates.filter(item => item.ids.has(currentId));
      if (matching.length === 1) return matching[0].actionBar;
      if (candidates.length === 1 && candidates[0].ids.size === 0) return candidates[0].actionBar;
      return null;
    }

    function getButtonRoot(button = null) {
      if (location.pathname.startsWith("/shorts/")) {
        return button?.closest("reel-action-bar-view-model, ytd-reel-video-renderer, ytd-shorts") ||
          document.querySelector("reel-action-bar-view-model, ytd-reel-video-renderer, ytd-shorts");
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
          if (changed.some(node => node !== badge && node !== shortsDisplay &&
              node.nodeType === Node.ELEMENT_NODE &&
              (node.id !== "ytmh-return-dislike-count" || node.querySelector?.("#ytmh-return-dislike-count")))) {
            scheduleEnsureBadge();
            return;
          }
        }
      });
      buttonObserver.observe(root, { childList: true, subtree: true });
    }

    function ensureShortsDisplay() {
      if (!location.pathname.startsWith("/shorts/")) return false;
      const actionBar = getActiveDesktopShortsActionBar();
      const likeView = actionBar?.querySelector("like-button-view-model");
      const nativeLikeButton = likeView?.querySelector("button");
      if (!actionBar || !likeView || !nativeLikeButton) return false;

      if (!shortsDisplay || !shortsDisplay.isConnected) {
        const host = document.createElement("div");
        host.className = likeView.className || "";
        host.dataset.ytmhReturnDislike = "true";
        host.setAttribute("aria-label", "Tahmini beğenmeme sayısı");
        const button = document.createElement("button");
        button.type = "button";
        button.disabled = true;
        button.setAttribute("aria-disabled", "true");
        button.setAttribute("aria-label", "Dislike count (display only)");
        button.className = nativeLikeButton.className;
        const iconClass = nativeLikeButton.querySelector(".ytSpecButtonShapeNextIcon")?.className || "ytSpecButtonShapeNextIcon";
        const icon = document.createElement("div");
        icon.className = iconClass;
        icon.setAttribute("aria-hidden", "true");
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "24");
        svg.setAttribute("height", "24");
        svg.setAttribute("aria-hidden", "true");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M15.5 3H6.8c-.8 0-1.5.5-1.8 1.2L2.1 11c-.1.3-.1.7-.1 1 0 1.1.9 2 2 2h6.3l-1 4.8c-.1.3 0 .7.2 1 .3.4.7.7 1.2.7.4 0 .8-.2 1.1-.5l5.5-6.1c.4-.4.7-1 .7-1.6V5c0-1.1-.9-2-2-2Zm4 0v12h2V3h-2Z");
        path.setAttribute("fill", "currentColor");
        svg.append(path);
        icon.append(svg);
        const count = document.createElement("span");
        count.className = nativeLikeButton.querySelector(".ytSpecButtonShapeNextButtonTextContent")?.className ||
          "ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent";
        count.setAttribute("role", "text");
        count.dataset.ytmhReturnDislikeCount = "true";
        count.textContent = lastCount;
        button.append(icon);
        host.append(button, count);
        shortsDisplay = host;
      }
      const current = actionBar.querySelector("[data-ytmh-return-dislike='true']");
      if (current !== shortsDisplay) current?.remove();
      if (shortsDisplay.parentElement !== actionBar) likeView.insertAdjacentElement("afterend", shortsDisplay);
      const count = shortsDisplay.querySelector("[data-ytmh-return-dislike-count]");
      if (count) count.textContent = lastCount;
      return true;
    }

    function ensureBadge() {
      if (location.pathname.startsWith("/shorts/")) {
        if (ensureShortsDisplay()) {
          attachButtonObserver();
          return true;
        }
      }
      const button = findDislikeButton();
      if (!button) {
        attachButtonObserver();
        return false;
      }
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
      if (ensureBadge()) {
        if (badge) badge.textContent = value;
        const count = shortsDisplay?.querySelector("[data-ytmh-return-dislike-count]");
        if (count) count.textContent = value;
      }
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
        if (enabled && getVideoId() === id) show(formatCount(cached.dislikes));
        return;
      }

      const token = ++requestToken;
      const runtime = getExtensionRuntime();
      if (!runtime) {
        if (enabled && getVideoId() === id) {
          show("—");
          if (badge) badge.title = "Uzantı arka plan bağlantısı kullanılamıyor.";
        }
        return;
      }

      try {
        const response = await runtime.sendMessage({ type: RUNTIME_MESSAGE, videoId: id });
        if (token !== requestToken || !enabled || getVideoId() !== id) return;
        if (!response?.ok || response.videoId !== id ||
            typeof response.dislikes !== "number" ||
            !Number.isFinite(response.dislikes) || response.dislikes < 0) {
          throw new Error(response?.error || "API yanıtı geçersiz.");
        }
        cache.set(id, { dislikes: response.dislikes, time: Date.now() });
        if (cache.size > 200) cache.delete(cache.keys().next().value);
        show(formatCount(response.dislikes));
      } catch (error) {
        if (token === requestToken && enabled && getVideoId() === id) {
          show("—");
          const title = "Beğenmeme sayısı alınamadı: " + (error?.message || "API hatası");
          if (badge) badge.title = title;
          if (shortsDisplay) shortsDisplay.title = title;
        }
      }
    }

    function sync() {
      if (!enabled) return;
      const id = getVideoId();
      if (!id) {
        requestToken++;
        if (anchorTimer !== null) clearTimeout(anchorTimer);
        if (observerFrame !== null) cancelAnimationFrame(observerFrame);
        buttonObserver?.disconnect();
        buttonObserver = null;
        observedButtonRoot = null;
        observerFrame = null;
        anchorTimer = null;
        anchorAttempts = 0;
        badge?.remove();
        shortsDisplay?.remove();
        badge = null;
        shortsDisplay = null;
        currentId = "";
        return;
      }

      if (id !== currentId) {
        currentId = id;
        requestToken++;
        lastCount = "…";
        if (badge) badge.textContent = lastCount;
        if (shortsDisplay) {
          const count = shortsDisplay.querySelector("[data-ytmh-return-dislike-count]");
          if (count) count.textContent = lastCount;
        }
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
        "#ytmh-return-dislike-count{display:inline-block!important;margin-inline-start:5px!important;white-space:nowrap!important;vertical-align:middle!important;color:inherit!important;font:inherit!important;font-weight:inherit!important;letter-spacing:inherit!important}" +
        "dislike-button-view-model button:has(#ytmh-return-dislike-count){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:auto!important;min-width:44px!important;padding-inline:10px!important}" +
        "[data-ytmh-return-dislike='true']{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:48px;color:inherit;font:inherit}" +
        "[data-ytmh-return-dislike='true'] button{display:flex;align-items:center;justify-content:center;background:transparent;border:0;color:inherit;padding:0;opacity:.75;cursor:default}" +
        "[data-ytmh-return-dislike-count]{display:block;margin-top:2px;color:inherit;white-space:nowrap;font:inherit;font-weight:inherit;letter-spacing:inherit}";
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
      requestToken++;
      badge?.remove();
      shortsDisplay?.remove();
      badge = null;
      shortsDisplay = null;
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
      description: "Video ve Shorts içeriklerinde tahmini beğenmeme sayısını YouTube beğenmeme kontrolünün yanında gösterir.",
      details: "Sayılar Return YouTube Dislike API üzerinden uzantı arka planı aracılığıyla alınır. Watch sayfasında yerel dislike düğmesine eklenir; Shorts'ta ayrı ve devre dışı bir görüntüleme kontrolü kullanılır. Sayılar 15 dakika önbellekte tutulur.",
      defaultEnabled: false,
      settings: [],
      start,
      stop
    };
  }

  globalThis.YTMH.createReturnDislikeDisplayModule = createReturnDislikeDisplayModule;
})();