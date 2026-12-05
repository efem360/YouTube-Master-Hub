(() => {
  "use strict";

  class ModuleManager {
    constructor(modules, storage) {
      this.modules = new Map(modules.map((module) => [module.id, module]));
      this.storage = storage;
      this.states = new Map();
      this.listeners = new Set();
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

    async restore() {
      for (const module of this.modules.values()) {
        if (typeof module.loadSettings === "function") await module.loadSettings();
        const stored = await this.storage.get(
          `module.${module.id}.enabled`,
          Boolean(module.defaultEnabled)
        );
        const enabled = stored === true;
        if (enabled) {
          if (module.requiresModule && !this.isEnabled(module.requiresModule)) {
            this.states.set(module.id, false);
            continue;
          }
          try { await this.setEnabled(module.id, true, { persist: false }); }
          catch (error) {
            this.states.set(module.id, false);
            console.warn("[YTMH] module restore skipped:", module.id, error);
          }
        } else this.states.set(module.id, false);
      }
    }

    async setEnabled(id, enabled, options = {}) {
      const module = this.modules.get(id);
      if (!module) throw new Error(`Unknown module: ${id}`);
      const next = Boolean(enabled);
      const previous = this.isEnabled(id);
      if (previous === next) return;
      if (next && typeof module.canEnable === "function" && !module.canEnable()) {
        const error = new Error(module.disabledReason || "Önce gerekli ayarları ve verileri hazırlayın.");
        error.code = "YTMH_PREREQUISITE_REQUIRED";
        throw error;
      }
      if (!next) {
        for (const dependent of this.modules.values()) {
          if (dependent.requiresModule === id && this.isEnabled(dependent.id)) {
            await this.setEnabled(dependent.id, false, options);
          }
        }
      }

      const key = `module.${id}.enabled`;
      if (options.persist !== false) await this.storage.set(key, next);

      try {
        if (next) await module.start();
        else await module.stop();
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
    }

    async configure(id, key, value) {
      const module = this.modules.get(id);
      if (!module || typeof module.setSetting !== "function") throw new Error("Bu özellik için ayar desteği bulunmuyor.");
      await module.setSetting(key, value);
    }

    list() {
      return [...this.modules.values()].map((module) => ({
        id: module.id,
        label: module.label,
        description: module.description,
        details: module.details || module.description || "",
        category: module.category || "Diğer",
        isNew: module.isNew === true,
        settings: Array.isArray(module.settings) ? module.settings : [],
        enabled: this.isEnabled(module.id),
        canEnable: typeof module.canEnable === "function" ? module.canEnable() : true,
        disabledReason: module.disabledReason || ""
      }));
    }
  }

  globalThis.YTMH.ModuleManager = ModuleManager;
})();
