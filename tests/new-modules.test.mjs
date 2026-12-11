import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
const chrome = JSON.parse(await readFile(new URL("../manifest.chrome.json", import.meta.url), "utf8"));
const firefox = JSON.parse(await readFile(new URL("../manifest.firefox.json", import.meta.url), "utf8"));

for (const [id, factory, file] of [
  ["rainbow-theme", "createRainbowThemeModule", "src/modules/rainbow-theme.js"]
]) {
  test(`${id} is registered for Chrome and Firefox`, async () => {
    assert.match(entry, new RegExp(factory));
    for (const manifest of [chrome, firefox]) {
      assert.ok(manifest.content_scripts[0].js.includes(file));
    }
    const source = await readFile(new URL("../" + file, import.meta.url), "utf8");
    assert.match(source, new RegExp(`id:"${id}"`));
    assert.match(source, /function start\(\)/);
    assert.match(source, /function stop\(\)/);
  });
}


test("YouTube logo changer is registered for Chrome and Firefox", async () => {
  const source = await readFile(new URL("../src/modules/youtube-logo-style.js", import.meta.url), "utf8");
  assert.match(entry, /createYouTubeLogoStyleModule\(storage\)/);
  assert.match(source, /id: ID/);
  assert.match(source, /function start\(\)/);
  assert.match(source, /function stop\(\)/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/youtube-logo-style.js"));
    assert.ok(!manifest.content_scripts[0].js.includes("src/modules/premium-style-logo.js"));
  }
});


test("Legacy upload icon and comment appearance are independent modules", async () => {
  const upload = await readFile(new URL("../src/modules/legacy-upload-icon.js", import.meta.url), "utf8");
  const comments = await readFile(new URL("../src/modules/legacy-comment-view.js", import.meta.url), "utf8");
  assert.ok(entry.includes("createLegacyUploadIconModule(storage)"));
  assert.ok(entry.includes("createLegacyCommentViewModule(storage)"));
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/legacy-upload-icon.js"));
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/legacy-comment-view.js"));
  }
  assert.match(upload, /altUploadIcon/);
  assert.match(comments, /extraComments/);
  assert.match(upload, /old-upload\.svg/);
  assert.ok(comments.includes("comment-corner-placeholder.svg"));
});
