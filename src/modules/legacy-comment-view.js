(() => {
  "use strict";
  const ID = "legacy-comment-view";
  const ENABLED_KEY = "module." + ID + ".enabled";
  const STYLE_ID = "ytmh-legacy-comment-view-style";
  // The same action IDs also occur outside comments. Recognize only actual
  // comment contexts, including controls directly in a comment-owned shadow
  // root, never a generic app host or watch-page action row.
  const COMMENT_ACTION_HOSTS = [
    "ytd-comments", "ytd-comment-thread-renderer", "ytd-comment-view-model",
    "ytd-comment-renderer", "yt-comment-view-model"
  ];
  const COMMENT_ACTION_SCOPE = `:is(${COMMENT_ACTION_HOSTS.join(",")},${COMMENT_ACTION_HOSTS.map(host => `:host(${host})`).join(",")})`;
  const CSS_TEMPLATE = "\t\tytd-comment-view-model #content-text {\n\t\t\tline-height: 17px !important;\n\t\t}\n\t\t#placeholder-area.ytd-comment-simplebox-renderer {\n\t\t\tborder: 1px solid #909090 !important;\n\t\t\tmin-height: 30px;\n\t\t}\n\t\t#placeholder-area.ytd-comment-simplebox-renderer,\n\t\t#commentbox #creation-box {\n\t\t\tmargin-right: 40px;\n\t\t\tborder-radius: 0 4px 4px 4px;\n\t\t\tpadding: 10px 10px;\n\t\t\ttransform: translate(0);\n\t\t}\n\t\t#placeholder-area.ytd-comment-simplebox-renderer::before {\n\t\t\tcontent: url('__PLACEHOLDER__');\n\t\t\tposition: absolute;\n\t\t\tleft: -12px;\n\t\t\ttop: -1px;\n\t\t\tz-index: 1;\n\t\t}\n\t\t#commentbox #creation-box::before {\n\t\t\tcontent: url('__CORNER__');\n\t\t\tposition: absolute;\n\t\t\tleft: -12px;\n\t\t\ttop: -1px;\n\t\t\tz-index: 1;\n\t\t}\n\t\thtml[dark] #placeholder-area.ytd-comment-simplebox-renderer::before {\n\t\t\tcontent: url('__PLACEHOLDER_DARK__');\n\t\t\tposition: absolute;\n\t\t\tleft: -12px;\n\t\t\ttop: -1px;\n\t\t\tz-index: 1;\n\t\t}\n\t\thtml[dark] #commentbox #creation-box::before {\n\t\t\tcontent: url('__CORNER_DARK__');\n\t\t\tposition: absolute;\n\t\t\tleft: -12px;\n\t\t\ttop: -1px;\n\t\t\tz-index: 1;\n\t\t}\n\t\t#commentbox #creation-box {\n\t\t\tmin-height: 50px;\n\t\t\tmargin-bottom: 10px;\n\t\t\tborder: 1px solid #1b7fcc !important;\n\t\t}\n\t\t#commentbox #footer {\n\t\t\tmargin-right: 40px;\n\t\t}\n\t\t#commentbox .underline {\n\t\t\tdisplay: none;\n\t\t}\n\t\t#commentbox #cancel-button yt-button-shape > button,\n\t\t#commentbox #submit-button yt-button-shape > button {\n\t\t\tmax-height: 30px;\n\t\t\tpadding: 10px 10px;\n\t\t\tborder-radius: 2px;\n\t\t\ttext-transform: capitalize;\n\t\t\tfont-size: 12px;\n\t\t}\n\t\t#commentbox #cancel-button yt-button-shape {\n\t\t\tbackground-color: #fafafa;\n\t\t\tborder: 1px solid #d3d3d3;\n\t\t}\n\t\t#commentbox #cancel-button yt-button-shape:hover {\n\t\t\tbackground-color: #eaeaea;\n\t\t}\n\t\thtml[dark] #commentbox #cancel-button yt-button-shape {\n\t\t\tbackground-color: #909090;\n\t\t\tborder: 1px solid #909090;\n\t\t\tcolor: white !important;\n\t\t}\n\t\thtml[dark] #commentbox #cancel-button yt-button-shape:hover {\n\t\t\tbackground-color: #999999;\n\t\t\tborder: 1px solid #999999;\n\t\t}\n\t\t#commentbox #submit-button yt-button-shape {\n\t\t\tbackground-color: #88bce2;\n\t\t\tborder: 1px solid #97beda;\n\t\t}\n\t\t#commentbox #submit-button yt-button-shape > button,\n\t\thtml[dark] #commentbox #submit-button yt-button-shape > button {\n\t\t\tcolor: white !important;  \n\t\t}\n\t\thtml[dark] #commentbox #submit-button yt-button-shape {\n\t\t\tbackground-color: #909090;\n\t\t\tborder: 1px solid #909090;\n\t\t}\n\t\t#commentbox #submit-button yt-button-shape > button:hover {\n\t\t\tbackground-color: #72a6cc;\n\t\t\tcursor: pointer;\n\t\t}\n\t\thtml[dark] #commentbox #submit-button yt-button-shape:hover {\n\t\t\tbackground-color: #999999;\n\t\t}\n\t\t#count.ytd-comments-header-renderer yt-formatted-string {\n\t\t\tdisplay: flex;\n\t\t\tflex-direction: row-reverse;\n\t\t\tfont-size: 14px;\n\t\t\ttext-transform: uppercase;\n\t\t}\n\t\t#count.ytd-comments-header-renderer yt-formatted-string span:last-child::after {\n\t\t\tcontent: '•';\n\t\t\tmargin: 0 5px;\n\t\t}\n\t\t__COMMENT_ACTION_SCOPE__ #vote-count-middle {\n\t\t\torder: 2;\n\t\t\tmargin-top: 0px !important;\n\t\t\tmargin-right: 0px !important;\n\t\t}\n\t\t__COMMENT_ACTION_SCOPE__ #like-button {\n\t\t\torder: 3;\n\t\t\tmargin-left: 0px !important;\n\t\t}\n\t\t__COMMENT_ACTION_SCOPE__ #dislike-button {\n\t\t\torder: 4;\n\t\t}\n\t\t.ytSubThreadSubThreadContent {\n\t\t\tmargin-top: 0 !important;\n\t\t}\n\t\t#reply-button-end yt-button-shape > button {\n\t\t\tpadding-left: 0;\n\t\t\tjustify-content: left;\n\t\t\tpadding-right: 4px !important;\n\t\t\tmin-width: fit-content !important;\n\t\t}\n\t\thtml:not([dark]) #reply-button-end yt-button-shape > button {\n\t\t\tcolor: #909090;\n\t\t}\n\t\t#reply-button-end yt-button-shape span {\n\t\t\ttext-transform: capitalize;\n\t\t\tfont-weight: normal;\n\t\t}\n\t\t#reply-button-end yt-button-shape span::after {\n\t\t\tcontent: '•';\n\t\t\tmargin: 0 5px;\n\t\t}\n\t\t#comments #sort-menu #label.yt-dropdown-menu {\n\t\t\tbox-sizing: border-box;\n\t\t\tbackground: #f8f8f8;\n\t\t\tcolor: #333;\n\t\t\theight: 28px;\n\t\t\tborder: solid 1px transparent;\n\t\t\tborder-color: #d3d3d3;\n\t\t\tpadding: 0 10px;\n\t\t\toutline: 0;\n\t\t\tfont-weight: 500;\n\t\t\tfont-size: 11px;\n\t\t\tborder-radius: 2px;\n\t\t\tbox-shadow: 0 1px 0 rgb(0 0 0 / 5%);\n\t\t\tdisplay: flex;\n   \t\t\talign-items: center;\n\t\t}\n\t\t#comments #sort-menu #label.yt-dropdown-menu:hover {\n\t\t\tbackground-color: #f0f0f0;\n\t\t}\n\t\thtml[dark] #comments #sort-menu #label.yt-dropdown-menu {\n\t\t\tborder-color: #909090 !important;\n    \t\tbackground: #222222 !important;\n    \t\tcolor: white !important;\n\t\t}\n\t\thtml[dark] #comments #sort-menu #label.yt-dropdown-menu:hover {\n\t\t\tbackground-color: #505050 !important;\n\t\t}\n\t\t#comments #sort-menu yt-sort-filter-sub-menu-renderer #icon-label {\n\t\t\ttext-transform: none;\n\t\t\tfont-weight: normal;\n\t\t\tdisplay: flex;\n\t\t\talign-items: center;\n\t\t\tfont-size: 13px;\n\t\t}\n\t\t#comments #sort-menu yt-sort-filter-sub-menu-renderer #icon-label::after {\n\t\t\tcontent: '';\n\t\t\tmargin-top: -3px;\n\t\t\tmargin-left: 5px;\n\t\t\tborder: 1px solid transparent;\n\t\t\tborder-top-color: #333;\n\t\t\tborder-width: 4px 4px 0;\n\t\t\twidth: 0;\n\t\t\theight: 0;\n\t\t}\n\t\thtml[dark] #comments #sort-menu yt-sort-filter-sub-menu-renderer #icon-label::after {\n\t\t\tborder-top-color: white;\n\t\t}\n\t\t#comments #sort-menu yt-sort-filter-sub-menu-renderer #label-icon {\n\t\t\tdisplay: none;\n\t\t}\n\t\t#comments #title #count {\n\t\t\tmargin: 0 16px 0 0 !important;\n\t\t}\n\t\t`";
  const HOST_SELECTOR = "ytd-app, ytd-comments, ytd-comment-thread-renderer, ytd-comment-view-model, ytd-comment-simplebox-renderer, ytd-comments-header-renderer";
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
      .replaceAll("__COMMENT_ACTION_SCOPE__", COMMENT_ACTION_SCOPE)
      .replace("__PLACEHOLDER__", getRuntimeURL("comment-corner-placeholder.svg"))
      .replace("__CORNER__", getRuntimeURL("comment-corner.svg"))
      .replace("__PLACEHOLDER_DARK__", getRuntimeURL("comment-corner-placeholder-dark.svg"))
      .replace("__CORNER_DARK__", getRuntimeURL("comment-corner-dark.svg"));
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
    function containsObservedHost(node) {
      if (node?.nodeType !== 1) return false;
      const observed = host => Boolean(host.shadowRoot && observers.has(host.shadowRoot));
      if (node.matches(HOST_SELECTOR) && observed(node)) return true;
      for (const host of node.querySelectorAll(HOST_SELECTOR)) {
        if (observed(host)) return true;
      }
      return false;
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
          // Ordinary comment text/control replacement cannot detach a tracked
          // host. Avoid walking every observed root for each such mutation.
          if (!removed) removed = Array.from(record.removedNodes).some(containsObservedHost);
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
      if (ownEnabled == null) await storage.set(ENABLED_KEY, reduxEnabled === true && legacy?.extraComments !== false);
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
    return { id:ID, label:"Eski Yorum Görünümü", category:"Görünüm ve kişiselleştirme",
      description:"Yorum alanını eski YouTube tasarımına döndürür.",
      details:"Yorum yazma kutusunu, yorum sayısını, beğeni ve yanıt düğmelerini, ayrıca yorum sıralama menüsünü eski YouTube görünümüne yaklaştırır.",
      defaultEnabled:false, storageKeys:["youtubeRedux.settings", ENABLED_KEY], loadSettings, start, stop };
  }
  globalThis.YTMH.createLegacyCommentViewModule = createModule;
})();