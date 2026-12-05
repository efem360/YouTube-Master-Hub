(() => {
  "use strict";
  const api = globalThis.browser || globalThis.chrome;
  const area = api?.storage?.local;

  async function get(key, fallback) {
    if (!area) return fallback;
    try {
      const values = await area.get(key);
      return values && Object.prototype.hasOwnProperty.call(values, key)
        ? values[key]
        : fallback;
    } catch (error) {
      console.error("[YTMH] storage read failed:", key, error);
      return fallback;
    }
  }

  async function set(key, value) {
    if (!area) throw new Error("Extension storage API is unavailable.");
    await area.set({ [key]: value });
  }


  async function getAll() {
    if (!area) return {};
    try { return await area.get(null); }
    catch (error) {
      console.error("[YTMH] storage export read failed:", error);
      throw error;
    }
  }

  async function replaceAll(values) {
    if (!area) throw new Error("Extension storage API is unavailable.");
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
    const current = await area.get(null);
    await area.set(clean);
    const obsolete = Object.keys(current || {}).filter(key => !Object.prototype.hasOwnProperty.call(clean, key));
    if (obsolete.length) await area.remove(obsolete);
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
    if (!area) throw new Error("Extension storage API is unavailable.");
    await area.remove("settings.apiKey");
  }

  globalThis.YTMH.storage = Object.freeze({
    get, set, getAll, replaceAll,
    apiKey: Object.freeze({ get: getApiKey, set: setApiKey, clear: clearApiKey })
  });
})();
