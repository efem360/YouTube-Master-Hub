import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const entry = await read("src/content/entry.js");
const pkg = JSON.parse(await read("package.json"));

const modules = [
  ["hide-comments", "createHideCommentsModule", "src/modules/hide-comments.js"],
  ["hide-masthead", "createHideMastheadModule", "src/modules/hide-masthead.js"],
  ["shorts-auto-skip", "createShortsAutoSkipModule", "src/modules/shorts-auto-skip.js"],
  ["auto-like-at-progress", "createAutoLikeAtProgressModule", "src/modules/auto-like-at-progress.js"]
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
    assert.ok(source.includes('introducedInVersion: "0.1.0-dev.20"') || source.includes('introducedInVersion: "0.1.0-dev.13"'));
    assert.match(source, /function start\(\)/);
    assert.match(source, /function stop\(\)/);
    new vm.Script(source);
  });
}

test("watch-area visibility supports independent hide/remove modes and cleanup", async () => {
  const source = await read("src/modules/hide-comments.js");
  assert.match(source, /MODES = \["normal", "remove", "hide"\]/);
  assert.match(source, /ytmh-video-remove/);
  assert.match(source, /ytmh-comments-remove/);
  assert.match(source, /ytmh-recommendations-remove/);
  assert.match(source, /visibility: hidden !important/);
  assert.match(source, /display: none !important/);
  assert.match(source, /watchLayout\.visibility/);
  assert.match(source, /style\?\.remove\(\)/);
  assert.doesNotMatch(source, /setInterval|subtree:\s*true/);
  assert.match(source, /styleGuard\.observe\(document\.documentElement, \{ childList: true \}\)/);
  assert.match(source, /styleGuard\.observe\(target, \{ childList: true \}\)/);
  new vm.Script(source);
});

test("masthead visibility follows hover and keyboard focus", async () => {
  const source = await read("src/modules/hide-masthead.js");
  assert.match(source, /#masthead-container \{ opacity:0/);
  assert.match(source, /:hover, #masthead-container:focus-within/);
  assert.match(source, /style\.remove\(\)/);
  assert.doesNotMatch(source, /document\.getElementById\(STYLE_ID\)\?\.remove/);
});

test("Shorts auto skip is event-driven, configurable and limited to Shorts pages", async () => {
  const source = await read("src/modules/shorts-auto-skip.js");
  assert.match(source, /isShortsPage/);
  assert.match(source, /timeupdate/);
  assert.match(source, /ended/);
  assert.match(source, /progress >= 98/);
  assert.match(source, /ytmh-shorts-progress/);
  assert.match(source, /updateHud/);
  assert.match(source, /shortsAutoSkip\.delay/);
  assert.match(source, /navigation-button-down/);
  assert.match(source, /removeEventListener\("timeupdate"/);
  assert.doesNotMatch(source, /setInterval/);
});

test("new markers are restricted to exact current-release feature metadata", async () => {
  assert.ok(entry.includes(`const BUILD_VERSION = "${pkg.version}"`));
  assert.match(entry, /module\.isNew = isCurrentRelease\(module\.introducedInVersion\)/);
  assert.match(entry, /setting\.isNew = module\.isNew \|\|/);
  assert.match(entry, /isCurrentRelease\(setting\.introducedInVersion\)/);
  assert.doesNotMatch(entry, /module\.isNew = module\.isNew === true/);
  assert.doesNotMatch(entry, /importBadgePending/);
  assert.ok(entry.includes(`"${pkg.version}"`));
  const panel = await read("src/content/panel.js");
  assert.ok(panel.includes(`version = "${pkg.version}"`));
  assert.match(panel, /setting.type === "info"/);
  assert.match(panel, /setting-value/);
  const manager = await read("src/shared/module-manager.js");
  assert.match(manager, /isNew: module\.isNew === true/);
});

test("old migrated features no longer request a new-feature marker", async () => {
  for (const file of [
    "src/modules/playback-speed.js",
    "src/modules/subscribed-channel-highlighter.js",
    "src/modules/subscriptions-only-feed.js",
    "src/modules/hide-members-only.js",
    "src/modules/compact-watch-layout.js",
    "src/modules/rainbow-theme.js",
    "src/modules/disable-picture-in-picture.js",
    "src/modules/youtube-language.js",
    "src/modules/youtube-region.js",
    "src/modules/viewer-mode.js"
  ]) {
    const source = await read(file);
    assert.doesNotMatch(source, /introducedInVersion: "0\.1\.0-dev\.13"/, file);
  }
});

test("automatic like only clicks once per video, updates the visible counter and accepts a numeric threshold", async () => {
  const source = await read("src/modules/auto-like-at-progress.js");
  assert.match(source, /currentTime \/ video\.duration/);
  assert.match(source, /current >= Number\(percent\)/);
  assert.match(source, /ytmh-auto-like-marker/);
  assert.doesNotMatch(source, /autoLikeAtProgress\.debug|Hata ayıklama/);
  assert.match(source, /handledVideoIds\.has\(videoId\)/);
  assert.match(source, /aria-pressed/);
  assert.match(source, /dislike|beğenmeme/);
  assert.match(source, /autoLikeAtProgress\.total/);
  assert.match(source, /autoLikeAtProgress\.percent/);
  assert.match(source, /autoLikeAtProgress\.total/);
  assert.match(source, /type: "info-action"/);
  assert.match(source, /type: "number"/);
  assert.match(source, /settings\[1\]\.onUpdate/);
  assert.match(source, /key === "resetTotal"/);
  assert.match(source, /autoLikeAtProgress\.total", 0/);
  assert.match(source, /handledVideoIds\.has\(videoId\)/);
  assert.match(source, /removeEventListener\("timeupdate"/);
  assert.doesNotMatch(source, /setInterval/);
});


test("panel collapses category content, leaves pinned section open and keeps only watch history shortcut", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /category-toggle/);
  assert.match(panel, /auto-like-settings/);
  assert.match(panel, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(panel, /grid.hidden = collapsed/);
  assert.match(panel, /module-grid\[hidden\].*display:none !important/);
  assert.match(panel, /new-dot\[hidden\].*display:none !important/);
  assert.match(panel, /pinnedSection/);
  assert.match(panel, /pinnedTitle\.className = "section-title"/);
  assert.match(panel, /İzleme Geçmişi/);
  assert.doesNotMatch(panel, /Bilgi Kartlarını Gizle/);
  assert.doesNotMatch(panel, /Shorts Süre Sınırı/);
  assert.doesNotMatch(panel, /Kullanıcı Kimliğini Kopyala/);
  assert.doesNotMatch(panel, /addShortcut\("Abonelikler"/);
});

test("automatic like waits for an enabled button and never counts a stale video event", async () => {
  const video = Object.assign(new EventTarget(), {
    isConnected: true, currentTime: 40, duration: 100
  });
  const location = { href: "https://www.youtube.com/watch?v=first" };
  let clicks = 0;
  const button = {
    disabled: true,
    getAttribute: () => null,
    closest: () => null,
    click: () => clicks++
  };
  let playerVideo = null;
  const document = Object.assign(new EventTarget(), {
    querySelector: selector => selector.startsWith("#movie_player") ? playerVideo : null,
    querySelectorAll: () => [button]
  });
  const saved = new Map();
  const context = vm.createContext({ YTMH: {}, document, location, URL });
  vm.runInContext(await read("src/modules/auto-like-at-progress.js"), context);
  const module = context.YTMH.createAutoLikeAtProgressModule({
    set: async (key, value) => saved.set(key, value)
  });

  module.start();
  playerVideo = video;
  const loaded = new Event("loadedmetadata");
  Object.defineProperty(loaded, "target", { value: video });
  document.dispatchEvent(loaded);
  video.dispatchEvent(new Event("timeupdate"));
  assert.equal(clicks, 0);
  video.currentTime = 50;
  video.dispatchEvent(new Event("timeupdate"));
  assert.equal(clicks, 0);
  assert.equal(saved.size, 0);
  button.disabled = false;
  video.dispatchEvent(new Event("timeupdate"));
  video.dispatchEvent(new Event("timeupdate"));
  assert.equal(clicks, 1);
  assert.equal(saved.get("autoLikeAtProgress.total"), 1);
  await module.setSetting("resetTotal");
  assert.equal(saved.get("autoLikeAtProgress.total"), 0);
  location.href = "https://www.youtube.com/watch?v=second";
  video.dispatchEvent(new Event("timeupdate"));
  assert.equal(clicks, 1);
  module.stop();
});
