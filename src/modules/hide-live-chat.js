(() => {
  "use strict";

  function createHideLiveChatModule() {
    let enabled = false;
    let pageDataHandler = null;
    let navigationHandler = null;
    let domObserver = null;
    let preferredCollapsed = true;
    let currentChat = null;
    let observedRoot = null;
    let chatClickHandler = null;
    let chatClickFrame = null;

    function updateChatData(data, collapsed) {
      const renderer = data?.liveChatRenderer;
      if (!renderer) return false;
      const wasExpanded =
        renderer.initialDisplayState === "LIVE_CHAT_DISPLAY_STATE_EXPANDED";
      const shouldExpand = !collapsed;
      if (wasExpanded !== shouldExpand) {
        const toggle = renderer.showHideButton?.toggleButtonRenderer;
        if (toggle) [toggle.defaultText, toggle.toggledText] = [toggle.toggledText, toggle.defaultText];
      }
      renderer.initialDisplayState = shouldExpand
        ? "LIVE_CHAT_DISPLAY_STATE_EXPANDED"
        : "LIVE_CHAT_DISPLAY_STATE_COLLAPSED";
      const toggle = renderer.showHideButton?.toggleButtonRenderer;
      if (toggle) toggle.isToggled = shouldExpand;
      return true;
    }

    function onPageDataFetched(event) {
      if (!enabled) return;
      const response = event.detail?.pageData?.response;
      const conversationBar =
        response?.contents?.twoColumnWatchNextResults?.conversationBar;
      if (!conversationBar) return;
      // This feature's contract is "collapsed by default". Do not infer the
      // preference from YouTube's initial expanded state; that would overwrite
      // our default with the very state we are trying to change.
      updateChatData(conversationBar, preferredCollapsed);
      syncChatElement(true);
    }

    function onChatInteraction(event) {
      const target = event.target instanceof Element ? event.target : event.target?.parentElement;
      if (!target?.closest("#show-hide-button, button[aria-label*='collapse chat' i], button[aria-label*='expand chat' i]")) return;
      if (chatClickFrame !== null) cancelAnimationFrame(chatClickFrame);
      chatClickFrame = requestAnimationFrame(() => {
        chatClickFrame = null;
        if (enabled && currentChat?.isConnected) preferredCollapsed = Boolean(currentChat.collapsed);
      });
    }

    function syncChatElement(force = false) {
      const chat = document.getElementById("chat");
      if (!chat) return;
      if (chat !== currentChat) {
        currentChat?.removeEventListener("click", chatClickHandler, true);
        currentChat = chat;
        if (!chatClickHandler) chatClickHandler = onChatInteraction;
        chat.addEventListener("click", chatClickHandler, true);
        chat.collapsed = preferredCollapsed;
      } else if (force) {
        chat.collapsed = preferredCollapsed;
      }
    }

    function onDomChanged(records) {
      if (!enabled) return;
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (node.id === "chat" || node.querySelector?.("#chat")) {
            syncChatElement(true);
            return;
          }
        }
      }
    }

    function attachChatObserver() {
      const root = document.querySelector("#secondary, ytd-watch-flexy #columns, ytm-watch, ytd-watch-flexy");
      if (root === observedRoot) return;
      domObserver?.disconnect();
      domObserver = null;
      observedRoot = root;
      if (!root) return;
      domObserver = new MutationObserver(onDomChanged);
      domObserver.observe(root, { childList: true, subtree: true });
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
        if (!enabled) return;
        syncChatElement(true);
        attachChatObserver();
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      document.addEventListener("yt-page-data-updated", navigationHandler);
      // Observe only the watch-layout subtree that can contain the chat.
      attachChatObserver();
      collapseCurrentChat();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      if (pageDataHandler) document.removeEventListener("yt-page-data-fetched", pageDataHandler);
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        document.removeEventListener("yt-page-data-updated", navigationHandler);
      }
      domObserver?.disconnect();
      domObserver = null;
      observedRoot = null;
      currentChat?.removeEventListener("click", chatClickHandler, true);
      currentChat = null;
      if (chatClickFrame !== null) cancelAnimationFrame(chatClickFrame);
      chatClickFrame = null;
      chatClickHandler = null;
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
