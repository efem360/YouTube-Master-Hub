const api = globalThis.browser;

api.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== "YTMH_RUN_STATIC_MAIN_WORLD_PROBE") return undefined;
  if (!sender?.tab?.id || sender.id !== api.runtime.id) {
    return { ok: false, error: "untrusted sender" };
  }
  if (!/^http:\/\/127\.0\.0\.1:8765\//.test(sender.url ?? "")) {
    return { ok: false, error: "unexpected sender origin" };
  }

  return api.scripting.executeScript({
    target: { tabId: sender.tab.id },
    files: ["main-world-probe.js"],
    world: "MAIN"
  }).then(() => ({ ok: true }), error => ({ ok: false, error: String(error) }));
});
