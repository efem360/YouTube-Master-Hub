import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
const start = source.indexOf("  async function waitForContentScriptAck(");
const end = source.indexOf("  // Register the toolbar click handler", start);
assert.ok(start >= 0 && end > start, "recovery helpers must remain in the background service worker");
const helpers = source.slice(start, end);
const clickStart = source.indexOf("  async function handleActionClick(", end);
const clickEnd = source.indexOf("  action.onClicked", clickStart);
const clickHandler = source.slice(clickStart, clickEnd);

function loadHelpers(overrides = {}) {
  const calls = { reloads: [], reads: [], gets: [], states: [] };
  const context = {
    Date,
    setTimeout,
    console,
    tabSupported: new Map(),
    tabTokens: new Map(),
    tabVisibility: new Map(),
    isSupportedTabUrl: value => /^https:\/\/(?:www|m)\.youtube\.com\//i.test(String(value || "")),
    applyTabState: async id => calls.states.push(id),
    syncTabState: async id => calls.states.push(id),
    extensionApi: {
      tabs: {
        reload: async id => calls.reloads.push(id),
        async get(id) {
          calls.gets.push(id);
          if (overrides.getError) throw Error("Tab closed");
          return overrides.currentTab || { id, status: "complete", url: "https://www.youtube.com/watch?v=fixture" };
        },
        async sendMessage() { throw Error("No receiving end"); }
      },
      storage: { local: { get: async key => {
        calls.reads.push(key);
        return { [key]: { id: overrides.ackId || "" } };
      } , set: async () => {} } }
    },
    ...overrides.context
  };
  vm.runInNewContext(helpers + clickHandler + "\nglobalThis.__waitAck = waitForContentScriptAck; globalThis.__recover = recoverStaleContentScript; globalThis.__click = handleActionClick;", context);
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
  context.tabSupported.set(17, true);
  context.tabSupported.set(18, true);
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

test("completed tabs with unconfirmed or omitted URL are never recovered by reload", async () => {
  const unknown = loadHelpers();
  assert.equal(await unknown.context.__recover({ id: 20, status: "complete" }), false);
  assert.deepEqual(unknown.calls.gets, []);
  assert.deepEqual(unknown.calls.reloads, []);

  const stale = loadHelpers({ currentTab: { id: 21, status: "complete" } });
  stale.context.tabSupported.set(21, true);
  stale.context.tabTokens.set(21, "old-token");
  assert.equal(await stale.context.__recover({ id: 21, status: "complete" }), false);
  assert.deepEqual(stale.calls.reloads, []);
  assert.equal(stale.context.tabSupported.has(21), false);
  assert.equal(stale.context.tabTokens.has(21), false);
});

test("current non-YouTube or loading document cannot be reloaded using old supported state", async () => {
  for (const currentTab of [
    { id: 22, status: "complete", url: "https://example.test/" },
    { id: 22, status: "loading", url: "https://www.youtube.com/watch?v=fixture" }
  ]) {
    const f = loadHelpers({ currentTab });
    f.context.tabSupported.set(22, true);
    assert.equal(await f.context.__recover({ id: 22, status: "complete", url: "https://www.youtube.com/watch?v=fixture" }), false);
    assert.deepEqual(f.calls.reloads, []);
  }
});

test("actual toolbar click on a URL-private unrelated page does not reload it", async () => {
  const { context, calls } = loadHelpers({ currentTab: { id: 23, status: "complete" } });
  // Earlier support evidence is stale while the new page's URL is private.
  context.tabSupported.set(23, true);
  await context.__click({ id: 23, status: "complete" });
  assert.deepEqual(calls.reloads, []);
  assert.equal(context.tabSupported.has(23), false);
});
