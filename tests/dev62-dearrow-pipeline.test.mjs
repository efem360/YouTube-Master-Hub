import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Dev.62 uses separate bounded queues and prioritizes visible cards", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const brandingQueue = createRequestQueue\(4\)/);
  assert.match(source, /const metadataQueue = createRequestQueue\(2\)/);
  assert.match(source, /const sponsorQueue = createRequestQueue\(2\)/);
  assert.match(source, /withTimeout\(sponsorQueue\.enqueue\([\s\S]*?2500\)/);
  assert.match(source, /cardScheduler\.enqueue\(prioritizeVisibleCards\(cards\)\)/);
});

test("Dev.62 synthetic 125-card scan respects concurrency and processes every card", async () => {
  const source = await read("src/modules/dearrow.js");
  const context = { YTMH: {}, console, setTimeout, clearTimeout };
  context.globalThis = context;
  vm.runInNewContext(source, context);
  const processed = [];
  let active = 0;
  let maxActive = 0;
  const cards = Array.from({ length: 125 }, (_, index) => ({ id: index + 1 }));
  const scheduler = context.YTMH.createDeArrowScanScheduler(async card => {
    active++;
    maxActive = Math.max(maxActive, active);
    await Promise.resolve();
    processed.push(card.id);
    active--;
    if (card.id === 37) throw new Error("synthetic card failure");
  }, 6, () => {});
  scheduler.enqueue(cards);
  await scheduler.idle();
  const result = scheduler.snapshot();
  assert.equal(processed.length, 125);
  assert.equal(new Set(processed).size, 125);
  assert.ok(maxActive <= 6);
  assert.equal(result.completed, 124);
  assert.equal(result.failed, 1);
  assert.equal(result.maxActive, 6);
});

test("Dev.62 scheduler deduplicates pending cards and clears queued work", async () => {
  const source = await read("src/modules/dearrow.js");
  const context = { YTMH: {}, console, setTimeout, clearTimeout };
  context.globalThis = context;
  vm.runInNewContext(source, context);
  let release;
  const first = { id: 1 }, second = { id: 2 }, third = { id: 3 };
  const processed = [];
  const scheduler = context.YTMH.createDeArrowScanScheduler(async card => {
    if (card.id === 1) await new Promise(resolve => { release = resolve; });
    processed.push(card.id);
  }, 1);
  scheduler.enqueue([first, second]);
  scheduler.enqueue([first, third]);
  await Promise.resolve();
  scheduler.clear();
  release();
  await scheduler.idle();
  assert.deepEqual(processed, [1]);
  assert.equal(scheduler.snapshot().dropped, 2);
});

test("Dev.62 duration lookup prioritizes the card and verifies player video identity", async () => {
  const source = await read("src/modules/dearrow.js");
  const durationBlock = source.slice(source.indexOf("async function getDuration"), source.indexOf("function aleaRandom"));
  assert.ok(durationBlock.indexOf("const durationElement") < durationBlock.indexOf("pageVideoId"));
  assert.match(durationBlock, /if \(pageVideoId === videoId\)/);
  assert.match(durationBlock, /fetchVideoMetadata\(videoId\)/);
});

test("Dev.62 continues random-frame fallback after branding failure and clears stale pending markers", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const branding = brandingResponse \|\| \{\}/);
  assert.match(source, /branding-fetch-failed;fallback-continued/);
  assert.match(source, /cardRunTokens\.get\(card\) !== runToken/);
  assert.match(source, /finally \{[\s\S]*?delete card\.dataset\.ytmhDeArrowPending/);
  assert.match(source, /function clearPendingMarkers\(\)/);
  assert.match(source, /lifecycleGeneration\+\+/);
});

test("Dev.62 exposes per-card diagnostic reasons without retaining DOM nodes", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /no-video-id/);
  assert.match(source, /missing-title-and-thumbnail/);
  assert.match(source, /already-pending/);
  assert.match(source, /processing-error/);
  assert.match(source, /globalThis\.YTMH\.DeArrowDiagnostics/);
  assert.match(source, /recent\.length > 200/);
});

test("Dev.62 version is consistent across package, entry and panel", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.equal(pkg.version, "0.1.0-dev.62");
  assert.ok(entry.includes('BUILD_VERSION = "0.1.0-dev.62"'));
  assert.ok(panel.includes('version = "0.1.0-dev.62"'));
});
