import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("SponsorBlock keyboard shortcuts are configurable and cleaned up", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.ok(source.includes("sponsorBlock.keyboardShortcuts"));
  assert.ok(source.includes('document.addEventListener("keydown", handleKeyboardShortcut, true)'));
  assert.ok(source.includes('document.removeEventListener("keydown", handleKeyboardShortcut, true)'));
  assert.ok(source.includes('event.code !== "KeyS" && event.code !== "KeyZ"'));
  assert.ok(source.includes("lastSkipped.start"));
  assert.ok(source.includes("lastSkipped.videoId === videoId"));
});

test("SponsorBlock shortcuts do not hijack modified shortcuts or editable controls", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.ok(source.includes("!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey"));
  assert.ok(source.includes("target.closest"));
  assert.ok(source.includes("contenteditable"));
  assert.ok(source.includes('role=\\"textbox'));
  assert.ok(source.includes("keyboardShortcutsEnabled"));
});


test("SponsorBlock does not mark a segment skipped until the player can seek", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const autoSkip = source.slice(source.indexOf('if (skipped.has(segment.id)) return;'), source.indexOf('showActionNotice(', source.indexOf('if (skipped.has(segment.id)) return;')));
  assert.ok(autoSkip.indexOf("if (!Number.isFinite(video.duration) || video.duration <= 0) return;") <
    autoSkip.indexOf("skipped.add(segment.id)"));
  assert.match(source, /if \(!Number\.isFinite\(video\.duration\) \|\| video\.duration <= 0\) return;[\s\S]*?skipped\.add\(segment\.id\)/);
});

test("SponsorBlock clears a skipped marker after playback leaves the segment", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /for \(const item of segments\) \{[\s\S]*?skipped\.has\(item\.id\)[\s\S]*?current >= item\.end\)[\s\S]*?skipped\.delete\(item\.id\)/);
});

test("SponsorBlock tracks player root replacement and rebinds the active video", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /function attachDocumentObserver\(\)/);
  assert.match(source, /documentObserver\.observe\(document\.documentElement, \{ childList: true, subtree: true \}\)/);
  assert.match(source, /if \(root && root !== playerRoot\) \{\s*attachPlayerObserver\(\);\s*bindVideo\(\);/);
  assert.doesNotMatch(source, /#movie_player video\.html5-main-video, #shorts-player video, ytd-shorts video, ytd-reel-video-renderer video, video/);
});


test("SponsorBlock vote controls show success only after the API confirms the vote", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /voteSegmentAction\(voteSegment, vote\)\.then\(success => \{/);
  assert.match(source, /control\.textContent = success \? "✓" : label/);
  assert.match(source, /voteSegmentAction\(voteSegment, null, categorySelect\.value\)\.then\(success => \{/);
  assert.match(source, /console\.warn\("\[YTMH\] SponsorBlock vote failed:", error\);\s*return false;/);
});
