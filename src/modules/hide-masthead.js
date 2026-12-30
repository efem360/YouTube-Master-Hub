(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-masthead-style";

  function createHideMastheadModule() {
    let style = null, styleGuard = null, styleRoot = null, styleTarget = null;
    const ownerAttribute = "data-ytmh-masthead-style-owner";
    const ownerSelector = 'style[' + ownerAttribute + '="' + STYLE_ID + '"]';

    function removeCopies(root) {
      for (const copy of root?.querySelectorAll?.(ownerSelector) || []) {
        if (copy !== style) copy.remove();
      }
    }

    function cleanRetiredRoots(records) {
      for (const record of records || []) for (const node of record.removedNodes) {
        if (node.nodeName === "HEAD" || node.nodeName === "HTML") removeCopies(node);
      }
    }

    function syncStyle(records) {
      if (!style) return;
      cleanRetiredRoots(records);
      const root = document.documentElement;
      const target = document.head || root;
      if (!target) return;
      const hasCopy = records?.some(record => [...record.addedNodes].some(node =>
        node !== style && node.getAttribute?.(ownerAttribute) === STYLE_ID));
      if (styleRoot === root && styleTarget === target && style.parentNode === target && !hasCopy) return;
      removeCopies(root || target);
      if (style.parentNode !== target) target.append(style);
      if (styleGuard && (styleRoot !== root || styleTarget !== target)) {
        styleGuard.disconnect();
        styleRoot = root;
        styleTarget = target;
        // Direct scopes only: document root, head replacement and owned CSS.
        styleGuard.observe(document, { childList: true });
        styleGuard.observe(root, { childList: true });
        if (target !== root) styleGuard.observe(target, { childList: true });
      }
    }

    function start() {
      if (style) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.setAttribute(ownerAttribute, STYLE_ID);
      style.textContent = [
        "#masthead-container { opacity:0; transition:opacity .1s ease; }",
        "#masthead-container:hover, #masthead-container:focus-within { opacity:1; }"
      ].join("\n");
      if (typeof MutationObserver === "function") styleGuard = new MutationObserver(syncStyle);
      // Observe the document even if a documentElement is not yet available.
      styleGuard?.observe(document, { childList: true });
      syncStyle();
    }

    function stop() {
      if (!style) return;
      cleanRetiredRoots(styleGuard?.takeRecords?.());
      removeCopies(document.documentElement || document.head);
      styleGuard?.disconnect();
      styleGuard = styleRoot = styleTarget = null;
      style.remove();
      style = null;
    }

    return {
      id: "hide-masthead",
      label: "Üst Barı Gizle",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.13",
      description: "YouTube üst çubuğunu gizler; üzerine gelince veya klavye odağı alınca gösterir.",
      details: "YouTube'un üst çubuğunu normal durumda gizler. Fareyle üzerine geldiğinde veya klavyeyle bu alana geçtiğinde yeniden görünür; böylece arama ve hesap düğmelerine ulaşabilirsin.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideMastheadModule = createHideMastheadModule;
})();