import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const dearrow = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
const sponsorblock = await readFile(new URL("../src/modules/sponsorblock.js", import.meta.url), "utf8");

test("DeArrow thumbnail cache queues feed-card renders and generates immediately only for the active watch video", () => {
  assert.match(dearrow, /const isCurrentWatchVideo = location\.pathname === "\/watch"/);
  assert.ok(dearrow.includes("generateNow: String(isCurrentWatchVideo)"));
  assert.doesNotMatch(dearrow, /&generateNow=true&isLivestream=false/);
});

test("DeArrow retries temporary thumbnail-cache misses before restoring the original image", () => {
  assert.match(dearrow, /retryDelays = \[0, 1800, 4000, 8000\]/);
  assert.match(dearrow, /retryDelays/);
  assert.match(dearrow, /record\.customImageRequest = record\.customImage/);
  assert.match(dearrow, /customUnavailable = true/);
});

test("DeArrow watches YouTube lazy-loader image URL changes and reapplies its selected thumbnail", () => {
  assert.match(dearrow, /attributeFilter: \["href", "src", "srcset"\]/);
  assert.match(dearrow, /thumbnailImage\.currentSrc !== oldRecord\.customObjectUrl \|\| thumbnailImage\.hasAttribute\("srcset"\)/);
  assert.match(dearrow, /setCommunityThumbnail\(thumbnailImage, oldRecord\)/);
});

test("SponsorBlock in-player notice wraps compact controls instead of forcing one oversized row", () => {
  assert.match(sponsorblock, /flex-wrap:wrap;align-items:center;justify-content:center/);
  assert.match(sponsorblock, /max-width:min\(92%,360px\)/);
  assert.match(sponsorblock, /width:88px;max-width:88px/);
});

test("panel subscription actions are rendered from the selected module settings, not on the category card", () => {
  assert.match(panel, /if \(setting\.type === "action"\)/);
  assert.doesNotMatch(panel, /subscriptionActionButtons/);
});
