import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/blacklist-manager.js", import.meta.url), "utf8");

test("quick blacklist action resolves the current channel even before mutation rescan", () => {
  const start = source.indexOf("function addButton(");
  const end = source.indexOf("    function scanNode(", start);
  const config = { showButtons: true, blacklist: [] };
  let identity = { name: "Old", handle: "oldchannel", channelId: "" };
  let button;
  let updates = 0;
  const renderer = { querySelector: () => button ?? null, querySelectorAll: () => [] };
  const userEl = { parentNode: { insertBefore(element) { button = element; element.nextElementSibling = userEl; } } };
  const document = { createElement() { return { style: {}, setAttribute(key, value) { this[key] = value; }, addEventListener(type, fn) { this[type] = fn; }, closest: () => renderer }; } };
  const context = { document, config, ADD: "quick-add", RENDERERS: ".card", readIdentity: () => identity, persist() {}, scan() { updates++; }, scanNode() { updates++; } };
  vm.runInNewContext(source.slice(start, end) + "\nglobalThis.addButton = addButton;", context);
  context.addButton(renderer, userEl, identity.name, identity.handle, identity.channelId);
  identity = { name: "New", handle: "newchannel", channelId: "" };
  button.click({ preventDefault() {}, stopPropagation() {} });
  assert.deepEqual(config.blacklist, ["newchannel"]);
  assert.equal(updates, 1);
  context.addButton(renderer, userEl, identity.name, identity.handle, identity.channelId);
  assert.equal(button["aria-label"], "New kanalını karalisteye ekle");
});
