import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/sponsorblock.js", import.meta.url), "utf8");

function fixture() {
  let id = "abcdefghijk";
  let requests = 0;
  let restored = 0;
  const video = { muted: true };
  const context = {
    enabled: true, videoId: id, requestToken: 2, segmentLoadState: "ready", lastLookupFailureAt: 0,
    segments: [{ id: "skip1", start: 10, end: 20 }], skipped: new Set(["skip1"]), lastSkipped: { id: "skip1" },
    getVideoId: () => id, fetchSegments: async () => { requests++; return []; },
    removeNotice() {}, removePreviewbar() {}, renderPreviewbar() {}, bindVideo() {}, attachPlayerObserver() {},
    isInvalidExtensionContext: () => false, console,
    stopWatchingVideo() { restored++; video.muted = false; },
  };
  const syncStart = source.indexOf("    async function syncVideo()"), syncEnd = source.indexOf("    function onTimeUpdate()", syncStart);
  const navigationStart = source.indexOf("    function onNavigation()"), navigationEnd = source.indexOf("    function start()", navigationStart);
  vm.runInNewContext(source.slice(syncStart, syncEnd) + source.slice(navigationStart, navigationEnd) + "\nglobalThis.onNavigation = onNavigation;", context);
  return { context, video, requests: () => requests, restored: () => restored, setId: value => { id = value; }, flush: async () => { for (let i = 0; i < 3; i++) await Promise.resolve(); } };
}

test("SponsorBlock same-video lifecycle event retains the skipped/undo segment", async () => {
  const f = fixture();
  f.context.onNavigation(); await f.flush();
  assert.ok(f.context.skipped.has("skip1"));
  assert.equal(f.context.lastSkipped.id, "skip1");
  assert.equal(f.requests(), 0);
  assert.equal(f.restored(), 0);
});

test("SponsorBlock genuine navigation restores previous mute before fetching next video", async () => {
  const f = fixture();
  f.setId("lmnopqrstuv");
  f.context.onNavigation(); await f.flush();
  assert.equal(f.restored(), 1);
  assert.equal(f.video.muted, false);
  assert.equal(f.requests(), 1);
  assert.equal(f.context.skipped.size, 0);
  assert.equal(f.context.lastSkipped, null);
});
