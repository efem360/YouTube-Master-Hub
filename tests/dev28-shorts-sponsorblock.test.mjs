import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Shorts auto-skip replaces Remix with a non-interactive progress control and restores it", async () => {
  const source = await read("src/modules/shorts-auto-skip.js");
  assert.match(source, /getMediaKey\(\)/);
  assert.match(source, /loadedmetadata/);
  assert.match(source, /durationchange/);
  assert.match(source, /emptied/);
  assert.match(source, /advancedMediaKey/);
  assert.match(source, /playerObserver\.observe\(root/);
  assert.match(source, /bindRetryCount >= 6/);
  assert.match(source, /now - lastHudUpdate < 180/);
  assert.match(source, /\.ytSpecTouchFeedbackShapeStroke/);
  assert.match(source, /findRemixControl/);
  assert.match(source, /target\.replaceWith\(replacement\)/);
  assert.match(source, /progressButton\.append\(hud\)/);
  assert.match(source, /replacement\.disabled = true/);
  assert.match(source, /restoreRemixControl/);
  assert.doesNotMatch(source, /findRemixStroke/);
  assert.doesNotMatch(source, /position:fixed/);
  assert.doesNotMatch(source, /setInterval/);
  assert.doesNotMatch(source, /new MutationObserver\([^)]*\)\s*;\s*\w+\.observe\(document\.documentElement/);
  new vm.Script(source);
});

test("SponsorBlock module is registered in both browsers and uses background transport", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  const chrome = JSON.parse(await read("manifest.chrome.json"));
  const firefox = JSON.parse(await read("manifest.firefox.json"));
  assert.match(entry, /createSponsorBlockModule\(storage\)/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/sponsorblock.js"));
    assert.ok(manifest.host_permissions.includes("https://sponsor.ajay.app/*"));
  }
  assert.match(source, /YTMH_SPONSORBLOCK_FETCH/);
  assert.match(source, /sponsorBlock\.previewbar/);
  assert.match(source, /video\.currentTime =/);
  assert.match(source, /skipMode/);
  assert.match(source, /showActionNotice/);
  assert.match(source, /"Geri al"/);
  assert.match(source, /"Atla"/);
  assert.doesNotMatch(source, /fetch\s*\(/);
  assert.match(background, /handleSponsorBlockRequest/);
  assert.match(background, /SPONSORBLOCK_CATEGORIES/);
  assert.match(background, /credentials: "omit"/);
  assert.match(background, /api\/skipSegments\//);
  assert.match(background, /hash\.slice\(0, 5\)/);
  new vm.Script(source);
  new vm.Script(background);
});

test("DeArrow module and identity helper are registered in both browsers", async () => {
  const source = await read("src/modules/dearrow.js");
  const identity = await read("src/shared/service-identity.js");
  const background = await read("src/background.js");
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  const chrome = JSON.parse(await read("manifest.chrome.json"));
  const firefox = JSON.parse(await read("manifest.firefox.json"));
  assert.match(entry, /createDeArrowModule\(storage\)/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/shared/service-identity.js"));
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/dearrow.js"));
    assert.ok(manifest.host_permissions.includes("https://sponsor.ajay.app/*"));
    assert.ok(manifest.host_permissions.includes("https://dearrow-thumb.ajay.app/*"));
  }
  assert.match(source, /YTMH_DEARROW_BRANDING_FETCH/);
  assert.match(source, /api\/v1\/getThumbnail/);
  assert.match(source, /ytmh-dearrow-original/);
  assert.match(source, /parseDuration/);
  assert.match(source, /deterministicRandomTime/);
  assert.match(background, /handleDeArrowBrandingRequest/);
  assert.match(background, /api\/branding\//);
  assert.match(identity, /YTMH_SERVICE_IDENTITY_HASH/);
  assert.match(identity, /serviceIdentity/);
  assert.match(identity, /sponsorBlock: Object\.freeze/);
  assert.match(identity, /deArrow: Object\.freeze/);
  assert.match(identity, /VALID_LOCAL = \/\^\[A-Za-z0-9\]\{36\}\$\//);
  assert.match(panel, /makeServiceIdentityEditor\("sponsorBlock"/);
  assert.match(panel, /makeServiceIdentityEditor\("deArrow"/);
  assert.match(background, /YTMH_SERVICE_IDENTITY_HASH/);
  assert.match(background, /for \(let i = 0; i < 5000; i\+\+\)/);
  assert.match(panel, /makeServiceIdentityEditor\("sponsorBlock", "SponsorBlock"\)/);
  assert.match(panel, /makeServiceIdentityEditor\("deArrow", "DeArrow"\)/);
  assert.match(panel, /Yeni kimlik oluştur/);
  assert.match(panel, /identity\.setLocal\(storage, service,/);
  new vm.Script(source);
  new vm.Script(identity);
  new vm.Script(background);
});

test("Return YouTube Dislike count inherits native YouTube button typography", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  assert.match(source, /ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent/);
  assert.match(source, /font:inherit!important/);
  assert.match(source, /location\.pathname\.startsWith\("\/shorts\/"\)\) return ""/);
  assert.doesNotMatch(source, /shortsDisplay|ensureShortsDisplay|SHORTS_PATH/);
  assert.doesNotMatch(source, /font:600 11px\/1 Roboto/);
  new vm.Script(source);
});

test("dev.37 version is consistently declared", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.equal(pkg.version, "0.1.0-dev.56");
  assert.ok(entry.includes('BUILD_VERSION = "0.1.0-dev.56"'));
  assert.ok(panel.includes('version = "0.1.0-dev.56"'));
});


test("SponsorBlock draws category-colored preview segments and exposes opacity controls", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /CATEGORY_COLORS/);
  assert.match(source, /renderPreviewbar\(\)/);
  assert.match(source, /ytmh-sponsorblock-previewbar/);
  assert.match(source, /previewbar\.replaceChildren\(fragment\)/);
  assert.match(source, /sponsorBlock\.previewbar/);
  assert.match(source, /removePreviewbar\(\)/);
  assert.match(source, /previewbar\.replaceChildren\(fragment\)/);
  new vm.Script(source);
});


test("Shorts progress replacement uses a black percentage and the İlerleme caption", async () => {
  const source = await read("src/modules/shorts-auto-skip.js");
  assert.match(source, /ytmh-shorts-progress-value/);
  assert.match(source, /ytmh-shorts-progress-label/);
  assert.match(source, /label\.textContent = "İlerleme"/);
  assert.match(source, /color:#000/);
  new vm.Script(source);
});


test("SponsorBlock mute action segments are fetched and restore the previous audio state", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /actionTypes: muteSegmentsEnabled \? \["skip", "mute", "full", "poi", "chapter"\]/);
  assert.match(source, /const actionType = \["skip", "mute", "full", "poi", "chapter"\]/);
  assert.match(source, /video\.muted = true/);
  assert.match(source, /if \(activeMuteSegmentId && muteRestoreState === false\) video\.muted = false/);
  assert.match(source, /sponsorBlock\.muteSegments/);
  assert.match(background, /allowedActionTypes = new Set\(\["skip", "mute", "full", "poi", "chapter"\]\)/);
  assert.match(background, /actionTypes: JSON\.stringify\(actionTypes\)/);
  new vm.Script(source);
  new vm.Script(background);
});


test("SponsorBlock segment votes use the local service identity and validated background POST", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_SPONSORBLOCK_VOTE/);
  assert.match(source, /identity\?\.generateLocalId\?\.\(\)/);
  assert.match(source, /generateSubmissionSegmentId\(\)/);
  assert.match(source, /voteSegmentAction/);
  assert.match(source, /voteButton\("▲", 1\)/);
  assert.match(background, /handleSponsorBlockVote/);
  assert.match(background, /api\/voteOnSponsorTime/);
  assert.match(background, /localUserId/);
  assert.match(background, /method: "POST"/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow original restore control is inserted directly beside the title", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /titleLink\.insertAdjacentElement\("afterend", button\)/);
  assert.match(source, /ytmh-dearrow-original/);
  assert.match(source, /record\.originalShown/);
  new vm.Script(source);
});


test("SponsorBlock exposes independent category color and opacity settings", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /CATEGORY_OPACITY/);
  assert.match(source, /key: "color\." \+ category/);
  assert.match(source, /key: "opacity\." \+ category/);
  assert.match(source, /sponsorBlock\.color\./);
  assert.match(source, /sponsorBlock\.opacity\./);
  assert.match(source, /CATEGORY_OPACITY\[segment\.category\]/);
  new vm.Script(source);
});


test("SponsorBlock supports individual category selection while preserving sponsor/all presets", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /getEnabledCategories/);
  assert.match(source, /key: "category\." \+ category/);
  assert.match(source, /sponsorBlock\.category\./);
  assert.match(source, /: "custom"/);
  assert.match(source, /selectedCategories/);
  new vm.Script(source);
});


test("SponsorBlock segment submission validates user identity and sends bounded JSON payloads", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_SPONSORBLOCK_SUBMIT/);
  assert.match(source, /Başlangıcı işaretle/);
  assert.match(source, /Bitişi işaretle/);
  assert.match(source, /segments: draftSegments/);
  const identity = await read("src/shared/service-identity.js");
  assert.match(identity, /generateLocalId,/);
  assert.match(source, /generateSubmissionSegmentId\(\)/);
  assert.match(source, /submissionSegmentUUID = uuid/);  assert.match(background, /handleSponsorBlockSubmit/);
  assert.match(background, /api\/skipSegments/);
  assert.match(background, /videoID: videoId, userID: publicUserId/);
  assert.match(background, /segments\.length > 20/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow random-time fallback avoids SponsorBlock skip segments when segment data is available", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /avoidSponsorSegments/);
  assert.match(source, /YTMH_SPONSORBLOCK_FETCH/);
  assert.match(source, /actionTypes: \["skip"\]/);
  assert.match(source, /await avoidSponsorSegments\(id, duration, candidate\)/);
  assert.match(source, /sponsorSegmentCache/);
  new vm.Script(source);
});


test("SponsorBlock recognizes full, POI and chapter action types and expanded categories", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /"exclusive_access"/);
  assert.match(source, /"poi_highlight"/);
  assert.match(source, /"chapter"/);
  assert.match(source, /\["skip", "mute", "full", "poi", "chapter"\]/);
  assert.match(source, /actionType === "chapter"/);
  assert.match(background, /"full", "poi", "chapter"/);
  new vm.Script(source);
  new vm.Script(background);
});


test("SponsorBlock submission controls support full-video, POI and chapter actions", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /value="full">Tam video/);
  assert.match(source, /value="poi">Önemli an/);
  assert.match(source, /value="chapter">Bölüm/);
  assert.match(source, /category: "poi_highlight"/);
  assert.match(source, /category: type === "chapter" \? "chapter"/);
  assert.match(background, /item\.segment\.length === \(item\.actionType === "poi" \? 1 : 2\)/);
  assert.match(background, /"skip", "mute", "full", "poi", "chapter"/);
  new vm.Script(source);
  new vm.Script(background);
});


test("SponsorBlock supports category correction votes in addition to upvotes and downvotes", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /categoryVote\.textContent = "Düzelt"/);
  assert.match(source, /voteSegmentAction\(voteSegment, null, categorySelect\.value\)/);
  assert.match(background, /validCategoryVote/);
  assert.match(background, /queryValues\.category = category/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow accepts title and timestamped thumbnail submissions through the background", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_DEARROW_BRANDING_SUBMIT/);
  assert.match(source, /DeArrow önerisi gönder/);
  assert.match(source, /title: titleValue \? \{ title: titleValue, original: false \}/);
  assert.match(background, /handleDeArrowSubmit/);
  assert.match(background, /getPublicUserId\(localUserId\)/);
  assert.match(background, /api\/branding/);
  assert.match(background, /userID: publicUserId, videoID: videoId/);
  assert.match(background, /thumbnail\.timestamp >= duration/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow supports positive and negative votes for accepted titles and thumbnails", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.match(source, /Başlık \+1/);
  assert.match(source, /Küçük resim -1/);
  assert.match(source, /voteTitle/);
  assert.match(source, /voteThumbnail/);
  assert.match(background, /const downvote = message\?\.downvote === true/);
  assert.match(background, /thumbnail\.original/);
  assert.match(background, /downvote,/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow casual votes use the upstream casual endpoint and hashed public identity", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_DEARROW_CASUAL_VOTE/);
  assert.match(source, /casualCategories\.selectedOptions/);
  assert.match(source, /Casual \+1/);
  assert.match(source, /Casual -1/);
  assert.match(background, /handleDeArrowCasualVote/);
  assert.match(background, /api\/casual/);
  assert.match(background, /userID: publicUserId, videoID: videoId, categories, downvote, title/);
  assert.match(background, /new Set\(\["funny", "creative", "clever", "descriptive", "other"\]\)/);
  new vm.Script(source);
  new vm.Script(background);
});

test("SponsorBlock and DeArrow writes derive public IDs from local IDs before API submission", async () => {
  const background = await read("src/background.js");
  assert.match(background, /async function getPublicUserId\(localUserId\)/);
  assert.match(background, /for \(let i = 0; i < 5000; i\+\+\)/);
  assert.match(background, /const publicUserId = await getPublicUserId\(localUserId\)/);
  assert.match(background, /userID: publicUserId/);
  new vm.Script(background);
});

test("DeArrow original restore control is visibly red while community branding is active", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /color:#ff7187/);
  assert.match(source, /button\.style\.color = record\.originalShown \? "#aabbd3" : "#ff7187"/);
});

test("DeArrow recognizes current YouTube lockup cards, title links and visible thumbnail containers", async () => {
  const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
  assert.match(source, /yt-lockup-view-model--wrapper/);
  assert.match(source, /a\.yt-lockup-metadata-view-model-wiz__title/);
  assert.match(source, /yt-thumbnail-view-model \*:not\(\.ytThumbnailViewModelBlurredImage\) img/);
  assert.match(source, /ytd-thumbnail:not\(\[hidden\]\) img/);
  assert.doesNotMatch(source, /"\.yt-lockup-view-model__content-image img"/);
});

test("DeArrow matches the upstream single-round hash and caches it by video ID", async () => {
  const background = await read("src/background.js");
  assert.match(background, /async function getDeArrowVideoHash\(videoId\)/);
  assert.match(background, /crypto\.subtle\.digest\("SHA-256", new TextEncoder\(\)\.encode\(videoId\)\)/);
  const hashFunction = background.match(/async function getDeArrowVideoHash\(videoId\) \{[\s\S]*?\n  \}/)?.[0] || "";
  assert.ok(hashFunction);
  assert.doesNotMatch(hashFunction, /for \(let i = 0; i < 5000; i\+\+\)/);
  assert.match(background, /deArrowHashCache\.get\(videoId\)/);
  assert.match(background, /const hash = await getDeArrowVideoHash\(videoId\)/);
});

test("DeArrow can resolve cards where the thumbnail link is the thumbnail's parent", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /thumbnailImage\?\.closest\?\.\("a\[href\]"\)/);
  assert.match(source, /thumbnail\?\.parentElement\?\.closest\?\.\("a\[href\]"\)/);
});


test("Premium logo search crosses open YouTube Shadow DOM roots", async () => {
  const source = await read("src/modules/youtube-logo-style.js");
  assert.match(source, /collectOpenShadowElements\(root, selector\)/);
  assert.match(source, /observeTree\(target\.shadowRoot\)/);
  assert.match(source, /observeTree\(element\.shadowRoot\)/);
  new vm.Script(source);
});

test("SponsorBlock segment IDs do not depend exclusively on shared identity startup", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /function generateSubmissionSegmentId\(\)/);
  assert.match(source, /cryptoApi\.getRandomValues\(bytes\)/);
  assert.match(source, /submissionSegmentUUID = uuid/);
  assert.match(source, /UUID: submissionSegmentUUID \|\| uuid/);
  assert.match(source, /submissionSegmentUUID = ""/);
  new vm.Script(source);
});
