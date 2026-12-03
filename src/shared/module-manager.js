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
        const enabled = await this.storage.get(
          `module.${module.id}.enabled`,
          Boolean(module.defaultEnabled)
        );
        if (enabled) await this.setEnabled(module.id, true, { persist: false });
        else this.states.set(module.id, false);
      }
    }

    async setEnabled(id, enabled, options = {}) {
      const module = this.modules.get(id);
      if (!module) throw new Error(`Unknown module: ${id}`);
      const next = Boolean(enabled);
      if (this.isEnabled(id) === next) return;

      try {
        if (next) await module.start();
        else await module.stop();
        this.states.set(id, next);
        if (options.persist !== false) {
          await this.storage.set(`module.${id}.enabled`, next);
        }
        this.emit(id, next);
      } catch (error) {
        this.states.set(id, false);
        this.emit(id, false, error);
        console.error(`[YTMH] module lifecycle failed: ${id}`, error);
        throw error;
      }
    }

    list() {
      return [...this.modules.values()].map((module) => ({
        id: module.id,
        label: module.label,
        description: module.description,
        enabled: this.isEnabled(module.id)
      }));
    }
  }

  globalThis.YTMH.ModuleManager = ModuleManager;
})();
