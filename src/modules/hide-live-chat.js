(() => {
  "use strict";

  const MANUAL_ACK_TIMEOUT = 1000;
  function createHideLiveChatModule() {
    let enabled = false;
    let pageDataHandler = null;
    let navigationHandler = null;
    let domObserver = null;
    let preferredCollapsed = true;
    let manualPreference = false;
    let currentChat = null;
    let observedRoot = null;
    let chatClickHandler = null;
    let manualChat = null;
    let retiredChat = null;
    let activeVideoId = "";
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
      if (!enabled || !isWatchRoute()) return;
      const response = event.detail?.pageData?.response;
      const conversationBar =
        response?.contents?.twoColumnWatchNextResults?.conversationBar;
      if (!conversationBar) return;
      // This feature's contract is "collapsed by default". Do not infer the
      // preference from YouTube's initial expanded state; that would overwrite
      // our default with the very state we are trying to change.
      syncRoutePreference();
      if (manualChat) {
        sampleManualChat(manualChat);
        if (manualChat) return;
      }
      sampleRetiredChat();
      updateChatData(conversationBar, preferredCollapsed);
      syncChatElement(true);
    }

    function readCollapsed(chat) {
      return typeof chat?.collapsed === "boolean" ? chat.collapsed : null;
    }

    function finishEntry(entry) {
      if (!entry) return;
      if (entry.frame !== null) cancelAnimationFrame(entry.frame);
      entry.observer.disconnect();
      clearTimeout(entry.timer);
      if (manualChat === entry) manualChat = null;
      if (retiredChat === entry) retiredChat = null;
    }

    function sampleManualChat(entry, final = false) {
      if (!entry || manualChat !== entry || currentChat !== entry.chat ||
          (!final && (!enabled || !entry.chat.isConnected))) return;
      const state = readCollapsed(entry.chat);
      if (state === null) {
        chatState = null;
        finishEntry(entry);
        finishEntry(retiredChat);
        return;
      }
      if (state !== entry.last) {
        preferredCollapsed = state;
        manualPreference = true;
        chatState = null; // the acknowledged user's choice owns this state
        finishEntry(entry);
      }
    }

    function sampleRetiredChat() {
      const entry = retiredChat;
      if (!entry) return;
      if (!enabled || currentChat !== entry.chat || !entry.chat.isConnected ||
          watchVideoId() !== activeVideoId) {
        finishEntry(entry);
        return;
      }
      const state = readCollapsed(entry.chat);
      if (state === null) { finishEntry(entry); return; }
      if (state === entry.observed) return;
      entry.observed = state;
      if (state === entry.last) return;
      // One bounded retired-route acknowledgement: an indistinguishable
      // transition matching the newest manual intent is accepted as such.
      // Never interrupt a new manual action that is still pending.
      finishEntry(entry);
      if (!manualChat && state !== preferredCollapsed) {
        chatState = manualPreference ? null : { original: state, applied: preferredCollapsed };
        entry.chat.collapsed = preferredCollapsed;
      }
    }

    function sampleInteraction(entry) {
      if (manualChat !== entry && retiredChat !== entry) return;
      sampleManualChat(manualChat);
      sampleRetiredChat();
    }

    function onChatInteraction(event) {
      if (event.isTrusted === false) return;
      const target = event.target instanceof Element ? event.target : event.target?.parentElement;
      if (!target?.closest("#show-hide-button, button[aria-label*='collapse chat' i], button[aria-label*='expand chat' i]")) return;
      const clickedChat = currentChat;
      if (!clickedChat?.isConnected) return;
      sampleManualChat(manualChat);
      sampleRetiredChat();
      finishEntry(manualChat);
      const state = readCollapsed(clickedChat);
      if (state === null) return;
      const entry = { chat: clickedChat, last: state, observer: null, timer: null, frame: null };
      manualChat = entry;
      // Native Polymer state may settle after the first animation frame.
      // Observe only the clicked chat for a bounded acknowledgement window,
      // and let same-route page-data echoes sample rather than overwrite it.
      entry.observer = new MutationObserver(() => sampleInteraction(entry));
      entry.observer.observe(clickedChat, { attributes: true, subtree: true,
        attributeFilter: ["collapsed", "hidden", "aria-expanded"] });
      entry.frame = requestAnimationFrame(() => {
        entry.frame = null;
        sampleInteraction(entry);
      });
      entry.timer = setTimeout(() => {
        sampleInteraction(entry);
        finishEntry(entry);
      }, MANUAL_ACK_TIMEOUT);
    }

    function releaseChat(restore = true) {
      if (!currentChat) return;
      sampleManualChat(manualChat, true);
      finishEntry(manualChat);
      finishEntry(retiredChat);
      currentChat.removeEventListener("click", chatClickHandler, true);
      if (restore && chatState && readCollapsed(currentChat) === chatState.applied) {
        currentChat.collapsed = chatState.original;
      }
      currentChat = null;
      chatState = null;
    }

    function watchVideoId() {
      const path = location.pathname || "";
      const match = path.startsWith("/live/") ? path.match(/^\/live\/([A-Za-z0-9_-]{11})(?:\/|$)/) :
        path === "/watch" ? String(location.search || "").match(/[?&]v=([A-Za-z0-9_-]{11})(?:&|$)/) : null;
      return match?.[1] || "";
    }

    function syncRoutePreference() {
      if (!isWatchRoute()) {
        releaseChat();
        activeVideoId = "";
        preferredCollapsed = true;
        manualPreference = false;
        return;
      }
      const nextId = watchVideoId();
      if (!nextId) return;
      if (activeVideoId && nextId !== activeVideoId) {
        // A reused native chat is already the next video's context; never
        // restore the old route's captured state over it.
        const sameChat = currentChat && currentChat === document.getElementById("chat") &&
          currentChat.isConnected;
        if (sameChat && manualChat && readCollapsed(currentChat) === manualChat.last) {
          // Preserve the old action's deadline independently from the next
          // video's manual action. Only one retired action is retained.
          finishEntry(retiredChat);
          retiredChat = manualChat;
          retiredChat.observed = readCollapsed(currentChat);
          manualChat = null;
          chatState = null;
        } else if (sameChat && retiredChat && !manualChat) {
          chatState = null;
        } else {
          releaseChat(!sameChat);
        }
        preferredCollapsed = true;
        manualPreference = false;
      }
      activeVideoId = nextId;
    }

    function isWatchRoute() {
      return Boolean(watchVideoId());
    }

    function syncChatElement(force = false) {
      syncRoutePreference();
      const chat = isWatchRoute() ? document.getElementById("chat") : null;
      if (chat !== currentChat) {
        releaseChat();
        currentChat = chat;
        if (!chat) return;
        if (!chatClickHandler) chatClickHandler = onChatInteraction;
        chat.addEventListener("click", chatClickHandler, true);
        force = true;
      }
      // Echoes during a pending physical toggle must not overwrite the
      // owner's eventual state (even if it settles after our first frame).
      if (manualChat) {
        sampleManualChat(manualChat);
        if (manualChat) return;
      }
      sampleRetiredChat();
      const state = readCollapsed(chat);
      if (state === null) { chatState = null; return; }
      if (chat && force && state !== preferredCollapsed) {
        // Reasserting a user's known choice is not extension-owned default
        // manipulation; disabling must not undo that user's choice.
        chatState = manualPreference ? null : { original: state, applied: preferredCollapsed };
        chat.collapsed = preferredCollapsed;
        if (retiredChat) retiredChat.observed = preferredCollapsed;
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
      manualPreference = false;
      activeVideoId = "";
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
      activeVideoId = "";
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
