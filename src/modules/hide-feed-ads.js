(() => {
  "use strict";

  const STYLE_ID = "ytmh-youtube-adblock-style";
  const RULES_MESSAGE = "YTMH_ADBLOCK_RULES";

  function createHideFeedAdsModule(storage) {
    let active = false;
    let style = null;
    let playerObserver = null;
    let rootObserver = null;
    let observedPlayer = null;
    let navigationHandler = null;
    let skipQueued = false;
    let videoAds = true;
    let shortsAds = true;
    let networkRules = true;
    let feedAds = true;
    let autoSkip = true;
    let playerResponsesFiltered = 0;
    let shortsResponsesFiltered = 0;
    let pageFilterStatus = null;
    let networkRulesRequest = 0;
    let networkRulesActive = false;
    let networkRulesError = "";
    let statsHandler = null;

    const settings = [
      { key: "videoAds", group: "Reklam koruması", label: "Video reklam yanıtlarını filtrele", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "shortsAds", group: "Reklam koruması", label: "Shorts reklamlarını filtrele", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "networkRules", group: "Reklam koruması", label: "Bilinen reklam isteklerini engelle", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "feedAds", group: "Görünüm", label: "Akış ve banner reklamlarını gizle", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "autoSkip", group: "Oynatıcı", label: "Atlanabilir reklamları otomatik geç", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "stats", group: "Durum", type: "info", label: "Filtre durumu ve işlenen yanıtlar", value: "Sayfa filtresi: bekleniyor · Ağ filtresi: bekleniyor · Oynatıcı: 0 · Shorts: 0" }
    ];

    function getRuntime() {
      try {
        const api = globalThis.browser || globalThis.chrome;
        return api?.runtime?.id && typeof api.runtime.sendMessage === "function" ? api.runtime : null;
      } catch { return null; }
    }

    async function sendNetworkRules(enabled) {
      const request = ++networkRulesRequest;
      const runtime = getRuntime();
      if (!runtime) {
        networkRulesActive = false;
        networkRulesError = enabled && networkRules ? "Uzantı arka plan bağlantısı yok" : "";
        publishStats();
        return;
      }
      try {
        const result = await runtime.sendMessage({
          type: RULES_MESSAGE,
          enabled: enabled === true,
          network: enabled === true && networkRules
        });
        if (request !== networkRulesRequest) return;
        networkRulesActive = result?.ok === true && result.enabled === true && Number(result.rules) > 0;
        networkRulesError = result?.ok === false ? (result.error || "Dinamik ağ kuralları etkinleştirilemedi.") : "";
      } catch (error) {
        if (request !== networkRulesRequest) return;
        networkRulesActive = false;
        networkRulesError = error?.message || "Uzantı arka plan bağlantısı yok";
        console.debug("[YTMH] reklam ağ filtresi bağlantısı yok:", error);
      }
      publishStats();
    }

    function sendPageConfig(enabled) {
      const config = {
        __ytmhAdResponseFilter: true,
        enabled: enabled === true,
        videoAds: enabled === true && videoAds,
        shortsAds: enabled === true && shortsAds
      };
      try {
        if (config.enabled && (config.videoAds || config.shortsAds)) {
          window.localStorage.setItem("__ytmh_ad_response_filter_config__", JSON.stringify({
            enabled: config.enabled, videoAds: config.videoAds, shortsAds: config.shortsAds
          }));
        } else {
          window.localStorage.removeItem("__ytmh_ad_response_filter_config__");
        }
      } catch {}
      try { window.postMessage(config, location.origin); } catch {}
      try { window.postMessage({ __ytmhAdResponseFilterPing: true }, location.origin); } catch {}
    }

    function publishStats() {
      const setting = settings.find(item => item.key === "stats");
      const pageReady = pageFilterStatus?.enabled === true && pageFilterStatus.videoAds === true &&
        (pageFilterStatus.fetchHook === true || pageFilterStatus.xhrHook === true || pageFilterStatus.initialDataGuards === true);
      const pageState = !active ? "Sayfa filtresi: kapalı" :
        !pageFilterStatus ? "Sayfa filtresi: yanıt yok" :
        pageReady ? "Video filtresi: etkin" : "Video filtresi: kapalı";
      const networkState = !active || !networkRules ? "Ağ filtresi: kapalı" :
        networkRulesActive ? "Ağ filtresi: etkin" :
        networkRulesError ? "Ağ filtresi: hata" : "Ağ filtresi: yanıt bekleniyor";
      if (setting) setting.value = pageState + " · " + networkState +
        " · Oynatıcı: " + playerResponsesFiltered + " · Shorts: " + shortsResponsesFiltered;
      document.dispatchEvent(new CustomEvent("ytmh-adblock-stats", {
        detail: {
          player: playerResponsesFiltered,
          shorts: shortsResponsesFiltered,
          pageFilter: pageState,
          networkFilter: networkState,
          networkError: networkRulesError
        }
      }));
    }

    function onFilterStats(event) {
      if (!active || event.source !== window || event.origin !== location.origin) return;
      const message = event.data;
      if (!message || typeof message !== "object") return;
      if (message.__ytmhAdResponseFilterStatus === true) {
        pageFilterStatus = {
          enabled: message.enabled === true,
          videoAds: message.videoAds === true,
          shortsAds: message.shortsAds === true,
          fetchHook: message.fetchHook === true,
          xhrHook: message.xhrHook === true,
          initialDataGuards: message.initialDataGuards === true
        };
        publishStats();
        return;
      }
      if (message.__ytmhAdResponseStats !== true) return;
      if (message.endpoint === "/youtubei/v1/reel/reel_watch_sequence") shortsResponsesFiltered++;
      else playerResponsesFiltered++;
      publishStats();
    }

    async function loadSettings() {
      try {
        const migrated = await storage?.get("youtubeAdBlock.activationMigration.v1", false);
        if (migrated !== true) {
          await storage?.set("module.hide-feed-ads.enabled", true);
          await storage?.set("youtubeAdBlock.videoAds", true);
          await storage?.set("youtubeAdBlock.networkRules", true);
          await storage?.set("youtubeAdBlock.activationMigration.v1", true);
        }
      } catch (error) {
        console.warn("[YTMH] reklam koruması etkinleştirme geçişi tamamlanamadı:", error);
      }
      const values = await Promise.all([
        storage?.get("youtubeAdBlock.videoAds", true),
        storage?.get("youtubeAdBlock.shortsAds", true),
        storage?.get("youtubeAdBlock.networkRules", true),
        storage?.get("youtubeAdBlock.feedAds", true),
        storage?.get("youtubeAdBlock.autoSkip", true)
      ]);
      [videoAds, shortsAds, networkRules, feedAds, autoSkip] = values.map(value => value !== false);
      const current = { videoAds, shortsAds, networkRules, feedAds, autoSkip };
      for (const setting of settings) {
        if (!Object.hasOwn(current, setting.key)) continue;
        setting.value = current[setting.key] ? "on" : "off";
      }
    }

    function applyFeedStyle() {
      if (!active || !feedAds) {
        style?.remove();
        style = null;
        return;
      }
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        ytd-rich-item-renderer:has(> ytd-ad-slot-renderer),
        ytd-rich-item-renderer:has(ytd-in-feed-ad-layout-renderer),
        ytd-rich-item-renderer:has(ytd-promoted-sparkles-web-renderer),
        ytd-rich-item-renderer:has(ytd-promoted-video-renderer),
        ytd-rich-grid-media:has(ytd-ad-slot-renderer),
        ytd-rich-grid-media:has(ytd-in-feed-ad-layout-renderer),
        ytd-ad-slot-renderer,
        ytd-in-feed-ad-layout-renderer,
        ytd-promoted-sparkles-web-renderer,
        /* Watch-page companion/sidebar ad containers */
        #player-ads,
        ytd-player-legacy-desktop-watch-ads-renderer,
        ytd-action-companion-ad-renderer,
        ytd-companion-slot-renderer,
        ytd-companion-ad-renderer,
        ytm-companion-ad-renderer,
        ytd-watch-flexy #secondary ytd-ad-slot-renderer,
        ytd-watch-flexy #secondary ytd-display-ad-renderer,
        ytd-watch-flexy #secondary ytd-action-companion-ad-renderer,
        ytd-watch-flexy #secondary ytd-companion-slot-renderer,
        ytd-watch-flexy #secondary ytd-companion-ad-renderer,
        ytd-watch-flexy #secondary ytd-promoted-video-renderer,
        ytd-watch-flexy #secondary ytd-promoted-sparkles-web-renderer,
        ytd-watch-flexy #secondary ytd-in-feed-ad-layout-renderer,
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-ad-slot-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-display-ad-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-action-companion-ad-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-companion-slot-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-companion-ad-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-promoted-video-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-promoted-sparkles-web-renderer),
        ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-in-feed-ad-layout-renderer),
        ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"],
        #related #player-ads,
        #related ytd-ad-slot-renderer,
        ytd-watch-next-secondary-results-renderer ytd-ad-slot-renderer,
        ytd-watch-next-secondary-results-renderer ytd-display-ad-renderer,
        ytd-watch-next-secondary-results-renderer ytd-promoted-video-renderer,
        ytd-ad-hover-text-button-renderer,
        ytd-display-ad-renderer,
        ytd-video-masthead-ad-v3-renderer,
        ytd-statement-banner-renderer,
        ytd-promoted-video-renderer,
        ytm-promoted-sparkles-web-renderer,
        ytd-popup-container yt-mealbar-promo-renderer,
        tp-yt-paper-dialog:has(yt-mealbar-promo-renderer),
        .ytp-ad-overlay-container,
        .ytp-ad-overlay-image,
        .ytp-ad-overlay-slot {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).append(style);
    }

    function trySkipAd() {
      if (!active || !autoSkip) return;
      const player = document.querySelector("#movie_player.html5-video-player, .html5-video-player, #shorts-player");
      if (!player) return;
      if (!player.classList.contains("ad-showing")) {
        player.querySelectorAll("[data-ytmh-auto-skipped='true']").forEach(button => {
          delete button.dataset.ytmhAutoSkipped;
        });
        return;
      }
      let skip = player.querySelector(
        "button.ytp-ad-skip-button, button.ytp-ad-skip-button-modern, button.ytp-skip-ad-button, .ytp-ad-skip-button-container button, .ytp-ad-skip-button-slot button, button[aria-label*='skip' i], button[aria-label*='atla' i]"
      );
      if (!skip) {
        skip = [...player.querySelectorAll("button")].find(button =>
          /(?:skip|atla)/i.test((button.getAttribute("aria-label") || "") + " " + (button.textContent || ""))
        ) || null;
      }
      if (skip && !skip.disabled && skip.getAttribute("aria-disabled") !== "true" &&
          skip.dataset.ytmhAutoSkipped !== "true") {
        skip.dataset.ytmhAutoSkipped = "true";
        skip.click();
      }
    }

    function scheduleSkip() {
      if (!active || !autoSkip || skipQueued) return;
      skipQueued = true;
      queueMicrotask(() => {
        skipQueued = false;
        trySkipAd();
      });
    }

    function detachPlayerObservers() {
      playerObserver?.disconnect();
      playerObserver = null;
      rootObserver?.disconnect();
      rootObserver = null;
      observedPlayer = null;
      skipQueued = false;
    }

    function attachPlayerObserver() {
      if (!active || !autoSkip) {
        detachPlayerObservers();
        return;
      }
      const playerPage = location.pathname === "/watch" || location.pathname.startsWith("/shorts/") || location.pathname.startsWith("/live/");
      if (!playerPage) {
        detachPlayerObservers();
        return;
      }
      const player = document.querySelector("#movie_player.html5-video-player, .html5-video-player, #shorts-player");
      if (!player) {
        if (!rootObserver && document.body) {
          rootObserver = new MutationObserver(() => {
            const found = document.querySelector("#movie_player.html5-video-player, .html5-video-player, #shorts-player");
            if (found) attachPlayerObserver();
          });
          rootObserver.observe(document.body, { childList: true, subtree: true });
        }
        return;
      }
      rootObserver?.disconnect();
      rootObserver = null;
      if (player === observedPlayer) {
        scheduleSkip();
        return;
      }
      playerObserver?.disconnect();
      observedPlayer = player;
      playerObserver = new MutationObserver(scheduleSkip);
      playerObserver.observe(player, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "disabled", "aria-disabled"]
      });
      scheduleSkip();
    }

    async function start() {
      if (active) return;
      await loadSettings();
      active = true;
      playerResponsesFiltered = 0;
      shortsResponsesFiltered = 0;
      pageFilterStatus = null;
      networkRulesActive = false;
      networkRulesError = "";
      statsHandler = onFilterStats;
      window.addEventListener("message", statsHandler);
      publishStats();
      sendPageConfig(true);
      sendNetworkRules(true);
      applyFeedStyle();
      navigationHandler = () => {
        if (!active) return;
        applyFeedStyle();
        attachPlayerObserver();
        sendPageConfig(true);
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      attachPlayerObserver();
    }

    function stop() {
      if (!active) return;
      active = false;
      sendPageConfig(false);
      sendNetworkRules(false);
      if (statsHandler) window.removeEventListener("message", statsHandler);
      statsHandler = null;
      pageFilterStatus = null;
      networkRulesActive = false;
      networkRulesError = "";
      style?.remove();
      style = null;
      detachPlayerObservers();
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      publishStats();
    }

    async function setSetting(key, value) {
      if (!["on", "off"].includes(value)) throw new Error("Reklam koruması ayarı geçersiz.");
      const names = {
        videoAds: "videoAds",
        shortsAds: "shortsAds",
        networkRules: "networkRules",
        feedAds: "feedAds",
        autoSkip: "autoSkip"
      };
      if (!Object.hasOwn(names, key)) throw new Error("Bilinmeyen reklam koruması ayarı.");
      const next = value === "on";
      const storageKey = "youtubeAdBlock." + key;
      await storage?.set(storageKey, next);
      if (key === "videoAds") videoAds = next;
      else if (key === "shortsAds") shortsAds = next;
      else if (key === "networkRules") networkRules = next;
      else if (key === "feedAds") feedAds = next;
      else if (key === "autoSkip") autoSkip = next;
      const setting = settings.find(item => item.key === key);
      if (setting) setting.value = value;
      if (active) {
        sendPageConfig(true);
        sendNetworkRules(true);
        applyFeedStyle();
        attachPlayerObserver();
      }
    }

    return {
      id: "hide-feed-ads",
      highlightedInVersion: "0.1.0-dev.40",
      storageKeys: [
        "youtubeAdBlock.videoAds", "youtubeAdBlock.shortsAds",
        "youtubeAdBlock.networkRules", "youtubeAdBlock.feedAds",
        "youtubeAdBlock.autoSkip"
      ],
      label: "YouTube Reklam Koruması",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.15",
      description: "YouTube video, Shorts, akış ve bilinen reklam istekleri için isteğe bağlı koruma sağlar.",
      details: "Açıldığında videolardaki ve Shorts'taki bilinen reklam alanlarını gizler, bilinen reklam isteklerini engeller ve istersen atlanabilir reklamları otomatik geçer. YouTube reklamları değiştirebildiği için her reklamın engelleneceği garanti edilemez.",
      defaultEnabled: true,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideFeedAdsModule = createHideFeedAdsModule;
})();
