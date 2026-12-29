import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/return-dislike-display.js", import.meta.url), "utf8");

test("RYD same-video lifecycle event retries after two transient failures without a polling loop", async () => {
  const start = source.indexOf("    async function loadCount(");
  const end = source.indexOf("    function schedule()", start);
  let now = 10000;
  let requests = 0;
  let timerId = 0;
  const timers = new Map();
  const runtime = { async sendMessage({ videoId }) { requests++; if (requests <= 2) throw Error("timeout"); return { ok: true, videoId, dislikes: 321 }; } };
  const id = "abcdefghijk";
  const context = {
    Date: { now: () => now }, console, cache: new Map(), requestToken: 0, pendingRequest: false,
    lastFailureAt: 0, RETRY_COOLDOWN_MS: 1000, retryTimer: null, enabled: true, currentId: "", lastCount: "…",
    anchorTimer: null, anchorAttempts: 0, observerFrame: null, buttonObserver: null, observedButtonRoot: null,
    badge: { textContent: "…", removeAttribute() {}, title: "" },
    getVideoId: () => id, getExtensionRuntime: () => runtime, formatCount: String, RUNTIME_MESSAGE: "read",
    ensureBadge: () => true, watchForButton() {}, observeButtonVisibility() {}, setTimeout(callback) { const key = ++timerId; timers.set(key, callback); return key; }, clearTimeout(key) { timers.delete(key); },
  };
  context.show = value => { context.lastCount = value; context.badge.textContent = value; };
  vm.runInNewContext(source.slice(start, end) + "\nglobalThis.sync = sync;", context);
  const flush = async () => { for (let i = 0; i < 3; i++) await Promise.resolve(); };
  context.sync();
  await flush();
  assert.equal(requests, 1);
  assert.equal(context.lastCount, "—");
  assert.equal(timers.size, 1);
  now += 1000;
  const retry = [...timers.values()][0]; timers.clear(); retry();
  await flush();
  assert.equal(requests, 2);
  assert.equal(timers.size, 0, "retry exhausted without autonomous poll");
  context.sync(); await flush();
  assert.equal(requests, 2, "immediate repeated event is throttled");
  now += 1001;
  context.sync(); await flush();
  assert.equal(requests, 3);
  assert.equal(context.lastCount, "321");
  context.sync(); await flush();
  assert.equal(requests, 3, "success is not queried again for same lifecycle event");
});
