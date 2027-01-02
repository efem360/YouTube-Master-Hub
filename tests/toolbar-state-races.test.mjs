import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const source = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)); };
function defer() {
  let resolve, reject;
  const promise = new Promise((a, b) => { resolve = a; reject = b; });
  return { promise, resolve, reject };
}

async function fixture() {
  const listeners = {};
  const icons = new Map(), titles = new Map(), writes = [];
  let stored = true, readStorage = async () => ({ "panel.active": stored });
  let reply = async () => ({ visible: false, ready: true, tabToken: "fixture" });
  let query = async () => [], iconGate = null;
  const event = name => ({ addListener: listener => { listeners[name] = listener; } });
  const browser = {
    runtime: { id: "fixture", getURL: path => "moz-extension://fixture/" + path, onMessage: event("message"), onConnect: event("connect") },
    action: {
      onClicked: event("click"),
      async setIcon({ tabId, path }) {
        const file = typeof path === "string" ? path : path[16];
        const state = file.match(/panel-([a-z]+)-/)[1];
        writes.push({ kind: "icon", tabId, state, fallback: typeof path === "string" });
        if (tabId === 1 && iconGate) {
          const delay = iconGate; iconGate = null; await delay.promise;
        }
        icons.set(tabId, state);
      },
      async setTitle({ tabId, title }) { writes.push({ kind: "title", tabId, title }); titles.set(tabId, title); }
    },
    tabs: { onActivated: event("activate"), onUpdated: event("update"), onRemoved: event("remove"), onReplaced: event("replace"),
      query: (...args) => query(...args), sendMessage: (...args) => reply(...args) },
    storage: { local: { get: (...args) => readStorage(...args), set: async () => {} }, onChanged: event("storage") }
  };
  runInNewContext(source, { browser, console: { debug() {}, warn() {}, error() {}, info() {} }, setTimeout, clearTimeout, URL, TextEncoder });
  await flush();
  return {
    icons, titles, writes, listeners,
    report(visible, active = true, tabId = 1) {
      listeners.message({ type: "YTMH_PANEL_STATE", visible, active, tabToken: "t" + tabId }, { tab: { id: tabId } }, () => {});
    },
    setStorage: value => { stored = value; },
    setRead: fn => { readStorage = fn; },
    setReply: fn => { reply = fn; },
    setQuery: fn => { query = fn; },
    gateIcon: delay => { iconGate = delay; }
  };
}

test("unknown tabs start passive while retaining existing branded manifest icons", async () => {
  const f = await fixture();
  assert.equal(f.icons.get(undefined), "passive");
  assert.match(f.titles.get(undefined), /Pasif/);
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL("../" + file, import.meta.url), "utf8"));
    assert.ok(Object.values(manifest.action.default_icon).every(path => path.includes("panel-passive-")));
    assert.ok(Object.values(manifest.icons).every(path => path.includes("panel-active-")));
    assert.match(manifest.action.default_title, /Pasif/);
  }
});

test("late sync response cannot overwrite the newest open report", async () => {
  const f = await fixture(); f.report(false); await flush();
  const old = defer(); f.setReply(() => old.promise); f.listeners.activate({ tabId: 1 }); await flush();
  f.report(true); await flush();
  old.resolve({ visible: false, ready: true, tabToken: "t1" }); await flush();
  assert.equal(f.icons.get(1), "active");
  assert.match(f.titles.get(1), /Panel Görünür/);
});

test("superseded failed icon cannot dispatch a stale fallback or title", async () => {
  const f = await fixture(); f.report(true); await flush();
  const old = defer(); f.gateIcon(old); f.report(false); await flush();
  f.report(true); await flush(); old.reject(new Error("multi-resolution icon failure")); await flush();
  assert.equal(f.icons.get(1), "active");
  assert.match(f.titles.get(1), /Panel Görünür/);
  assert.equal(f.writes.filter(w => w.fallback && w.state === "closed").length, 0);
});

test("successful old icon completion is followed by the current icon and title", async () => {
  const f = await fixture(); f.report(true); await flush();
  const old = defer(); f.gateIcon(old); f.report(false); await flush();
  f.report(true); await flush(); old.resolve(); await flush();
  assert.equal(f.icons.get(1), "active");
  assert.match(f.titles.get(1), /Panel Görünür/);
});

test("storage disabled stays authoritative over stale content report, then reapplies active", async () => {
  const f = await fixture(); f.setStorage(false);
  f.listeners.storage({ "panel.active": { newValue: false } }, "local"); await flush();
  f.report(true, true, 2); await flush();
  assert.equal(f.icons.get(2), "passive");
  f.setStorage(true); f.listeners.storage({ "panel.active": { newValue: true } }, "local"); await flush();
  f.report(false, false, 2); await flush();
  assert.equal(f.icons.get(2), "closed");
});

test("delayed pre-disable storage read cannot re-enable icon", async () => {
  const f = await fixture(); f.report(false); await flush();
  const old = defer(); f.setRead(() => old.promise);
  f.listeners.activate({ tabId: 1 }); await flush();
  f.setStorage(false); f.listeners.storage({ "panel.active": { newValue: false } }, "local"); await flush();
  old.resolve({ "panel.active": true }); await flush();
  assert.equal(f.icons.get(1), "passive");
});

test("stale tab enumeration cannot replace a newer report with unsupported state", async () => {
  const f = await fixture(); f.report(false); await flush();
  const old = defer(); f.setQuery(() => old.promise);
  f.listeners.storage({ "panel.active": { newValue: true } }, "local"); await flush();
  f.report(true); await flush();
  f.setReply(async () => { throw new Error("no receiver"); });
  old.resolve([{ id: 1, url: "https://example.test/" }]); await flush();
  assert.equal(f.icons.get(1), "active");
});

test("removed tab ignores a pending visibility query's late result", async () => {
  const f = await fixture(); f.report(false); await flush();
  const old = defer(); f.setReply(() => old.promise); f.listeners.activate({ tabId: 1 }); await flush();
  f.listeners.remove(1); const count = f.writes.length;
  old.resolve({ visible: true, ready: true, tabToken: "t1" }); await flush();
  assert.equal(f.writes.length, count);
});

test("removed tab ignores a late tab enumeration", async () => {
  const f = await fixture(); f.report(false); await flush();
  const old = defer(); f.setQuery(() => old.promise);
  f.listeners.storage({ "panel.active": { newValue: true } }, "local"); await flush();
  f.listeners.remove(1); const count = f.writes.length;
  old.resolve([{ id: 1, url: "https://www.youtube.com/watch?v=fixture" }]); await flush();
  assert.equal(f.writes.length, count);
});

test("unknown new document during loading loses previous visible icon immediately", async () => {
  const f = await fixture(); f.report(true); await flush();
  f.listeners.update(1, { status: "loading" }, { id: 1 }); await flush();
  assert.equal(f.icons.get(1), "passive");
  f.setReply(async () => ({ visible: false, ready: true, tabToken: "new" }));
  f.listeners.update(1, { status: "complete" }, { id: 1 }); await flush();
  assert.equal(f.icons.get(1), "closed");
});

test("non-superseded multi-size rejection still preserves the single-size fallback", async () => {
  const f = await fixture();
  const old = defer(); f.gateIcon(old); f.report(true); await flush();
  old.reject(new Error("multi-resolution icon failure")); await flush();
  assert.equal(f.icons.get(1), "active");
  assert.match(f.titles.get(1), /Panel Görünür/);
  assert.equal(f.writes.filter(w => w.fallback && w.state === "active").length, 1);
});

test("never-observed tab removed during enumeration cannot start any toolbar write", async () => {
  const f = await fixture(); const old = defer();
  f.setQuery(() => old.promise);
  f.listeners.storage({ "panel.active": { newValue: true } }, "local"); await flush();
  f.listeners.remove(1); const count = f.writes.length;
  old.resolve([{ id: 1, url: "https://www.youtube.com/watch?v=fixture" }]); await flush();
  assert.equal(f.writes.length, count);
});

test("replaced unobserved tab in pending enumeration never receives writes", async () => {
  const f = await fixture(); const old = defer();
  f.setQuery(() => old.promise);
  f.listeners.storage({ "panel.active": { newValue: true } }, "local"); await flush();
  f.listeners.replace(2, 1); await flush();
  const oldCount = f.writes.filter(w => w.tabId === 1).length;
  old.resolve([{ id: 1, url: "https://www.youtube.com/watch?v=fixture" }]); await flush();
  assert.equal(f.writes.filter(w => w.tabId === 1).length, oldCount);
  assert.equal(f.icons.get(2), "closed");
});

test("native missing-tab response before removal notification is terminal", async () => {
  const f = await fixture();
  f.setReply(async () => { throw Error("No tab with id: 1."); });
  const count = f.writes.length;
  f.listeners.activate({ tabId: 1 }); await flush();
  assert.equal(f.writes.length, count);
});

test("native missing-tab icon error never starts fallback or title writes", async () => {
  const f = await fixture(); const pending = defer();
  f.gateIcon(pending); f.report(true); await flush();
  pending.reject(Error("No tab with id: 1.")); await flush();
  const writes = f.writes.filter(w => w.tabId === 1);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].kind, "icon");
  assert.equal(writes[0].fallback, false);
});
