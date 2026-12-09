(() => {
  "use strict";

  const LOCAL_KEY = "serviceIdentity.localUserId";
  const PUBLIC_KEY = "serviceIdentity.publicUserId";
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const VALID_LOCAL = /^[A-Za-z0-9]{36,128}$/;
  const VALID_PUBLIC = /^[a-f0-9]{64}$/;
  let localPromise = null;
  let publicPromise = null;
  let cachedLocalValue = null;

  function generateLocalId() {
    const values = new Uint32Array(36);
    crypto.getRandomValues(values);
    let result = "";
    for (const value of values) result += ALPHABET[value % ALPHABET.length];
    return result;
  }

  async function getLocal(storage) {
    if (localPromise) return localPromise;
    localPromise = (async () => {
      let value = await storage.get(LOCAL_KEY, "");
      if (typeof value !== "string" || !VALID_LOCAL.test(value)) {
        value = generateLocalId();
        await storage.set(LOCAL_KEY, value);
      }
      cachedLocalValue = value;
      return value;
    })();
    try { return await localPromise; }
    catch (error) { localPromise = null; throw error; }
  }

  async function getPublic(storage) {
    if (publicPromise) return publicPromise;
    publicPromise = (async () => {
      const local = await getLocal(storage);
      const cached = await storage.get(PUBLIC_KEY, null);
      if (cached && cached.local === local && VALID_PUBLIC.test(cached.value || "")) return cached.value;
      const api = globalThis.browser || globalThis.chrome;
      const response = await api?.runtime?.sendMessage?.({
        type: "YTMH_SERVICE_IDENTITY_HASH",
        localUserId: local
      });
      const value = response?.ok === true ? response.publicUserId : "";
      if (!VALID_PUBLIC.test(value)) throw new Error(response?.error || "Public User ID hesaplanamadı.");
      await storage.set(PUBLIC_KEY, { local, value });
      return value;
    })();
    try { return await publicPromise; }
    catch (error) { publicPromise = null; throw error; }
  }

  async function setLocal(storage, value) {
    const normalized = String(value || "").trim();
    if (!VALID_LOCAL.test(normalized)) {
      throw new Error("Yerel kimlik 36-128 karakter uzunluğunda, yalnızca harf ve rakamlardan oluşmalıdır.");
    }
    await storage.set(LOCAL_KEY, normalized);
    await storage.set(PUBLIC_KEY, null);
    cachedLocalValue = normalized;
    localPromise = Promise.resolve(normalized);
    publicPromise = null;
    return await getPublic(storage);
  }

  async function regenerate(storage) {
    const value = generateLocalId();
    return await setLocal(storage, value);
  }

  const extensionApi = globalThis.browser || globalThis.chrome;
  extensionApi?.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes[LOCAL_KEY] && changes[LOCAL_KEY].newValue !== cachedLocalValue) {
      cachedLocalValue = null;
      localPromise = null;
      publicPromise = null;
    } else if (changes[PUBLIC_KEY] && changes[PUBLIC_KEY].newValue?.local !== cachedLocalValue) {
      publicPromise = null;
    }
  });

  globalThis.YTMH.serviceIdentity = Object.freeze({
    getLocal,
    getPublic,
    setLocal,
    regenerate,
    keys: Object.freeze({ local: LOCAL_KEY, public: PUBLIC_KEY })
  });
})();