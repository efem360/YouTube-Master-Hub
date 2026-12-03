(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-live-chat-style";

  function createHideLiveChatModule() {
    let enabled = false;

    function start() {
      if (enabled) return;
      enabled = true;
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = [
        "ytd-live-chat-frame",
        "ytm-live-chat-frame",
        'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-live-chat"]',
        'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-live-chat-replay"]'
      ].join(",") + "{display:none!important}";
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      enabled = false;
      document.getElementById(STYLE_ID)?.remove();
    }

    return {
      id: "hide-live-chat",
      label: "Canlı Sohbeti Gizle",
      category: "Görünüm ve kişiselleştirme",
      isNew: true,
      description: "Canlı yayın sohbet alanını gizler.",
      details: "Canlı yayın sayfasındaki sohbet kutusunu ve tekrar oynatılan sohbet panelini gizler. Yayının kendisini veya normal yorumları etkilemez. Özelliği kapattığınızda sohbet alanı yeniden görünür.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideLiveChatModule = createHideLiveChatModule;
})();
