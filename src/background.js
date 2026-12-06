(() => {
  "use strict";
  const extensionApi = globalThis.browser || globalThis.chrome;
  const action = extensionApi?.action || extensionApi?.browserAction;
  if (!extensionApi?.runtime || !action) return;

  const makeIcon = state => Object.fromEntries([16, 24, 32, 64, 128, 256, 512].map(size => [
    size,
    `icons/panel-${state}-${size}.png`
  ]));
  const ICONS = {
    active: makeIcon("active"),
    closed: makeIcon("closed"),
    passive: makeIcon("passive")
  };
  const TITLES = {
    active: "YouTube Master Hub — Panel Açık",
    closed: "YouTube Master Hub — Panel Kapalı",
    passive: "YouTube Master Hub — Panel Pasif"
  };

  let hubActive = true;
  const tabVisibility = new Map();

  async function refreshActiveState() {
    try {
      const stored = await extensionApi.storage.local.get("panel.active");
      hubActive = stored?.["panel.active"] !== false;
    } catch {}
    return hubActive;
  }

  function stateForTab(tabId) {
    const visible = tabVisibility.get(tabId) === true;
    return hubActive ? (visible ? "active" : "closed") : "passive";
  }

  async function applyTabState(tabId) {
    if (tabId == null) return;
    const state = stateForTab(tabId);
    try {
      await action.setIcon({ tabId, path: ICONS[state] });
      await action.setTitle({ tabId, title: TITLES[state] });
    } catch (error) {
      if (!/tab|closed|invalid/i.test(String(error?.message || error))) {
        console.warn("[YTMH] toolbar state update failed:", error);
      }
    }
  }

  async function syncAllTabs() {
    try {
      const tabs = await extensionApi.tabs.query({});
      await Promise.all((tabs || []).filter(tab => tab?.id != null).map(tab => syncTabState(tab.id)));
    } catch (error) {
      console.warn("[YTMH] toolbar tabs synchronization failed:", error);
    }
  }

  async function syncTabState(tabId) {
    if (tabId == null) return;
    await refreshActiveState();
    try {
      const panelState = await extensionApi.tabs.sendMessage(tabId, { type: "YTMH_GET_PANEL_STATE" });
      if (panelState && typeof panelState.visible === "boolean") {
        tabVisibility.set(tabId, panelState.visible);
      }
    } catch {
      // The tab may not be a YouTube page or its content script may not be ready.
      tabVisibility.set(tabId, false);
    }
    await applyTabState(tabId);
  }

  async function syncActiveTab() {
    try {
      const tabs = await extensionApi.tabs.query({ active: true, lastFocusedWindow: true });
      if (tabs?.[0]?.id != null) await syncTabState(tabs[0].id);
    } catch {}
  }

  void refreshActiveState().then(async () => {
    const defaultState = hubActive ? "closed" : "passive";
    try {
      await action.setIcon({ path: ICONS[defaultState] });
      await action.setTitle({ title: TITLES[defaultState] });
    } catch {}
    await syncAllTabs();
  });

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
    void syncAllTabs();
  });

  extensionApi.tabs?.onActivated?.addListener(({ tabId }) => {
    void syncTabState(tabId);
  });

  extensionApi.tabs?.onUpdated?.addListener((tabId, changeInfo) => {
    if (changeInfo?.status === "complete") void syncTabState(tabId);
  });

  extensionApi.tabs?.onRemoved?.addListener(tabId => tabVisibility.delete(tabId));
  extensionApi.tabs?.onReplaced?.addListener((addedTabId, removedTabId) => { tabVisibility.delete(removedTabId); void syncTabState(addedTabId); });

  action.onClicked?.addListener(tab => {
    if (tab?.id == null) return;
    try {
      const pending = extensionApi.tabs.sendMessage(tab.id, { type: "YTMH_TOGGLE_PANEL" });
      pending?.then?.(() => syncTabState(tab.id)).catch?.(error => console.debug("[YTMH] panel toggle message unavailable:", error));
    } catch (error) {
      console.debug("[YTMH] panel toggle message unavailable:", error);
    }
  });
})();