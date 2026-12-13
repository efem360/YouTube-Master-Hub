import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("DeArrow accumulates DOM nodes while an animation frame is pending", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const scheduledNodes = new Set\(\)/);
  assert.match(source, /scheduledNodes\.add\(node\)/);
  assert.match(source, /if \(frame !== null \|\| !scheduledNodes\.size\) return/);
  assert.match(source, /const roots = \[\.\.\.scheduledNodes\]/);
  assert.match(source, /scheduledNodes\.clear\(\)/);
});

test("DeArrow reprocesses a recycled card when its image or title node changes", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /const currentTitleElement = card\.matches\?\.\(TITLE_SELECTOR\)/);
  assert.match(source, /existing\.titleElement === currentTitleElement && existing\.imageElement === thumbnailImage/);
  assert.match(source, /oldRecord\.originalShown \? oldRecord\.originalTitle : oldRecord\.customTitle/);
  assert.match(source, /record\.card = card/);
  assert.match(source, /const activeImage = currentItem\?\.imageElement\?\.isConnected \? currentItem\.imageElement : imageElement/);
  assert.match(source, /const originalShownByVideo = new Map\(\)/);
  assert.match(source, /rememberOriginalShown\(record\.videoId, record\.originalShown\)/);
  assert.match(source, /originalShown: originalShownByVideo\.get\(id\) === true/);
  assert.match(source, /function updateOriginalToggleButton\(record\)/);
  assert.match(source, /button\.setAttribute\("aria-label", title\)/);
  assert.match(source, /function findCardVideoLink\\(card, thumbnail, thumbnailImage\\)/);
  assert.match(source, /ytLockupMetadataViewModelTitle \\.ytAttributedStringHost/);
  assert.match(source, /img\\.video-thumbnail-img/);
  assert.match(source, /const timestamp = replaceThumbnails \\? await getTimestamp\\(branding, card, id\\) : null;[\\s\\S]*?const titleElement = card\\.matches/);
  assert.match(source, /if \\(!branding\\) \\{\\s*delete card\\.dataset\\.ytmhDeArrowPending;\\s*return;\\s*\\}/);
  assert.match(source, /if \\(card\\.dataset\\.ytmhDeArrowPending === id\\) delete card\\.dataset\\.ytmhDeArrowPending;/);
  const sponsorBlock = await read("src/modules/sponsorblock.js");
  assert.match(sponsorBlock, /categorySelect\.value = voteSegment\.category/);
});

test("DeArrow cancels stale queued DOM work on navigation and stop", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.ok((source.match(/scheduledNodes\.clear\(\)/g) || []).length >= 2);
  assert.ok((source.match(/cancelAnimationFrame\(frame\)/g) || []).length >= 2);
});

test("SponsorBlock accepts full-video and point-of-interest action ranges", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /if \(actionType === "full"\) return start === 0 && Number\(end\) === 0/);
  assert.match(source, /if \(actionType === "poi"\) return Number\.isFinite\(end\) && end === start/);
  assert.match(source, /actionType === "full"\s*\? Number\.MAX_SAFE_INTEGER/);
  assert.match(source, /actionType === "poi" \? start \+ 0\.2/);
});

test("SponsorBlock does not consume a skip before duration is available", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /if \(skipped\.has\(segment\.id\)\) return;\s*if \(!Number\.isFinite\(video\.duration\) \|\| video\.duration <= 0\) return;\s*skipped\.add\(segment\.id\)/);
});

test("SponsorBlock vote controls reflect the actual API result", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /const success = await voteSegmentAction\(voteSegment, vote\)/);
  assert.match(source, /const success = await voteSegmentAction\(voteSegment, null, categorySelect\.value\)/);
  assert.match(source, /return true;\s*\} catch \(error\) \{[\s\S]*?return false;/);
});

test("SponsorBlock observes late-mounted SPA players", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /const root = document\.body \|\| document\.documentElement/);
  assert.match(source, /if \(video && !video\.isConnected\) stopWatchingVideo\(\)/);
});

test("SponsorBlock requests retain complete segment UUIDs for voting", async () => {
  const background = await read("src/background.js");
  assert.doesNotMatch(background, /trimUUIDs/);
  assert.match(background, /typeof uuid !== "string" \|\| !\/\^\[A-Za-z0-9-\]\{8,64\}\$\//);
});
