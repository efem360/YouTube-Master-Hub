(() => {
  "use strict";
  if (globalThis.__YTMH_INITIALIZED__) return;
  globalThis.__YTMH_INITIALIZED__ = true;

  const storage = globalThis.YTMH.storage;
  const speedModule = globalThis.YTMH.createPlaybackSpeedModule(storage);
  const manager = new globalThis.YTMH.ModuleManager([speedModule], storage);

  async function boot() {
    await manager.restore();
    const panel = globalThis.YTMH.createPanel((enabled) =>
      manager.setEnabled("playback-speed-panel", enabled)
    );
    panel.setModuleState(manager.isEnabled("playback-speed-panel"));
    manager.onChange(({ id, enabled, error }) => {
      if (id === "playback-speed-panel") {
        panel.setModuleState(enabled);
        if (error) console.error("[YTMH] playback speed module error:", error);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.ctrlKey && event.altKey && !event.shiftKey && !event.metaKey &&
          event.code === "KeyY" && !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) {
        event.preventDefault();
        event.stopPropagation();
        panel.toggle();
      }
    }, true);
  }

  boot().catch((error) => console.error("[YTMH] bootstrap failed:", error));
})();
