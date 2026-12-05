(() => {
  "use strict";
  const extensionApi = globalThis.browser || globalThis.chrome;
  const action = extensionApi?.action;
  if (!action?.onClicked) return;

  const ICONS = {
    activeVisible: {"16":"icons/panel-active-16.png","24":"icons/panel-active-24.png","32":"icons/panel-active-32.png","64":"icons/panel-active-64.png","128":"icons/panel-active-128.png","256":"icons/panel-active-256.png","512":"icons/panel-active-512.png"},
    activeHidden: {"16":"icons/panel-closed-16.png","24":"icons/panel-closed-24.png","32":"icons/panel-closed-32.png","64":"icons/panel-closed-64.png","128":"icons/panel-closed-128.png","256":"icons/panel-closed-256.png","512":"icons/panel-closed-512.png"},
    passive: {"16":"icons/panel-passive-16.png","24":"icons/panel-passive-24.png","32":"icons/panel-passive-32.png","64":"icons/panel-passive-64.png","128":"icons/panel-passive-128.png","256":"icons/panel-passive-256.png","512":"icons/panel-passive-512.png"}
  };

  async function applyActionState(active, visible) {
    const passive = active === false;
    const iconKey = passive ? "passive" : (visible ? "activeVisible" : "activeHidden");
    const title = passive
      ? "YouTube Master Hub pasif — paneli aç"
      : (visible ? "YouTube Master Hub paneli açık" : "YouTube Master Hub paneli kapalı — açmak için tıklayın");
    try { await action.setTitle({ title }); } catch {}
    try { await action.setIcon({ path: ICONS[iconKey] }); }
    catch (error) { console.warn("[YTMH] toolbar icon could not be updated:", error); }
  }

  let toolbarState = { active: true, visible: false };
  async function loadToolbarState() {
    try {
      const values = await extensionApi.storage.local.get(["panel.active"]);
      toolbarState.active = values?.["panel.active"] !== false;
    } catch {}
    await applyActionState(toolbarState.active, toolbarState.visible);
  }
  void loadToolbarState();

  extensionApi?.runtime?.onMessage?.addListener(message => {
    if (message?.type !== "YTMH_PANEL_STATE") return;
    toolbarState = {
      active: message.active !== false,
      visible: message.visible === true
    };
    void applyActionState(toolbarState.active, toolbarState.visible);
  });

  extensionApi?.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes["panel.active"]) return;
    toolbarState.active = changes["panel.active"].newValue !== false;
    void applyActionState(toolbarState.active, toolbarState.visible);
  });

  // Toolbar action only opens/closes the panel. Active/passive is controlled inside the panel.
  action.onClicked.addListener(tab => {
    if (tab?.id == null) return;
    const result = extensionApi.tabs.sendMessage(tab.id, { type: "YTMH_TOGGLE_PANEL" });
    if (result && typeof result.catch === "function") {
      result.catch(error => console.debug("[YTMH] panel message unavailable:", error));
    }
  });
})();