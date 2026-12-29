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
    let unsubscribeMutations = null;
    let unsubscribeRoots = null;
    let observedRoot = null;
    let navigationHandler = null;
    let subscriptionsUpdatedHandler = null;
    let pageNavigationHandler = null;
    let scanTimer = null;
    let enabled = false;
    let starting = false, lifecycle = 0, readRevision = 0;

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
      let path;
      try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
      const id = path.match(/^\/channel\/(UC[a-zA-Z0-9_-]{22})(?:\/|$)/);
      const handle = path.match(/^\/@([^/]+)(?:\/|$)/);
      if (id) return { id: id[1], handle: "" };
      if (handle) return { id: "", handle: "/@" + handle[1].toLowerCase() };
      return null;
    }

    async function loadSubscriptions() {
      const revision = ++readRevision;
      let saved;
      try { saved = await storage.get(STORAGE_KEY, []); }
      catch (error) { if (revision !== readRevision) return false; throw error; }
      if (revision !== readRevision) return false;
      ids.clear();
      handles.clear();
      names.clear();
      if (!Array.isArray(saved)) return true;
      for (const item of saved) {
        if (!item || typeof item !== "object") continue;
        if (typeof item.id === "string" && /^UC[a-zA-Z0-9_-]{22}$/.test(item.id)) ids.add(item.id);
        if (typeof item.handle === "string" && /^\/@[^/]+$/.test(item.handle)) {
          handles.add(item.handle.toLowerCase());
        }
        const normalizedName = normalizeChannelName(item.name);
        if (normalizedName.length >= 2) names.add(normalizedName);
      }
      return true;
    }

    function cardIsSubscribed(card) {
      // An explicitly cleared prerequisite list is not evidence that every
      // channel is unsubscribed. Leave the feed usable until records return.
      if (!ids.size && !handles.size && !names.size) return null;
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
      if (hasIdentity || /^UC[a-zA-Z0-9_-]{22}$/.test(rendererId)) return false;
      const nameNode = card.querySelector("ytd-channel-name #text, #channel-name #text, .yt-lockup-metadata-view-model__metadata");
      const name = normalizeChannelName(nameNode?.textContent || "");
      if (name.length >= 2 && names.has(name)) return true;
      return null;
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
      unsubscribeMutations?.();
      unsubscribeMutations = null;
      const root = pageRoot();
      observedRoot = root;
      if (!root) return;
      unsubscribeMutations = globalThis.YTMH.DOMMutationBus.subscribe({
        root,
        selector: CARD_SELECTOR,
        attributes: ["href", "channel-id", "data-channel-id"],
        deep: true,
        includeRemovals: true,
        callback: ({ node }) => updateCard(node)
      });
    }

    let latestRead = null;
    function requestRead() {
      latestRead?.supersede();
      let supersede;
      const superseded = new Promise(resolve => { supersede = () => resolve(null); });
      const read = {
        supersede, superseded,
        result: loadSubscriptions().then(ok => ({ ok }), error => ({ error }))
      };
      latestRead = read;
      return read;
    }
    async function awaitLatestRead(generation) {
      while (generation === lifecycle && latestRead) {
        const read = latestRead;
        const outcome = await Promise.race([read.result, read.superseded]);
        if (generation !== lifecycle) return false;
        if (read !== latestRead) continue;
        return { read, outcome };
      }
      return false;
    }
    function watchReads() {
      subscriptionsUpdatedHandler = async () => {
        const read = requestRead();
        const outcome = await read.result;
        if (read !== latestRead || !enabled) return;
        if (outcome.error) console.warn("[YTMH] abonelik verileri güncellenemedi:", outcome.error);
        else if (outcome.ok) scheduleScan();
      };
      document.addEventListener("ytmh-subscriptions-updated", subscriptionsUpdatedHandler);
      requestRead();
    }
    function stopReads() {
      readRevision++;
      latestRead?.supersede();
      latestRead = null;
      if (subscriptionsUpdatedHandler) document.removeEventListener("ytmh-subscriptions-updated", subscriptionsUpdatedHandler);
      subscriptionsUpdatedHandler = null;
    }

    async function start() {
      if (enabled || starting) return;
      if (globalThis.YTMH_SUBSCRIPTIONS_ENABLED !== true || globalThis.YTMH_SUBSCRIPTIONS_READY !== true) {
        const error = new Error("Önce Abonelikler bölümünde kanal listesini tamamlayın.");
        error.code = "YTMH_PREREQUISITE_REQUIRED";
        throw error;
      }
      const generation = ++lifecycle;
      starting = true;
      watchReads();
      try {
        let verified;
        do {
          verified = await awaitLatestRead(generation);
          if (!verified || generation !== lifecycle) return;
        } while (verified.read !== latestRead);
        if (verified.outcome?.error) throw verified.outcome.error;
        if (!verified.outcome?.ok) return;
        if (!ids.size && !handles.size && !names.size) {
          const error = new Error("Abonelik kaydı bulunamadı. Önce Abonelikler sayfasında kanal listesini yükleyin.");
          error.code = "YTMH_SUBSCRIPTIONS_NOT_FOUND";
          throw error;
        }
      } catch (error) {
        if (generation === lifecycle) stopReads();
        throw error;
      } finally {
        if (generation === lifecycle) starting = false;
      }
      enabled = true;
      injectStyle();
      // YouTube can swap the actual page/recommendation root after its
      // navigation event. Watch only root arrivals, not every card globally.
      if (document.documentElement) unsubscribeRoots = globalThis.YTMH.DOMMutationBus.subscribe({
        root: document.documentElement, selector: "#page-manager, #secondary, #related",
        deep: true, includeAncestors: false,
        callback: () => {
          if (!enabled || pageRoot() === observedRoot) return;
          restoreHidden();
          observe();
          scheduleScan();
        }
      });
      observe();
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
      lifecycle++;
      stopReads();
      starting = false;
      if (!enabled) return;
      enabled = false;
      unsubscribeRoots?.();
      unsubscribeRoots = null;
      observedRoot = null;
      unsubscribeMutations?.();
      unsubscribeMutations = null;
      if (pageNavigationHandler) {
        document.removeEventListener("yt-navigate-finish", pageNavigationHandler);
        window.removeEventListener("popstate", pageNavigationHandler);
      }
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
      details: "Abone olduğun kanalların videolarını ana sayfada ve video önerilerinde bırakır; diğer kanalların videolarını gizler. Hangi kanala ait olduğu anlaşılamayan videolara dokunmaz. Önce Abonelikler bölümünde kanal listesini tamamlamalısın.",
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
