(() => {
  "use strict";
  const extensionApi = globalThis.browser || globalThis.chrome;
  const action = extensionApi?.action;
  if (!action?.onClicked) return;
  action.onClicked.addListener(tab => {
    if (tab?.id == null) return;
    const result = extensionApi.tabs.sendMessage(tab.id, { type: "YTMH_TOGGLE_PANEL" });
    if (result && typeof result.catch === "function") {
      result.catch(error => console.debug("[YTMH] panel message unavailable:", error));
    }
  });
})();
