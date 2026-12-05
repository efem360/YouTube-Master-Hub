import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("comments are placed left of the video without reducing the player for that column", async () => {
  const source = await read("src/modules/comments-side.js");
  assert.match(source, /padding-left: calc\(var\(--comment-column-width\) \+ var\(--column-spacing\)\)/);
  assert.match(source, /ytd-comments[\s\S]*?left: 0/);
  assert.match(source, /#columns #secondary[\s\S]*?overflow-y: auto/);
  assert.match(source, /max-width: 100% !important/);
  assert.match(source, /@media \(max-width: 1099px\)/);
  new vm.Script(source);
});

test("panel dragging persists and restores viewport-clamped coordinates", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /head\.addEventListener\("pointerdown"/);
  assert.match(source, /head\.addEventListener\("pointermove"/);
  assert.match(source, /head\.addEventListener\("pointerup"/);
  assert.match(source, /storage\?\.set\("panel\.position"/);
  assert.match(source, /storage\?\.get\("panel\.position"/);
  assert.match(source, /clampPanelPosition/);
  new vm.Script(source);
});

test("dev.18 build version is synchronized", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  assert.equal(pkg.version, "0.1.0-dev.18");
  assert.match(entry, /BUILD_VERSION = "0\.1\.0-dev\.18"/);
});
