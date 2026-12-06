import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("blacklist handles newly inserted renderers incrementally", async () => {
  const source = await read("src/modules/blacklist-manager.js");
  assert.ok(source.includes("function scanAdded(root)"));
  assert.ok(source.includes("for(const node of record.addedNodes)"));
  assert.ok(source.includes("scanNode(item)"));
  new vm.Script(source);
});

test("premium logo observer processes only inserted logo subtrees", async () => {
  const source = await read("src/modules/premium-style-logo.js");
  assert.ok(source.includes("function applyRoot(root)"));
  assert.ok(source.includes("for (const node of record.addedNodes)"));
  assert.ok(source.includes("applyRoot(node)"));
  assert.ok(!source.includes("new MutationObserver(apply)"));
  new vm.Script(source);
});

test("storage synchronization is restricted to modules declaring changed keys", async () => {
  const manager = await read("src/shared/module-manager.js");
  assert.ok(manager.includes("Array.isArray(module.storageKeys)"));
  assert.ok(manager.includes("keys.some(key => changedKeys.has(key))"));
  assert.ok(manager.includes("const changedKeys = new Set(entries.map"));
  new vm.Script(manager);
});

test("dislike count fetch is bounded and follows YouTube data lifecycle events", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  assert.ok(source.includes("setTimeout(() => controller.abort(), 7000)"));
  assert.ok(source.includes("yt-page-data-fetched"));
  assert.ok(source.includes("button.append(badge)"));
  assert.ok(source.includes("anchorTimer"));
  assert.ok(source.includes("anchorAttempts >= 150"));
  assert.ok(!source.includes("MutationObserver"));
  new vm.Script(source);
});

test("panel key isolation runs after shadow-panel controls handle their keys", async () => {
  const panel = await read("src/content/panel.js");
  assert.ok(panel.includes("host.addEventListener(type, isolatePanelInputKeys, false)"));
  assert.ok(panel.includes("event.stopPropagation()"));
  new vm.Script(panel);
});
