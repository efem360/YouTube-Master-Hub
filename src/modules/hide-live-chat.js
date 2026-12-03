(() => {
  "use strict";

  function createHideLiveChatModule() {
    let enabled = false;
    let pageDataHandler = null;
    let navigationHandler = null;
    let domObserver = null;
    let preferredCollapsed = true;
    let currentChat = null;

    function updateChatData(data, collapsed) {
      const renderer = data?.liveChatRenderer;
      if (!renderer) return false;
      const expandedByDefault =
        renderer.initialDisplayState === "LIVE_CHAT_DISPLAY_STATE_EXPANDED";
      if (expandedByDefault && collapsed) {
        renderer.initialDisplayState = "LIVE_CHAT_DISPLAY_STATE_COLLAPSED";
      }
      const toggle = renderer.showHideButton?.toggleButtonRenderer;
      if (toggle) {
        if (expandedByDefault) {
          [toggle.defaultText, toggle.toggledText] = [toggle.toggledText, toggle.defaultText];
        }
        toggle.isToggled = !collapsed;
      }
      return true;
    }

    function onPageDataFetched(event) {
      if (!enabled) return;
      const response = event.detail?.pageData?.response;
      const conversationBar =
        response?.contents?.twoColumnWatchNextResults?.conversationBar;
      if (!conversationBar) return;
      const chat = document.getElementById("chat");
      // İlk açılışta sohbet kapalı başlar; aynı sekmede gezinirken kullanıcının
      // o anki açık/kapalı tercihi korunur.
      if (chat) preferredCollapsed = Boolean(chat.collapsed);
      updateChatData(conversationBar, preferredCollapsed);
    }

    function syncChatElement() {
      const chat = document.getElementById("chat");
      if (!chat || chat === currentChat) return;
      currentChat = chat;
      chat.collapsed = preferredCollapsed;
    }

    function onDomChanged(records) {
      if (!enabled) return;
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (node.id === "chat" || node.querySelector?.("#chat")) {
            syncChatElement();
            return;
          }
        }
      }
    }

    function collapseCurrentChat() {
      const chat = document.getElementById("chat");
      if (chat) {
        currentChat = chat;
        chat.collapsed = preferredCollapsed;
      }
    }

    function start() {
      if (enabled) return;
      enabled = true;
      pageDataHandler = onPageDataFetched;
      document.addEventListener("yt-page-data-fetched", pageDataHandler);
      navigationHandler = () => {
        if (enabled) syncChatElement();
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      // document_idle can run after yt-page-data-fetched on the first load.
      // Watch only for #chat insertion/replacement; no polling is needed.
      domObserver = new MutationObserver(onDomChanged);
      domObserver.observe(document.documentElement, { childList: true, subtree: true });
      collapseCurrentChat();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      if (pageDataHandler) document.removeEventListener("yt-page-data-fetched", pageDataHandler);
      if (navigationHandler) document.removeEventListener("yt-navigate-finish", navigationHandler);
      domObserver?.disconnect();
      domObserver = null;
      currentChat = null;
      pageDataHandler = navigationHandler = null;
    }

    return {
      id: "hide-live-chat",
      label: "Canlı Sohbeti Varsayılan Olarak Gizle",
      category: "Görünüm ve kişiselleştirme",
      isNew: true,
      description: "Canlı yayın sohbetini başlangıçta kapalı açar.",
      details: "Canlı yayın sayfası yüklenirken sohbeti kapalı başlatır. İlk yüklemede sohbet öğesi geç oluşturulursa DOM değişimini izleyerek kapatır; sürekli tarama yapmaz. YouTube içinde başka videoya geçtiğinizde mevcut sohbetin açık/kapalı durumunu yeni sayfaya taşır. YouTube'un sayfa verisi ve sohbet bileşeni yapısına bağlıdır.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideLiveChatModule = createHideLiveChatModule;
})();
