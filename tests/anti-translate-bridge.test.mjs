import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const source = await read("src/page/anti-translate-bridge.js");
const id = "abcdefghijk";

function fixture() {
  const orig = { id: "original", name: "French", isDefault: true, isAutoDubbed: false };
  const dub = { id: "dub", name: "English", isDefault: false, isAutoDubbed: true };
  let current = dub;
  let selections = 0;
  const data = { videoDetails: { videoId: id, title: "Original", shortDescription: "Description", privateField: "do not expose", thumbnail: { thumbnails: [{ url: "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg", width: 480 }, { url: "https://example.com/unrelated.jpg", width: 999 }] } }, playerOverlays: { chapterRenderer: { title: { simpleText: "Chapter" }, timeRangeStartMillis: 2000 } }, privateUserData: { secret: true } };
  const player = { getPlayerResponse: () => data, getVideoData: () => ({ video_id: id }), getAvailableAudioTracks: () => [orig, dub], getAudioTrack: () => current, setAudioTrack(track) { current = track; selections++; } };
  const posted = [];
  let listener;
  const location = { href: "https://www.youtube.com/watch?v=" + id, origin: "https://www.youtube.com", pathname: "/watch" };
  const window = { ytInitialPlayerResponse: { videoDetails: { videoId: "zzzzzzzzzzz", title: "Stale" } }, addEventListener(type, callback) { assert.equal(type, "message"); listener = callback; }, postMessage(message, origin) { assert.equal(origin, location.origin); posted.push(message); } };
  const context = { window, location, document: { getElementById: () => player, querySelector: () => player }, URL };
  vm.runInNewContext(source, context);
  let counter = 0;
  function request(operation, fields = {}, overrides = {}) {
    return listener({ source: window, origin: location.origin, data: { __ytmhAntiTranslateRequest: true, requestId: `req-${++counter}`, videoId: id, operation, ...fields }, ...overrides });
  }
  return { request, posted, data, player, location, selections: () => selections, current: () => current, orig, dub };
}

test("MAIN-world bridge is declared on both browser manifests", async () => {
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.ok(manifest.content_scripts.some(entry => entry.world === "MAIN" && entry.js.includes("src/page/anti-translate-bridge.js")));
  }
});

test("page metadata bridge rejects wrong sender/origin, wrong video and unknown operations", async () => {
  const f = fixture();
  await f.request("metadata", {}, { source: {} });
  await f.request("metadata", {}, { origin: "https://evil.example" });
  await f.request("metadata", { videoId: "zzzzzzzzzzz" });
  await f.request("executeArbitraryScript", { code: "danger" });
  assert.equal(f.posted.length, 0);
  await f.request("metadata");
  const response = f.posted[0];
  assert.equal(response.__ytmhAntiTranslateResponse, true);
  assert.equal(response.data.videoId, id);
  assert.equal(response.data.title, "Original");
  assert.equal(response.data.description, "Description");
  assert.deepEqual(Object.keys(response.data).sort(), ["chapters", "description", "thumbnails", "title", "videoId"]);
  assert.equal(response.data.thumbnails.length, 1, "unrelated host filtered");
  assert.equal(response.data.chapters[0].start, 2);
  assert.ok(!JSON.stringify(response).includes("privateField"));
  assert.ok(!JSON.stringify(response).includes("secret"));
});

test("audio bridge reads descriptors and selects only an available track with matching current-track guard", async () => {
  const f = fixture();
  await f.request("audioState");
  assert.equal(f.posted.at(-1).data.current.id, "dub");
  assert.equal(f.posted.at(-1).data.target.id, "original");
  assert.equal("track" in f.posted.at(-1).data.current, false, "raw opaque track object not exposed");
  await f.request("selectAudio", { trackId: "original", expectedTrackId: "old-track" });
  assert.equal(f.selections(), 0);
  await f.request("selectAudio", { trackId: "arbitrary", expectedTrackId: "dub" });
  assert.equal(f.selections(), 0);
  await f.request("selectAudio", { trackId: "original", expectedTrackId: "dub" });
  assert.equal(f.current(), f.orig);
  assert.equal(f.selections(), 1);
  await f.request("selectAudio", { trackId: "dub", expectedTrackId: "original" });
  assert.equal(f.current(), f.dub);
  assert.equal(f.selections(), 2);
});

test("title and description selectors preserve YouTube text-renderer wrappers", async () => {
  const content = await read("src/modules/anti-translate.js");
  const start = content.indexOf("    function findTitle()"), end = content.indexOf("    function applyText(", start);
  const title = { name: "title-child" }, description = { name: "description-child" }, ancestor = { name: "ancestor" };
  const document = { querySelector(selector) {
    // Query selector lists return nodes in document tree order, not selector order.
    if (selector.endsWith("h1") || selector.endsWith("#description")) return ancestor;
    if (selector.includes("yt-formatted-string")) return title;
    if (selector.includes("yt-attributed-string")) return description;
    return null;
  } };
  const context = { document };
  vm.runInNewContext(content.slice(start, end) + "\nglobalThis.findTitle=findTitle;globalThis.findDescription=findDescription;", context);
  assert.equal(context.findTitle(), title);
  assert.equal(context.findDescription(), description);
});
