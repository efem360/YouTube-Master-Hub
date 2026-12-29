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
    let chatState = null;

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
      const clickedChat = currentChat;
      const before = Boolean(clickedChat?.collapsed);
      if (chatClickFrame !== null) cancelAnimationFrame(chatClickFrame);
      chatClickFrame = requestAnimationFrame(() => {
        chatClickFrame = null;
        if (enabled && currentChat === clickedChat && currentChat?.isConnected) {
          preferredCollapsed = Boolean(currentChat.collapsed);
          if (preferredCollapsed !== before) chatState = null; // user's choice owns this state
        }
      });
    }

    function releaseChat() {
      if (!currentChat) return;
      currentChat.removeEventListener("click", chatClickHandler, true);
      if (chatState && Boolean(currentChat.collapsed) === chatState.applied) {
        currentChat.collapsed = chatState.original;
      }
      if (chatClickFrame !== null) cancelAnimationFrame(chatClickFrame);
      chatClickFrame = null;
      currentChat = null;
      chatState = null;
    }

    function isWatchRoute() {
      return location.pathname === "/watch" || location.pathname.startsWith("/live/");
    }

    function syncChatElement(force = false) {
      const chat = isWatchRoute() ? document.getElementById("chat") : null;
      if (chat !== currentChat) {
        releaseChat();
        currentChat = chat;
        if (!chat) return;
        if (!chatClickHandler) chatClickHandler = onChatInteraction;
        chat.addEventListener("click", chatClickHandler, true);
        force = true;
      }
      // A page-data event can fire synchronously inside the owner's toggle
      // handler, before our frame has captured the resulting manual choice.
      if (chatClickFrame !== null) return;
      if (chat && force && Boolean(chat.collapsed) !== preferredCollapsed) {
        chatState = { original: chat.collapsed, applied: preferredCollapsed };
        chat.collapsed = preferredCollapsed;
      }
    }

    function chatRoot() {
      if (!isWatchRoute()) return null;
      return document.querySelector("#secondary, ytd-watch-flexy #columns, ytm-watch, ytd-watch-flexy");
    }

    function onDomChanged(records) {
      if (!enabled) return;
      if (chatRoot() !== observedRoot) {
        attachChatObserver();
        syncChatElement(true);
        return;
      }
      if (currentChat && !currentChat.isConnected) syncChatElement(true);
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
      const root = chatRoot();
      if (root === observedRoot && domObserver) return;
      domObserver?.disconnect();
      domObserver = null;
      observedRoot = root;
      if (!isWatchRoute()) return;
      const target = root || document.body;
      if (!target) return;
      domObserver = new MutationObserver(onDomChanged);
      domObserver.observe(target, { childList: true, subtree: true });
      // A complete watch-layout replacement may occur after navigation
      // finishes. Observe only direct child lists of its current ancestors.
      for (let parent = root?.parentElement; parent; parent = parent.parentElement) {
        domObserver.observe(parent, { childList: true });
      }
    }

    function start() {
      if (enabled) return;
      enabled = true;
      preferredCollapsed = true;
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
      syncChatElement(true);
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
      releaseChat();
      chatClickHandler = null;
      pageDataHandler = navigationHandler = null;
    }

    return {
      id: "hide-live-chat",
      label: "Canlı Sohbeti Varsayılan Olarak Gizle",
      category: "Görünüm ve kişiselleştirme",
      isNew: true,
      description: "Canlı yayın sohbetini başlangıçta kapalı açar.",
      details: "Canlı yayın açıldığında sohbeti kapalı başlatır. Sohbet biraz geç görünse bile kapalı kalmasını sağlar. Aynı sekmede başka canlı yayına geçtiğinde de sohbeti kapalı tutar.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideLiveChatModule = createHideLiveChatModule;
})();
