(() => {
  const root = document.documentElement;
  if (!root) return;
  const previous = Number(root.dataset.ytmhMainWorldProbeCount || 0);
  root.dataset.ytmhMainWorldProbeCount = String(previous + 1);
  root.dataset.ytmhMainWorldProbe = "executed";
  root.dataset.ytmhMainWorldApiIsolation =
    String(typeof globalThis.chrome?.runtime === "undefined" &&
            typeof globalThis.browser?.runtime === "undefined");
})();
