import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const entry = await read("src/content/entry.js");

const modules = [
  ["hide-shorts", "createHideShortsModule", "src/modules/hide-shorts.js"],
  ["comments-side", "createCommentsSideModule", "src/modules/comments-side.js"],
  ["hide-community-posts", "createHideCommunityPostsModule", "src/modules/hide-community-posts.js"],
  ["hide-feed-ads", "createHideFeedAdsModule", "src/modules/hide-feed-ads.js"]
];

for (const [id, factory, file] of modules) {
  test(`${id} is registered and packaged for Chrome and Firefox`, async () => {
    assert.ok(entry.includes(factory));
    for (const manifestFile of ["manifest.chrome.json", "manifest.firefox.json"]) {
      const manifest = JSON.parse(await read(manifestFile));
      assert.ok(manifest.content_scripts[0].js.includes(file), manifestFile);
    }
    const source = await read(file);
    assert.ok(source.includes(`id: "${id}"`));
    assert.ok(source.includes('introducedInVersion: "0.1.0-dev.15"'));
    assert.ok(source.includes(id === "hide-feed-ads" ? "defaultEnabled: true" : "defaultEnabled: false"));
    assert.match(source, /function start\(\)/);
    assert.match(source, /function stop\(\)/);
    new vm.Script(source);
  });
}

test("shorts hiding is CSS-only and reversible", async () => {
  const source = await read("src/modules/hide-shorts.js");
  assert.match(source, /ytd-reel-shelf-renderer/);
  assert.match(source, /display: none !important/);
  assert.match(source, /style\?\.remove\(\)/);
  assert.doesNotMatch(source, /setInterval|MutationObserver/);
});

test("comments side layout is restricted to wide screens and removes its stylesheet", async () => {
  const source = await read("src/modules/comments-side.js");
  assert.match(source, /@media \(min-width: 1280px\)/);
  assert.match(source, /ytd-comments/);
  assert.match(source, /style\?\.remove\(\)/);
});

test("community posts and feed ad filters use removable CSS only", async () => {
  const posts = await read("src/modules/hide-community-posts.js");
  assert.match(posts, /ytd-post-renderer/);
  assert.match(posts, /display: none !important/);
  assert.match(posts, /style\?\.remove\(\)/);
  const ads = await read("src/modules/hide-feed-ads.js");
  assert.match(ads, /ytd-in-feed-ad-layout-renderer/);
  assert.match(ads, /ytd-promoted-sparkles-web-renderer/);
  assert.match(ads, /style\?\.remove\(\)/);
});
