(() => {
  "use strict";
  const ID = "legacy-upload-icon";
  const ENABLED_KEY = "module." + ID + ".enabled";
  const STYLE_ID = "ytmh-legacy-upload-icon-style";
  const CSS_TEMPLATE = "\t\t#end ytd-button-renderer:first-child button {\n\t\t\tbackground: none;\n\t\t\tpadding: 0;\n\t\t}\n\t\t#end ytd-button-renderer:first-child span[role=\"text\"] {\n\t\t\tdisplay: none;\n\t\t}\n\t\t#end ytd-button-renderer:first-child .ytSpecButtonShapeNextIcon {\n\t\t\tcontent: url('__OLD_UPLOAD__') !important;\n\t\t\tfilter: contrast(0.25);\n\t\t\theight: 20px;\n\t\t\twidth: 17px;\n\t\t}\n\t\tytd-masthead[dark] #end ytd-button-renderer:first-child .ytSpecButtonShapeNextIcon {\n\t\t\tcontent: url('__OLD_UPLOAD_DARK__') !important;\n\t\t\tfilter: contrast(1);\n\t\t\theight: 20px;\n\t\t\twidth: 17px;\n\t\t}\n\t\t`,";
  const HOST_SELECTOR = "ytd-masthead, ytd-app";
  function createModule(storage) {
    let enabled = false;
    const styleNodes = new Set();
    function getRuntimeURL(path) {
      const api = globalThis.browser || globalThis.chrome;
      if (typeof api?.runtime?.getURL !== "function") throw new Error("Uzantı görsel yolu alınamadı.");
      return api.runtime.getURL("src/vendor/youtube-redux/images/" + path);
    }
    function cssText() { return CSS_TEMPLATE
      .replace("__OLD_UPLOAD__", getRuntimeURL("old-upload.svg"))
      .replace("__OLD_UPLOAD_DARK__", getRuntimeURL("old-upload-dark.svg"));
    }
    function refresh() {
      if (!enabled) return;
      const queue = [document];
      const visited = new Set();
      while (queue.length) {
        const root = queue.shift();
        if (!root || visited.has(root)) continue;
        visited.add(root);
        const existing = root.querySelector?.("#" + STYLE_ID);
        if (!existing) {
          const style = document.createElement("style");
          style.id = STYLE_ID;
          style.textContent = cssText();
          (root.nodeType === Node.DOCUMENT_NODE ? (root.head || root.documentElement) : root).append(style);
          styleNodes.add(style);
        } else styleNodes.add(existing);
        for (const host of root.querySelectorAll?.(HOST_SELECTOR) || []) if (host.shadowRoot) queue.push(host.shadowRoot);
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
      for (const style of styleNodes) style.remove();
      styleNodes.clear();
    }
    return { id:ID, label:"Eski Yükleme Simgesi", category:"Görünüm ve kişiselleştirme",
      description:"Eski Yükleme Simgesi özelliğini Eski YouTube Arayüzü'nden bağımsız olarak uygular.",
      details:"Eski youtubeRedux.settings içindeki altUploadIcon tercihi, Eski YouTube Arayüzü etkinse ilk yüklemede taşınır.",
      defaultEnabled:false, storageKeys:["youtubeRedux.settings", ENABLED_KEY], loadSettings, start, stop };
  }
  globalThis.YTMH.createLegacyUploadIconModule = createModule;
})();