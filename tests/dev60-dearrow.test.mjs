import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("DeArrow applies only the first API result when it is trusted", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const first = items\[0\];/);
  assert.match(source, /first\.locked === true \|\| hasNonNegativeVotes/);
  assert.match(source, /votes !== null && votes !== undefined/);
  assert.doesNotMatch(source, /items\.find\(item => item && \(item\.locked/);
});

test("DeArrow fetches missing video duration and playback formats through the background", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_DEARROW_METADATA_FETCH/);
  assert.match(source, /await fetchVideoMetadata\(videoId\)/);
  assert.match(source, /metadata\?\.duration/);
  assert.match(background, /async function handleDeArrowMetadataRequest/);
  assert.match(background, /youtubei\/v1\/player/);
  assert.match(background, /clientName: "WEB"/);
  assert.match(background, /clientName: "ANDROID"/);
  assert.match(background, /playbackFormats/);
  assert.match(background, /json\?\.videoDetails\?\.videoId === videoId/);
});

test("DeArrow uses a bounded, isolated local video render when thumbnail cache is unavailable", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /async function renderLocalThumbnail/);
  assert.match(source, /video\.crossOrigin = "anonymous"/);
  assert.match(source, /video\.currentTime = targetTimestamp/);
  assert.match(source, /context\.drawImage\(video, 0, 0, canvas\.width, canvas\.height\)/);
  assert.match(source, /canvas\.toBlob/);
  assert.match(source, /targetTimestamp = Number\.isFinite\(duration\)/);
  assert.match(source, /setTimeout\(\(\) => finish\(false\), 5000\)/);
  assert.match(source, /response\?\.pending/);
  assert.match(source, /renderLocalThumbnail\(imageElement, record, record\.videoId, requestId, requestedTime\)/);
  assert.match(source, /12000/);
  assert.match(source, /video\.removeAttribute\("src"\)/);
  assert.doesNotMatch(source, /vi_webp.*hq1\.webp/);
});

test("DeArrow reprocesses recycled cards when their video href changes", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /attributeFilter: \["href", "src", "srcset"\]/);
  assert.match(source, /document\.querySelector\("ytd-app"\)/);
  assert.match(source, /const priorId = card\.dataset\.ytmhDeArrowId/);
  assert.match(source, /priorId !== id/);
  assert.match(source, /trackedByCard\.delete\(card\)/);
  assert.match(source, /if \(card\) trackedByCard\.delete\(card\)/);
});

test("DeArrow keeps original-title fallback conservative and restores the original title", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const trustedCustom = title && !title\.original/);
  assert.match(source, /function normalizeTitleText\(value\)/);
  assert.match(source, /\\p\{Extended_Pictographic\}/);
  assert.match(source, /: originalText;/);
  assert.match(source, /record\.originalTitle = originalText/);
  assert.match(source, /titleElement\.textContent = record\.originalTitle/);
});


test("DeArrow queues every mutation batch and does not lose nodes while a frame is pending", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const queuedNodes = new Set\(\)/);
  assert.match(source, /for \(const node of nodes\) \{[\s\S]*queuedNodes\.add\(node\)/);
  assert.match(source, /const roots = \[\.\.\.queuedNodes\]/);
  assert.match(source, /if \(queuedNodes\.size\) scheduleNodes\(\[\]\)/);
  new vm.Script(source);
});

test("DeArrow refreshes recycled card elements and the original toggle resolves current elements", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const existingItem = trackedByCard\.get\(card\)/);
  assert.match(source, /existingItem\.imageElement = imageElement/);
  assert.match(source, /existingItem\.titleElement = titleElement/);
  assert.match(source, /const currentItem = card \? trackedByCard\.get\(card\) : null/);
  assert.match(source, /const currentImage = currentItem\?\.imageElement\?\.isConnected/);
  new vm.Script(source);
});

test("DeArrow thumbnail load waits have a timeout and remove event listeners", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const loadTimeout = setTimeout\(\(\) => finish\(false\), 5000\)/);
  assert.match(source, /imageElement\.removeEventListener\("load", onLoad\)/);
  assert.match(source, /imageElement\.removeEventListener\("error", onError\)/);
  new vm.Script(source);
});
