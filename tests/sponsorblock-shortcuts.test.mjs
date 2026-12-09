import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("SponsorBlock keyboard shortcuts are configurable and cleaned up", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /sponsorBlock\\.keyboardShortcuts/);
  assert.match(source, /document\\.addEventListener\\("keydown", handleKeyboardShortcut, true\\)/);
  assert.match(source, /document\\.removeEventListener\\("keydown", handleKeyboardShortcut, true\\)/);
  assert.match(source, /event\\.code !== "KeyS" && event\\.code !== "KeyZ"/);
  assert.match(source, /lastSkipped\\.start/);
  assert.match(source, /lastSkipped\\.videoId === videoId/);
});

test("SponsorBlock shortcuts do not hijack modified shortcuts or editable controls", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /!event\\.altKey \\|\\| !event\\.shiftKey \\|\\| event\\.ctrlKey \\|\\| event\\.metaKey/);
  assert.match(source, /target\\.closest/);
  assert.match(source, /contenteditable/);
  assert.match(source, /role=/);
  assert.match(source, /keyboardShortcutsEnabled/);
});
