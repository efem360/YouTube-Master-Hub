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

  globalThis.YTMH.storage = Object.freeze({ get, set });
})();
