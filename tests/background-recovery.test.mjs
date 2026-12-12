import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
const start = source.indexOf("  async function waitForContentScriptAck(");
const end = source.indexOf("  // Register the toolbar click handler", start);
assert.ok(start >= 0 && end > start, "recovery helpers must remain in the background service worker");
const helpers = source.slice(start, end);

function loadHelpers(overrides = {}) {
  const calls = { reloads: [], reads: [] };
  const context = {
    Date,
    setTimeout,
    console,
    tabSupported: new Map(),
    tabTokens: new Map(),
    tabVisibility: new Map(),
    extensionApi: {
      tabs: { reload: async id => calls.reloads.push(id) },
      storage: { local: { get: async key => {
        calls.reads.push(key);
        return { [key]: { id: overrides.ackId || "" } };
      } } }
    },
    ...overrides.context
  };
  vm.runInNewContext(helpers + "\nglobalThis.__waitAck = waitForContentScriptAck; globalThis.__recover = recoverStaleContentScript;", context);
  return { context, calls };
}

test("storage acknowledgement accepts only the matching request id", async () => {
  const { context, calls } = loadHelpers({ ackId: "request-1" });
  assert.equal(await context.__waitAck("tab-token", "request-1", 100), true);
  assert.equal(await context.__waitAck("tab-token", "request-2", 120), false);
  assert.ok(calls.reads.includes("diagnostics.syncAck.tab-token"));
});

test("stale completed YouTube tabs reload, loading tabs do not", async () => {
  const { context, calls } = loadHelpers();
  assert.equal(await context.__recover({ id: 17, status: "complete" }), true);
  assert.deepEqual(calls.reloads, [17]);
  assert.equal(await context.__recover({ id: 18, status: "loading" }), false);
  assert.deepEqual(calls.reloads, [17]);
});

test("unsupported tabs are never reloaded by content-script recovery", async () => {
  const { context, calls } = loadHelpers();
  context.tabSupported.set(19, false);
  assert.equal(await context.__recover({ id: 19, status: "complete" }), false);
  assert.deepEqual(calls.reloads, []);
});
