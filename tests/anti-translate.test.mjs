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
  assert.match(source, /function findOriginalAudioTrack\(tracks\)/);
  assert.match(source, /isAutoDubbed/);
  assert.match(source, /audioIsDefault/);
});

test("Disabling one option restores only that option immediately", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /async function setSetting\(key, value\)/);
  assert.match(source, /if \(!preferences\[key\]\) await restoreType\(key\)/);
  assert.match(source, /function restoreType\(key\)/);
  assert.match(source, /async function restoreAll\(\)/);
  assert.match(source, /async function stop\(\)/);
  assert.match(source, /originalMarkup\.delete\(element\)/);
  assert.match(source, /originalChapterText\.delete\(element\)/);
});

test("Anti-Translate scopes its active observer to the watch player", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /document\.querySelector\("ytd-watch-flexy,[^"]*#shorts-player"\)/);
  assert.match(source, /observer\.observe\(root, \{ childList: true, subtree: true, characterData: true/);
  assert.match(source, /rootObserver\.observe\(document\.documentElement, \{ childList: true, subtree: true \}\)/);
  assert.match(source, /if \(!hasActiveOption\(\) \|\| !videoId\(\)\)/);
});

test("Thumbnail attributes and user audio changes are preserved", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /srcset: image\.getAttribute\("srcset"\)/);
  assert.match(source, /sizes: image\.getAttribute\("sizes"\)/);
  assert.match(source, /current\.id !== audioState\.appliedTrackId/);
  assert.match(source, /setAudioTrack\(state\.originalTrack\)/);
});

test("audio-track resolver handles nested non-enumerable descriptors and inverted default flags", async () => {
  const vm = await import("node:vm");
  const source = await read("src/modules/anti-translate.js");
  const sandbox = { YTMH: {} };
  vm.runInNewContext(source, sandbox);
  sandbox.YTMH.createAntiTranslateModule({});
  const makeTrack = (id, name, isDefault, isAutoDubbed, actualDefault, captions = []) => {
    const item = { D: actualDefault, captionTracks: captions };
    Object.defineProperty(item, "Ro", { value: { id, name, isDefault, isAutoDubbed }, enumerable: false });
    return item;
  };
  const dubbed = makeTrack("en-dub", "English (United States)", true, true, false);
  const original = makeTrack("ja-original", "Japanese", false, false, true, [{ languageCode: "ja" }]);
  const selected = sandbox.YTMH.findOriginalAudioTrack([dubbed, original]);
  assert.equal(selected.id, "ja-original");
  assert.equal(selected.track, original);
});

test("audio-track resolver excludes placeholders and falls back only to non-dubbed tracks", async () => {
  const vm = await import("node:vm");
  const source = await read("src/modules/anti-translate.js");
  const sandbox = { YTMH: {} };
  vm.runInNewContext(source, sandbox);
  sandbox.YTMH.createAntiTranslateModule({});
  const make = (id, name, isDefault, isAutoDubbed) => ({ id, name, isDefault, isAutoDubbed });
  const selected = sandbox.YTMH.findOriginalAudioTrack([
    make("und", "Default", true, false),
    make("en-auto", "English", false, true),
    make("fr-native", "French", false, false)
  ]);
  assert.equal(selected.id, "fr-native");
});

test("Anti-Translate supports Shorts audio players and passes complete track objects", async () => {
  const source = await read("src/modules/anti-translate.js");
  assert.match(source, /location\.pathname\.startsWith\("\/shorts\/"\)/);
  assert.match(source, /document\.querySelector\("#shorts-player"\)/);
  assert.match(source, /setAudioTrack\(target\.track\)/);
  assert.match(source, /getVideoData\(\)/);
  assert.match(source, /audioGeneration/);
});

test("Anti-Translate keeps the manually selected audio through repeated updates", async () => {
  const vm = await import("node:vm");
  const source = (await read("src/modules/anti-translate.js")).replace(
    "    function apply()",
    "    globalThis.applyAudioForTest = applyAudio;\n    function apply()"
  );
  const dubbed = { id: "dub", name: "Dubbed", isDefault: false, isAutoDubbed: true };
  const original = { id: "original", name: "Japanese", isDefault: true, isAutoDubbed: false };
  let track = dubbed;
  let changes = 0;
  const player = {
    getAvailableAudioTracks: () => [dubbed, original],
    getAudioTrack: () => track,
    setAudioTrack(value) { track = value; changes++; }
  };
  const sandbox = {
    YTMH: {}, URL, console,
    document: { getElementById: () => player },
    location: { href: "https://www.youtube.com/watch?v=one", pathname: "/watch" }
  };
  vm.runInNewContext(source, sandbox);
  const module = sandbox.YTMH.createAntiTranslateModule({ get: async () => ({ audio: true }) });
  await module.loadSettings();
  await sandbox.applyAudioForTest();
  assert.equal(track, original);
  track = dubbed;
  await sandbox.applyAudioForTest();
  await sandbox.applyAudioForTest();
  assert.equal(track, dubbed);
  assert.equal(changes, 1);
  sandbox.location.href = "https://www.youtube.com/watch?v=two";
  await sandbox.applyAudioForTest();
  assert.equal(track, original);
});
