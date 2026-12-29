import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");

async function bootstrap(clickCount) {
  const reports = [];
  let messageHandler, open = false;
  const document = Object.assign(new EventTarget(), { readyState: "loading" });
  const window = new EventTarget();
  const storage = { get: async (_key, fallback) => fallback };
  const createPanel = (_modules, _onToggle, _storage, _onConfigure, _version, _setActive, _initial, onVisibility) => ({
    toggle() { open = !open; onVisibility(open); },
    isVisible: () => open,
    setModuleState() {}, setActive() {}
  });
  class ModuleManager {
    constructor(modules) { this.modules = modules; }
    async restore() {}
    list() { return this.modules; }
    onChange() {}
  }
  const YTMH = new Proxy({
    storage, ModuleManager, createPanel, compareVersions: () => 0
  }, { get: (target, name) => name in target ? target[name] : typeof name === "string" && name.startsWith("create") ? () => ({}) : undefined });
  const context = {
    document, window, YTMH, console,
    browser: { runtime: { id: "fixture", onMessage: { addListener: callback => { messageHandler = callback; } },
      sendMessage: async message => { reports.push(message.visible); }
    }, storage: { onChanged: { addListener() {} } } }
  };
  vm.runInNewContext(source, context);
  for (let i = 0; i < clickCount; i++) {
    let response;
    messageHandler({ type: "YTMH_TOGGLE_PANEL", requestId: String(i) }, null, result => { response = result; });
    assert.equal(response.queued, true);
  }
  document.readyState = "complete";
  document.dispatchEvent(new Event("DOMContentLoaded"));
  await new Promise(resolve => setImmediate(resolve));
  return { reports, open };
}

test("final toolbar report preserves the visibility of a queued bootstrap toggle", async () => {
  const one = await bootstrap(1);
  assert.equal(one.open, true);
  assert.deepEqual(one.reports, [true, true]);
  const two = await bootstrap(2);
  assert.equal(two.open, false);
  assert.deepEqual(two.reports, [false]);
  const zero = await bootstrap(0);
  assert.equal(zero.open, false);
  assert.deepEqual(zero.reports, [false]);
});
