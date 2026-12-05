(() => {
  "use strict";
  const extensionApi = globalThis.browser || globalThis.chrome;
  const action = extensionApi?.action || extensionApi?.browserAction;
  if (!extensionApi?.runtime || !action) return;

  const makeIcon = state => Object.fromEntries([16,24,32,64,128,256,512].map(size => [
    size,
    `icons/panel-${state}-${size}.png`
  ]));
  const ICONS = {
    active: makeIcon("active"),
    closed: makeIcon("closed"),
    passive: makeIcon("passive")
  };
  let hubActive = true;
  const tabVisibility = new Map();

  async function refreshActiveState() {
    try {
      const stored = await extensionApi.storage.local.get("panel.active");
      hubActive = stored?.["panel.active"] !== false;
    } catch {}
  }

  async function applyTabState(tabId) {
    if (tabId == null) return;
    const visible = tabVisibility.get(tabId) === true;
    const state = hubActive ? (visible ? "active" : "closed") : "passive";
    const title = state === "active"
      ? "YouTube Master Hub — Panel Açık"
      : state === "closed"
        ? "YouTube Master Hub — Panel Kapalı"
        : "YouTube Master Hub — Panel Pasif";
    try {
      await action.setIcon({ tabId, path: ICONS[state] });
      await action.setTitle({ tabId, title });
    } catch (error) {
      // A tab can close between the message and this asynchronous update.
      if (!/tab|closed|invalid/i.test(String(error?.message || error))) {
        console.warn("[YTMH] toolbar state update failed:", error);
      }
    }
  }

  async function applyAllKnownTabs() {
    for (const tabId of tabVisibility.keys()) await applyTabState(tabId);
  }

  void refreshActiveState().then(applyAllKnownTabs);

  extensionApi.runtime.onMessage?.addListener((message, sender) => {
    if (message?.type !== "YTMH_PANEL_STATE") return;
    const tabId = sender?.tab?.id;
    if (tabId == null) return;
    tabVisibility.set(tabId, message.visible === true);
    if (typeof message.active === "boolean") hubActive = message.active;
    void applyTabState(tabId);
  });

  extensionApi.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes["panel.active"]) return;
    hubActive = changes["panel.active"].newValue !== false;
    void applyAllKnownTabs();
  });

  extensionApi.tabs?.onActivated?.addListener(async ({ tabId }) => {
    await refreshActiveState();
    await applyTabState(tabId);
  });

  extensionApi.tabs?.onRemoved?.addListener(tabId => tabVisibility.delete(tabId));

  action.onClicked?.addListener(tab => {
    if (tab?.id == null) return;
    try {
      const pending = extensionApi.tabs.sendMessage(tab.id, { type: "YTMH_TOGGLE_PANEL" });
      pending?.catch?.(error => console.debug("[YTMH] panel toggle message unavailable:", error));
    } catch (error) {
      console.debug("[YTMH] panel toggle message unavailable:", error);
    }
  });
})();