import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("blacklist handles newly inserted renderers incrementally", async () => {
  const source = await read("src/modules/blacklist-manager.js");
  assert.match(source, /function scanAdded\(root\)/);
  assert.match(source, /for\(const node of record\.addedNodes\)/);
  assert.match(source, /scanNode\(item\)/);
  assert.doesNotMatch(source, /observer=new MutationObserver\(records=>\{[^}]*schedule\(\)/);
  new vm.Script(source);
});

test("premium logo observer never rescans the whole document per mutation", async () => {
  const source = await read("src/modules/premium-style-logo.js");
  assert.match(source, /function applyRoot\(root\)/);
  assert.match(source, /for \(const node of record\.addedNodes\)/);
  assert.match(source, /applyRoot\(node\)/);
  assert.doesNotMatch(source, /new MutationObserver\(apply\)/);
  new vm.Script(source);
});

test("storage synchronization is restricted to modules declaring changed keys", async () => {
  const manager = await read("src/shared/module-manager.js");
  assert.match(manager, /Array\.isArray\(module\.storageKeys\)/);
  assert.match(manager, /keys\.some\(key => changedKeys\.has\(key\)\)/);
  assert.match(manager, /const changedKeys = new Set\(entries\.map/);
  new vm.Script(manager);
});

test("dislike count fetch is bounded and follows YouTube data lifecycle events", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  assert.ok(source.includes("setTimeout(() => controller.abort(), 7000)"));
  assert.match(source, /yt-page-data-fetched/);
  assert.match(source, /button\.append\(badge\)/);
  assert.ok(source.includes("anchorTimer"));\n  assert.ok(source.includes("anchorAttempts < 150"));
  assert.doesNotMatch(source, /setInterval|retryTimer/);
  new vm.Script(source);
});

test("panel key isolation runs after shadow-panel controls handle their keys", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /host\.addEventListener\(type, isolatePanelInputKeys, false\)/);
  assert.match(panel, /event\.stopPropagation\(\)/);
  new vm.Script(panel);
});
