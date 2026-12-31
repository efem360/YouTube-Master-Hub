(() => {
  "use strict";

  const DEFAULT_DELAY = "300";
  const DELAY_OPTIONS = [
    { value: "0", label: "Anında" },
    { value: "150", label: "150 ms" },
    { value: "300", label: "300 ms" },
    { value: "500", label: "500 ms" },
    { value: "750", label: "750 ms" },
    { value: "1000", label: "1 saniye" }
  ];

  function createShortsAutoSkipModule(storage) {
    let enabled = false;
    let delay = DEFAULT_DELAY;
    let video = null;
    let previousLoop = false;
    let playerRoot = null;
    let advanceTimer = null;
    let bindRetryTimer = null;
    let bindRetryCount = 0;
    let settings = [{ key: "delay", label: "Sonraki Shorts'a geçiş gecikmesi", value: DEFAULT_DELAY, options: DELAY_OPTIONS }];
    let navigationHandler = null;
    let timeUpdateHandler = null;
    let endedHandler = null;
    let metadataHandler = null;
    let mediaResetHandler = null;
    let playerObserver = null;
    let rootBoundaryObserver = null;
    let rootAncestors = [];
    let rootDiscoveryObserver = null;
    let rootDiscoveryTimer = null;
    let advancing = false;
    let mediaKey = "";
    let advancedMediaKey = "";
    let hud = null;
    let remixControl = null;
    let progressButton = null;
    let lastHudValue = "";
    let lastHudColor = "";
    let lastHudUpdate = 0;

    function isShortsPage() {
      return /^\/shorts\/[A-Za-z0-9_-]+/.test(location.pathname);
    }

    function getMediaKey() {
      return (location.pathname || "") + "|" + (video?.currentSrc || video?.src || "");
    }

    function resetAdvance() {
      clearTimeout(advanceTimer);
      advanceTimer = null;
      advancing = false;
    }

    function resetMediaState() {
      resetAdvance();
      advancedMediaKey = "";
      lastHudValue = "";
      lastHudColor = "";
      lastHudUpdate = 0;
      updateHud(0, true);
    }

    function findNextControl() {
      const selectors = [
        "#navigation-button-down button",
        "#navigation-button-down",
        "ytd-reel-player-overlay-renderer #navigation-button-down",
        "button[aria-label='Next video']",
        "button[aria-label='Sonraki video']",
        "[aria-label='Next video']",
        "[aria-label='Sonraki video']"
      ];
      for (const selector of selectors) {
        const control = document.querySelector(selector);
        if (control && !control.disabled && control.getAttribute("aria-disabled") !== "true") {
          return control;
        }
      }
      return null;
    }

    function advance() {
      if (!enabled || !isShortsPage() || advancing || !video) return;
      const key = getMediaKey();
      if (advancedMediaKey === key) return;
      advancedMediaKey = key;
      advancing = true;

      const next = findNextControl();
      if (next) {
        next.click();
      } else {
        const container = document.querySelector(
          "#shorts-container, ytd-shorts #shorts-inner-container, ytd-shorts, ytd-reel-video-renderer"
        );
        if (container && typeof container.scrollBy === "function") {
          container.scrollBy({ top: Math.max(1, window.innerHeight || 700), behavior: "smooth" });
        }
      }

      advanceTimer = setTimeout(() => {
        advancing = false;
        advanceTimer = null;
      }, 1200);
    }

    function isNearEnd(candidate) {
      return candidate.ended || (Number.isFinite(candidate.duration) && candidate.duration > 0 &&
        candidate.currentTime / candidate.duration >= 0.98);
    }

    function scheduleAdvance() {
      if (!enabled || !isShortsPage() || advancing || advanceTimer ||
          !video || advancedMediaKey === getMediaKey()) return;
      const wait = Math.max(0, Math.min(1000, Number(delay) || 0));
      const scheduledVideo = video;
      const scheduledMediaKey = getMediaKey();
      advanceTimer = setTimeout(() => {
        advanceTimer = null;
        if (!scheduledVideo.isConnected || scheduledVideo !== findVideo() ||
            scheduledMediaKey !== getMediaKey() || !isNearEnd(scheduledVideo)) return;
        advance();
      }, wait);
    }

    function findRemixControl() {
      const activeRenderer = document.querySelector(
        "ytd-reel-video-renderer[is-active], ytd-reel-video-renderer[active]"
      );
      if (progressButton?.isConnected) {
        const owner = progressButton.closest("ytd-reel-video-renderer");
        if (!activeRenderer || !owner || owner === activeRenderer) return progressButton;
        restoreRemixControl();
      }
      const matches = [];
      for (const selector of [
        ".ytSpecTouchFeedbackShapeStroke",
        "button[aria-label*='Remix' i]",
        "button[aria-label*='Remiks' i]",
        "[role='button'][aria-label*='Remix' i]",
        "[role='button'][aria-label*='Remiks' i]",
        "[data-tooltip-text*='Remix' i]",
        "[data-tooltip-text*='Remiks' i]"
      ]) {
        for (const element of document.querySelectorAll(selector)) {
          const clickable = element.matches("button, [role='button']")
            ? element
            : (element.closest("button, [role='button']") || element.closest("yt-button-shape, ytd-button-renderer"));
          if (!clickable || clickable === progressButton) continue;
          const nodes = [clickable, clickable.parentElement, clickable.parentElement?.parentElement,
            clickable.parentElement?.parentElement?.parentElement].filter(Boolean);
          const label = nodes.map((node, index) => [
            node.getAttribute?.("aria-label"),
            node.getAttribute?.("title"),
            node.getAttribute?.("data-tooltip-text"),
            index === 0 || node.matches?.("yt-button-shape, ytd-button-renderer") ? node.textContent?.slice(0, 100) : ""
          ].filter(Boolean).join(" ")).join(" ");
          if (/\b(remix|remiks)\b/i.test(label)) {
            const actualButton = clickable.matches("button")
              ? clickable
              : (clickable.querySelector("button") || clickable);
            const owner = actualButton.closest?.("ytd-reel-video-renderer");
            if (activeRenderer && owner && owner !== activeRenderer) continue;
            matches.push(actualButton);
          }
        }
      }
      return matches.find(element => element?.isConnected) || null;
    }

    function restoreRemixControl() {
      // A retired Shorts root may be detached but reused later. Restore only
      // our still-parented control in that root; do not resurrect a removed one.
      if ((progressButton?.parentNode || progressButton?.isConnected) && remixControl) {
        progressButton.replaceWith(remixControl);
      } else if (progressButton?.parentNode || progressButton?.isConnected) {
        progressButton.remove();
      }
      hud?.remove();
      hud = null;
      remixControl = null;
      progressButton = null;
    }

    function ensureHud() {
      const target = findRemixControl();
      if (!target) {
        restoreRemixControl();
        return false;
      }
      if (target === progressButton && target.isConnected && hud?.parentElement === target) return true;
      restoreRemixControl();
      if (!target.isConnected) return false;

      const replacement = target.cloneNode(false);
      if (replacement instanceof HTMLButtonElement) {
        replacement.type = "button";
        replacement.disabled = true;
      }
      replacement.removeAttribute("aria-label");
      replacement.removeAttribute("title");
      replacement.removeAttribute("data-tooltip-text");
      replacement.setAttribute("aria-label", "Shorts video ilerlemesi");
      replacement.setAttribute("aria-disabled", "true");
      replacement.tabIndex = -1;
      replacement.style.pointerEvents = "none";
      replacement.style.cursor = "default";
      target.replaceWith(replacement);
      remixControl = target;
      progressButton = replacement;

      hud = document.createElement("span");
      hud.id = "ytmh-shorts-progress";
      hud.setAttribute("aria-live", "off");
      hud.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:42px;padding:2px 3px;box-sizing:border-box;color:#000;font:700 10px/1 Roboto,Arial,sans-serif;letter-spacing:-.2px;text-shadow:none;white-space:nowrap;pointer-events:none;";
      const percentage = document.createElement("span");
      percentage.className = "ytmh-shorts-progress-value";
      percentage.style.cssText = "color:#000;font:700 10px/1 Roboto,Arial,sans-serif;text-shadow:none;";
      const label = document.createElement("span");
      label.className = "ytmh-shorts-progress-label";
      label.textContent = "İlerleme";
      label.style.cssText = "color:#000;font:500 8px/1 Roboto,Arial,sans-serif;text-shadow:none;";
      hud.append(percentage, label);
      progressButton.append(hud);
      return true;
    }

    function updateHud(progress, force = false) {
      if (!isShortsPage()) {
        restoreRemixControl();
        lastHudValue = "";
        lastHudColor = "";
        return;
      }
      if (!ensureHud()) return;
      const tenth = Math.max(0, Math.min(1000, Math.floor(progress * 10)));
      const value = "◷ " + (tenth / 10).toFixed(1) + "%";
      const color = "#000000";
      const now = Date.now();
      if (!force && value === lastHudValue && color === lastHudColor) return;
      if (!force && now - lastHudUpdate < 180 && color === lastHudColor) return;
      if (value !== lastHudValue) {
        hud.querySelector(".ytmh-shorts-progress-value").textContent = value;
        lastHudValue = value;
      }
      if (color !== lastHudColor) {
        hud.style.color = color;
        lastHudColor = color;
      }
      lastHudUpdate = now;
    }

    function checkProgress() {
      if (!enabled || !isShortsPage() || !video || !video.isConnected) return;
      const nextKey = getMediaKey();
      if (nextKey !== mediaKey) {
        mediaKey = nextKey;
        resetMediaState();
      }
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const progress = Math.min(100, Math.max(0, video.currentTime / video.duration * 100));
      updateHud(progress);
      if (video.ended || progress >= 98) scheduleAdvance();
      else if (!advancing && advanceTimer !== null) resetAdvance();
    }

    function unbindVideo() {
      if (video) {
        video.removeEventListener("timeupdate", timeUpdateHandler);
        video.removeEventListener("seeking", timeUpdateHandler);
        video.removeEventListener("ended", endedHandler);
        video.removeEventListener("loadedmetadata", metadataHandler);
        video.removeEventListener("durationchange", metadataHandler);
        video.removeEventListener("emptied", mediaResetHandler);
        video.removeEventListener("loadstart", mediaResetHandler);
        if (previousLoop) video.loop = true;
      }
      video = null;
      mediaKey = "";
      resetAdvance();
    }

    function findVideo() {
      const activeVideo = document.querySelector(
        "ytd-reel-video-renderer[is-active] video, ytd-reel-video-renderer[active] video"
      );
      if (activeVideo) return activeVideo;
      return document.querySelector("#shorts-player video, ytd-shorts video, ytd-reel-video-renderer video");
    }

    function bindVideo() {
      if (!enabled || !isShortsPage()) {
        unbindVideo();
        restoreRemixControl();
        return;
      }
      ensureHud();
      const candidate = findVideo();
      if (!candidate) {
        scheduleBindRetry();
        return;
      }
      if (candidate === video) {
        checkProgress();
        return;
      }
      unbindVideo();
      video = candidate;
      previousLoop = video.loop === true;
      if (previousLoop) video.loop = false;
      timeUpdateHandler = checkProgress;
      endedHandler = scheduleAdvance;
      metadataHandler = () => {
        mediaKey = getMediaKey();
        resetMediaState();
        checkProgress();
      };
      mediaResetHandler = () => {
        mediaKey = "";
        resetMediaState();
      };
      video.addEventListener("timeupdate", timeUpdateHandler);
      video.addEventListener("seeking", timeUpdateHandler);
      video.addEventListener("ended", endedHandler);
      video.addEventListener("loadedmetadata", metadataHandler);
      video.addEventListener("durationchange", metadataHandler);
      video.addEventListener("emptied", mediaResetHandler);
      video.addEventListener("loadstart", mediaResetHandler);
      mediaKey = getMediaKey();
      resetMediaState();
      checkProgress();
    }

    function scheduleBindRetry() {
      if (!enabled || !isShortsPage() || bindRetryTimer !== null || bindRetryCount >= 6) return;
      bindRetryCount++;
      bindRetryTimer = setTimeout(() => {
        bindRetryTimer = null;
        bindVideo();
        attachPlayerObserver();
        if (video) bindRetryCount = 0;
      }, 150);
    }

    function findPlayerRoot() {
      return document.querySelector("ytd-shorts, ytd-reel-video-renderer, #shorts-player");
    }

    function stopRootDiscovery() {
      rootDiscoveryObserver?.disconnect();
      rootDiscoveryObserver = null;
      clearTimeout(rootDiscoveryTimer);
      rootDiscoveryTimer = null;
    }

    function discoverMissingRoot() {
      if (!enabled || !isShortsPage() || rootDiscoveryObserver) return;
      const scope = document.body || document.documentElement;
      if (!scope) return;
      // SPA navigation can replace an outer wrapper first and create the new
      // Shorts root later, after the normal short video-bind retries expire.
      // Observe this bounded discovery window only while the root is absent.
      const observer = new MutationObserver(() => {
        if (rootDiscoveryObserver !== observer || !enabled || !isShortsPage()) return;
        if (!findPlayerRoot()) return;
        stopRootDiscovery();
        bindRetryCount = 0;
        attachPlayerObserver();
        bindVideo();
      });
      rootDiscoveryObserver = observer;
      observer.observe(scope, { childList: true, subtree: true });
      rootDiscoveryTimer = setTimeout(() => {
        if (rootDiscoveryObserver === observer) stopRootDiscovery();
      }, 5000);
    }

    function disconnectPlayerObservers() {
      stopRootDiscovery();
      playerObserver?.disconnect();
      playerObserver = null;
      playerRoot = null;
      rootBoundaryObserver?.disconnect();
      rootBoundaryObserver = null;
      rootAncestors = [];
    }

    function observeRootBoundary(root) {
      const parents = [];
      for (let parent = root.parentNode; parent; parent = parent.parentNode) parents.push(parent);
      if (parents.length === rootAncestors.length && parents.every((parent, i) => parent === rootAncestors[i])) return;
      rootBoundaryObserver?.disconnect();
      rootBoundaryObserver = null;
      rootAncestors = parents;
      if (!parents.length) return;
      // A subtree observer cannot see its own root being replaced. Observe
      // only direct child changes along the ancestor chain while on Shorts.
      rootBoundaryObserver = new MutationObserver(() => {
        if (!enabled || !isShortsPage()) return;
        const currentRoot = findPlayerRoot();
        if (currentRoot === playerRoot) {
          if (currentRoot) observeRootBoundary(currentRoot);
          return;
        }
        if (!currentRoot || (video && findVideo() !== video)) {
          unbindVideo();
          restoreRemixControl();
        }
        attachPlayerObserver();
        bindVideo();
      });
      for (const parent of parents) rootBoundaryObserver.observe(parent, { childList: true });
    }

    function attachPlayerObserver() {
      const root = findPlayerRoot();
      if (root) {
        stopRootDiscovery();
        observeRootBoundary(root);
      } else discoverMissingRoot();
      if (root === playerRoot) return;
      playerObserver?.disconnect();
      playerObserver = null;
      playerRoot = root;
      if (!root) return;
      playerObserver = new MutationObserver(() => {
        const currentRoot = findPlayerRoot();
        if (currentRoot !== playerRoot) attachPlayerObserver();
        const candidate = findVideo();
        if (candidate !== video) bindVideo();
        else checkProgress();
      });
      playerObserver.observe(root, {
        childList: true,
        subtree: true,
        attributes: true,
        // YouTube may switch between already mounted reels using only these
        // active-marker attributes after the navigation event has fired.
        attributeFilter: ["src", "is-active", "active"]
      });
    }

    async function loadSettings() {
      delay = String(await storage.get("shortsAutoSkip.delay", Number(DEFAULT_DELAY)));
      if (!DELAY_OPTIONS.some(option => option.value === delay)) delay = DEFAULT_DELAY;
      settings[0].value = delay;
    }

    async function setSetting(key, value) {
      if (key !== "delay" || !DELAY_OPTIONS.some(option => option.value === value)) {
        throw new Error("Geçersiz Shorts geçiş gecikmesi.");
      }
      delay = value;
      settings[0].value = value;
      await storage.set("shortsAutoSkip.delay", Number(value));
      resetAdvance();
    }

    function handleNavigation() {
      if (!enabled) return;
      if (!isShortsPage()) {
        unbindVideo();
        disconnectPlayerObservers();
        clearTimeout(bindRetryTimer);
        bindRetryTimer = null;
        bindRetryCount = 0;
        restoreRemixControl();
        return;
      }
      clearTimeout(bindRetryTimer);
      bindRetryTimer = null;
      // YouTube emits repeated lifecycle events for a single reel. Do not
      // clear the once-per-media advance state just because data refreshed.
      if (video && findVideo() === video && mediaKey === getMediaKey()) {
        bindRetryCount = 0;
        attachPlayerObserver();
        checkProgress();
        return;
      }
      unbindVideo();
      disconnectPlayerObservers();
      bindRetryCount = 0;
      bindVideo();
      attachPlayerObserver();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      navigationHandler = handleNavigation;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      document.addEventListener("yt-player-updated", navigationHandler);
      handleNavigation();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", navigationHandler);
      document.removeEventListener("yt-page-data-updated", navigationHandler);
      document.removeEventListener("yt-player-updated", navigationHandler);
      navigationHandler = null;
      unbindVideo();
      disconnectPlayerObservers();
      clearTimeout(bindRetryTimer);
      bindRetryTimer = null;
      bindRetryCount = 0;
      resetAdvance();
      restoreRemixControl();
      lastHudValue = "";
      lastHudColor = "";
    }

    return {
      id: "shorts-auto-skip",
      storageKeys: ["shortsAutoSkip.delay"],
      label: "Shorts'ları Otomatik Geç",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.13",
      description: "Shorts videosu sona yaklaşınca otomatik olarak sonraki videoya geçer.",
      details: "Shorts videosu sona yaklaştığında veya bittiğinde otomatik olarak sonraki videoya geçer. Geçiş yüzdesini ekranda gösterir; sonraki videoya geçmeden önce beklenecek süreyi ayarlayabilirsin.",
      defaultEnabled: false,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createShortsAutoSkipModule = createShortsAutoSkipModule;
})();
