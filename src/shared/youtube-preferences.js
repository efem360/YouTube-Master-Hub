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

  // Gecko Web Locks in a content script can reject access to the callback's
  // Promise (even for a synchronous callback), releasing the lock too early.
  // Use the extension-only background FIFO there, before any mutation begins.
  function withBackgroundLock(runtime, operation) {
    return new Promise((resolve, reject) => {
      let port, granted = false, disconnected = false, finished = false, pendingWrite = null, sequence = 0;
      const assertHeld = () => {
        if (disconnected) throw new Error("YouTube tercih kilidi bağlantısı kesildi.");
      };
      const requestOwner = (type, key, value) => new Promise((resolveWrite, rejectWrite) => {
        assertHeld();
        if (pendingWrite) throw new Error("YouTube tercih kaydı zaten sürüyor.");
        const id = ++sequence;
        pendingWrite = { id, resolve: resolveWrite, reject: rejectWrite };
        try { port.postMessage({ type, id, key, value }); }
        catch (error) { pendingWrite = null; rejectWrite(error); }
      });
      const persistOwner = (key, value) => requestOwner("persistOwner", key, value);
      const readOwner = key => requestOwner("readOwner", key);
      const finish = (error, value) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        try { port?.disconnect(); } catch {}
        if (error) reject(error); else resolve(value);
      };
      const timer = setTimeout(() => {
        if (!granted) finish(new Error("YouTube tercih kilidi zaman aşımına uğradı."));
      }, 15000);
      try {
        port = runtime.connect({ name: "YTMH_YOUTUBE_PREFERENCE_LOCK" });
        port.onDisconnect.addListener(() => {
          disconnected = true;
          if (pendingWrite) {
            const write = pendingWrite;
            pendingWrite = null;
            write.reject(new Error("YouTube tercih kilidi bağlantısı kesildi."));
          }
          if (!granted) finish(new Error("YouTube tercih kilidi kullanılamadı."));
        });
        port.onMessage.addListener(message => {
          if (finished) return;
          if (message?.type === "ownerResult" && message.id === pendingWrite?.id) {
            const write = pendingWrite;
            pendingWrite = null;
            if (message.ok === true) write.resolve(message.value);
            else write.reject(new Error("YouTube tercih kaydı yapılamadı."));
            return;
          }
          if (granted || message?.type !== "granted") return;
          granted = true;
          clearTimeout(timer);
          Promise.resolve().then(() => {
            assertHeld();
            return operation(assertHeld, persistOwner, readOwner);
          }).then(value => finish(null, value), error => finish(error));
        });
      } catch (error) { finish(error); }
    });
  }

  // Retain native Web Locks on Chromium, and the synchronous cookie merge
  // fallback on engines without Web Locks or an extension runtime.
  function withLock(operation) {
    const runtime = (globalThis.browser || globalThis.chrome)?.runtime;
    if (typeof exportFunction === "function") {
      if (!runtime?.connect) throw new Error("YouTube tercih kilidi kullanılamadı.");
      return withBackgroundLock(runtime, operation);
    }
    const run = () => operation(() => {});
    return navigator.locks?.request ? navigator.locks.request("ytmh-youtube-pref-cookie", run) : run();
  }

  function createController(storage, field, storageKey, choices) {
    let active = false;
    const ownerKey = storageKey + ".lifecycle";
    const valid = value => choices.includes(value);
    const safePrevious = value => value === null || (typeof value === "string" && value.length <= 256 && !/[;&\x00-\x1f\x7f]/.test(value));
    const validOwner = owner => owner && valid(owner.applied) && safePrevious(owner.previous);
    const getOwner = async readOwner => {
      const owner = readOwner ? await readOwner(ownerKey) : await storage.get(ownerKey, null);
      if (!validOwner(owner)) return null;
      if (owner.prepared !== true) return owner;
      // A disconnected Gecko tab may have journaled its intent before
      // changing the cookie. Resolve ownership against the native state.
      const current = readPref().get(field) ?? null;
      if (current === owner.applied) return { previous:owner.previous, applied:owner.applied };
      if (current === owner.preparedFrom) {
        if (validOwner(owner.prior) && current === owner.prior.applied) {
          return { previous:owner.prior.previous, applied:owner.prior.applied };
        }
        return { previous:owner.previous, applied:owner.applied, unapplied:true };
      }
      // The cookie changed to a third value: treat it as a manual native
      // change, not as an unperformed request that should be retried.
      return { previous:owner.previous, applied:owner.applied };
    };
    async function apply(value, explicit = false, synchronizeUrl = false) {
      if (!valid(value)) return;
      await withLock(async (assertHeld, persistOwner, readOwner) => {
        if (!active) return;
        const storedOwner = await getOwner(readOwner);
        assertHeld();
        if (!active) return;
        const owner = storedOwner?.unapplied ? null : storedOwner;
        const saveOwner = value => persistOwner ? persistOwner(ownerKey, value) : storage.set(ownerKey, value);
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
        const urlBefore = location.href;
        const ownership = { previous, applied:value };
        let changed = false;
        if (persistOwner) {
          // Journal before mutation. If the port disappears, the cookie has
          // either not changed or its recoverable owner is already persisted.
          const prior = owner && current === owner.applied ? { previous:owner.previous, applied:owner.applied } : null;
          await saveOwner({ ...ownership, prepared:true, preparedFrom:current, prior });
          assertHeld();
          if (!active || (readPref().get(field) ?? null) !== current) {
            await saveOwner(owner);
            assertHeld();
            if (restoreUrl(field, true)) scheduleReload();
            return;
          }
          try { changed = writePref(field, value); }
          catch (error) {
            assertHeld();
            // Verification can fail after a successful assignment (for
            // example, an overlapping native PREF cookie appears). Keep the
            // journal unless a fresh unambiguous read proves no mutation.
            let unchanged = false;
            try { unchanged = (readPref().get(field) ?? null) === current; } catch {}
            if (unchanged) await saveOwner(owner);
            throw error;
          }
        } else {
          // Native Web Locks on Chromium retain the existing synchronous
          // read/write behavior before ownership is saved.
          changed = writePref(field, value);
        }
        try { await saveOwner(ownership); }
        catch (error) {
          assertHeld();
          if (changed && (readPref().get(field) ?? null) === value) writePref(field, current);
          if (persistOwner) {
            try { await saveOwner(owner); } catch {}
          }
          throw error;
        }
        assertHeld();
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
          await withLock(async (assertHeld, persistOwner, readOwner) => {
            const owner = await getOwner(readOwner);
            assertHeld();
            let changed = false;
            const manualCookieChange = owner && (readPref().get(field) ?? null) !== owner.applied;
            if (owner && !manualCookieChange) changed = writePref(field, owner.previous);
            // A stale extension-owned URL parameter must not override a later
            // native cookie selection after the reload.
            const urlChanged = restoreUrl(field, Boolean(manualCookieChange));
            if (owner) {
              if (persistOwner) await persistOwner(ownerKey, null);
              else await storage.set(ownerKey, null);
            }
            assertHeld();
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
