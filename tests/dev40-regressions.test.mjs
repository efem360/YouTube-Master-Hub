import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("DeArrow thumbnail images are fetched safely through the extension background", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.ok(source.includes("YTMH_DEARROW_THUMBNAIL_FETCH"));
  assert.ok(source.includes("runtime.sendMessage"));
  assert.ok(!source.includes("fetch(record.customImage"));
  assert.ok(background.includes("async function handleDeArrowThumbnailRequest"));
  assert.ok(background.includes("message?.type === \"YTMH_DEARROW_THUMBNAIL_FETCH\""));
  assert.ok(background.includes("response.status === 204"));
  assert.ok(background.includes("content-type"));
  assert.ok(background.includes("x-timestamp"));
  assert.ok(background.includes("base64: btoa(binary)"));
  assert.ok(source.includes("URL.createObjectURL(blob)"));
  assert.ok(source.includes("naturalWidth > 0 && imageElement.naturalHeight > 0"));
  assert.ok(source.includes("retryDelays = [0, 1800, 4000, 8000, 14000]"));
  assert.ok(source.includes("function renderLocalThumbnail"));
  assert.ok(source.includes("YTMH_DEARROW_METADATA_FETCH"));
  assert.ok(source.includes('video.crossOrigin = "anonymous"'));
  assert.ok(source.includes("canvas.toBlob"));
  assert.ok(!source.includes('imageElement.setAttribute("src", requestUrl)'));
});

test("DeArrow preserves the resolved lazy-loaded original image rather than a placeholder src attribute", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /imageElement\.currentSrc \|\| imageElement\.src \|\| imageElement\.getAttribute\("src"\)/);
  assert.match(source, /Re-query after the asynchronous branding lookup/);
  assert.match(source, /ytd-rich-grid-slim-media/);
  assert.match(source, /record\.customObjectUrl/);
  assert.match(source, /record\.thumbnailController\?\.abort\(\)/);
});

test("watch-page companion ad containers and ad engagement panels are hidden", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  for (const selector of [
    "#player-ads",
    "ytd-player-legacy-desktop-watch-ads-renderer",
    "ytd-engagement-panel-section-list-renderer[target-id=\"engagement-panel-ads\"]",
    "ytd-watch-flexy #secondary ytd-companion-slot-renderer",
    "ytd-watch-flexy #secondary ytd-item-section-renderer:has(ytd-companion-slot-renderer)"
  ]) assert.ok(source.includes(selector), selector);
});

test("subscription action cards use compact dimensions", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /\.subscription-action-card\{min-height:34px;padding:5px 7px/);
  assert.match(source, /\.subscription-action-card \.setting-apply\{min-height:24px;padding:4px 7px/);
});
