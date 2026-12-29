(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-members-only-style";
  const HIDDEN_CLASS = "ytmh-members-only-hidden";
  const CONTENT_SELECTOR = "ytd-page-manager, #page-manager.ytd-app, ytm-app";
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer", "ytd-video-renderer", "ytd-grid-video-renderer",
    "ytd-compact-video-renderer", "ytd-playlist-video-renderer",
    "ytd-playlist-panel-video-renderer", "ytd-reel-item-renderer",
    "ytd-reel-video-renderer", "yt-lockup-view-model",
    ".yt-lockup-view-model--wrapper", "ytm-compact-video-renderer",
    "ytm-video-with-context-renderer"
  ].join(",");
  const MEMBERSHIP_BADGE_MARKERS = [
    ".yt-badge-shape--membership", ".badge-style-type-members-only",
    '.ytBadgeShapeText[ytBadgeShapeText="Members only" i]',
    '[aria-label="Members only" i]',
    'svg path[d^="M6 .5a5.5 5.5 0"]'
  ].join(",");
  const STRUCTURAL_BADGE_SELECTOR = [
    "ytd-badge-supported-renderer", "ytm-badge", "ytm-badge-shape",
    "yt-badge-shape", "badge-shape", ".yt-badge-shape", ".yt-badge-shape__text",
    ".badge-shape-wiz__text", ".ytBadgeShapeText", ".ytBadgeShapeCommerce",
    "[ytBadgeShapeText]", ".ytContentMetadataViewModelBadge",
    ".yt-content-metadata-view-model-wiz__badge",
    ".yt-badge-shape--membership", ".badge-style-type-members-only"
  ].join(",");
  const VIDEO_TITLE_SELECTOR = [
    "#video-title", "#video-title-link", "h3",
    ".yt-lockup-metadata-view-model-wiz__title", ".yt-lockup-view-model-wiz__title",
    ".yt-lockup-metadata-view-model__title", ".yt-lockup-view-model__title",
    "a[href]"
  ].join(",");
  const BADGE_SELECTOR = [
    "ytd-badge-supported-renderer", "ytd-badge-supported-renderer .badge",
    "ytm-badge", "ytm-badge-shape", "yt-badge-shape", "badge-shape",
    ".yt-badge-shape", ".yt-badge-shape__text", ".badge-shape-wiz__text",
    ".ytBadgeShapeText", ".ytBadgeShapeCommerce", "[ytBadgeShapeText]",
    ".ytContentMetadataViewModelBadge", ".yt-content-metadata-view-model-wiz__badge",
    ".yt-badge-shape--membership", ".badge-style-type-members-only",
    '[aria-label*="member" i]', '[aria-label*="üye" i]',
    '[aria-label*="katıl" i]', '[aria-label*="join to watch" i]', '[aria-label="Members only" i]',
    '[aria-description*="member" i]', '[aria-description*="üye" i]', '[aria-description*="katıl" i]',
    '[data-tooltip-text*="member" i]', '[data-tooltip-text*="üye" i]', '[data-tooltip-text*="katıl" i]',
    '[title*="member" i]', '[title*="üye" i]', '[title*="katıl" i]',
    '[ytBadgeShapeText="Members only" i]', '[ytBadgeShapeText="Üyelere özel" i]',
    MEMBERSHIP_BADGE_MARKERS
  ].join(",");
  const isMembersOnlyLabel = globalThis.YTMH.isMembersOnlyLabel;

  function createHideMembersOnlyModule() {
    let content = null;
    let observer = null;
    let unsubscribeRoots = null;
    const hiddenCards = new Set();
    let navigationHandler = null;
    let enabled = false;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = ":is(" + CONTENT_SELECTOR + ") ." + HIDDEN_CLASS + "{display:none!important}";

    function cardFor(element) {
      const lockup = element.closest("yt-lockup-view-model");
      const lockupWrapper = lockup?.closest(".yt-lockup-view-model--wrapper");
      if (lockupWrapper) return lockupWrapper;
      const richItem = element.closest("ytd-rich-item-renderer");
      if (richItem) return richItem;
      return element.closest(CARD_SELECTOR);
    }

    function collectCards(element, cards) {
      if (!(element instanceof Element)) return;
      if (element.matches(BADGE_SELECTOR)) cards.add(cardFor(element));
      if (element.classList.contains(HIDDEN_CLASS)) cards.add(element);
      for (const match of element.querySelectorAll(`${BADGE_SELECTOR},.${HIDDEN_CLASS}`)) {
        cards.add(match.classList.contains(HIDDEN_CLASS) ? match : cardFor(match));
      }
    }

    // The card itself is hidden by our stylesheet; inspect the descendant
    // badge/containers without treating our own card display:none as invisibility.
    function badgeVisible(badge, card, visibilityCache) {
      for (let node = badge; node && node !== card; node = node.parentElement) {
        if (!visibilityCache.has(node)) {
          const style = getComputedStyle(node);
          visibilityCache.set(node, !node.hidden && style.display !== "none" &&
            style.visibility !== "hidden" && style.visibility !== "collapse");
        }
        if (!visibilityCache.get(node)) return false;
      }
      return true;
    }

    function visibleBadgeText(badge, card, visibilityCache) {
      const walker = document.createTreeWalker(badge, NodeFilter.SHOW_TEXT);
      const fragments = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (badgeVisible(node.parentElement, card, visibilityCache)) fragments.push(node.nodeValue);
      }
      return fragments.join("");
    }

    function badgeLabels(badge, card, visibilityCache) {
      return [
        badge.getAttribute("aria-label"),
        badge.getAttribute("title"),
        badge.getAttribute("aria-description"),
        badge.getAttribute("data-tooltip-text"),
        visibleBadgeText(badge, card, visibilityCache)
      ].filter(Boolean);
    }

    function isBadgeCandidate(badge) {
      // Titles and accessible video links may contain membership words even
      // when the video is public. A real badge inside a link still qualifies.
      return Boolean(badge.closest(STRUCTURAL_BADGE_SELECTOR)) ||
        !badge.closest(VIDEO_TITLE_SELECTOR);
    }

    function restoreHiddenCard(card) {
      card.classList.remove(HIDDEN_CLASS);
      hiddenCards.delete(card);
    }

    function restoreRemovedCards(node) {
      if (!(node instanceof Element)) return;
      if (node.classList.contains(HIDDEN_CLASS)) restoreHiddenCard(node);
      for (const card of node.querySelectorAll("." + HIDDEN_CLASS)) restoreHiddenCard(card);
    }

    function updateCards(cards) {
      for (const card of cards) {
        if (!card || !content?.contains(card)) continue;
        const badges = [...card.querySelectorAll(BADGE_SELECTOR)];
        if (card.matches?.(BADGE_SELECTOR)) badges.unshift(card);
        const visibilityCache = new Map();
        const hide = badges.some(badge => {
          if (cardFor(badge) !== card || !isBadgeCandidate(badge) || badge.closest("[hidden]") || !badgeVisible(badge, card, visibilityCache)) return false;
          return badge.matches(MEMBERSHIP_BADGE_MARKERS) || badgeLabels(badge, card, visibilityCache).some(isMembersOnlyLabel);
        });
        card.classList.toggle(HIDDEN_CLASS, hide);
        if (hide) hiddenCards.add(card);
        else hiddenCards.delete(card);
      }
    }

    function scanAll() {
      if (!content) return;
      const cards = new Set();
      collectCards(content, cards);
      updateCards(cards);
    }

    function connect() {
      const next = document.querySelector(CONTENT_SELECTOR);
      if (next === content) { scanAll(); return; }
      observer?.disconnect();
      for (const card of hiddenCards) restoreHiddenCard(card);
      content = next;
      if (!content) return;
      if (!style.isConnected) (document.head || document.documentElement).append(style);
      observer = new MutationObserver(records => {
        const cards = new Set();
        for (const record of records) {
          const target = record.target instanceof Element
            ? record.target : record.target.parentElement;
          if (!target) continue;
          if (record.type === "attributes") {
            const card = cardFor(target);
            if (record.attributeName === "hidden" || (record.attributeName === "style" && card) || target.matches(BADGE_SELECTOR) || target.closest(BADGE_SELECTOR) ||
                card?.classList.contains(HIDDEN_CLASS) || (card && target.querySelector(BADGE_SELECTOR))) {
              if (card) cards.add(card);
              collectCards(target, cards);
            }
            continue;
          }
          if (record.type === "characterData") {
            const badge = target.closest(BADGE_SELECTOR);
            if (badge) cards.add(cardFor(badge));
            continue;
          }
          if (record.type === "childList") {
            if (record.removedNodes.length || target.closest(BADGE_SELECTOR)) cards.add(cardFor(target));
            for (const node of record.removedNodes) restoreRemovedCards(node);
            for (const node of record.addedNodes) collectCards(node, cards);
          }
        }
        updateCards(cards);
      });
      observer.observe(content, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ["class", "aria-label", "aria-description", "data-tooltip-text", "title", "hidden", "ytbadgeshapetext", "d", "style"]
      });
      scanAll();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      connect();
      if (document.documentElement && globalThis.YTMH.DOMMutationBus) {
        unsubscribeRoots = globalThis.YTMH.DOMMutationBus.subscribe({
          root: document.documentElement, selector: CONTENT_SELECTOR,
          deep: true, includeAncestors: false,
          callback: () => {
            if (enabled && document.querySelector(CONTENT_SELECTOR) !== content) connect();
          }
        });
      }
      navigationHandler = () => { if (enabled) connect(); };
      document.addEventListener("yt-navigate-finish", navigationHandler, true);
      document.addEventListener("yt-page-data-updated", navigationHandler, true);
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      unsubscribeRoots?.();
      unsubscribeRoots = null;
      observer?.disconnect();
      observer = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler, true);
        document.removeEventListener("yt-page-data-updated", navigationHandler, true);
      }
      navigationHandler = null;
      for (const card of hiddenCards) restoreHiddenCard(card);
      document.querySelectorAll("." + HIDDEN_CLASS).forEach(card => card.classList.remove(HIDDEN_CLASS));
      style.remove();
      content = null;
    }

    return {
      id: "hide-members-only",
      label: "Yalnızca Üyelere Açık Videoları Gizle",
      category: "İçerik kontrolü",
      introducedInVersion: "0.1.0-dev.15",
      isNew: true,
      description: "Yalnızca kanal üyelerine açık video kartlarını gizler.",
      details: "Yalnızca kanal üyelerine açık videoları ana sayfada, arama sonuçlarında ve video listelerinde gizler. Herkese açık videolar görünmeye devam eder. YouTube bu videoları farklı göstermeye başlarsa bazıları görünmeye devam edebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideMembersOnlyModule = createHideMembersOnlyModule;
})();
