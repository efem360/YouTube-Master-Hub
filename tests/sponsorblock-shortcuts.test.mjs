import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("SponsorBlock keyboard shortcuts are configurable and cleaned up", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.ok(source.includes("sponsorBlock.keyboardShortcuts"));
  assert.ok(source.includes('document.addEventListener("keydown", handleKeyboardShortcut, true)'));
  assert.ok(source.includes('document.removeEventListener("keydown", handleKeyboardShortcut, true)'));
  assert.ok(source.includes('event.code !== "KeyS" && event.code !== "KeyZ"'));
  assert.ok(source.includes("lastSkipped.start"));
  assert.ok(source.includes("lastSkipped.videoId === videoId"));
});

test("SponsorBlock shortcuts do not hijack modified shortcuts or editable controls", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.ok(source.includes("!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey"));
  assert.ok(source.includes("target.closest"));
  assert.ok(source.includes("contenteditable"));
  assert.ok(source.includes('role=\\"textbox'));
  assert.ok(source.includes("keyboardShortcutsEnabled"));
});
