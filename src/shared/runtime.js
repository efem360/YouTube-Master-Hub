(() => {
  "use strict";
  globalThis.YTMH = globalThis.YTMH || {};
  globalThis.YTMH.version = "0.1.0-dev.56";

  function compareVersions(left, right) {
    const parse = version => {
      if (typeof version !== "string") return null;
      const match = /^(\d+)\.(\d+)\.(\d+)(?:-dev\.(\d+))?$/.exec(version);
      if (!match) return null;
      const parts = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4] ?? Number.MAX_SAFE_INTEGER)];
      return parts.every(Number.isSafeInteger) ? parts : null;
    };
    const a = parse(left), b = parse(right);
    if (!a || !b) return null;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return Math.sign(a[i] - b[i]);
    }
    return 0;
  }

  globalThis.YTMH.compareVersions = compareVersions;

  // Counts observers created in this extension content-script world only.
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
      if ((PerformanceObserver.supportedEntryTypes || []).includes("longtask")) {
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
  const now = () => globalThis.performance?.now?.() ?? Date.now();

  function observerSnapshot() {
    const bus = globalThis.YTMH?.DOMMutationBus?.getStats?.() || { roots: 0, subscriptions: 0 };
    return {
      active: activeObservers.size,
      created: createdObservers,
      busRoots: Number(bus.roots) || 0,
      busSubscriptions: Number(bus.subscriptions) || 0
    };
  }

  function snapshot() {
    const elapsed = Math.max(1, now());
    const memory = globalThis.performance?.memory;
    const observers = observerSnapshot();
    return {
      observerCount: observers.active,
      observerCreated: observers.created,
      mutationBusRoots: observers.busRoots,
      mutationBusSubscriptions: observers.busSubscriptions,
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

  const percentile = (values, fraction) => {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    return Math.round(sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * fraction))] * 10) / 10;
  };

  async function measure(options = {}) {
    const requested = Number(options.durationMs);
    const durationMs = Math.max(5000, Math.min(30000, Number.isFinite(requested) ? requested : 10000));
    const started = now();
    const wallStarted = Date.now();
    const observerBefore = observerSnapshot();
    const memory = globalThis.performance?.memory;
    const memorySupported = Boolean(memory && Number.isFinite(memory.usedJSHeapSize));
    const memoryStart = memorySupported ? memory.usedJSHeapSize : null;
    let memoryPeak = memoryStart;
    const timerLags = [];
    const frameDeltas = [];
    let droppedFrames = 0;
    let previousFrame = null;
    let stopped = false;
    let rafId = 0;
    let timerExpected = started + 100;
    let intervalId = 0;
    let memoryIntervalId = 0;
    let longTaskCount = 0;
    let longTaskTotal = 0;
    let longTaskMax = 0;
    const longTaskEntries = [];
    let longTaskObserver = null;
    let longTaskSupported = false;

    if (typeof PerformanceObserver === "function") {
      try {
        if ((PerformanceObserver.supportedEntryTypes || []).includes("longtask")) {
          longTaskObserver = new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              const duration = Number(entry.duration) || 0;
              longTaskCount++;
              longTaskTotal += duration;
              longTaskMax = Math.max(longTaskMax, duration);
              longTaskEntries.push({
                startOffsetMs: Math.round((entry.startTime - started) * 10) / 10,
                durationMs: Math.round(duration * 10) / 10
              });
            }
          });
          longTaskObserver.observe({ type: "longtask" });
          longTaskSupported = true;
        }
      } catch { longTaskObserver = null; }
    }

    intervalId = setInterval(() => {
      const current = now();
      timerLags.push(Math.max(0, current - timerExpected));
      timerExpected = current + 100;
    }, 100);

    if (memorySupported) {
      memoryIntervalId = setInterval(() => {
        const used = globalThis.performance?.memory?.usedJSHeapSize;
        if (Number.isFinite(used)) memoryPeak = Math.max(memoryPeak ?? used, used);
      }, 250);
    }

    const frame = timestamp => {
      if (stopped) return;
      if (previousFrame !== null) {
        const delta = timestamp - previousFrame;
        frameDeltas.push(delta);
        if (delta > 50) droppedFrames++;
      }
      previousFrame = timestamp;
      rafId = requestAnimationFrame(frame);
    };
    if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(frame);

    await new Promise(resolve => setTimeout(resolve, durationMs));
    stopped = true;
    clearInterval(intervalId);
    clearInterval(memoryIntervalId);
    if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    if (longTaskObserver) {
      await new Promise(resolve => setTimeout(resolve, 100));
      try { longTaskObserver.disconnect(); } catch {}
    }

    const ended = now();
    const elapsedMs = Math.max(1, ended - started);
    const memoryEndValue = globalThis.performance?.memory?.usedJSHeapSize;
    const memoryEnd = Number.isFinite(memoryEndValue) ? memoryEndValue : null;
    if (memoryEnd !== null) memoryPeak = Math.max(memoryPeak ?? memoryEnd, memoryEnd);
    const observerAfter = observerSnapshot();
    const timerAverage = timerLags.length
      ? timerLags.reduce((sum, value) => sum + value, 0) / timerLags.length
      : null;
    const frameAverage = frameDeltas.length
      ? frameDeltas.reduce((sum, value) => sum + value, 0) / frameDeltas.length
      : null;

    return {
      measuredAt: new Date(wallStarted).toISOString(),
      requestedDurationMs: durationMs,
      actualDurationMs: Math.round(elapsedMs),
      visibilityState: document.visibilityState || "unknown",
      timer: {
        samples: timerLags.length,
        averageLagMs: timerAverage === null ? null : Math.round(timerAverage * 10) / 10,
        p95LagMs: percentile(timerLags, 0.95),
        maxLagMs: timerLags.length ? Math.round(Math.max(...timerLags) * 10) / 10 : null
      },
      animationFrames: {
        samples: frameDeltas.length,
        averageFrameMs: frameAverage === null ? null : Math.round(frameAverage * 10) / 10,
        p95FrameMs: percentile(frameDeltas, 0.95),
        over50ms: droppedFrames
      },
      longTasks: {
        supported: longTaskSupported,
        count: longTaskCount,
        totalMs: Math.round(longTaskTotal * 10) / 10,
        maxMs: Math.round(longTaskMax * 10) / 10,
        longest: longTaskEntries.sort((a, b) => b.durationMs - a.durationMs).slice(0, 5)
      },
      memory: {
        supported: memorySupported && memoryEnd !== null,
        startBytes: memoryStart,
        endBytes: memoryEnd,
        peakBytes: memoryPeak
      },
      mutationObservers: {
        activeAtStart: observerBefore.active,
        activeAtEnd: observerAfter.active,
        createdBefore: observerBefore.created,
        createdDuring: Math.max(0, observerAfter.created - observerBefore.created),
        createdTotal: observerAfter.created,
        domMutationBusRoots: observerAfter.busRoots,
        domMutationBusSubscriptions: observerAfter.busSubscriptions,
        scope: "Yalnızca eklentinin izole content-script JavaScript dünyası."
      },
      cpuUsagePercent: null,
      limitations: [
        "WebExtension standartları genel CPU kullanım yüzdesini sağlamaz; timer gecikmesi ve kare süreleri yalnızca ana iş parçacığı tepkiselliği göstergeleridir.",
        "performance.memory Chromium tabanlı tarayıcılarda bulunabilir; değerler yalnızca bu JavaScript heap alanını kapsar.",
        "Sekme arka plandaysa tarayıcı zamanlayıcıları ve requestAnimationFrame kısıtlanabilir; visibilityState alanını dikkate alın."
      ]
    };
  }

  globalThis.YTMH.Diagnostics = Object.freeze({ snapshot, measure });
})();
