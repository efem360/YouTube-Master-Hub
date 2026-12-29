(() => {
  "use strict";

  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const VALID_LOCAL = /^[A-Za-z0-9]{36}$/;
  const VALID_PUBLIC = /^[a-f0-9]{64}$/;
  const SERVICES = Object.freeze({
    sponsorBlock: Object.freeze({
      local: "identity.sponsorBlock.localUserId",
      public: "identity.sponsorBlock.publicUserId"
    }),
    deArrow: Object.freeze({
      local: "identity.deArrow.localUserId",
      public: "identity.deArrow.publicUserId"
    })
  });
  const localPromises = new Map();
  const publicPromises = new Map();
  const cachedLocalValues = new Map();

  function getService(service) {
    const config = SERVICES[service];
    if (!config) throw new Error("Bilinmeyen kimlik servisi.");
    return config;
  }

  function generateLocalId() {
    const values = new Uint32Array(36);
    crypto.getRandomValues(values);
    let result = "";
    for (const value of values) result += ALPHABET[value % ALPHABET.length];
    return result;
  }

  async function requestLocal(service, operation, localUserId) {
    const api = globalThis.browser || globalThis.chrome;
    const response = await api?.runtime?.sendMessage?.({
      type: "YTMH_SERVICE_IDENTITY_LOCAL", service, operation, localUserId
    });
    if (response?.ok !== true || !VALID_LOCAL.test(response.localUserId || "")) {
      throw new Error(response?.error || "Yerel kimlik kaydedilemedi.");
    }
    return response.localUserId;
  }

  async function getLocal(storage, service) {
    const config = getService(service);
    if (localPromises.has(service)) return localPromises.get(service);
    const promise = (async () => {
      let value = await storage.get(config.local, "");
      if (typeof value !== "string" || !VALID_LOCAL.test(value)) {
        value = await requestLocal(service, "get");
      }
      cachedLocalValues.set(service, value);
      return value;
    })();
    localPromises.set(service, promise);
    try { return await promise; }
    catch (error) { localPromises.delete(service); throw error; }
  }

  async function getPublic(storage, service) {
    const config = getService(service);
    if (publicPromises.has(service)) return publicPromises.get(service);
    const promise = (async () => {
      const local = await getLocal(storage, service);
      const cached = await storage.get(config.public, null);
      if (cached && cached.local === local && VALID_PUBLIC.test(cached.value || "")) return cached.value;
      const api = globalThis.browser || globalThis.chrome;
      const response = await api?.runtime?.sendMessage?.({
        type: "YTMH_SERVICE_IDENTITY_HASH",
        localUserId: local
      });
      const value = response?.ok === true ? response.publicUserId : "";
      if (!VALID_PUBLIC.test(value)) throw new Error(response?.error || "Public User ID hesaplanamadı.");
      await storage.set(config.public, { local, value });
      return value;
    })();
    publicPromises.set(service, promise);
    try { return await promise; }
    catch (error) { publicPromises.delete(service); throw error; }
  }

  async function setLocal(storage, service, value) {
    const config = getService(service);
    const normalized = String(value || "").trim();
    if (!VALID_LOCAL.test(normalized)) {
      throw new Error("Yerel kimlik tam 36 karakter olmalı ve yalnızca harf/rakam içermelidir.");
    }
    await requestLocal(service, "set", normalized);
    cachedLocalValues.set(service, normalized);
    localPromises.set(service, Promise.resolve(normalized));
    publicPromises.delete(service);
    return await getPublic(storage, service);
  }

  async function regenerate(storage, service) {
    return await setLocal(storage, service, generateLocalId());
  }

  const extensionApi = globalThis.browser || globalThis.chrome;
  extensionApi?.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    for (const [service, config] of Object.entries(SERVICES)) {
      if (changes[config.local] && changes[config.local].newValue !== cachedLocalValues.get(service)) {
        cachedLocalValues.delete(service);
        localPromises.delete(service);
        publicPromises.delete(service);
      } else if (changes[config.public] && changes[config.public].newValue?.local &&
          changes[config.public].newValue.local !== cachedLocalValues.get(service)) {
        publicPromises.delete(service);
      }
    }
  });

  globalThis.YTMH.serviceIdentity = Object.freeze({
    generateLocalId,
    getLocal,
    getPublic,
    setLocal,
    regenerate,
    services: Object.freeze(Object.keys(SERVICES))
  });
})();