(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const report = (status, details = {}) => {
    const apply = () => {
      const root = document.documentElement;
      if (!root) return false;
      root.dataset.ytmhWasmStatus = status;
      root.dataset.ytmhWasmDetails = JSON.stringify(details);
      return true;
    };
    if (!apply()) {
      const observer = new MutationObserver(() => {
        if (apply()) observer.disconnect();
      });
      observer.observe(document, { childList: true, subtree: true });
    }
  };

  report("starting");
  (async () => {
    try {
      const moduleUrl = api.runtime.getURL("wasm/ytmh_adblock_wasm_prototype.js");
      const wasmUrl = api.runtime.getURL("wasm/ytmh_adblock_wasm_prototype_bg.wasm");
      const [{ default: init, WasmEngine }, filters, smoke, resources] = await Promise.all([
        import(moduleUrl),
        fetch(api.runtime.getURL("data/uassets-youtube.txt")).then(r => {
          if (!r.ok) throw new Error("uAssets fixture fetch failed: " + r.status);
          return r.text();
        }),
        fetch(api.runtime.getURL("data/engine-smoke.txt")).then(r => {
          if (!r.ok) throw new Error("smoke fixture fetch failed: " + r.status);
          return r.text();
        }),
        fetch(api.runtime.getURL("data/scriptlet-resources.json")).then(r => {
          if (!r.ok) throw new Error("scriptlet resource fetch failed: " + r.status);
          return r.text();
        })
      ]);

      await init(wasmUrl);
      const makeEngine = permissionBits => new WasmEngine(JSON.stringify([
        { text: filters, permissionBits },
        { text: smoke, permissionBits: 0 }
      ]), resources);

      const untrusted = makeEngine(0);
      const untrustedCosmetics = JSON.parse(untrusted.url_cosmetic_resources(
        "https://www.youtube.com/watch?v=abcdefghijk"
      ));
      const trusted = makeEngine(1);
      const trustedCosmetics = JSON.parse(trusted.url_cosmetic_resources(
        "https://www.youtube.com/watch?v=abcdefghijk"
      ));

      const bridgeResult = await api.runtime.sendMessage({
        type: "YTMH_RUN_STATIC_MAIN_WORLD_PROBE"
      });
      const root = document.documentElement;
      const checks = {
        staticMainWorldInjection: bridgeResult?.ok === true &&
          root?.dataset.ytmhMainWorldProbe === "executed" &&
          root?.dataset.ytmhMainWorldProbeCount === "1",
        mainWorldHasNoExtensionRuntime: root?.dataset.ytmhMainWorldApiIsolation === "true",
        adRequestBlocked: untrusted.check(
          "https://www.youtube.com/pagead/ads?sample=1",
          "https://www.youtube.com/watch?v=abcdefghijk",
          "xmlhttprequest",
          "GET"
        ),
        normalMediaAllowed: !untrusted.check(
          "https://rr.googlevideo.com/videoplayback?id=sample",
          "https://www.youtube.com/watch?v=abcdefghijk",
          "media",
          "GET"
        ),
        untrustedScriptletInjected: /jsonPrune\(/.test(untrustedCosmetics.injected_script),
        trustedScriptletDeniedByDefault: !/trustedEditInboundObject\(/.test(untrustedCosmetics.injected_script),
        trustedScriptletAllowedExplicitly: /trustedEditInboundObject\(/.test(trustedCosmetics.injected_script),
        engineNotExposedOnPageGlobal: typeof window.WasmEngine === "undefined"
      };
      const failed = Object.entries(checks).filter(([, value]) => value !== true).map(([key]) => key);
      report(failed.length ? "failed" : "passed", { checks, failed });
    } catch (error) {
      report("failed", { error: String(error), stack: error?.stack ?? "" });
    }
  })();
})();