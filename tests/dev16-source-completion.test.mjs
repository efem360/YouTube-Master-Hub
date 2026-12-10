import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("dev.16 source-completion features are registered and included in both browser packages", async () => {
  const entry = await read("src/content/entry.js");
  for (const [factory, path] of [
    ["createAutoLikeAtProgressModule", "src/modules/auto-like-at-progress.js"],
    ["createShortsAutoSkipModule", "src/modules/shorts-auto-skip.js"],
    ["createSubscribedChannelModule", "src/modules/subscribed-channel-highlighter.js"],
    ["createSubscriptionsOnlyModule", "src/modules/subscriptions-only-feed.js"],
    ["createCommentsSideModule", "src/modules/comments-side.js"]
  ]) {
    assert.ok(entry.includes(factory), factory);
    for (const manifestPath of ["manifest.chrome.json", "manifest.firefox.json"]) {
      const manifest = JSON.parse(await read(manifestPath));
      assert.ok(manifest.content_scripts[0].js.includes(path), manifestPath + " " + path);
    }
    new vm.Script(await read(path));
  }
});

test("automatic like threshold marker is reversible and settings stay compact without debug controls", async () => {
  const source = await read("src/modules/auto-like-at-progress.js");
  assert.match(source, /ytmh-auto-like-marker/);
  assert.doesNotMatch(source, /autoLikeAtProgress\.debug|Hata ayıklama|let debug/);
  assert.match(source, /max: 99/);
  assert.match(source, /info-action/);
  assert.match(source, /removeProgressMarker/);
  new vm.Script(source);
});

test("Shorts progress HUD uses black percentage text and the İlerleme label, then cleans up on stop", async () => {
  const source = await read("src/modules/shorts-auto-skip.js");
  assert.match(source, /ytmh-shorts-progress/);
  assert.match(source, /color:#000/);
  assert.match(source, /label.textContent = "İlerleme"/);
  assert.match(source, /ytmh-shorts-progress-value/);
  assert.match(source, /hud\?\.remove\(\)/);
  new vm.Script(source);
});

test("subscription sync preserves existing records and supports cancel and name matching", async () => {
  const highlighter = await read("src/modules/subscribed-channel-highlighter.js");
  assert.match(highlighter, /YTMH_SUBSCRIPTIONS_READY/);
  assert.match(highlighter, /normalizeName/);
  const settings = await read("src/modules/subscriptions-settings.js");
  assert.match(settings, /subscriptions\.autoSyncPending/);
  assert.match(settings, /runFullScan/);
  assert.match(settings, /cancelled/);
  assert.match(settings, /exportTxt/);
  const filter = await read("src/modules/subscriptions-only-feed.js");
  assert.match(filter, /normalizeChannelName/);
  assert.match(filter, /ytmh-subscriptions-updated/);
  assert.match(filter, /names\.has\(name\)/);
  new vm.Script(highlighter);
  new vm.Script(settings);
  new vm.Script(filter);
});

test("comments side includes the remaining source cleanup selectors", async () => {
  const source = await read("src/modules/comments-side.js");
  for (const selector of ["#chips-below", "ytd-mealbar-promo-renderer", "#cinematics",
    "ytd-ad-hover-text-button-renderer", "ytd-action-companion-ad-renderer", ".ytp-cards-teaser"]) {
    assert.ok(source.includes(selector), selector);
  }
  new vm.Script(source);
});

test("subscription action feedback is not hardcoded to automatic-like reset", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /setting\.successMessage/);
  assert.match(panel, /setting\.errorMessage/);
  assert.doesNotMatch(panel, /Otomatik beğeni sayacı sıfırlandı/);
});

test("members-only cards are not ignored solely because YouTube marks badge nodes aria-hidden", async () => {
  const source = await read("src/modules/hide-members-only.js");
  assert.doesNotMatch(source, /badge\.closest\("\[hidden\],\[aria-hidden="true"\]\)/);
  assert.match(source, /badge\.closest\("\[hidden\]"\)/);
  const membership = await read("src/shared/membership.js");
  assert.match(membership, /üyelere\\s\+özel/);
  new vm.Script(source);
  new vm.Script(membership);
});

test("members-only filter detects badges whose membership class is hydrated after insertion", async () => {
  const source = await read("src/modules/hide-members-only.js");
  assert.match(source, /attributeFilter: \["class", "aria-label"/);
  assert.match(source, /target\.matches\(BADGE_SELECTOR\) \|\| target\.closest\(BADGE_SELECTOR\)/);
  assert.match(source, /card\?\.classList\.contains\(HIDDEN_CLASS\)/);
  assert.match(source, /record\.type === "characterData"/);
  new vm.Script(source);
});
