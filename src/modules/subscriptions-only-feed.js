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
    let observer = null;
    let navigationHandler = null;
    let scanTimer = null;
    let enabled = false;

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
      if (!Array.isArray(saved)) return;
      for (const item of saved) {
        if (!item || typeof item !== "object") continue;
        if (typeof item.id === "string" && /^UC[a-zA-Z0-9_-]{22}$/.test(item.id)) ids.add(item.id);
        if (typeof item.handle === "string" && /^\/@[^/]+$/.test(item.handle)) {
          handles.add(item.handle.toLowerCase());
        }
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

    function scan() {
      scanTimer = null;
      if (!enabled) return;
      const root = pageRoot();
      if (!root) {
        restoreHidden();
        return;
      }
      for (const card of root.querySelectorAll(CARD_SELECTOR)) {
        const status = cardIsSubscribed(card);
        if (status === false) card.setAttribute(MARKER, "1");
        else if (status === true || status === null) card.removeAttribute(MARKER);
      }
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
      observer = new MutationObserver(scheduleScan);
      observer.observe(root, { childList: true, subtree: true });
    }

    async function start() {
      if (enabled) return;
      await loadSubscriptions();
      if (!ids.size && !handles.size) {
        const error = new Error("Abonelik kaydı bulunamadı. Önce Abonelikler sayfasında kanal listesini yükleyin.");
        error.code = "YTMH_SUBSCRIPTIONS_NOT_FOUND";
        throw error;
      }
      enabled = true;
      injectStyle();
      observe();
      navigationHandler = () => {
        if (!enabled) return;
        restoreHidden();
        observe();
        scheduleScan();
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      scheduleScan();
    }

    async function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      if (scanTimer) clearTimeout(scanTimer);
      scanTimer = null;
      restoreHidden();
      document.getElementById("ytmh-subscriptions-only-style")?.remove();
    }

    return {
      id: "subscriptions-only-feed",
      label: "Yalnızca Abone Olunan Kanallar",
      category: "Abonelikler",
      isNew: false,
      description: "Ana sayfa ve izleme önerilerinde yalnızca abone olduğunuz kanalları gösterir.",
      details: "Abone Kanal Vurgulayıcı modülünün topladığı kanal kayıtlarını kullanarak ana sayfa ve izleme önerilerindeki video kartlarını denetler. Kanal kimliği veya tanıtıcısı kayıtlı aboneliklerle eşleşmeyen kartları gizler; kimliği güvenilir biçimde belirlenemeyen kartlara dokunmaz. İlk kullanım öncesinde Abone Kanal Vurgulayıcı özelliğini açın ve Abonelikler sayfasında kanal listesinin yüklenmesini sağlayın. Filtreyi kapattığınızda yalnızca bu modülün gizlediği kartlar geri getirilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createSubscriptionsOnlyModule = createSubscriptionsOnlyModule;
})();
