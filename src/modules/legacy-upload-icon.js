(() => {
  "use strict";
  const ID = "legacy-upload-icon";
  const ENABLED_KEY = "module." + ID + ".enabled";
  const STYLE_ID = "ytmh-legacy-upload-icon-style";
  const CSS_TEMPLATE = "\t\t#end ytd-button-renderer:first-child button {\n\t\t\tbackground: none;\n\t\t\tpadding: 0;\n\t\t}\n\t\t#end ytd-button-renderer:first-child span[role=\"text\"] {\n\t\t\tdisplay: none;\n\t\t}\n\t\t#end ytd-button-renderer:first-child .ytSpecButtonShapeNextIcon {\n\t\t\tcontent: url('__OLD_UPLOAD__') !important;\n\t\t\tfilter: contrast(0.25);\n\t\t\theight: 20px;\n\t\t\twidth: 17px;\n\t\t}\n\t\tytd-masthead[dark] #end ytd-button-renderer:first-child .ytSpecButtonShapeNextIcon {\n\t\t\tcontent: url('__OLD_UPLOAD_DARK__') !important;\n\t\t\tfilter: contrast(1);\n\t\t\theight: 20px;\n\t\t\twidth: 17px;\n\t\t}\n\t\t`";
  const HOST_SELECTOR = "ytd-masthead, ytd-app";
  function createModule(storage) {
    let enabled = false;
    const styleNodes = new Set();
    const observers = new Map();
    function getRuntimeURL(path) {
      const api = globalThis.browser || globalThis.chrome;
      if (typeof api?.runtime?.getURL !== "function") throw new Error("Uzantı görsel yolu alınamadı.");
      return api.runtime.getURL("src/vendor/youtube-redux/images/" + path);
    }
    function cssText() { return CSS_TEMPLATE
      .replace("__OLD_UPLOAD__", getRuntimeURL("old-upload.svg"))
      .replace("__OLD_UPLOAD_DARK__", getRuntimeURL("old-upload-dark.svg"));
    }
    function pruneDetachedRoots() {
      for (const [root, { observer, style }] of observers) {
        if (root === document || root.host?.isConnected) continue;
        observer.disconnect();
        observers.delete(root);
        style.remove();
        styleNodes.delete(style);
      }
    }
    function discoverHosts(node) {
      if (!enabled || !node) return;
      if (node.matches?.(HOST_SELECTOR) && node.shadowRoot) installRoot(node.shadowRoot);
      for (const host of node.querySelectorAll?.(HOST_SELECTOR) || []) {
        if (host.shadowRoot) installRoot(host.shadowRoot);
      }
    }
    function ensureRootStyle(root, style) {
      // The page may clear its own root. Restore at normal discovery/navigation
      // boundaries, not in a removal-driven reinsert loop.
      if (!root.querySelector?.("#" + STYLE_ID)) {
        (root === document ? (root.head || root.documentElement) : root).append(style);
      }
    }
    function installRoot(root) {
      if (!enabled || !root) return;
      const previous = observers.get(root);
      if (previous) {
        ensureRootStyle(root, previous.style);
        return;
      }
      const existing = root.querySelector?.("#" + STYLE_ID);
      const style = existing || document.createElement("style");
      if (!existing) {
        style.id = STYLE_ID;
        style.textContent = cssText();
        ensureRootStyle(root, style);
      }
      styleNodes.add(style);
      const observer = new MutationObserver(records => {
        // Only inspect changed subtrees, never rescan the whole page on a
        // comment or masthead mutation. Open roots need their own observer.
        let removed = false;
        for (const record of records) {
          for (const node of record.addedNodes) if (node.nodeType === 1) discoverHosts(node);
          if (record.removedNodes.length) removed = true;
        }
        if (removed) pruneDetachedRoots();
      });
      observers.set(root, { observer, style });
      observer.observe(root === document ? root.documentElement : root, { childList: true, subtree: true });
      discoverHosts(root);
    }
    function refresh() {
      if (!enabled) return;
      pruneDetachedRoots();
      installRoot(document);
      // Navigation can expose a previously unavailable open shadow root.
      for (const [root, { style }] of observers) {
        ensureRootStyle(root, style);
        discoverHosts(root);
      }
    }
    async function loadSettings() {
      const [legacy, reduxEnabled, ownEnabled] = await Promise.all([
        storage.get("youtubeRedux.settings", {}),
        storage.get("module.youtube-redux.enabled", false),
        storage.get(ENABLED_KEY, null)
      ]);
      if (ownEnabled == null) await storage.set(ENABLED_KEY, reduxEnabled === true && legacy?.altUploadIcon !== false);
    }
    function start() {
      if (enabled) return;
      enabled = true;
      refresh();
      document.addEventListener("yt-navigate-finish", refresh);
      document.addEventListener("yt-page-data-updated", refresh);
    }
    function stop() {
      enabled = false;
      document.removeEventListener("yt-navigate-finish", refresh);
      document.removeEventListener("yt-page-data-updated", refresh);
      for (const { observer } of observers.values()) observer.disconnect();
      observers.clear();
      for (const style of styleNodes) style.remove();
      styleNodes.clear();
    }
    return { id:ID, label:"Eski Yükleme Simgesi", category:"Görünüm ve kişiselleştirme",
      description:"YouTube üst çubuğundaki Oluştur/Yükle düğmesinin simgesini eski tasarıma döndürür.",
      details:"Üst çubuktaki Oluştur/Yükle düğmesinde yeni simge yerine eski YouTube simgesini gösterir.",
      defaultEnabled:false, storageKeys:["youtubeRedux.settings", ENABLED_KEY], loadSettings, start, stop };
  }
  globalThis.YTMH.createLegacyUploadIconModule = createModule;
})();