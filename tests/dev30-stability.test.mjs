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
  assert.match(source, /defaultEnabled: false/);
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


test("SponsorBlock submission controls are opt-in and mounted inside Master Hub",async()=>{
 const source=await read("src/modules/sponsorblock.js"),panel=await read("src/content/panel.js");
 assert.match(source,/key:"submissionEnabled".*?type:"submission-toggle"/s);
 assert.match(source,/storage.get\("sponsorBlock.submissionEnabled",false\)/);
 assert.match(source,/function createSubmissionControls\(container\)/);
 assert.match(source,/container.append\(host\)/);
 assert.doesNotMatch(source.slice(source.indexOf("async function syncVideo"),source.indexOf("function onTimeUpdate")),/createSubmissionControls\(\)/);
 assert.match(panel,/renderModuleControlCenter/);assert.match(panel,/setting.mountSubmission\(slot\)/);
 new vm.Script(source);new vm.Script(panel);
});


test("DeArrow contribution is opt-in and thumbnail errors restore the original image",async()=>{
 const source=await read("src/modules/dearrow.js"),panel=await read("src/content/panel.js");
 assert.match(source,/key:"submissionEnabled".*?type:"submission-toggle"/s);
 assert.match(source,/storage.get\("dearrow.submissionEnabled",false\)/);
 assert.match(source,/function createSubmissionControls\(container\)/);
 assert.match(source,/container.append\(panel\)/);
 assert.doesNotMatch(source,/container.append\(launcher,panel\)/);
 assert.match(source,/imageElement.addEventListener\("error"/);
 assert.match(source,/titleElement.dataset.ytmhDeArrowApplied = id/);
 assert.match(source,/imageElement.dataset.ytmhDeArrowApplied = id/);
 assert.match(source, /const trackedByCard = new WeakMap\(\)/);
 assert.match(source, /const previousItem = trackedByCard\.get\(card\)/);
 assert.match(source,/width:17px;height:17px;min-width:17px/);
 assert.match(panel,/setting.mountSubmission\(slot\)/);
 new vm.Script(source);new vm.Script(panel);
});

test("DeArrow feed lookups are concurrency-limited and queued work is cleaned up", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /MAX_CONCURRENT_REQUESTS = 3/);
  assert.match(source, /function enqueueRequest\(operation\)/);
  assert.match(source, /function pumpRequestQueue\(\)/);
  assert.match(source, /function clearQueuedRequests\(\)/);
  assert.match(source, /clearQueuedRequests\(\);/);
  assert.match(source, /yt-thumbnail-view-model \*:not\(\.ytThumbnailViewModelBlurredImage\) img/);
  assert.doesNotMatch(source, /"yt-thumbnail-view-model img"/);
  assert.match(source, /yt-lockup-metadata-view-model__title-text/);
  new vm.Script(source);
});


test("invalidated extension contexts are handled without repeated SponsorBlock errors", async () => {
  const sponsor = await read("src/modules/sponsorblock.js");
  assert.match(sponsor, /uzantı arka plan bağlantısı kullanılamıyor/);
  assert.match(sponsor, /extensionReloadNoticeShown/);
  assert.match(sponsor, /Uzantı yeniden yüklenmiş\. SponsorBlock'u yeniden başlatmak için YouTube sekmesini yenileyin\./);
  assert.match(sponsor, /if \(isInvalidExtensionContext\(error\)\)/);
  assert.match(sponsor, /console\.warn\("\[YTMH\] SponsorBlock lookup failed:", error\)/);
  new vm.Script(sponsor);
});

test("panel position falls back to origin-local storage when extension storage context is invalidated", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /PANEL_POSITION_FALLBACK_KEY = "ytmh\.panel\.position\.fallback\.v1"/);
  assert.match(panel, /if \(isInvalidExtensionContext\(error\)\)[\s\S]*?writePanelPositionFallback\(position\)/);
  assert.match(panel, /readPanelPositionFallback\(\)/);
  assert.match(panel, /clearPanelPositionFallback\(\)/);
  assert.match(panel, /if \(isInvalidExtensionContext\(error\)\)/);
  assert.match(panel, /if \\(isInvalidExtensionContext\\(error\\)\\)[\\s\\S]*?writePanelPositionFallback\\(position\\)/);
  new vm.Script(panel);
});
