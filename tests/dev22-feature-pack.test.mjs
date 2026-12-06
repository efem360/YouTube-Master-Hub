import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const entry = await read("src/content/entry.js");
const panel = await read("src/content/panel.js");
const pkg = JSON.parse(await read("package.json"));

const modules = [
  ["blacklist-manager", "createBlacklistManagerModule", "src/modules/blacklist-manager.js"],
  ["tabbed-watch-layout", "createTabbedWatchLayoutModule", "src/modules/tabbed-watch-layout.js"],
  ["custom-wallpaper", "createCustomWallpaperModule", "src/modules/custom-wallpaper.js"],
  ["return-dislike-display", "createReturnDislikeDisplayModule", "src/modules/return-dislike-display.js"]
];

test("dev.22 package version is synchronized", async () => {
  assert.equal(pkg.version, "0.1.0-dev.22");
  assert.match(entry, /BUILD_VERSION = "0\\.1\\.0-dev\\.22"/);
});

for (const [id, factory, path] of modules) {
  test(id + " is registered, packaged and syntactically valid", async () => {
    assert.ok(entry.includes(factory), factory);
    const source = await read(path);
    assert.match(source, new RegExp('id:"' + id + '"'));
    assert.match(source, /function start\\(\\)/);
    assert.match(source, /function stop\\(\\)/);
    assert.doesNotMatch(source, /GM_getValue|GM_setValue|unsafeWindow|@require/);
    new vm.Script(source);
    for (const manifestPath of ["manifest.chrome.json", "manifest.firefox.json"]) {
      const manifest = JSON.parse(await read(manifestPath));
      assert.ok(manifest.content_scripts[0].js.includes(path), manifestPath);
    }
  });
}

test("blacklist exposes all source controls and uses event-driven scanning", async () => {
  const source = await read("src/modules/blacklist-manager.js");
  for (const key of ["blacklist", "whitelist", "separator", "scanDelay", "showButtons", "includeOwner", "pauseVideo", "hideComments", "hideShorts", "paused"]) {
    assert.ok(source.includes(key), key);
  }
  assert.match(source, /MutationObserver/);
  assert.doesNotMatch(source, /setInterval/);
  assert.match(panel, /setting\\.type === "blacklist-manager"/);
  assert.match(panel, /Karaliste ayarlarını kaydet/);
});

test("tabbed layout restores moved DOM nodes and is mutually exclusive with comments-side", async () => {
  const source = await read("src/modules/tabbed-watch-layout.js");
  const comments = await read("src/modules/comments-side.js");
  assert.match(source, /restoreAll\\(\\)/);
  assert.match(source, /ytmh-comments-side-active/);
  assert.match(comments, /ytmh-tabbed-watch-layout-active/);
  assert.match(panel, /setting\\.type === "tabbed-layout"/);
  assert.match(panel, /tabbed-preview/);
});

test("wallpaper upload is local-only and requires an image before activation", async () => {
  const source = await read("src/modules/custom-wallpaper.js");
  assert.match(source, /wallpaper\\.imageDataUrl/);
  assert.match(source, /canEnable: \\(\\) => Boolean\\(image\\)/);
  assert.match(source, /data:image/);
  assert.equal(source.includes("https://") || source.includes("http://"), false);
  assert.match(panel, /setting\\.type === "wallpaper-upload"/);
  assert.match(panel, /createImageBitmap\\(file\\)/);
  assert.match(panel, /Duvarkağıdı yerel depolamaya kaydedildi/);
});

test("Return YouTube Dislike feature only reads public vote counts and has host permission", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  assert.ok(source.includes("/votes?videoId="));
  assert.match(source, /credentials:"omit"/);
  assert.doesNotMatch(source, /submitVote|POST|voteClient/);
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.ok(manifest.host_permissions.includes("https://returnyoutubedislikeapi.com/*"));
  }
});

test("new security and view categories are ordered in the panel", async () => {
  assert.match(panel, /"Güvenlik ve Gizlilik"/);
  assert.match(panel, /"Görünüm ve kişiselleştirme"/);
});

// Trigger the repository CI for the dev.22 feature pack.

// Re-run CI after updating stale version assertions.

// CI rerun after fixing the panel version and API matcher.
