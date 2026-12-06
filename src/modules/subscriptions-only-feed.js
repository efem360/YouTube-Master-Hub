(() => {
  "use strict";

  const STORAGE_KEY = "subscriptions.records";
  const MARKER = "data-ytmh-subs-filtered";
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "ytd-compact-radio-renderer",
    "ytd-compact-playlist-renderer",
    "yt-lockup-view-model",
    "ytm-rich-item-renderer",
    "ytm-video-with-context-renderer"
  ].join(",");

  function createSubscriptionsOnlyModule(storage) {
    let ids = new Set();
    let handles = new Set();
    let names = new Set();
    let observer = null;
    let navigationHandler = null;
    let subscriptionsUpdatedHandler = null;
    let pageNavigationHandler = null;
    let scanTimer = null;
    let enabled = false;

    function normalizeChannelName(value) {
      return String(value || "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim()
        .toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
        .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
    }

    function parseIdentity(href) {
      if (!href) return null;
      let url;
      try { url = new URL(href, location.origin); } catch { return null; }
      if (url.origin !== location.origin) return null;
      const path = url.pathname;
      const id = path.match(/^\/channel\/(UC[a-zA-Z0-9_-]{22})\/?$/);
      const handle = path.match(/^\/@([^/]+)\/?$/);
      if (id) return { id: id[1], handle: "" };
      if (handle) return { id: "", handle: "/@" + handle[1].toLowerCase() };
      return null;
    }

    async function loadSubscriptions() {
      const saved = await storage.get(STORAGE_KEY, []);
      ids.clear();
      handles.clear();
      names.clear();
      if (!Array.isArray(saved)) return;
      for (const item of saved) {
        if (!item || typeof item !== "object") continue;
        if (typeof item.id === "string" && /^UC[a-zA-Z0-9_-]{22}$/.test(item.id)) ids.add(item.id);
        if (typeof item.handle === "string" && /^\/@[^/]+$/.test(item.handle)) {
          handles.add(item.handle.toLowerCase());
        }
        const normalizedName = normalizeChannelName(item.name);
        if (normalizedName.length >= 2) names.add(normalizedName);
      }
    }

    function cardIsSubscribed(card) {
      const rendererId = card.getAttribute("channel-id") || card.dataset.channelId || "";
      if (rendererId && ids.has(rendererId)) return true;
      const links = card.querySelectorAll('a[href*="/channel/"], a[href*="/@"]');
      let hasIdentity = false;
      for (const link of links) {
        const identity = parseIdentity(link.getAttribute("href"));
        if (!identity) continue;
        hasIdentity = true;
        if ((identity.id && ids.has(identity.id)) ||
            (identity.handle && handles.has(identity.handle))) return true;
      }
      const nameNode = card.querySelector("ytd-channel-name #text, #channel-name #text, .yt-lockup-metadata-view-model__metadata");
      const name = normalizeChannelName(nameNode?.textContent || "");
      if (name.length >= 2 && names.has(name)) return true;
      return hasIdentity ? false : null;
    }

    function pageRoot() {
      if (location.pathname === "/watch") {
        return document.querySelector("#secondary") || document.querySelector("#related");
      }
      if (location.pathname === "/" || location.pathname === "" ||
          location.pathname === "/feed/explore" || location.pathname === "/feed/trending" ||
          location.pathname === "/gaming" || location.pathname === "/podcasts") {
        return document.querySelector("#page-manager") || document.body;
      }
      return null;
    }

    function restoreHidden() {
      document.querySelectorAll('[' + MARKER + '="1"]').forEach(node => node.removeAttribute(MARKER));
    }

    function updateCard(card) {
      if (!card) return;
      const status = cardIsSubscribed(card);
      if (status === false) card.setAttribute(MARKER, "1");
      else if (status === true || status === null) card.removeAttribute(MARKER);
    }

    function scan() {
      scanTimer = null;
      if (!enabled) return;
      const root = pageRoot();
      if (!root) {
        restoreHidden();
        return;
      }
      for (const card of root.querySelectorAll(CARD_SELECTOR)) updateCard(card);
    }

    function scanAdded(node, cards = new Set(), root = pageRoot()) {
      if (!enabled || !(node instanceof Element) || !root) return cards;
      const ancestor = node.closest(CARD_SELECTOR);
      if (ancestor && root.contains(ancestor)) cards.add(ancestor);
      if (node.matches(CARD_SELECTOR) && root.contains(node)) cards.add(node);
      for (const card of node.querySelectorAll(CARD_SELECTOR)) cards.add(card);
      return cards;
    }

    function handleMutations(records) {
      if (!enabled) return;
      const root = pageRoot();
      if (!root) return;
      const cards = new Set();
      for (const record of records) {
        if (record.type === "childList") {
          for (const node of record.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) scanAdded(node, cards, root);
          }
        } else if (record.type === "attributes" && record.target instanceof Element) {
          scanAdded(record.target, cards, root);
        }
      }
      for (const card of cards) updateCard(card);
    }

        function scheduleScan() {
      if (!enabled || scanTimer) return;
      scanTimer = setTimeout(scan, 220);
    }

    function injectStyle() {
      if (document.getElementById("ytmh-subscriptions-only-style")) return;
      const style = document.createElement("style");
      style.id = "ytmh-subscriptions-only-style";
      style.textContent = '[' + MARKER + '="1"] { display:none !important; }';
      (document.head || document.documentElement).append(style);
    }

    function observe() {
      observer?.disconnect();
      const root = document.querySelector("#page-manager") || document.body;
      if (!root) return;
      observer = new MutationObserver(handleMutations);
      observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "channel-id", "data-channel-id"] });
    }

    async function start() {
      if (enabled) return;
      if (globalThis.YTMH_SUBSCRIPTIONS_ENABLED !== true || globalThis.YTMH_SUBSCRIPTIONS_READY !== true) {
        const error = new Error("Önce Abonelik Ayarları bölümünü etkinleştirip abonelik listesini tamamlayın.");
        error.code = "YTMH_PREREQUISITE_REQUIRED";
        throw error;
      }
      await loadSubscriptions();
      if (!ids.size && !handles.size && !names.size) {
        const error = new Error("Abonelik kaydı bulunamadı. Önce Abonelikler sayfasında kanal listesini yükleyin.");
        error.code = "YTMH_SUBSCRIPTIONS_NOT_FOUND";
        throw error;
      }
      enabled = true;
      injectStyle();
      observe();
      subscriptionsUpdatedHandler = async () => { await loadSubscriptions(); scheduleScan(); };
      document.addEventListener("ytmh-subscriptions-updated", subscriptionsUpdatedHandler);
      pageNavigationHandler = () => {
        if (!enabled) return;
        restoreHidden();
        observe();
        scheduleScan();
      };
      document.addEventListener("yt-navigate-finish", pageNavigationHandler);
      window.addEventListener("popstate", pageNavigationHandler);
      scheduleScan();
    }

    async function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      if (subscriptionsUpdatedHandler) document.removeEventListener("ytmh-subscriptions-updated", subscriptionsUpdatedHandler);
      if (pageNavigationHandler) {
        document.removeEventListener("yt-navigate-finish", pageNavigationHandler);
        window.removeEventListener("popstate", pageNavigationHandler);
      }
      subscriptionsUpdatedHandler = null;
      pageNavigationHandler = null;
      navigationHandler = null;
      if (scanTimer) clearTimeout(scanTimer);
      scanTimer = null;
      restoreHidden();
      document.getElementById("ytmh-subscriptions-only-style")?.remove();
    }

    return {
      id: "subscriptions-only-feed",
      storageKeys: [STORAGE_KEY],
      label: "Yalnızca Abone Olunan Kanallar",
      category: "Abonelikler",
      isNew: false,
      description: "Ana sayfada ve video önerilerinde abone olmadığınız kanalların videolarını gizler.",
      details: "Abone Kanal Vurgulayıcı özelliğinin kaydettiği listeyi kullanır. Ana sayfada ve video önerilerinde abone olmadığın kanalların videolarını gizler. Hangi kanala ait olduğu anlaşılamayan videolara dokunmaz. Önce Abone Kanal Vurgulayıcı özelliğini açıp abonelik listesini yüklemelisin.",
      defaultEnabled: false,
      requiresModule: "subscriptions-settings",
      canEnable: () => globalThis.YTMH_SUBSCRIPTIONS_ENABLED === true && globalThis.YTMH_SUBSCRIPTIONS_READY === true,
      disabledReason: "Önce Abonelik Ayarları bölümünü etkinleştirip abonelik listesini tamamlayın.",
      start,
      stop
    };
  }

  globalThis.YTMH.createSubscriptionsOnlyModule = createSubscriptionsOnlyModule;
})();
