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
    let observer = null;
    let navigationHandler = null;
    let scanTimer = null;
    let enabled = false;
    let root = null;
    let lastSaved = "";
    let syncCancelled = false;
    let syncRunning = false;
    let syncBadge = null;
    let subscriptionsUpdatedHandler = null;
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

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
      const idMatch = path.match(/^\/channel\/(UC[a-zA-Z0-9_-]{22})\/?$/);
      const handleMatch = path.match(/^\/@([^/]+)\/?$/);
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
      const saved = await storage.get(STORAGE_KEY, []);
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
      if (identity && ((identity.id && byId.has(identity.id)) ||
        (identity.handle && byHandle.has(identity.handle)))) return true;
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

    function scanPage() {
      scanTimer = null;
      if (!enabled) return;
      collectSubscriptions();
      const pageRoot = document.querySelector("#page-manager") || document.body;
      if (!pageRoot) return;
      const links = pageRoot.querySelectorAll('a[href*="/channel/"], a[href*="/@"]');
      for (const link of links) {
        if (!link.isConnected) continue;
        if (link.closest("ytd-guide-renderer, #guide, #sections, ytd-mini-guide-renderer, #masthead")) continue;
        const matched = isSubscribed(link);
        if (matched) link.setAttribute(MARKER, "1");
        else if (link.hasAttribute(MARKER)) link.removeAttribute(MARKER);
      }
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
      observer?.disconnect();
      root = document.querySelector("#page-manager") || document.body;
      if (!root) return;
      observer = new MutationObserver(scheduleScan);
      observer.observe(root, { childList: true, subtree: true });
    }

    function onNavigate() {
      if (!enabled) return;
      clearMarks();
      observe();
      scheduleScan();
    }

    function showSyncBadge(text) {
      if (!syncBadge?.isConnected) {
        syncBadge = document.createElement("div");
        syncBadge.id = "ytmh-subscription-sync-status";
        syncBadge.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:2147483000;padding:9px 12px;border:1px solid #536b9a;border-radius:9px;background:#101626;color:#edf2ff;font:12px/1.4 Arial,sans-serif;box-shadow:0 4px 18px #0008;pointer-events:none;";
        (document.body || document.documentElement).append(syncBadge);
      }
      syncBadge.textContent = text;
    }

    async function runFullDomSync() {
      if (syncRunning) return;
      await loadRecords();
      if (!location.pathname.startsWith("/feed/channels")) {
        await storage.set("subscriptions.autoSyncPending", true);
        location.assign("/feed/channels");
        return;
      }
      syncRunning = true;
      syncCancelled = false;
      showSyncBadge("Abonelikler taranıyor… " + records.size + " kanal");
      let previousHeight = -1;
      let stableChecks = 0;
      let ticks = 0;
      try {
        while (!syncCancelled && ticks < 160 && stableChecks < 5) {
          ticks++;
          collectSubscriptions();
          const renderedCount = document.querySelectorAll("ytd-channel-renderer, ytd-grid-channel-renderer").length;
          if (renderedCount === 0) {
            stableChecks = 0;
            await sleep(650);
            continue;
          }
          const scroller = document.scrollingElement || document.documentElement || document.body;
          const height = scroller?.scrollHeight || 0;
          const count = records.size;
          showSyncBadge("Abonelikler taranıyor… " + count + " kanal");
          window.scrollTo(0, height);
          await sleep(650);
          collectSubscriptions();
          const nextHeight = scroller?.scrollHeight || 0;
          if (nextHeight === previousHeight && nextHeight === height) stableChecks++;
          else stableChecks = 0;
          previousHeight = nextHeight;
        }
        lastSaved = "";
        await saveRecords();
        await storage.set("subscriptions.autoSyncPending", false);
        document.dispatchEvent(new CustomEvent("ytmh-subscriptions-updated", { detail: { count: records.size } }));
        showSyncBadge(syncCancelled ? "Abonelik taraması durduruldu · " + records.size + " kayıt" :
          "Abonelik taraması tamamlandı · " + records.size + " kayıt");
        await sleep(2200);
      } catch (error) {
        console.error("[YTMH] abonelik taraması başarısız:", error);
        showSyncBadge("Abonelik taraması başarısız");
        await storage.set("subscriptions.autoSyncPending", false);
      } finally {
        window.scrollTo(0, 0);
        syncBadge?.remove();
        syncBadge = null;
        syncRunning = false;
      }
    }

    async function loadSettings() {
      const pending = await storage.get("subscriptions.autoSyncPending", false);
      if (pending && location.pathname.startsWith("/feed/channels")) {
        setTimeout(() => { void runFullDomSync(); }, 700);
      }
    }

    async function setSetting(key) {
      if (key === "syncNow") {
        await runFullDomSync();
        return;
      }
      if (key === "cancelSync") {
        syncCancelled = true;
        return;
      }
      throw new Error("Bilinmeyen abonelik ayarı.");
    }

    async function start() {
      if (enabled) return;
      enabled = true;
      await loadRecords();
      injectStyle();
      observe();
      navigationHandler = onNavigate;
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      subscriptionsUpdatedHandler = async () => {
        await loadRecords();
        scheduleScan();
      };
      document.addEventListener("ytmh-subscriptions-updated", subscriptionsUpdatedHandler);
      scheduleScan();
    }

    async function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      root = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      if (subscriptionsUpdatedHandler) document.removeEventListener("ytmh-subscriptions-updated", subscriptionsUpdatedHandler);
      subscriptionsUpdatedHandler = null;
      if (scanTimer) clearTimeout(scanTimer);
      scanTimer = null;
      clearMarks();
      document.getElementById(STYLE_ID)?.remove();
      syncCancelled = true;
      syncBadge?.remove();
      syncBadge = null;
    }

    return {
      id: "subscribed-channel-highlighter",
      label: "Abone Kanal Vurgulayıcı",
      category: "Abonelikler",
      isNew: false,
      description: "Abone olduğunuz kanalların adlarını kırmızıyla belirginleştirir.",
      details: "Abonelikler sayfasındaki kanalları kaydeder, ID/handle ve normalize edilmiş kanal adıyla eşleştirir. Ayarlardaki Tümünü Tara işlemi abonelik listesini otomatik kaydırarak yüklenen tüm kanalları toplar; eski kayıtları eksik yükleme nedeniyle silmez.",
      defaultEnabled: false,
      settings: [
        { key: "syncNow", type: "action", label: "Abonelik listesini tamamla", buttonLabel: "Tümünü Tara", successMessage: "Abonelik taraması başlatıldı veya tamamlandı." },
        { key: "cancelSync", type: "action", label: "Devam eden tarama", buttonLabel: "Durdur", successMessage: "Abonelik taraması durduruldu." }
      ],
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createSubscribedChannelModule = createSubscribedChannelModule;
})();
