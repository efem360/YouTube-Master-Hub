(() => {
  "use strict";

  const STORAGE_KEY = "subscriptions.records";
  const STYLE_ID = "ytmh-subscribed-highlight-style";
  const MARKER = "data-ytmh-subscribed";
  const CHANNEL_ID = /^UC[a-zA-Z0-9_-]{22}$/;

  function createSubscribedChannelModule(storage) {
    let records = new Map();
    let byId = new Set();
    let byHandle = new Set();
    let byName = new Set();
    let unsubscribeMutations = null;
    let unsubscribeRoots = null;
    let navigationHandler = null;
    let scanTimer = null;
    let enabled = false;
    let starting = false, lifecycle = 0, readRevision = 0;
    let root = null;
    let lastSaved = "";
    let subscriptionsUpdatedHandler = null;

    function normalizeName(value) {
      return String(value || "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim()
        .toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
        .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
    }

    function parseChannelUrl(rawHref) {
      if (!rawHref) return null;
      let url;
      try { url = new URL(rawHref, location.origin); } catch { return null; }
      if (url.origin !== location.origin) return null;
      let path;
      try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
      const idMatch = path.match(/^\/channel\/(UC[a-zA-Z0-9_-]{22})(?:\/|$)/);
      const handleMatch = path.match(/^\/@([^/]+)(?:\/|$)/);
      if (idMatch) return { id: idMatch[1], handle: "" };
      if (handleMatch) return { id: "", handle: "/@" + handleMatch[1].toLowerCase() };
      return null;
    }

    function recordFromRenderer(node) {
      const link = node.querySelector(
        'a#main-link[href], a.channel-link[href], a[href*="/channel/"], a[href*="/@"]'
      );
      if (!link) return null;
      const identity = parseChannelUrl(link.getAttribute("href"));
      if (!identity) return null;
      const nameNode = node.querySelector(
        "ytd-channel-name #text, #channel-title #text, .yt-lockup-metadata-view-model__title, ytd-channel-name"
      );
      const name = (nameNode?.textContent || "").replace(/\s+/g, " ").trim();
      return { ...identity, name: name.slice(0, 160), updatedAt: Date.now() };
    }

    function mergeRecord(record) {
      if (!record || (!record.id && !record.handle)) return false;
      const existing = (record.id && records.get(record.id)) ||
        Array.from(records.values()).find(item =>
          (record.id && item.id === record.id) || (record.handle && item.handle === record.handle)
        );
      const merged = {
        id: record.id || existing?.id || "",
        handle: record.handle || existing?.handle || "",
        name: record.name || existing?.name || "",
        updatedAt: Date.now()
      };
      const key = merged.id || merged.handle;
      if (!key) return false;
      const previous = records.get(key);
      const changed = !previous || previous.id !== merged.id ||
        previous.handle !== merged.handle || previous.name !== merged.name;
      if (changed) {
        if (existing && existing !== previous) {
          for (const [oldKey, value] of records) if (value === existing) records.delete(oldKey);
        }
        records.set(key, merged);
        rebuildIndexes();
      }
      return changed;
    }

    function rebuildIndexes() {
      byId = new Set();
      byHandle = new Set();
      byName = new Set();
      for (const item of records.values()) {
        if (item.id) byId.add(item.id);
        if (item.handle) byHandle.add(item.handle);
        const name = normalizeName(item.name);
        if (name.length >= 2) byName.add(name);
      }
    }

    async function saveRecords() {
      const list = Array.from(records.values());
      const signature = JSON.stringify(list);
      if (signature === lastSaved) return;
      lastSaved = signature;
      try {
        await storage.set(STORAGE_KEY, list);
      } catch (error) {
        console.error("[YTMH] abonelik listesi kaydedilemedi:", error);
      }
    }

    async function loadRecords() {
      const revision = ++readRevision;
      let saved;
      try { saved = await storage.get(STORAGE_KEY, []); }
      catch (error) { if (revision !== readRevision) return false; throw error; }
      if (revision !== readRevision) return false;
      records.clear();
      if (Array.isArray(saved)) {
        for (const item of saved) {
          if (!item || typeof item !== "object") continue;
          const id = typeof item.id === "string" && CHANNEL_ID.test(item.id) ? item.id : "";
          const handle = typeof item.handle === "string" && /^\/@[^/]+$/.test(item.handle)
            ? item.handle.toLowerCase() : "";
          if (!id && !handle) continue;
          const key = id || handle;
          const current = records.get(key);
          records.set(key, {
            id, handle,
            name: typeof item.name === "string" ? item.name.slice(0, 160) : "",
            updatedAt: Number(item.updatedAt) || 0
          });
        }
      }
      rebuildIndexes();
      lastSaved = JSON.stringify(Array.from(records.values()));
      return true;
    }

    function collectSubscriptions() {
      if (!location.pathname.startsWith("/feed/channels")) return false;
      let changed = false;
      const renderers = document.querySelectorAll(
        "ytd-channel-renderer, ytd-grid-channel-renderer"
      );
      for (const renderer of renderers) {
        const record = recordFromRenderer(renderer);
        if (record) changed = mergeRecord(record) || changed;
      }
      if (changed) {
        void saveRecords();
        console.info("[YTMH] abonelik kayıtları güncellendi:", records.size);
      }
      return changed;
    }

    function isSubscribed(link) {
      const identity = parseChannelUrl(link.getAttribute("href"));
      if (identity) return byId.has(identity.id) || byHandle.has(identity.handle);
      const nameNode = link.closest("ytd-channel-name, #channel-name, .yt-lockup-metadata-view-model__metadata") ||
        link.parentElement?.closest("ytd-video-meta-block, #meta, ytd-channel-renderer");
      const name = normalizeName(nameNode?.textContent || "");
      return name.length >= 2 && byName.has(name);
    }

    function clearMarks() {
      document.querySelectorAll('a[' + MARKER + '="1"]').forEach(link => {
        link.removeAttribute(MARKER);
      });
    }

    function processLink(link, pageRoot) {
      if (!link?.isConnected || !pageRoot.contains(link)) return;
      if (link.closest("ytd-guide-renderer, #guide, #sections, ytd-mini-guide-renderer, #masthead")) return;
      const matched = link.matches('a[href*="/channel/"], a[href*="/@"]') && isSubscribed(link);
      if (matched) link.setAttribute(MARKER, "1");
      else if (link.hasAttribute(MARKER)) link.removeAttribute(MARKER);
    }

    function scanPage() {
      scanTimer = null;
      if (!enabled) return;
      collectSubscriptions();
      const pageRoot = document.querySelector("#page-manager") || document.body;
      if (!pageRoot) return;
      for (const link of pageRoot.querySelectorAll('a[href*="/channel/"], a[href*="/@"]')) {
        processLink(link, pageRoot);
      }
    }

    function processMutationNode(node) {
      if (!enabled || !(node instanceof Element)) return;
      const rendererSelector = "ytd-channel-renderer, ytd-grid-channel-renderer";
      if (location.pathname.startsWith("/feed/channels")) {
        const renderer = node.matches(rendererSelector) ? node : node.closest(rendererSelector);
        if (renderer) {
          const record = recordFromRenderer(renderer);
          if (record && mergeRecord(record)) void saveRecords();
        }
      }

      const pageRoot = document.querySelector("#page-manager") || document.body;
      const linkSelector = 'a[data-ytmh-subscribed], a[href*="/channel/"], a[href*="/@"]';
      const link = node.matches(linkSelector) ? node : node.closest(linkSelector);
      if (link) processLink(link, pageRoot);
    }

    function scheduleScan() {
      if (!enabled || scanTimer) return;
      scanTimer = setTimeout(scanPage, 180);
    }

    function injectStyle() {
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent =
        'a[' + MARKER + '="1"] { color:#d93025 !important; background:rgba(217,48,37,.18) !important; box-shadow:inset 0 -2px 0 #d93025; outline:1px solid rgba(217,48,37,.55); outline-offset:1px; border-radius:4px; font-weight:600 !important; }' +
        'a[' + MARKER + '="1"]:hover { background:rgba(217,48,37,.28) !important; }';
      (document.head || document.documentElement).append(style);
    }

    function observe() {
      unsubscribeMutations?.();
      unsubscribeMutations = null;
      root = document.querySelector("#page-manager") || document.body;
      if (!root) return;
      unsubscribeMutations = globalThis.YTMH.DOMMutationBus.subscribe({
        root,
        selector: 'ytd-channel-renderer, ytd-grid-channel-renderer, a[data-ytmh-subscribed], a[href*="/channel/"], a[href*="/@"]',
        attributes: ["href", "channel-id", "data-channel-id"],
        deep: true,
        callback: ({ node }) => processMutationNode(node)
      });
    }

    function onNavigate() {
      if (!enabled) return;
      clearMarks();
      observe();
      scheduleScan();
    }

    let latestRead = null;
    function requestRead() {
      latestRead?.supersede();
      let supersede;
      const superseded = new Promise(resolve => { supersede = () => resolve(null); });
      const read = {
        supersede, superseded,
        result: loadRecords().then(ok => ({ ok }), error => ({ error }))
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
        if (!records.size) {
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
      // The SPA may replace its page manager after firing navigation events.
      // Keep a lightweight root-arrival listener separate from card mutations.
      if (document.documentElement) unsubscribeRoots = globalThis.YTMH.DOMMutationBus.subscribe({
        root: document.documentElement, selector: "#page-manager",
        deep: true, includeAncestors: false,
        callback: () => {
          if (!enabled || (document.querySelector("#page-manager") || document.body) === root) return;
          clearMarks();
          observe();
          scheduleScan();
        }
      });
      observe();
      navigationHandler = onNavigate;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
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
      unsubscribeMutations?.();
      unsubscribeMutations = null;
      root = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      if (scanTimer) clearTimeout(scanTimer);
      scanTimer = null;
      clearMarks();
      document.getElementById(STYLE_ID)?.remove();
    }

    return {
      id: "subscribed-channel-highlighter",
      storageKeys: [STORAGE_KEY],
      label: "Abone Olduğun Kanalları Belirginleştir",
      category: "Abonelikler",
      isNew: false,
      description: "Abone olduğunuz kanalların adlarını kırmızıyla belirginleştirir.",
      details: "Abonelik listen tamamlandıktan sonra abone olduğun kanalların adlarını kırmızıyla belirginleştirir. Böylece video listelerinde hangi kanallara abone olduğunu daha kolay ayırt edebilirsin.",
      defaultEnabled: false,
      requiresModule: "subscriptions-settings",
      canEnable: () => globalThis.YTMH_SUBSCRIPTIONS_ENABLED === true && globalThis.YTMH_SUBSCRIPTIONS_READY === true,
      disabledReason: "Önce Abonelik Ayarları bölümünü etkinleştirip abonelik listesini tamamlayın.",
      start,
      stop
    };
  }

  globalThis.YTMH.createSubscribedChannelModule = createSubscribedChannelModule;
})();
