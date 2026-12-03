(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-members-only-style";
  const MARKER = "data-ytmh-members-only-hidden";
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer", "ytd-video-renderer", "ytd-grid-video-renderer",
    "ytd-compact-video-renderer", "yt-lockup-view-model",
    "ytd-reel-item-renderer", "ytd-rich-grid-media"
  ].join(",");
  const MEMBER_LABELS = [
    "members only", "members-only", "member only", "join to watch",
    "üyelere özel", "üyelere özeldir", "katıl üyelerine özel",
    "yalnızca üyeler", "sadece üyeler", "üye özel"
  ];

  function createHideMembersOnlyModule() {
    let observer = null;
    let navigationHandler = null;
    let timer = null;
    let enabled = false;

    function isMembersOnly(card) {
      const nodes = card.querySelectorAll(
        "ytd-badge-supported-renderer, yt-badge-shape, .badge, [aria-label], [overlay-style]"
      );
      for (const node of nodes) {
        const value = [
          node.getAttribute("aria-label") || "",
          node.getAttribute("overlay-style") || "",
          node.textContent || ""
        ].join(" ").replace(/\s+/g, " ").trim().toLocaleLowerCase();
        if (MEMBER_LABELS.some(label => value.includes(label))) return true;
      }
      return false;
    }

    function scan() {
      timer = null;
      if (!enabled) return;
      for (const card of document.querySelectorAll(CARD_SELECTOR)) {
        if (isMembersOnly(card)) card.setAttribute(MARKER, "1");
        else if (card.hasAttribute(MARKER)) card.removeAttribute(MARKER);
      }
    }

    function schedule() {
      if (!enabled || timer) return;
      timer = setTimeout(scan, 180);
    }

    function observe() {
      observer?.disconnect();
      observer = new MutationObserver(schedule);
      observer.observe(document.querySelector("#page-manager") || document.body, {
        childList: true, subtree: true, characterData: true
      });
    }

    function injectStyle() {
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = '[' + MARKER + '="1"]{display:none!important}';
      (document.head || document.documentElement).append(style);
    }

    function start() {
      if (enabled) return;
      enabled = true;
      injectStyle();
      observe();
      navigationHandler = () => { if (enabled) { observe(); schedule(); } };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      schedule();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      clearTimeout(timer);
      timer = null;
      document.querySelectorAll('[' + MARKER + '="1"]').forEach(el => el.removeAttribute(MARKER));
      document.getElementById(STYLE_ID)?.remove();
    }

    return {
      id: "hide-members-only",
      label: "Katıl'a Özel Videoları Gizle",
      category: "İçerik kontrolü",
      isNew: true,
      description: "Yalnızca kanal üyelerine açık video kartlarını gizler.",
      details: "Ana sayfa, arama ve önerilerde YouTube'un 'Üyelere özel' veya 'Members only' olarak işaretlediği video kartlarını gizler. Normal herkese açık videolara dokunmaz. YouTube'un gösterdiği üyelik etiketlerine bağlıdır; etiketi bulunmayan veya farklı biçimde gösterilen içerikler gözden kaçabilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideMembersOnlyModule = createHideMembersOnlyModule;
})();
