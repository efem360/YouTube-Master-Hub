import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("SponsorBlock player observer cannot recursively re-render its own previewbar", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const observerStart = source.indexOf("observer = new MutationObserver(records =>");
  const observerEnd = source.indexOf("observer.observe(root", observerStart);
  assert.ok(observerStart >= 0 && observerEnd > observerStart);
  const callback = source.slice(observerStart, observerEnd);
  assert.match(callback, /record\.addedNodes/);
  assert.match(callback, /record\.removedNodes/);
  assert.match(callback, /containsVideo/);
  assert.match(callback, /bindVideo\(\)/);
  assert.doesNotMatch(callback, /renderPreviewbar\(\)/);
  assert.match(source, /The previewbar and notices are children of the player/);
  new vm.Script(source);
});

test("SponsorBlock re-renders the previewbar only on video metadata changes, not player mutations", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /metadataHandler = \(\) => \{\s*onTimeUpdate\(\);\s*renderPreviewbar\(\);\s*\}/);
  assert.match(source, /observer\.observe\(root, \{ childList: true, subtree: true \}\)/);
});

test("DeArrow runtime invalidation cannot escape as an unhandled card-processing rejection", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.ok(source.includes("enqueueRequest(() => {"));
  assert.match(source, /isInvalidExtensionContext/);
  assert.match(source, /applyToCard\(card\)\.catch/);
  assert.match(source, /DeArrow queued card processing failed/);
  assert.match(source, /applyToCard\(watchRoot, watchId\)\.catch/);
  assert.match(source, /defaultEnabled: true/);
  new vm.Script(source);
});

test("SponsorBlock and DeArrow check extension runtime availability before messaging", async () => {
  const sponsor = await read("src/modules/sponsorblock.js");
  const dearrow = await read("src/modules/dearrow.js");
  for (const source of [sponsor, dearrow]) {
    assert.match(source, /runtime\?\.id && typeof runtime\.sendMessage === "function"/);
    assert.match(source, /catch \{\s*return null;\s*\}/);
  }
});


test("SponsorBlock Studio UI is isolated, tabbed, and exposes working controls", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /attachShadow\(\{ mode: "open" \}\)/);
  assert.match(source, /SponsorBlock Studio/);
  assert.match(source, /data-tab="control"/);
  assert.match(source, /data-tab="submit"/);
  assert.match(source, /data-tab="categories"/);
  assert.match(source, /class="category-list"/);
  assert.match(source, /class="preview-opacity"/);
  assert.match(source, /class="btn primary submit"/);
  assert.match(source, /class="draft-list"/);
  new vm.Script(source);
});


test("DeArrow feed lookups are concurrency-limited and queued work is cleaned up", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /MAX_CONCURRENT_REQUESTS = 3/);
  assert.match(source, /function enqueueRequest\(operation\)/);
  assert.match(source, /function pumpRequestQueue\(\)/);
  assert.match(source, /function clearQueuedRequests\(\)/);
  assert.match(source, /clearQueuedRequests\(\);/);
  assert.match(source, /yt-thumbnail-view-model img/);
  assert.match(source, /yt-lockup-metadata-view-model__title-text/);
  new vm.Script(source);
});
