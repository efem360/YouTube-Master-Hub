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
  const BADGE_SELECTOR = [
    "ytd-badge-supported-renderer", "ytd-badge-supported-renderer .badge",
    "ytm-badge", "ytm-badge-shape", "yt-badge-shape", "badge-shape",
    ".yt-badge-shape", ".yt-badge-shape__text",
    '[aria-label*="member" i]', '[aria-label*="üye" i]',
    '[aria-label*="katıl" i]', '[aria-label*="join to watch" i]',
    '[aria-description]', '[data-tooltip-text]',
    '[title*="member" i]', '[title*="üye" i]', '[title*="katıl" i]'
  ].join(",");
  const isMembersOnlyLabel = globalThis.YTMH.isMembersOnlyLabel;

  function createHideMembersOnlyModule() {
    let content = null;
    let observer = null;
    let pageObserver = null;
    let navigationHandler = null;
    let enabled = false;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `:is(${CONTENT_SELECTOR}) .${HIDDEN_CLASS}{display:none!important}`;

    function cardFor(element) {
      const card = element.closest(CARD_SELECTOR);
      return card?.closest("ytd-rich-item-renderer") ??
        card?.closest("yt-lockup-view-model") ?? card;
    }

    function collectCards(element, cards) {
      if (!(element instanceof Element)) return;
      if (element.matches(BADGE_SELECTOR)) cards.add(cardFor(element));
      if (element.classList.contains(HIDDEN_CLASS)) cards.add(element);
      for (const match of element.querySelectorAll(`${BADGE_SELECTOR},.${HIDDEN_CLASS}`)) {
        cards.add(match.classList.contains(HIDDEN_CLASS) ? match : cardFor(match));
      }
    }

    function badgeLabels(badge) {
      return [
        badge.getAttribute("aria-label"),
        badge.getAttribute("title"),
        badge.getAttribute("aria-description"),
        badge.getAttribute("data-tooltip-text"),
        badge.textContent
      ].filter(Boolean);
    }

    function updateCards(cards) {
      for (const card of cards) {
        if (!card || !content?.contains(card)) continue;
        const badges = [...card.querySelectorAll(BADGE_SELECTOR)];
        if (card.matches?.(BADGE_SELECTOR)) badges.unshift(card);
        const hide = badges.some(badge => {
          if (cardFor(badge) !== card || badge.closest('[hidden],[aria-hidden="true"]')) return false;
          return badgeLabels(badge).some(isMembersOnlyLabel);
        });
        card.classList.toggle(HIDDEN_CLASS, hide);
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
      content = next;
      if (!content) return;
      if (!style.isConnected) (document.head || document.documentElement).append(style);
      observer = new MutationObserver(records => {
        const cards = new Set();
        for (const record of records) {
          const target = record.target instanceof Element
            ? record.target : record.target.parentElement;
          if (!target) continue;
          if (target.closest(BADGE_SELECTOR) || record.removedNodes.length) {
            cards.add(cardFor(target));
          }
          if (record.type === "attributes" && record.attributeName !== "aria-label") {
            collectCards(target, cards);
          }
          for (const node of record.addedNodes) collectCards(node, cards);
          if (record.type === "characterData") cards.add(cardFor(target));
        }
        updateCards(cards);
      });
      observer.observe(content, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ["aria-label", "aria-description", "data-tooltip-text", "title", "hidden"]
      });
      scanAll();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      pageObserver = new MutationObserver(() => {
        if (!content?.isConnected) connect();
      });
      pageObserver.observe(document.documentElement, { childList: true, subtree: true });
      connect();
      navigationHandler = () => { if (enabled) connect(); };
      document.addEventListener("yt-navigate-finish", navigationHandler, true);
      document.addEventListener("yt-page-data-updated", navigationHandler, true);
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      pageObserver?.disconnect();
      observer = pageObserver = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler, true);
        document.removeEventListener("yt-page-data-updated", navigationHandler, true);
      }
      navigationHandler = null;
      document.querySelectorAll("." + HIDDEN_CLASS).forEach(card => card.classList.remove(HIDDEN_CLASS));
      style.remove();
      content = null;
    }

    return {
      id: "hide-members-only",
      label: "Katıl'a Özel Videoları Gizle",
      category: "İçerik kontrolü",
      isNew: true,
      description: "Yalnızca kanal üyelerine açık video kartlarını gizler.",
      details: "YouTube'un 'Üyelere özel', 'Katıl'a özel' veya 'Members only' rozeti taşıyan video kartlarını gizler. Ana sayfa, arama, oynatma listeleri ve Shorts kartlarında çalışacak şekilde YouTube'un masaüstü ve mobil kart türlerini izler. Normal herkese açık videolara dokunmaz. YouTube'un rozet metni veya sayfa yapısı değişirse bazı içerikler gözden kaçabilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideMembersOnlyModule = createHideMembersOnlyModule;
})();
