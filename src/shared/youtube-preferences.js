(() => {
  "use strict";
  const ownershipKeys = ["preference.youtube.language.lifecycle", "preference.youtube.region.lifecycle"];
  const urlSnapshots = new Map();
  let reloadTimer = null;
  function scheduleReload() {
    if (reloadTimer !== null) clearTimeout(reloadTimer);
    const target = location.href;
    // The manager may apply both preferences during one boot/import. URL edits
    // are immediate and merge; use one delayed reload after the last edit.
    reloadTimer = setTimeout(() => {
      reloadTimer = null;
      if (location.href === target) location.reload();
    }, 120);
  }

  function readPref() {
    const values = document.cookie.split(/;\s*/).filter(part => part.startsWith("PREF="));
    // Never guess which of two overlapping cookies the site is using.
    if (values.length > 1) throw new Error("Birden fazla YouTube PREF çerezi bulundu; tercih değiştirilmedi.");
    const tokens = (values[0]?.slice(5) || "").split("&").filter(Boolean);
    const keyOf = token => token.split("=", 1)[0];
    return { tokens, keyOf, get(field) {
      const matches = tokens.filter(token => keyOf(token) === field);
      if (matches.length > 1) throw new Error("YouTube PREF tercih alanı birden fazla kez bulundu.");
      const token = matches[0];
      if (token === undefined) return undefined;
      const split = token.indexOf("=");
      return split < 0 ? "" : token.slice(split + 1);
    }};
  }

  function writePref(field, value) {
    const prefs = readPref();
    const current = prefs.get(field) ?? null;
    if (current === value) return false;
    // Copy unrelated tokens byte-for-byte, including duplicate fields or
    // opaque values. Only the selected field is replaced/removed.
    const tokens = prefs.tokens.flatMap(token => prefs.keyOf(token) !== field
      ? [token] : value === null ? [] : [field + "=" + value]);
    if (current === null && value !== null) tokens.push(field + "=" + value);
    document.cookie = "PREF=" + tokens.join("&") +
      "; domain=.youtube.com; path=/; max-age=" + (tokens.length ? "31536000" : "0") + "; SameSite=Lax; Secure";
    if ((readPref().get(field) ?? null) !== value) throw new Error("YouTube tercih çerezi doğrulanamadı.");
    return true;
  }

  function currentSnapshot(field) {
    const key = "ytmh.preference.url." + field;
    try {
      const data = JSON.parse(sessionStorage.getItem(key) || "null");
      if (data && typeof data.applied === "string" && (data.previous === null || typeof data.previous === "string")) return data;
    } catch {}
    return urlSnapshots.get(field) || null;
  }

  function saveSnapshot(field, data) {
    const key = "ytmh.preference.url." + field;
    if (data) urlSnapshots.set(field, data);
    else urlSnapshots.delete(field);
    try {
      if (data) sessionStorage.setItem(key, JSON.stringify(data));
      else sessionStorage.removeItem(key);
    } catch {}
  }

  function setUrl(field, value) {
    const url = new URL(location.href);
    const current = url.searchParams.get(field);
    if (current === value) return false;
    const existing = currentSnapshot(field);
    const previous = existing && existing.applied === current ? existing.previous : current;
    url.searchParams.set(field, value);
    history.replaceState(history.state, "", url.href);
    saveSnapshot(field, { previous, applied: value });
    return true;
  }

  function restoreUrl(field, manualCookieChange = false) {
    const snapshot = currentSnapshot(field);
    if (!snapshot) return false;
    const url = new URL(location.href);
    if (url.searchParams.get(field) !== snapshot.applied) {
      saveSnapshot(field, null);
      return false;
    }
    const remove = manualCookieChange || snapshot.remove === true || snapshot.previous === null;
    if (remove) url.searchParams.delete(field);
    else url.searchParams.set(field, snapshot.previous);
    if (url.href === location.href) { saveSnapshot(field, null); return false; }
    // Import may already have queued a reload of the old URL. Keep the
    // rollback marker until a subsequent boot confirms it is no longer applied.
    saveSnapshot(field, { ...snapshot, remove });
    history.replaceState(history.state, "", url.href);
    return true;
  }

  // The Web Locks API serializes the read/modify/write in normal same-origin
  // tabs. Older engines fall back to a synchronous cookie merge.
  const withLock = operation => navigator.locks?.request
    ? navigator.locks.request("ytmh-youtube-pref-cookie", operation)
    : operation();

  function createController(storage, field, storageKey, choices) {
    let active = false;
    const ownerKey = storageKey + ".lifecycle";
    const valid = value => choices.includes(value);
    const safePrevious = value => value === null || (typeof value === "string" && value.length <= 256 && !/[;&\x00-\x1f\x7f]/.test(value));
    const getOwner = async () => {
      const owner = await storage.get(ownerKey, null);
      return owner && valid(owner.applied) && safePrevious(owner.previous) ? owner : null;
    };
    async function apply(value, explicit = false, synchronizeUrl = false) {
      if (!valid(value)) return;
      await withLock(async () => {
        if (!active) return;
        const owner = await getOwner();
        const current = readPref().get(field) ?? null;
        // Already applied on reload/another tab. A later manual YouTube cookie
        // change belongs to the user; only an explicit extension choice may
        // acquire it again.
        if (owner?.applied === value && !explicit) {
          if (current !== owner.applied) {
            if (restoreUrl(field, true)) scheduleReload();
          } else if (synchronizeUrl && setUrl(field, value)) scheduleReload();
          return;
        }
        const previous = owner && current === owner.applied ? owner.previous : current;
        if (!safePrevious(previous)) throw new Error("Mevcut YouTube tercihi güvenle saklanamadı.");
        // The read and cookie write are synchronous, with no storage await in
        // between that could overwrite a newer choice made by the page.
        const urlBefore = location.href;
        const changed = writePref(field, value);
        try { await storage.set(ownerKey, { previous, applied: value }); }
        catch (error) {
          if (changed && (readPref().get(field) ?? null) === value) writePref(field, current);
          throw error;
        }
        const stillOwned = (readPref().get(field) ?? null) === value;
        const urlChanged = stillOwned && location.href === urlBefore ? setUrl(field, value) :
          !stillOwned ? restoreUrl(field, true) : false;
        if ((stillOwned && changed && location.href === urlBefore) || urlChanged) scheduleReload();
      });
    }
    return {
      async start(value, synchronizeUrl = false) {
        active = true;
        try { await apply(value, false, synchronizeUrl); }
        catch (error) { active = false; throw error; }
      },
      async stop() {
        const wasActive = active;
        active = false;
        try {
          await withLock(async () => {
            const owner = await getOwner();
            let changed = false;
            const manualCookieChange = owner && (readPref().get(field) ?? null) !== owner.applied;
            if (owner && !manualCookieChange) changed = writePref(field, owner.previous);
            // A stale extension-owned URL parameter must not override a later
            // native cookie selection after the reload.
            const urlChanged = restoreUrl(field, Boolean(manualCookieChange));
            if (owner) await storage.set(ownerKey, null);
            if (changed || urlChanged) scheduleReload();
          });
        } catch (error) { active = wasActive; throw error; }
      },
      async select(value) {
        if (active) await apply(value, true);
      }
    };
  }

  globalThis.YTMH.createYouTubePreferenceController = createController;
  globalThis.YTMH.youtubePreferenceOwnershipKeys = Object.freeze(ownershipKeys);
})();
