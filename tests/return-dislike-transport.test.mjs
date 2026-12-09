import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Return YouTube Dislike API is fetched from extension background, not the page content script", async () => {
  const background = await read("src/background.js");
  const content = await read("src/modules/return-dislike-display.js");
  const chrome = JSON.parse(await read("manifest.chrome.json"));
  const firefox = JSON.parse(await read("manifest.firefox.json"));

  assert.match(background, /YTMH_RETURN_DISLIKE_FETCH/);
  assert.match(background, /RYD_API_BASE/);
  assert.match(background, /\/votes\?videoId=/);
  assert.match(background, /senderUrl/);
  assert.match(background, /VIDEO_ID_PATTERN/);
  assert.match(background, /credentials:\s*"omit"/);
  assert.match(background, /return true;/);
  assert.match(content, /runtime\.sendMessage\(\{ type: RUNTIME_MESSAGE, videoId: id \}\)/);
  assert.doesNotMatch(content, /fetch\s*\(/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.host_permissions.includes("https://returnyoutubedislikeapi.com/*"));
  }
  new vm.Script(background);
  new vm.Script(content);
});

test("Return YouTube Dislike response is bound to the requested video and stale replies are ignored", async () => {
  const content = await read("src/modules/return-dislike-display.js");
  assert.match(content, /response\.videoId !== id/);
  assert.match(content, /token !== requestToken/);
  assert.match(content, /requestToken\+\+/);
  assert.match(content, /cache\.size > 200/);
});

test("Return YouTube Dislike never requests or displays counts on Shorts", async () => {
  const content = await read("src/modules/return-dislike-display.js");
  assert.match(content, /location\.pathname\.startsWith\("\/shorts\/"\)\) return ""/);
  assert.match(content, /if \(location\.pathname\.startsWith\("\/shorts\/"\)\) return false/);
  assert.doesNotMatch(content, /reel-action-bar-view-model|ensureShortsDisplay|shortsDisplay|SHORTS_PATH/);
  new vm.Script(content);
});

test("Return YouTube Dislike resolves the native watch-page control without requiring aria-label text", async () => {
  const content = await read("src/modules/return-dislike-display.js");
  assert.match(content, /#menu-container #top-level-buttons-computed/);
  assert.match(content, /#segmented-like-button.*parentElement/s);
  assert.match(content, /ytd-segmented-like-dislike-button-renderer #top-level-buttons-computed/);
  assert.match(content, /ytd-menu-renderer\.ytd-watch-metadata/);
  assert.match(content, /dislike-button-view-model/);
  assert.match(content, /#segmented-dislike-button/);
  assert.doesNotMatch(content, /getActiveDesktopShortsActionBar|reel-action-bar-view-model/);
  new vm.Script(content);
});

test("Return YouTube Dislike count is attached to the native dislike button, never the action-bar container", async () => {
  const content = await read("src/modules/return-dislike-display.js");
  const finder = content.slice(content.indexOf("function findDislikeButton"), content.indexOf("function getButtonRoot"));
  assert.match(finder, /document\.querySelector\("#segmented-like-button"\)\?\.parentElement/);
  assert.match(finder, /dislike-button-view-model button/);
  assert.match(finder, /#segmented-dislike-button button/);
  assert.match(finder, /return candidate/);
  assert.doesNotMatch(finder, /if \(userscriptAnchor && isRendered\(userscriptAnchor\)\) return userscriptAnchor/);
  assert.match(content, /if \(badge\.parentElement !== button\) button\.append\(badge\)/);
  new vm.Script(content);
});
