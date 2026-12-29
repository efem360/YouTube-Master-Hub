(() => {
  "use strict";
  const STYLE_ID = "ytmh-comments-side-style";
  const LAYOUT_MARKER = "data-ytmh-comments-layout";
  const WRAPPER_MARKER = "data-ytmh-comments-wrapper";
  const PLACEHOLDER_TEXT = "YTMH comments position";
  const DEFAULT_ORDER = "comments-video-recommendations";
  const ORDER_OPTIONS = [
    { value: "comments-video-recommendations", label: "Yorumlar · Video · Öneriler" },
    { value: "comments-recommendations-video", label: "Yorumlar · Öneriler · Video" },
    { value: "video-comments-recommendations", label: "Video · Yorumlar · Öneriler" },
    { value: "video-recommendations-comments", label: "Video · Öneriler · Yorumlar" },
    { value: "recommendations-comments-video", label: "Öneriler · Yorumlar · Video" },
    { value: "recommendations-video-comments", label: "Öneriler · Video · Yorumlar" }
  ];

  function createCommentsSideModule(storage) {
    let style = null;
    let observer = null;
    let current = null;
    let order = DEFAULT_ORDER;
    let scanQueued = false;
    let settingsRevision = 0;
    let lifecycle = 0;
    let enabled = false;

    const isRemoved = name => document.documentElement?.classList.contains("ytmh-" + name + "-remove") === true;

    const applyOrder = () => {
      if (!current?.columns) return;
      current.columns.setAttribute(LAYOUT_MARKER, "");
      const parts = order.split("-");
      const visibleParts = parts.filter(name => !isRemoved(name));
      // Explicit grid areas are deterministic even when YouTube changes the
      // DOM order or adds extra wrappers around the primary/secondary columns.
      current.columns.style.setProperty("--ytmh-grid-template-areas", '"' + (visibleParts.length ? visibleParts.join(" ") : ".") + '"');
      const hasVideo = visibleParts.includes("video");
      const tracks = visibleParts.map(name => {
        if (name === "video") return "minmax(420px, 1fr)";
        return hasVideo ? (name === "comments" ? "var(--comment-column-width)" : "var(--right-column-width)") : "minmax(0, 1fr)";
      });
      current.columns.style.setProperty("--ytmh-grid-template-columns", tracks.length ? tracks.join(" ") : "minmax(0, 1fr)");
    };

    function ownedPlaceholders(primary) {
      const placeholders = [];
      if (primary) {
        const walker = document.createTreeWalker(primary, NodeFilter.SHOW_COMMENT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.nodeValue === PLACEHOLDER_TEXT) placeholders.push(node);
        }
      }
      return placeholders;
    }

    // A native framework may clone a marked columns subtree, including the
    // moved renderer and its comment-position placeholder. Restore only
    // explicitly owned copies; never use an ID alone to remove an aside.
    function restoreCopiedLayout(columns) {
      if (!columns?.hasAttribute(LAYOUT_MARKER)) return;
      const primary = columns.querySelector("#primary");
      const placeholders = ownedPlaceholders(primary);
      const placeholder = placeholders[0];
      for (const wrapper of columns.querySelectorAll("aside[" + WRAPPER_MARKER + "]")) {
        if (wrapper.parentElement !== columns) continue;
        const comments = wrapper.querySelector("ytd-comments");
        if (comments && !primary?.querySelector("ytd-comments")) {
          if (placeholder?.parentNode) placeholder.parentNode.insertBefore(comments, placeholder);
          else if (primary) (primary.querySelector("#primary-inner") || primary).append(comments);
          else columns.insertBefore(comments, wrapper);
        }
        retireCopiedWrapper(wrapper);
      }
      placeholders.forEach(node => node.remove());
      columns.removeAttribute(LAYOUT_MARKER);
      columns.style.removeProperty("--ytmh-grid-template-areas");
      columns.style.removeProperty("--ytmh-grid-template-columns");
    }

    function restoreRetiredCopies(records) {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node.nodeType !== 1 || node.isConnected) continue;
          const copies = [...node.querySelectorAll("[" + LAYOUT_MARKER + "]")];
          if (node.hasAttribute(LAYOUT_MARKER)) copies.unshift(node);
          for (const columns of copies) {
            if (columns !== current?.columns) restoreCopiedLayout(columns);
          }
          // Consecutive same-task aside replacements can retire an
          // intermediate untracked copy before the observer ever sees it.
          if (node !== current?.wrapper && node.matches("aside[" + WRAPPER_MARKER + "]")) {
            retireCopiedWrapper(node);
          }
          // A same-columns primary replacement can retire a copied position
          // without retiring the columns themselves.
          if (node.matches("#primary, #primary-inner")) {
            ownedPlaceholders(node).forEach(placeholder => placeholder.remove());
          }
        }
      }
    }

    function retireCopiedWrapper(wrapper) {
      wrapper.querySelector("ytd-comments")?.remove();
      wrapper.removeAttribute(WRAPPER_MARKER);
      if (wrapper.id === "ytmh-comments-column") wrapper.removeAttribute("id");
      wrapper.remove();
    }

    function reconcileCopiedWrapper() {
      const columns = current?.columns;
      const old = current?.wrapper;
      if (!columns || !old || !columns.hasAttribute(LAYOUT_MARKER)) return;
      const copies = [...columns.querySelectorAll("aside[" + WRAPPER_MARKER + "]")]
        .filter(wrapper => wrapper.parentElement === columns);
      // The native framework may replace just the owned aside while keeping
      // its original comment-position placeholder. Use the current renderer,
      // not the retired detached renderer, when restoring the layout.
      if (old.parentElement !== columns && copies.length === 1) {
        current.wrapper = copies[0];
        current.comments = copies[0].querySelector("ytd-comments");
        retireCopiedWrapper(old);
      }
    }

    function reconcilePrimaryPosition() {
      const primary = current?.columns?.querySelector("#primary");
      if (!current?.wrapper) return primary;
      const tracked = current.placeholder;
      if (tracked && primary?.contains(tracked)) return primary;
      tracked?.remove();
      const placeholders = ownedPlaceholders(primary);
      current.placeholder = placeholders.shift() || null;
      placeholders.forEach(placeholder => placeholder.remove());
      return primary;
    }

    function restoreComments({ discard = false } = {}) {
      if (!current) return;
      reconcileCopiedWrapper();
      const primary = reconcilePrimaryPosition();
      const { placeholder, wrapper, columns } = current;
      // The framework may replace the moved renderer inside our wrapper.
      // Restore its current native child, not a detached retired renderer.
      const comments = wrapper?.querySelector("ytd-comments") || null;
      // A fresh native primary renderer takes precedence over the retired
      // moved renderer, including a stop before the mutation callback runs.
      if (!discard && comments && !primary?.querySelector("ytd-comments")) {
        if (placeholder?.parentNode) placeholder.parentNode.insertBefore(comments, placeholder);
        else if (primary) (primary.querySelector("#primary-inner") || primary).append(comments);
        else if (columns && wrapper.parentElement === columns) columns.insertBefore(comments, wrapper);
      }
      placeholder?.remove();
      if (wrapper) retireCopiedWrapper(wrapper);
      current?.columns?.removeAttribute(LAYOUT_MARKER);
      current?.columns?.style.removeProperty("--ytmh-grid-template-areas");
      current?.columns?.style.removeProperty("--ytmh-grid-template-columns");
      current = null;
    }

    function syncLayout() {
      if (!style?.isConnected) return;
      const columns = document.querySelector("ytd-watch-flexy #columns");
      if (columns !== current?.columns) {
        restoreComments();
        restoreCopiedLayout(columns);
      }
      if (window.innerWidth < 1280) {
        restoreComments();
        return;
      }
      if (!columns) {
        restoreComments();
        return;
      }
      const replacement = columns.querySelector("#primary ytd-comments");
      const sameColumns = current?.columns === columns;
      if (sameColumns) {
        reconcileCopiedWrapper();
        reconcilePrimaryPosition();
      }
      if (sameColumns && !replacement && current.wrapper?.isConnected) {
        current.comments = current.wrapper.querySelector("ytd-comments");
      }
      if (sameColumns && !replacement && (!current.comments || (current.comments.isConnected && current.wrapper?.isConnected))) {
        applyOrder();
        return;
      }
      restoreComments({ discard: sameColumns && Boolean(replacement) });
      const comments = columns.querySelector("#primary ytd-comments");
      const primary = columns.querySelector("#primary");
      if (!comments || !primary || !comments.parentNode) {
        // Apply visibility-driven tracks before comments load (or when comments
        // are disabled on a video). The late renderer can still be moved later.
        current = { columns, comments: null, placeholder: null, wrapper: null };
        applyOrder();
        return;
      }

      const placeholder = document.createComment(PLACEHOLDER_TEXT);
      comments.parentNode.insertBefore(placeholder, comments);
      const wrapper = document.createElement("aside");
      wrapper.id = "ytmh-comments-column";
      wrapper.setAttribute(WRAPPER_MARKER, "");
      wrapper.setAttribute("aria-label", "YouTube yorumları");
      wrapper.append(comments);
      columns.append(wrapper);
      current = { columns, comments, placeholder, wrapper };
      applyOrder();
    }

    function queueSync() {
      if (scanQueued) return;
      scanQueued = true;
      queueMicrotask(() => {
        scanQueued = false;
        syncLayout();
      });
    }

    async function start() {
      if (document.documentElement.classList.contains("ytmh-youtube-redux-active")) throw new Error("Video, Yorumlar, Öneriler Konumunu Değiştir, Eski YouTube Arayüzü ile aynı anda kullanılamaz. Önce Eski YouTube Arayüzü modülünü kapatın.");
      if (document.documentElement.classList.contains("ytmh-tabbed-watch-layout-enabled")) throw new Error("Yorumları Video Yanına Taşı, Sekmeli Görünüm ile aynı anda kullanılamaz.");
      if (enabled) return;
      enabled = true;
      const generation = ++lifecycle;
      const revision = settingsRevision;
      let saved;
      try {
        saved = await storage?.get("commentsSide.order", DEFAULT_ORDER) || DEFAULT_ORDER;
      } catch (error) {
        if (generation === lifecycle) enabled = false;
        throw error;
      }
      if (!enabled || generation !== lifecycle) return;
      if (revision === settingsRevision) {
        order = ORDER_OPTIONS.some(option => option.value === saved) ? saved : DEFAULT_ORDER;
        module.settings[0].value = order;
      }
      document.documentElement.classList.add("ytmh-comments-side-active");
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        :root {
          --comment-column-width: clamp(280px, 22vw, 360px);
          --right-column-width: clamp(340px, 28vw, 420px);
          --column-spacing: 12px;
        }
        @media (min-width: 1280px) {
          ytd-watch-flexy #columns {
            display: grid !important;
            grid-template-columns: var(--ytmh-grid-template-columns, var(--comment-column-width) minmax(420px, 1fr) var(--right-column-width)) !important;
            grid-template-areas: var(--ytmh-grid-template-areas, "comments video recommendations") !important;
            grid-auto-flow: row !important;
            align-items: start !important;
            gap: var(--column-spacing) !important;
            width: 100% !important;
            min-width: 0 !important;
          }
          ytd-watch-flexy #columns #primary {
            position: relative !important;
            grid-area: video !important;
            z-index: 3 !important;
            isolation: isolate !important;
            min-width: 0 !important;
            grid-column: auto !important;
            width: auto !important;
            max-width: none !important;
            padding: 0 !important;
            box-sizing: border-box !important;
          }
          ytd-watch-flexy #columns #primary > #primary-inner,
          ytd-watch-flexy #columns #primary #player,
          ytd-watch-flexy #columns #primary #info,
          ytd-watch-flexy #columns #primary #meta,
          ytd-watch-flexy #columns #primary #player-container-outer,
          ytd-watch-flexy #columns #primary #player-container-inner {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
          }
          ytd-watch-flexy #columns #primary video {
            max-width: 100% !important;
            height: auto !important;
          }
          ytd-watch-flexy #columns #primary .ytp-chrome-bottom {
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          ytd-watch-flexy #columns #secondary {
            grid-area: recommendations !important;
            width: auto !important;
            min-width: 0 !important;
            max-width: none !important;
            height: calc(100vh - 88px) !important;
            max-height: calc(100vh - 88px) !important;
            margin: 0 !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            position: sticky !important;
            top: 72px !important;
            z-index: 1 !important;
          }
          ytd-watch-flexy #columns #ytmh-comments-column {
            grid-area: comments !important;
            width: auto !important;
            min-width: 0 !important;
            max-width: none !important;
            height: calc(100vh - 88px) !important;
            max-height: calc(100vh - 88px) !important;
            margin: 0 !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            position: sticky !important;
            top: 72px !important;
            z-index: 1 !important;
          }
          #ytmh-comments-column ytd-comments {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          ytd-watch-flexy #columns #secondary > *,
          ytd-watch-flexy #columns #secondary ytd-compact-video-renderer,
          ytd-watch-flexy #columns #secondary ytd-compact-radio-renderer,
          ytd-watch-flexy #columns #secondary ytd-compact-playlist-renderer,
          ytd-watch-flexy #columns #secondary yt-lockup-view-model { width: 100%; max-width: 100%; }
        }
        @media (min-width: 1280px) and (max-width: 1450px) {
          :root { --comment-column-width: 280px; --right-column-width: 340px; --column-spacing: 10px; }
          ytd-watch-flexy #columns #primary { min-width: 0 !important; }
        }
        @media (max-width: 1279px) {
          ytd-watch-flexy #columns { display: block !important; }
          ytd-watch-flexy #columns #primary { padding: 0 !important; }
        }
        #chips-below,
        ytd-mealbar-promo-renderer,
        #cinematics,
        div#masthead.ytd-rich-grid-renderer,
        ytd-ad-hover-text-button-renderer,
        ytd-action-companion-ad-renderer,
        .ytp-cards-teaser { display: none !important; }
        ytd-ad-slot-renderer { position: relative; }
        #content ytd-ad-slot-renderer::before {
          content: ""; position: absolute; inset: 0;
          background: var(--yt-spec-base-background, #0f0f0f); z-index: 10;
        }
      `;
      (document.head || document.documentElement).append(style);
      syncLayout();
      observer = new MutationObserver(records => {
        restoreRetiredCopies(records);
        for (const record of records) {
          const nodes = [...record.addedNodes, ...record.removedNodes];
          if (nodes.some(node => node.nodeType === 1 &&
            (node.matches?.("ytd-comments, #primary, #primary-inner, #columns, ytd-watch-flexy") ||
             node.querySelector?.("ytd-comments, #primary, #primary-inner, #columns, ytd-watch-flexy")))) {
            queueSync();
            break;
          }
        }
      });
      observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
      document.addEventListener("yt-navigate-finish", queueSync);
      window.addEventListener("resize", queueSync, { passive: true });
      document.addEventListener("ytmh-watch-layout-visibility-change", applyOrder);
    }

    async function setSetting(key, value) {
      if (key !== "order" || !ORDER_OPTIONS.some(option => option.value === value)) {
        throw new Error("Geçersiz video/yorum/öneri sıralaması.");
      }
      const revision = ++settingsRevision;
      await storage?.set("commentsSide.order", value);
      if (revision !== settingsRevision) return;
      order = value;
      applyOrder();
      const setting = module.settings.find(item => item.key === "order");
      if (setting) setting.value = order;
    }

    function stop() {
      enabled = false;
      lifecycle++;
      document.documentElement.classList.remove("ytmh-comments-side-active");
      restoreRetiredCopies(observer?.takeRecords() || []);
      observer?.disconnect();
      observer = null;
      document.removeEventListener("yt-navigate-finish", queueSync);
      window.removeEventListener("resize", queueSync);
      document.removeEventListener("ytmh-watch-layout-visibility-change", applyOrder);
      restoreComments();
      document.querySelectorAll("ytd-watch-flexy #columns[" + LAYOUT_MARKER + "]").forEach(restoreCopiedLayout);
      style?.remove();
      style = null;
    }

    const module = {
      id: "comments-side",
      storageKeys: ["commentsSide.order"],
      label: "Video, Yorumlar, Öneriler Konumunu Değiştir",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.15",
      description: "Yorumları, videoyu ve önerileri üç sütunda istediğin sıraya yerleştirir.",
      details: "Geniş ekranlarda yorumlar, video ve öneriler ayrı sütunlarda gösterilir. Altı görsel yerleşim arasından seçim yapabilirsin. Sütun genişlikleri ekran alanına göre dengelenir; yorumlar ve öneriler bağımsız kaydırılır. İzleme Alanı Görünürlüğü ayarlarıyla alanları kaldırabilir veya boşluklarını koruyarak gizleyebilirsin.",
      defaultEnabled: false,
      settings: [{
        key: "order",
        label: "Yerleşim düzeni",
        introducedInVersion: "0.1.0-dev.20",
        type: "layout-order",
        value: order,
        options: ORDER_OPTIONS
      }],
      loadSettings: async () => {
        const revision = ++settingsRevision;
        const saved = await storage?.get("commentsSide.order", DEFAULT_ORDER) || DEFAULT_ORDER;
        if (revision !== settingsRevision) return;
        order = ORDER_OPTIONS.some(option => option.value === saved) ? saved : DEFAULT_ORDER;
        module.settings[0].value = order;
      },
      setSetting,
      start,
      stop
    };
    return module;
  }
  globalThis.YTMH.createCommentsSideModule = createCommentsSideModule;
})();
