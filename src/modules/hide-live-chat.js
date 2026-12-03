(() => {
  "use strict";

  function createHideLiveChatModule() {
    let enabled = false;
    let pageDataHandler = null;
    let navigationHandler = null;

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
      const collapsed = chat ? Boolean(chat.collapsed) : true;
      updateChatData(conversationBar, collapsed);
    }

    function collapseCurrentChat() {
      const chat = document.getElementById("chat");
      if (chat && chat.collapsed !== true) chat.collapsed = true;
    }

    function start() {
      if (enabled) return;
      enabled = true;
      pageDataHandler = onPageDataFetched;
      document.addEventListener("yt-page-data-fetched", pageDataHandler);
      navigationHandler = () => {
        if (enabled) collapseCurrentChat();
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      collapseCurrentChat();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      if (pageDataHandler) document.removeEventListener("yt-page-data-fetched", pageDataHandler);
      if (navigationHandler) document.removeEventListener("yt-navigate-finish", navigationHandler);
      pageDataHandler = navigationHandler = null;
    }

    return {
      id: "hide-live-chat",
      label: "Canlı Sohbeti Varsayılan Olarak Gizle",
      category: "Görünüm ve kişiselleştirme",
      isNew: true,
      description: "Canlı yayın sohbetini başlangıçta kapalı açar.",
      details: "Canlı yayın sayfası yüklenirken sohbetin başlangıç durumunu kapalı yapar. YouTube içinde başka videoya geçtiğinizde sohbetin önceki açık/kapalı durumunu korumaya çalışır. Sohbeti kendiniz açarsanız sonraki geçişlerde bu tercih korunur. YouTube'un sayfa verisi yapısına bağlıdır; platform değişiklikleri davranışı etkileyebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideLiveChatModule = createHideLiveChatModule;
})();
