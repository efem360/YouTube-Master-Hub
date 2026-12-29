(() => {
  "use strict";

  class ModuleManager {
    constructor(modules, storage) {
      this.modules = new Map(modules.map((module) => [module.id, module]));
      this.storage = storage;
      this.states = new Map();
      this.listeners = new Set();
      this.pendingStates = new Map();
      this.pendingTargets = new Map();
      this.externalSyncTail = Promise.resolve();
      this.suspended = false;
    }

    onChange(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    emit(id, enabled, error = null) {
      this.listeners.forEach((listener) => {
        try { listener({ id, enabled, error }); } catch (e) {
          console.error("[YTMH] state listener failed:", e);
        }
      });
    }

    isEnabled(id) {
      return this.states.get(id) === true;
    }

    async restore(options = {}) {
      const startModules = options.start !== false;
      this.suspended = !startModules;
      const modules = [...this.modules.values()];
      // Read independent settings concurrently; defer all starts until every
      // module's state is known so requiresModule checks remain deterministic.
      const restored = await Promise.all(modules.map(async module => {
        if (typeof module.loadSettings === "function") await module.loadSettings();
        const stored = await this.storage.get(
          `module.${module.id}.enabled`,
          Boolean(module.defaultEnabled)
        );
        return { module, enabled: stored === true };
      }));

      for (const { module, enabled } of restored) {
        if (!enabled || (module.requiresModule && !this.isEnabled(module.requiresModule))) {
          this.states.set(module.id, false);
          continue;
        }
        this.states.set(module.id, true);
        if (startModules) {
          try { await module.start(); }
          catch (error) {
            this.states.set(module.id, false);
            console.warn("[YTMH] module restore skipped:", module.id, error);
          }
        }
      }
    }

    async suspend() {
      if (this.suspended) return;
      const stopped = [];
      try {
        for (const module of [...this.modules.values()].reverse()) {
          if (!this.isEnabled(module.id)) continue;
          await module.stop();
          stopped.push(module);
        }
        this.suspended = true;
      } catch (error) {
        for (const module of stopped.reverse()) {
          try { await module.start(); } catch (restartError) {
            console.error("[YTMH] module rollback after suspend failure failed:", module.id, restartError);
          }
        }
        throw error;
      }
    }

    async resume() {
      if (!this.suspended) return;
      const started = [];
      try {
        for (const module of this.modules.values()) {
          if (!this.isEnabled(module.id)) continue;
          if (module.requiresModule && !this.isEnabled(module.requiresModule)) continue;
          await module.start();
          started.push(module);
        }
        this.suspended = false;
      } catch (error) {
        for (const module of started.reverse()) {
          try { await module.stop(); } catch (stopError) {
            console.error("[YTMH] module rollback after resume failure failed:", module.id, stopError);
          }
        }
        throw error;
      }
    }

    isSuspended() { return this.suspended; }

    async setEnabled(id, enabled, options = {}) {
      const module = this.modules.get(id);
      if (!module) throw new Error(`Unknown module: ${id}`);
      // Serialize overlapping operations for this module. Storage events can
      // arrive while a start/stop is still awaiting asynchronous setup.
      if (this.pendingStates.has(id)) {
        await this.pendingStates.get(id);
        return this.setEnabled(id, enabled, options);
      }
      const next = Boolean(enabled);
      const previous = this.isEnabled(id);
      if (previous === next) return;
      if (next && module.requiresModule) {
        const parent = module.requiresModule;
        // A child cannot start against a parent that is already stopping.
        // Waiting for a disabling parent here would deadlock its cascade.
        if (this.pendingTargets.get(parent) === false || (!this.isEnabled(parent) && !this.pendingStates.has(parent))) {
          const error = new Error(module.disabledReason || "Önce gerekli ana özelliği etkinleştirin.");
          error.code = "YTMH_PREREQUISITE_REQUIRED";
          throw error;
        }
        if (this.pendingStates.has(parent)) {
          await this.pendingStates.get(parent);
          return this.setEnabled(id, enabled, options);
        }
      }
      if (next && typeof module.canEnable === "function" && !module.canEnable()) {
        const error = new Error(module.disabledReason || "Önce gerekli ayarları ve verileri hazırlayın.");
        error.code = "YTMH_PREREQUISITE_REQUIRED";
        throw error;
      }

      const key = `module.${id}.enabled`;
      let finishPending;
      const completion = new Promise(resolve => { finishPending = resolve; });
      // Reserve this transition before any dependent operations await.
      this.pendingStates.set(id, completion);
      this.pendingTargets.set(id, next);

      try {
        if (!next) {
          for (const dependent of this.modules.values()) {
            if (dependent.requiresModule === id) {
              // A child may have entered start() before the parent was
              // reserved; wait for completion, then stop any active child.
              while (this.pendingStates.has(dependent.id)) await this.pendingStates.get(dependent.id);
              if (this.isEnabled(dependent.id)) await this.setEnabled(dependent.id, false, options);
            }
          }
        }
        if (options.persist !== false) await this.storage.set(key, next);

        try {
          if (!this.suspended) {
            if (next) await module.start();
            else await module.stop();
          }
          this.states.set(id, next);
          this.emit(id, next);
        } catch (error) {
          this.states.set(id, previous);
          if (options.persist !== false) {
            try { await this.storage.set(key, previous); } catch (storageError) {
              console.error("[YTMH] unable to roll back module setting:", storageError);
            }
          }
          this.emit(id, previous, error);
          console.error(`[YTMH] module lifecycle failed: ${id}`, error);
          throw error;
        }
      } finally {
        this.pendingTargets.delete(id);
        this.pendingStates.delete(id);
        finishPending();
      }
    }

    async syncExternalChanges(changes = {}) {
      const work = this.externalSyncTail.then(() => this.applyExternalChanges(changes));
      this.externalSyncTail = work.catch(() => {});
      return work;
    }

    async applyExternalChanges(changes) {
      const entries = Object.entries(changes || {});
      const deferred = [];
      const reconcile = async (key, id, module) => {
        // Do not discard a newer cross-tab change during a pending local or
        // external transition. Wait, then reconcile the actual persisted value
        // instead of replaying an older event payload.
        while (this.pendingStates.has(id)) await this.pendingStates.get(id);
        const next = await this.storage.get(key, Boolean(module.defaultEnabled)) === true;
        if (this.isEnabled(id) !== next) {
          try { await this.setEnabled(id, next, { persist: false }); }
          catch (error) { console.error("[YTMH] external module state sync failed:", id, error); }
        }
      };
      for (const [key] of entries) {
        const match = key.match(/^module\.(.+)\.enabled$/);
        if (!match) continue;
        const id = match[1];
        const module = this.modules.get(id);
        if (!module) continue;
        // Backup objects can list children before their prerequisites. Reconcile
        // dependents only after main modules and their imported data are ready.
        if (module.requiresModule) deferred.push([key, id, module]);
        else await reconcile(key, id, module);
      }

      const changedKeys = new Set(entries.map(([key]) => key));
      for (const module of this.modules.values()) {
        const keys = Array.isArray(module.storageKeys) ? module.storageKeys : [];
        if (!keys.some(key => changedKeys.has(key))) continue;
        if (typeof module.onStorageChange === "function") {
          try { await module.onStorageChange(changes); }
          catch (error) { console.warn("[YTMH] module storage sync failed:", module.id, error); }
        }
        if (typeof module.loadSettings !== "function") continue;
        const snapshot = () => (module.settings ?? []).map(setting => {
          const value = setting?.value;
          if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "imageDataUrl")) {
            return { key: setting.key, imageDataUrl: value.imageDataUrl, hasImage: value.hasImage === true };
          }
          return { key: setting?.key, value: JSON.stringify(value) };
        });
        const before = snapshot();
        try {
          await module.loadSettings();
          const after = snapshot();
          const changed = before.length !== after.length || before.some((item, index) =>
            item.key !== after[index]?.key ||
            item.imageDataUrl !== after[index]?.imageDataUrl ||
            item.hasImage !== after[index]?.hasImage ||
            item.value !== after[index]?.value
          );
          if (changed && this.isEnabled(module.id) && !this.suspended && module.settingsRequireReload !== true) {
            await module.stop();
            await module.start();
          }
        } catch (error) {
          console.warn("[YTMH] module settings sync failed:", module.id, error);
        }
      }
      for (const [key, id, module] of deferred) await reconcile(key, id, module);
    }

    async configure(id, key, value) {
      const module = this.modules.get(id);
      if (!module || typeof module.setSetting !== "function") throw new Error("Bu özellik için ayar desteği bulunmuyor.");
      return await module.setSetting(key, value);
    }

    list() {
      return [...this.modules.values()].map((module) => ({
        id: module.id,
        label: module.label,
        description: module.description,
        details: module.details || module.description || "",
        category: module.category || "Diğer",
        isNew: module.isNew === true,
        introducedInVersion: module.introducedInVersion || null,
        requiresModule: module.requiresModule || null,
        settings: Array.isArray(module.settings) ? module.settings : [],
        enabled: this.isEnabled(module.id),
        canEnable: typeof module.canEnable === "function" ? module.canEnable() : true,
        disabledReason: module.disabledReason || ""
      }));
    }
  }

  globalThis.YTMH.ModuleManager = ModuleManager;
})();
