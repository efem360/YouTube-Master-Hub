import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Anti-Translate is opt-in and content types have independent defaults", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /defaultEnabled:\s*false/);
  for (const key of ["title", "description", "chapters", "thumbnail", "audio"]) {
    assert.match(source, new RegExp(key + ": false"));
    assert.match(source, new RegExp('key: "' + key + '"'));
  }
  assert.match(source, /antiTranslate\.contentTypes/);
  assert.match(source, /audioIsDefault === true/);
  assert.doesNotMatch(source, /audioIsDefault === true[^;]*\|\|[^;]*isDefault === true/);
});

test("Disabling one option restores only that option immediately", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /async function setSetting\(key, value\)/);
  assert.match(source, /if \(!preferences\[key\]\) restoreType\(key\)/);
  assert.match(source, /function restoreType\(key\)/);
  assert.match(source, /originalMarkup\.delete\(element\)/);
  assert.match(source, /originalChapterText\.delete\(element\)/);
});

test("Anti-Translate scopes its active observer to the watch player", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /document\.querySelector\("ytd-watch-flexy"\)/);
  assert.match(source, /observer\.observe\(root, \{ childList: true, subtree: true \}\)/);
  assert.match(source, /rootObserver\.observe\(document\.documentElement, \{ childList: true, subtree: true \}\)/);
  assert.match(source, /if \(!hasActiveOption\(\) \|\| !videoId\(\)\)/);
});

test("Thumbnail attributes and user audio changes are preserved", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /srcset: image\.getAttribute\("srcset"\)/);
  assert.match(source, /sizes: image\.getAttribute\("sizes"\)/);
  assert.match(source, /current\?\.id !== appliedAudioTrack\.get\(player\)/);
  assert.match(source, /if \(applied && current\?\.id === applied && previous/);
});
