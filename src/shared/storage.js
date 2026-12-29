(() => {
  "use strict";
  const api = globalThis.browser || globalThis.chrome;
  const area = api?.storage?.local;
  const INVALID_CONTEXT_MESSAGE = "Eklenti güncellendi veya yeniden yüklendi. Panel iletişimini yeniden kurmak için YouTube sekmesini yenileyin.";
  let contextInvalidated = false;

  function normalizeError(error) {
    if (/extension context invalidated|context invalidated/i.test(String(error?.message || error || ""))) {
      contextInvalidated = true;
      return new Error(INVALID_CONTEXT_MESSAGE);
    }
    return error;
  }

  function ensureContext() {
    if (contextInvalidated) throw new Error(INVALID_CONTEXT_MESSAGE);
    if (!area) throw new Error("Extension storage API is unavailable.");
  }

  async function get(key, fallback) {
    if (!area || contextInvalidated) return fallback;
    try {
      const values = await area.get(key);
      return values && Object.prototype.hasOwnProperty.call(values, key)
        ? values[key]
        : fallback;
    } catch (error) {
      const normalized = normalizeError(error);
      if (normalized.message !== INVALID_CONTEXT_MESSAGE) console.error("[YTMH] storage read failed:", key, normalized);
      return fallback;
    }
  }

  async function set(key, value) {
    ensureContext();
    try { await area.set({ [key]: value }); }
    catch (error) { throw normalizeError(error); }
  }


  async function getAll() {
    if (!area) return {};
    if (contextInvalidated) throw new Error(INVALID_CONTEXT_MESSAGE);
    try { return await area.get(null); }
    catch (error) {
      const normalized = normalizeError(error);
      if (normalized.message !== INVALID_CONTEXT_MESSAGE) console.error("[YTMH] storage export read failed:", normalized);
      throw normalized;
    }
  }

  async function replaceAll(values) {
    ensureContext();
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      throw new TypeError("Ayar dosyası geçerli bir nesne içermelidir.");
    }
    const entries = Object.entries(values);
    if (entries.length > 10000) throw new Error("Ayar dosyası çok fazla kayıt içeriyor.");
    const clean = Object.create(null);
    for (const [key, value] of entries) {
      if (!key || key === "__proto__" || key === "constructor" || key.length > 512) {
        throw new Error("Ayar dosyasında geçersiz bir anahtar bulundu.");
      }
      clean[key] = value;
    }
    try {
      const current = (await area.get(null)) || {};
      await area.set(clean);
      const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
      const obsolete = Object.keys(current).filter(key => !has(clean, key));
      try {
        if (obsolete.length) await area.remove(obsolete);
      } catch (error) {
        // Browser storage has no multi-operation transaction. Restore only keys
        // still holding this import's values; preserve other tabs' later changes.
        // If a removal partially succeeded, restore the missing old keys too.
        try {
          const latest = (await area.get(null)) || {};
          const restore = Object.create(null);
          const discard = [];
          for (const key of Object.keys(clean)) {
            if (!has(latest, key) || JSON.stringify(latest[key]) !== JSON.stringify(clean[key])) continue;
            if (has(current, key)) restore[key] = current[key];
            else discard.push(key);
          }
          for (const key of obsolete) {
            if (!has(latest, key)) restore[key] = current[key];
          }
          if (Object.keys(restore).length) await area.set(restore);
          if (discard.length) await area.remove(discard);
        } catch (rollbackError) {
          const normalized = normalizeError(rollbackError);
          throw new Error("Ayarlar içe aktarılamadı ve önceki ayarların tamamı geri alınamadı. Ayarları kontrol edin. " + String(normalized?.message || normalized));
        }
        throw error;
      }
    } catch (error) { throw normalizeError(error); }
  }

  async function getApiKey() {
    return await get("settings.apiKey", "");
  }

  async function setApiKey(value) {
    if (typeof value !== "string") throw new TypeError("API anahtarı metin olmalıdır.");
    const normalized = value.trim();
    if (!normalized) throw new Error("API anahtarı boş olamaz.");
    if (normalized.length > 4096) throw new Error("API anahtarı 4096 karakterden uzun olamaz.");
    await set("settings.apiKey", normalized);
  }

  async function clearApiKey() {
    ensureContext();
    try { await area.remove("settings.apiKey"); }
    catch (error) { throw normalizeError(error); }
  }

  globalThis.YTMH.storage = Object.freeze({
    get, set, getAll, replaceAll,
    apiKey: Object.freeze({ get: getApiKey, set: setApiKey, clear: clearApiKey })
  });
})();
