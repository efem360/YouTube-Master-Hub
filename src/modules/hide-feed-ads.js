(() => {
  "use strict";
  const STYLE_ID = "ytmh-hide-feed-ads-style";
  function createHideFeedAdsModule() {
    let style = null;
    let active = false;
    let playerObserver = null;
    let rootObserver = null;
    let observedPlayer = null;
    let navigationHandler = null;
    let skipCheckQueued = false;
    function trySkipAd() {
      if (!active) return;
      const player = document.querySelector("#movie_player.html5-video-player, .html5-video-player");
      if (!player || !player.classList.contains("ad-showing")) return;
      const skip = player.querySelector("button.ytp-ad-skip-button, button.ytp-ad-skip-button-modern, button.ytp-skip-ad-button, .ytp-ad-skip-button-container button");
      if (skip && !skip.disabled && skip.getAttribute("aria-disabled") !== "true") skip.click();
    }
    function attachPlayerObserver() {
      if (!active) return;
      const isPlayerPage = location.pathname === "/watch" || location.pathname.startsWith("/shorts/");
      if (!isPlayerPage) {
        playerObserver?.disconnect(); playerObserver = null;
        rootObserver?.disconnect(); rootObserver = null;
        observedPlayer = null;
        return;
      }
      const player = document.querySelector("#movie_player.html5-video-player, .html5-video-player");
      if (!player) {
        if (!rootObserver && document.body) {
          rootObserver = new MutationObserver(() => {
            const found = document.querySelector("#movie_player.html5-video-player, .html5-video-player");
            if (found) attachPlayerObserver();
          });
          rootObserver.observe(document.body, { childList: true, subtree: true });
        }
        return;
      }
      rootObserver?.disconnect(); rootObserver = null;
      if (player === observedPlayer) { scheduleSkipCheck(); return; }
      playerObserver?.disconnect();
      observedPlayer = player;
      playerObserver = new MutationObserver(scheduleSkipCheck);
      playerObserver.observe(player, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "disabled", "aria-disabled"] });
      scheduleSkipCheck();
    }
    function scheduleSkipCheck() {
      if (!active || skipCheckQueued) return;
      skipCheckQueued = true;
      queueMicrotask(() => { skipCheckQueued = false; trySkipAd(); });
    }
    function start() {
      if (style?.isConnected) return;
      active = true;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        ytd-ad-slot-renderer,
        ytd-in-feed-ad-layout-renderer,
        ytd-promoted-sparkles-web-renderer,
        ytd-action-companion-ad-renderer,
        ytd-ad-hover-text-button-renderer,
        ytd-display-ad-renderer,
        ytd-video-masthead-ad-v3-renderer,
        ytd-statement-banner-renderer,
        ytd-popup-container yt-mealbar-promo-renderer,
        tp-yt-paper-dialog:has(yt-mealbar-promo-renderer) {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
      navigationHandler = attachPlayerObserver;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      attachPlayerObserver();
    }
    function stop() {
      active = false;
      style?.remove(); style = null;
      playerObserver?.disconnect(); playerObserver = null;
      rootObserver?.disconnect(); rootObserver = null;
      observedPlayer = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      skipCheckQueued = false;
    }
    return {
      id: "hide-feed-ads",
      label: "Akış Reklamlarını Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.15",
      description: "YouTube akış reklamlarını ve Premium tanıtımlarını gizler; atlanabilir oynatıcı reklamlarında Atla düğmesine otomatik basar.",
      details: "Ana sayfa, arama ve öneri akışlarında YouTube'un reklam olarak işaretlediği kartları gizler. YouTube Premium sağlamaz ve oynatıcı başlamadan önce sunucudan gelen video reklamlarını ağ katmanında engellemez. Bu modül akış reklamlarını ve verdiğiniz Premium tanıtım alanlarını gizler; oynatıcıdaki atlanamayan reklamları engellemez; Atla düğmesi görünür olduğunda otomatik tıklar.",
      defaultEnabled: false,
      start,
      stop
    };
  }
  globalThis.YTMH.createHideFeedAdsModule = createHideFeedAdsModule;
})();