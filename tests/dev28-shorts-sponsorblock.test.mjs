import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Shorts auto-skip rebinds reused/replaced video elements and resets progress per media", async () => {
  const source = await read("src/modules/shorts-auto-skip.js");
  assert.match(source, /getMediaKey\(\)/);
  assert.match(source, /loadedmetadata/);
  assert.match(source, /durationchange/);
  assert.match(source, /emptied/);
  assert.match(source, /advancedMediaKey/);
  assert.match(source, /playerObserver\.observe\(root/);
  assert.match(source, /bindRetryCount >= 6/);
  assert.match(source, /now - lastHudUpdate < 180/);
  assert.match(source, /\.ytSpecTouchFeedbackShapeStroke/);
  assert.match(source, /findRemixControl/);
  assert.match(source, /target\.append\(hud\)/);
  assert.doesNotMatch(source, /position:fixed/);\n  assert.doesNotMatch(source, /findRemixStroke/);
  assert.doesNotMatch(source, /setInterval/);
  assert.doesNotMatch(source, /new MutationObserver\([^)]*\)\s*;\s*\w+\.observe\(document\.documentElement/);
  new vm.Script(source);
});

test("SponsorBlock module is registered in both browsers and uses background transport", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  const entry = await read("src/content/entry.js");
  const chrome = JSON.parse(await read("manifest.chrome.json"));
  const firefox = JSON.parse(await read("manifest.firefox.json"));
  assert.match(entry, /createSponsorBlockModule\(storage\)/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/sponsorblock.js"));
    assert.ok(manifest.host_permissions.includes("https://sponsor.ajay.app/*"));
  }
  assert.match(source, /YTMH_SPONSORBLOCK_FETCH/);
  assert.match(source, /sponsorBlock\.categories/);
  assert.match(source, /video\.currentTime =/);
  assert.doesNotMatch(source, /fetch\s*\(/);
  assert.match(background, /handleSponsorBlockRequest/);
  assert.match(background, /SPONSORBLOCK_CATEGORIES/);
  assert.match(background, /credentials: "omit"/);
  new vm.Script(source);
  new vm.Script(background);
});

test("Return YouTube Dislike count inherits native YouTube button typography", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  assert.match(source, /ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent/);
  assert.match(source, /font:inherit!important/);
  assert.match(source, /location\.pathname\.startsWith\("\/shorts\/"\)\) return ""/);
  assert.doesNotMatch(source, /shortsDisplay|ensureShortsDisplay|SHORTS_PATH/);
  assert.doesNotMatch(source, /font:600 11px\/1 Roboto/);
  new vm.Script(source);
});

test("dev.28 version and new module are consistently declared", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.equal(pkg.version, "0.1.0-dev.28");
  assert.match(entry, /BUILD_VERSION = "0\.1\.0-dev\.28"/);
  assert.match(panel, /version = "0\.1\.0-dev\.28"/);
});
