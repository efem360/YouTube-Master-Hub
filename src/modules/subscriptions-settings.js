(() => {
  "use strict";

  const STORAGE_KEY = "subscriptions.records";
  const CHANNEL_ID = /^UC[a-zA-Z0-9_-]{22}$/;

  function createSubscriptionsSettingsModule(storage) {
    let records = new Map();
    let enabled = false;
    let running = false;
    let cancelled = false;
    let discardScan = false;
    let badge = null;
    let navigationHandler = null;
    let pendingTimer = null;
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    function publishState() {
      globalThis.YTMH_SUBSCRIPTIONS_ENABLED = enabled;
      globalThis.YTMH_SUBSCRIPTIONS_READY = enabled && records.size > 0;
      document.dispatchEvent(new CustomEvent("ytmh-subscriptions-state", {
        detail: { enabled, ready: enabled && records.size > 0, count: records.size }
      }));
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

    async function loadRecords(preserveDiscovered = false) {
      const saved = await storage.get(STORAGE_KEY, []);
      if (preserveDiscovered && discardScan) return;
      if (!preserveDiscovered) records.clear();
      if (Array.isArray(saved)) for (const item of saved) {
        if (!item || typeof item !== "object") continue;
        const id = typeof item.id === "string" && CHANNEL_ID.test(item.id) ? item.id : "";
        const handle = typeof item.handle === "string" && /^\/@[^/]+$/.test(item.handle) ? item.handle.toLowerCase() : "";
        if (!id && !handle) continue;
        const existing = preserveDiscovered ? Array.from(records.entries()).find(([, value]) =>
          (id && value.id === id) || (handle && value.handle === handle && (!id || !value.id))) : null;
        const previous = existing?.[1];
        const incomingTime = Number(item.updatedAt) || 0;
        const incomingName = typeof item.name === "string" ? item.name.slice(0, 160) : "";
        const merged = {
          id: id || previous?.id || "",
          handle: handle || previous?.handle || "",
          name: previous && previous.updatedAt > incomingTime ? previous.name || incomingName : incomingName || previous?.name || "",
          updatedAt: Math.max(incomingTime, previous?.updatedAt || 0)
        };
        const key = merged.id || merged.handle;
        if (existing && existing[0] !== key) records.delete(existing[0]);
        records.set(key, merged);
      }
      publishState();
    }

    function extractRecord(renderer) {
      const link = renderer.querySelector('a#main-link[href], a.channel-link[href], a[href*="/channel/"], a[href*="/@"]');
      const identity = parseIdentity(link?.getAttribute("href"));
      if (!identity) return null;
      const nameNode = renderer.querySelector("ytd-channel-name #text, #channel-title #text, .yt-lockup-metadata-view-model__title, ytd-channel-name");
      return { ...identity, name: (nameNode?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 160), updatedAt: Date.now() };
    }

    function collectRendered() {
      if (!location.pathname.startsWith("/feed/channels")) return 0;
      let added = 0;
      for (const renderer of document.querySelectorAll("ytd-channel-renderer, ytd-grid-channel-renderer")) {
        const item = extractRecord(renderer);
        if (!item) continue;
        const old = Array.from(records.values()).find(value =>
          (item.id && value.id === item.id) || (item.handle && value.handle === item.handle)
        );
        const merged = {
          id: item.id || old?.id || "",
          handle: item.handle || old?.handle || "",
          name: item.name || old?.name || "",
          updatedAt: Date.now()
        };
        const key = merged.id || merged.handle;
        if (!key) continue;
        const before = records.get(key);
        if (!before || before.id !== merged.id || before.handle !== merged.handle || before.name !== merged.name) {
          if (old && old !== before) for (const [oldKey, value] of records) if (value === old) records.delete(oldKey);
          records.set(key, merged);
          added++;
        }
      }
      return added;
    }

    async function saveRecords() {
      // Another tab may have saved discoveries since the latest notification.
      // Never throw away channels already seen during this incomplete scan.
      await loadRecords(true);
      if (discardScan) return;
      await storage.set(STORAGE_KEY, Array.from(records.values()));
      publishState();
      document.dispatchEvent(new CustomEvent("ytmh-subscriptions-updated", { detail: { count: records.size } }));
    }

    function showBadge(message) {
      if (!badge?.isConnected) {
        badge = document.createElement("div");
        badge.id = "ytmh-subscriptions-settings-status";
        badge.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:2147483000;padding:9px 12px;border:1px solid #536b9a;border-radius:9px;background:#101626;color:#edf2ff;font:12px/1.4 Arial,sans-serif;box-shadow:0 4px 18px #0008;pointer-events:none;";
        (document.body || document.documentElement).append(badge);
      }
      badge.textContent = message;
    }

    async function runFullScan() {
      if (!enabled || running) return;
      if (!location.pathname.startsWith("/feed/channels")) {
        await storage.set("subscriptions.autoSyncPending", true);
        location.assign("/feed/channels");
        return;
      }
      running = true;
      cancelled = false;
      discardScan = false;
      const initialScrollY = window.scrollY;
      window.scrollTo(0, 0);
      showBadge("Abonelikler taranıyor… " + records.size + " kayıt");
      let previousHeight = -1;
      let stableChecks = 0;
      let ticks = 0;
      try {
        await sleep(300);
        while (!cancelled && ticks < 240 && stableChecks < 5) {
          if (!location.pathname.startsWith("/feed/channels")) {
            cancelled = true;
            break;
          }
          ticks++;
          collectRendered();
          const renderedCount = document.querySelectorAll("ytd-channel-renderer, ytd-grid-channel-renderer").length;
          const scroller = document.scrollingElement || document.documentElement || document.body;
          if (!renderedCount) {
            stableChecks = 0;
            await sleep(650);
            continue;
          }
          const height = scroller?.scrollHeight || 0;
          showBadge("Abonelikler taranıyor… " + records.size + " kanal");
          window.scrollTo(0, height);
          await sleep(650);
          if (cancelled || !location.pathname.startsWith("/feed/channels")) {
            cancelled = true;
            break;
          }
          collectRendered();
          const nextHeight = scroller?.scrollHeight || 0;
          if (nextHeight === previousHeight && nextHeight === height) stableChecks++;
          else stableChecks = 0;
          previousHeight = nextHeight;
        }
        if (!discardScan) await saveRecords();
        await storage.set("subscriptions.autoSyncPending", false);
        if (enabled) {
          showBadge(cancelled ? "Tarama durduruldu · " + records.size + " kayıt" : "Tarama tamamlandı · " + records.size + " kayıt");
          await sleep(1800);
        }
      } catch (error) {
        console.error("[YTMH] subscription scan failed:", error);
        if (enabled) {
          showBadge("Abonelik taraması başarısız: " + (error?.message || "Bilinmeyen hata"));
          await sleep(2200);
        }
      } finally {
        if (location.pathname.startsWith("/feed/channels")) window.scrollTo(0, initialScrollY);
        badge?.remove();
        badge = null;
        running = false;
        publishState();
      }
    }

    async function exportTxt() {
      if (!running) await loadRecords();
      if (!records.size) throw new Error("İndirilecek abonelik kaydı yok. Önce Tümünü Tara işlemini tamamlayın.");
      const lines = [
        "# YouTube Master Hub — Abone Kanal Listesi",
        "# Toplam kanal: " + records.size,
        "# Dışa aktarma: " + new Date().toLocaleString("tr-TR"),
        ""
      ];
      for (const item of [...records.values()].sort((a, b) => (a.name || a.handle || a.id).localeCompare(b.name || b.handle || b.id, "tr"))) {
        lines.push([item.name || "(Kanal adı yok)", item.handle, item.id].filter(Boolean).join(" | "));
      }
      const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "youtube-abone-listesi-" + new Date().toISOString().slice(0, 10) + ".txt";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    async function setSetting(key) {
      if ((key === "syncNow" || key === "cancelSync") && !enabled) throw new Error("Tarama işlemleri için önce Abonelik Ayarları bölümünü etkinleştirin.");
      if (key === "syncNow") {
        if (running) throw new Error("Abonelik taraması zaten devam ediyor.");
        await loadRecords(); await runFullScan(); return;
      }
      if (key === "cancelSync") {
        if (!running) throw new Error("Durdurulacak bir abonelik taraması yok.");
        cancelled = true; showBadge("Tarama durduruluyor…"); return;
      }
      if (key === "exportTxt") { await exportTxt(); return; }
      if (key === "openSubscriptions") { location.assign("/feed/channels"); return; }
      throw new Error("Bilinmeyen abonelik ayarı.");
    }

    async function start() {
      enabled = true;
      globalThis.YTMH_SUBSCRIPTIONS_ENABLED = true;
      await loadRecords();
      navigationHandler = async () => {
        if (!location.pathname.startsWith("/feed/channels")) {
          if (running) cancelled = true;
          return;
        }
        if (await storage.get("subscriptions.autoSyncPending", false)) {
          await storage.set("subscriptions.autoSyncPending", false);
          void runFullScan();
        }
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      if (await storage.get("subscriptions.autoSyncPending", false) && location.pathname.startsWith("/feed/channels")) {
        await storage.set("subscriptions.autoSyncPending", false);
        pendingTimer = setTimeout(() => { pendingTimer = null; void runFullScan(); }, 500);
      }
      publishState();
    }

    async function stop() {
      enabled = false;
      cancelled = true;
      await storage.set("subscriptions.autoSyncPending", false);
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      if (pendingTimer) clearTimeout(pendingTimer);
      pendingTimer = null;
      badge?.remove();
      badge = null;
      publishState();
    }

    return {
      id: "subscriptions-settings",
      storageKeys: [STORAGE_KEY],
      onStorageChange: async changes => {
        if (!enabled || !changes?.[STORAGE_KEY]) return;
        const incoming = changes[STORAGE_KEY].newValue;
        // An explicit clear/import of an empty list is not an incomplete scan.
        // Stop this scan and do not resurrect its discarded discoveries.
        if (running && Array.isArray(incoming) && incoming.length === 0) {
          discardScan = true;
          cancelled = true;
          records.clear();
        } else await loadRecords(running && !discardScan);
        publishState();
        document.dispatchEvent(new CustomEvent("ytmh-subscriptions-updated", { detail: { count: records.size } }));
      },
      label: "Abonelik Ayarları",
      highlightedInVersion: "0.1.0-dev.40",
      category: "Abonelikler",
      introducedInVersion: "0.1.0-dev.17",
      description: "Abonelik listenizi toplayın, yönetin ve TXT olarak dışa aktarın.",
      details: "Abone olduğun kanalların listesini yönetebilirsin. Eksik kanalları tamamlamak için Tümünü Tara'ya bas, istersen işlemi durdur, listeyi metin dosyası olarak indir veya YouTube Abonelikler sayfasını aç. Daha önce kaydedilen kanallar eksik tarama nedeniyle silinmez.",
      defaultEnabled: false,
      settings: [
        { key: "syncNow", type: "action", label: "Abonelik listesini tamamla", buttonLabel: "Tümünü Tara", successMessage: "Tarama başlatıldı veya tamamlandı." },
        { key: "cancelSync", type: "action", label: "Devam eden tarama", buttonLabel: "Durdur", successMessage: "Tarama durdurma isteği gönderildi." },
        { key: "exportTxt", type: "action", label: "Abone listesi indir", buttonLabel: "TXT İndir", successMessage: "Abone listesi TXT olarak indirildi." },
        { key: "openSubscriptions", type: "action", label: "Abonelikler sayfası", buttonLabel: "Abonelikler sayfasını aç", successMessage: "Abonelikler sayfası açılıyor." }
      ],
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createSubscriptionsSettingsModule = createSubscriptionsSettingsModule;
})();
