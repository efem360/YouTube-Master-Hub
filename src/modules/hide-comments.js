(() => {
  "use strict";

  const STYLE_ID = "ytmh-watch-layout-visibility-style";
  const MODES = ["normal", "remove", "hide"];
  const AREAS = [
    { value: "video", label: "İzleme Ekranı" },
    { value: "comments", label: "Yorumlar" },
    { value: "recommendations", label: "Önerilen Videolar" }
  ];
  const DEFAULT_VISIBILITY = Object.freeze({
    video: "normal",
    comments: "normal",
    recommendations: "normal"
  });

  function normalizeVisibility(value) {
    const result = {};
    for (const area of AREAS) {
      const mode = value?.[area.value];
      result[area.value] = MODES.includes(mode) ? mode : "normal";
    }
    return result;
  }

  function createHideCommentsModule(storage) {
    let style = null;
    let visibility = { ...DEFAULT_VISIBILITY };
    let settingsRevision = 0;

    const styleOwnerAttr = "data-ytmh-layout-style-owner";
    const styleOwnerSelector = 'style[' + styleOwnerAttr + '="' + STYLE_ID + '"]';
    let styleGuard = null, styleTarget = null;
    function removeStyleCopies(target) {
      for (const copy of target?.querySelectorAll?.(styleOwnerSelector) || []) {
        if (copy !== style) copy.remove();
      }
    }
    function cleanRetiredHeads(records) {
      for (const record of records || []) {
        for (const node of record.removedNodes) {
          if (node.nodeName === "HEAD") removeStyleCopies(node);
        }
      }
    }
    function guardStyle() {
      if (!style || typeof MutationObserver !== "function") return;
      style.setAttribute(styleOwnerAttr, STYLE_ID);
      const sync = records => {
        if (!style) return;
        cleanRetiredHeads(records);
        const target = document.head || document.documentElement;
        if (!target) return;
        if (styleTarget === target && style.parentNode === target &&
            !records?.some(record => [...record.addedNodes].some(node => node !== style && node.getAttribute?.(styleOwnerAttr) === STYLE_ID))) return;
        // Native head replacement may include a cloned extension style.
        // Retain the actual owned node, never accumulate copied styles.
        removeStyleCopies(target);
        if (style.parentNode !== target) target.append(style);
        if (styleTarget !== target) {
          styleGuard.disconnect();
          styleTarget = target;
          styleGuard.observe(document.documentElement, { childList: true });
          if (target !== document.documentElement) styleGuard.observe(target, { childList: true });
        }
      };
      styleGuard?.disconnect();
      styleTarget = null;
      styleGuard = new MutationObserver(sync);
      sync();
    }
    function stopStyleGuard() {
      // A cloned head may be installed and the module stopped in the same
      // task, before the MutationObserver callback runs.
      cleanRetiredHeads(styleGuard?.takeRecords?.());
      removeStyleCopies(document.head || document.documentElement);
      styleGuard?.disconnect();
      styleGuard = null;
      styleTarget = null;
    }

    function applyVisibility() {
      const root = document.documentElement;
      if (!root) return;
      for (const area of AREAS) {
        for (const mode of MODES) {
          root.classList.toggle("ytmh-" + area.value + "-" + mode, visibility[area.value] === mode && mode !== "normal");
        }
      }
      // Comments-side uses explicit grid tracks. Notify after every class update
      // so a removed area does not leave behind a reserved blank column.
      document.dispatchEvent(new Event("ytmh-watch-layout-visibility-change"));
    }

    async function loadSettings() {
      const revision = ++settingsRevision;
      const saved = await storage?.get("watchLayout.visibility", null);
      if (revision !== settingsRevision) return;
      if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        visibility = normalizeVisibility(saved);
      } else {
        // Preserve the old Yorumları Gizle toggle as a remove-mode migration.
        const legacyEnabled = await storage?.get("module.hide-comments.enabled", false);
        if (revision !== settingsRevision) return;
        visibility = { ...DEFAULT_VISIBILITY, comments: legacyEnabled === true ? "remove" : "normal" };
      }
      module.settings[0].value = { ...visibility };
    }

    function start() {
      if (document.documentElement.classList.contains("ytmh-youtube-redux-active")) throw new Error("İzleme Alanı Gizle-Kaldır, Eski YouTube Arayüzü ile aynı anda kullanılamaz. Önce Eski YouTube Arayüzü modülünü kapatın.");
      document.documentElement.classList.add("ytmh-watch-layout-visibility-active");
      if (!style?.isConnected) {
        style = document.createElement("style");
        style.id = STYLE_ID;
        // Native comments and the narrow-screen related renderer can be
        // descendants of the primary column. Preserve the known YouTube
        // wrapper path and hide only its video-area sibling branches.
        const primary = "ytd-watch-flexy #columns #primary";
        const independentAreas = "ytd-comments, #related, #secondary, ytd-watch-next-secondary-results-renderer";
        const videoTargets = rootClass => [
          primary + ":not(:has(" + independentAreas + "))",
          primary + ":has(" + independentAreas + ") > :not(" + independentAreas + "):not(:has(" + independentAreas + "))",
          primary + " :is(#primary-inner, #below):has(" + independentAreas + ") > :not(" + independentAreas + "):not(:has(" + independentAreas + "))"
        ].map(selector => ":root." + rootClass + " " + selector).join(",\n");
        style.textContent = `
          ${videoTargets("ytmh-video-remove")},
          :root.ytmh-video-remove.ytmh-comments-remove ytd-watch-flexy #columns #primary:not(:has(#related, #secondary, ytd-watch-next-secondary-results-renderer)),
          :root.ytmh-video-remove.ytmh-recommendations-remove ytd-watch-flexy #columns #primary:not(:has(ytd-comments)),
          :root.ytmh-video-remove.ytmh-comments-remove.ytmh-recommendations-remove ytd-watch-flexy #columns #primary,
          :root.ytmh-comments-remove ytd-watch-flexy #columns #ytmh-comments-column,
          :root.ytmh-comments-remove ytd-watch-flexy #columns #primary ytd-comments,
          :root.ytmh-comments-remove #ytmh-tabbed-watch-layout [data-ytmh-tab-panel="comments"],
          :root.ytmh-recommendations-remove #ytmh-tabbed-watch-layout [data-ytmh-tab-panel="related"],
          :root.ytmh-recommendations-remove ytd-watch-flexy #columns #primary #related,
          :root.ytmh-recommendations-remove ytd-watch-flexy #columns #primary ytd-watch-next-secondary-results-renderer,
          :root.ytmh-recommendations-remove:not(.ytmh-tabbed-watch-layout-active) ytd-watch-flexy #columns #secondary {
            display: none !important;
          }
          ${videoTargets("ytmh-video-hide")},
          :root.ytmh-comments-hide ytd-watch-flexy #columns #ytmh-comments-column,
          :root.ytmh-comments-hide ytd-watch-flexy #columns #primary ytd-comments,
          :root.ytmh-comments-hide #ytmh-tabbed-watch-layout [data-ytmh-tab-panel="comments"],
          :root.ytmh-recommendations-hide #ytmh-tabbed-watch-layout [data-ytmh-tab-panel="related"],
          :root.ytmh-recommendations-hide ytd-watch-flexy #columns #primary #related,
          :root.ytmh-recommendations-hide ytd-watch-flexy #columns #primary ytd-watch-next-secondary-results-renderer,
          :root.ytmh-recommendations-hide:not(.ytmh-tabbed-watch-layout-active) ytd-watch-flexy #columns #secondary {
            visibility: hidden !important;
            pointer-events: none !important;
          }
        `;
        (document.head || document.documentElement).append(style);
      }
      guardStyle();
      applyVisibility();
    }

    async function setSetting(key, value) {
      if (key !== "visibility" || !value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("Geçersiz izleme alanı görünürlük ayarı.");
      }
      const next = normalizeVisibility(value);
      const revision = ++settingsRevision;
      await storage?.set("watchLayout.visibility", next);
      if (revision !== settingsRevision) return;
      visibility = next;
      module.settings[0].value = { ...visibility };
      if (style?.isConnected) applyVisibility();
    }

    function stop() {
      document.documentElement?.classList.remove("ytmh-watch-layout-visibility-active");
      stopStyleGuard();
      style?.remove();
      style = null;
      for (const area of AREAS) {
        for (const mode of MODES) document.documentElement?.classList.remove("ytmh-" + area.value + "-" + mode);
      }
      // Also restore the other layout's grid tracks when this module is disabled.
      document.dispatchEvent(new Event("ytmh-watch-layout-visibility-change"));
    }

    const module = {
      id: "hide-comments",
      storageKeys: ["watchLayout.visibility"],
      label: "İzleme Alanı Gizle-Kaldır",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.20",
      description: "İzleme ekranını, yorumları ve önerilen videoları ayrı ayrı kaldırır veya yerlerini boş bırakarak gizler.",
      details: "Her alan için Kaldır veya Gizle davranışını seçebilirsin. Kaldır seçeneği alanı yerleşimden çıkarır ve kalan alanların genişlemesini sağlar. Gizle seçeneği içeriği görünmez yapar ancak bulunduğu sütunun yerini korur. Aynı seçeneğe tekrar basarak normal görünüme dönebilirsin.",
      defaultEnabled: false,
      settings: [{
        key: "visibility",
        label: "İzleme alanları",
        introducedInVersion: "0.1.0-dev.20",
        type: "layout-actions",
        value: { ...visibility },
        options: AREAS
      }],
      loadSettings,
      setSetting,
      start,
      stop
    };
    return module;
  }

  globalThis.YTMH.createHideCommentsModule = createHideCommentsModule;
})();
