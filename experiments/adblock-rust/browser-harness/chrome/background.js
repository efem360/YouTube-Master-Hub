const api = globalThis.chrome;

api.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "YTMH_RUN_STATIC_MAIN_WORLD_PROBE") return false;
  if (!sender?.tab?.id || sender.id !== api.runtime.id) {
    sendResponse({ ok: false, error: "untrusted sender" });
    return false;
  }
  if (!/^http:\/\/127\.0\.0\.1:8765\//.test(sender.url ?? "")) {
    sendResponse({ ok: false, error: "unexpected sender origin" });
    return false;
  }

  api.scripting.executeScript({
    target: { tabId: sender.tab.id },
    files: ["main-world-probe.js"],
    world: "MAIN"
  }).then(() => sendResponse({ ok: true }), error =>
    sendResponse({ ok: false, error: String(error) })
  );
  return true;
});
