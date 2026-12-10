(() => {
  "use strict";
  globalThis.YTMH = globalThis.YTMH || {};
  globalThis.YTMH.version = "0.1.0-dev.1";

  // Instrument MutationObserver instances in the extension's isolated world.
  // The native implementation remains the superclass and all observer methods
  // retain their native behavior.
  const NativeMutationObserver = globalThis.MutationObserver;
  const observerStates = new WeakMap();
  const activeObservers = new Set();
  let createdObservers = 0;
  if (typeof NativeMutationObserver === "function") {
    globalThis.MutationObserver = class TrackedMutationObserver extends NativeMutationObserver {
      constructor(callback) {
        super(callback);
        createdObservers++;
        observerStates.set(this, false);
      }
      observe(target, options) {
        super.observe(target, options);
        if (!observerStates.get(this)) {
          observerStates.set(this, true);
          activeObservers.add(this);
        }
      }
      disconnect() {
        super.disconnect();
        observerStates.set(this, false);
        activeObservers.delete(this);
      }
    };
  }

  const longTasks = { supported: false, count: 0, totalDuration: 0, maxDuration: 0 };
  if (typeof PerformanceObserver === "function") {
    try {
      const supported = PerformanceObserver.supportedEntryTypes || [];
      if (supported.includes("longtask")) {
        const observer = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            const duration = Number(entry.duration) || 0;
            longTasks.count++;
            longTasks.totalDuration += duration;
            longTasks.maxDuration = Math.max(longTasks.maxDuration, duration);
          }
        });
        observer.observe({ type: "longtask", buffered: true });
        longTasks.supported = true;
      }
    } catch {}
  }

  const startedAt = globalThis.performance?.timeOrigin || Date.now();
  function snapshot() {
    const elapsed = Math.max(1, (globalThis.performance?.now?.() || 0));
    const memory = globalThis.performance?.memory;
    const bus = globalThis.YTMH?.DOMMutationBus?.getStats?.() || { roots: 0, subscriptions: 0 };
    return {
      observerCount: activeObservers.size,
      observerCreated: createdObservers,
      mutationBusRoots: bus.roots || 0,
      mutationBusSubscriptions: bus.subscriptions || 0,
      longTaskSupported: longTasks.supported,
      longTaskCount: longTasks.count,
      longTaskTotalMs: Math.round(longTasks.totalDuration * 10) / 10,
      longTaskMaxMs: Math.round(longTasks.maxDuration * 10) / 10,
      longTaskBusyRatio: Math.min(100, Math.round(longTasks.totalDuration / elapsed * 1000) / 10),
      memorySupported: Boolean(memory && Number.isFinite(memory.usedJSHeapSize)),
      memoryUsedBytes: Number.isFinite(memory?.usedJSHeapSize) ? memory.usedJSHeapSize : null,
      memoryLimitBytes: Number.isFinite(memory?.jsHeapSizeLimit) ? memory.jsHeapSizeLimit : null,
      pageStartedAt: startedAt
    };
  }

  globalThis.YTMH.Diagnostics = Object.freeze({ snapshot });
})();