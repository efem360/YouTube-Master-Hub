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
    get, set,
    apiKey: Object.freeze({ get: getApiKey, set: setApiKey, clear: clearApiKey })
  });
})();
