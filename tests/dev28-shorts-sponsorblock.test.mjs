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
  assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-dev\.\d+)?$/);
  assert.ok(entry.includes(`BUILD_VERSION = "${pkg.version}"`));
  assert.ok(panel.includes(`version = "${pkg.version}"`));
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
  assert.match(source, /function generateSubmissionSegmentId\(\)/);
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
  assert.match(source, /segments: draftSegments\.map/);
  const identity = await read("src/shared/service-identity.js");
  assert.match(identity, /generateLocalId,/);
  assert.match(source, /generateSubmissionSegmentId\(\)/);
  assert.match(source, /submissionSegmentUUID = uuid/);  assert.match(background, /handleSponsorBlockSubmit/);
  assert.match(background, /api\/skipSegments/);
  assert.match(background, /videoID: videoId, userID: localUserId/);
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
  assert.ok(background.includes("item.segment.length !== 2"));
  assert.match(background, /"skip", "mute", "full", "poi", "chapter"/);
  new vm.Script(source);
  new vm.Script(background);
});


test("SponsorBlock supports category correction votes in addition to upvotes and downvotes", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.match(source, /categoryVote\.textContent = "Düzelt"/);
  assert.match(source, /submitVote\(categoryVote, null, categorySelect\.value\)/);
  assert.match(source, /voteSegmentAction\(voteSegment, vote, category, noticeVideoId, isCurrentVote\)/);
  assert.match(background, /validCategoryVote/);
  assert.match(background, /queryValues\.category = category/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow accepts title and timestamped thumbnail submissions through the background", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_DEARROW_BRANDING_SUBMIT/);
  assert.match(source, /Topluluk önerisi gönder/);
  assert.match(source, /title: titleValue \? \{ title: titleValue, original: false \}/);
  assert.match(background, /handleDeArrowSubmit/);
  assert.match(background, /userID: localUserId/);
  assert.match(background, /api\/branding/);
  assert.match(background, /userID: localUserId, videoID: videoId/);
  assert.match(background, /thumbnail\.timestamp >= duration/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow supports positive and negative votes for accepted titles and thumbnails", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.ok(source.includes('makeVoteButton("Başlığı beğen"'));
  assert.ok(source.includes('makeVoteButton("Görseli beğenme"'));
  assert.match(source, /voteTitle/);
  assert.match(source, /voteThumbnail/);
  assert.match(background, /const downvote = message\?\.downvote === true/);
  assert.match(background, /thumbnail\.original/);
  assert.match(background, /downvote,/);
  new vm.Script(source);
  new vm.Script(background);
});


test("DeArrow casual votes use the upstream casual endpoint and local identity", async () => {
  const source = await read("src/modules/dearrow.js");
  const background = await read("src/background.js");
  assert.match(source, /YTMH_DEARROW_CASUAL_VOTE/);
  assert.match(source, /casualCategories\.selectedOptions/);
  assert.ok(source.includes('makeVoteButton("Videoyu beğen"'));
  assert.ok(source.includes('makeVoteButton("Videoyu beğenme"'));
  assert.match(background, /handleDeArrowCasualVote/);
  assert.match(background, /api\/casual/);
  assert.match(background, /userID: localUserId, videoID: videoId, categories, downvote, title/);
  assert.match(background, /new Set\(\["funny", "creative", "clever", "descriptive", "other"\]\)/);
  new vm.Script(source);
  new vm.Script(background);
});

test("SponsorBlock and DeArrow write requests keep the locally generated user ID", async () => {
  const background = await read("src/background.js");
  assert.match(background, /userID: localUserId/);
  assert.doesNotMatch(background, /userID: publicUserId/);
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
  assert.match(source, /yt-thumbnail-view-model img/);
  assert.match(source, /!image\.closest\("\.ytThumbnailViewModelBlurredImage,/);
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
  assert.match(source, /return "draft-"/);
  assert.match(source, /submissionSegmentUUID = uuid/);
  assert.match(source, /UUID: submissionSegmentUUID \|\| uuid/);
  assert.match(source, /submissionSegmentUUID = ""/);
  new vm.Script(source);
});

test("Shorts auto-skip ignores a preloaded reel and cancels expiry after a manual transition", async () => {
  const source = await read("src/modules/shorts-auto-skip.js");
  const previous = Object.assign(new EventTarget(), {
    isConnected: true, duration: 10, currentTime: 10, currentSrc: "previous"
  });
  const current = Object.assign(new EventTarget(), {
    isConnected: true, duration: 10, currentTime: 0, currentSrc: "current", loop: true
  });
  const location = { pathname: "/shorts/current" };
  const document = Object.assign(new EventTarget(), {
    querySelector(selector) {
      if (selector.includes("[is-active]")) return current;
      if (selector.startsWith("#shorts-player video")) return previous;
      if (selector.startsWith("#navigation-button-down")) return next;
      return null;
    },
    querySelectorAll: () => []
  });
  let clicks = 0;
  const next = { getAttribute: () => null, click: () => clicks++ };
  const pending = new Map();
  let timerId = 0;
  const context = vm.createContext({
    YTMH: {}, document, location,
    setTimeout(callback) {
      pending.set(++timerId, callback);
      return timerId;
    },
    clearTimeout: id => pending.delete(id)
  });
  vm.runInContext(source, context);
  const module = context.YTMH.createShortsAutoSkipModule({});
  const expireTimer = () => {
    const [id, callback] = pending.entries().next().value;
    pending.delete(id);
    callback();
  };

  module.start();
  assert.equal(pending.size, 0, "the finished background reel must be ignored");
  assert.equal(current.loop, false, "native looping must not suppress the ended event");

  current.currentTime = 10;
  current.dispatchEvent(new Event("timeupdate"));
  assert.equal(pending.size, 1);
  location.pathname = "/shorts/manual-next";
  expireTimer();
  assert.equal(clicks, 0, "a stale timer must not skip the newly selected reel");

  current.dispatchEvent(new Event("timeupdate"));
  expireTimer();
  assert.equal(clicks, 1, "the active reel can still advance");
  module.stop();
  assert.equal(current.loop, true, "stopping restores the original loop setting");
  assert.equal(pending.size, 0);
});

test("SponsorBlock retains zero-length highlights as markers and rejects zero-length skips", async () => {
  const source = (await read("src/modules/sponsorblock.js")).replace(
    "    async function syncVideo()",
    "    globalThis.fetchSegmentsForTest = fetchSegments;\n    async function syncVideo()"
  );
  const sandbox = {
    YTMH: {},
    chrome: { runtime: { id: "test", sendMessage: async ({ videoId }) => ({
      ok: true, videoId, segments: [
        { UUID: "highlight", segment: [5, 5], actionType: "poi", category: "poi_highlight" },
        { UUID: "invalid", segment: [6, 6], actionType: "skip", category: "sponsor" }
      ]
    }) } }
  };
  vm.runInNewContext(source, sandbox);
  sandbox.YTMH.createSponsorBlockModule({});
  const segments = await sandbox.fetchSegmentsForTest("video");
  assert.equal(segments.length, 1);
  assert.equal(segments[0].id, "highlight");
  assert.equal(segments[0].end, 5.2);
});

test("DeArrow discards a late thumbnail result after the card changes video", async () => {
  const source = (await read("src/modules/dearrow.js")).replace(
    "    function collectCards(root)",
    `    globalThis.applyCardForTest = card => {
      enabled = true;
      fetchBranding = async () => ({ titles: [{ title: "Suggestion", votes: 1 }] });
      getTimestamp = () => globalThis.delayedTimestamp;
      return applyToCard(card);
    };
    function collectCards(root)`
  );
  let complete;
  const delayedTimestamp = new Promise(resolve => { complete = resolve; });
  const sandbox = { YTMH: {}, delayedTimestamp, URL, location: { origin: "https://www.youtube.com" } };
  vm.runInNewContext(source, sandbox);
  sandbox.YTMH.createDeArrowModule({});
  const title = { textContent: "Original", dataset: {}, matches: () => false,
    closest: () => card, querySelector: () => null };
  const card = {
    href: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
    dataset: {}, isConnected: true,
    matches: selector => selector === "a[href]",
    getAttribute(name) { return name === "href" ? this.href : null; },
    querySelector: selector => selector.includes("#video-title") ? title : null,
    querySelectorAll: () => []
  };
  const lookup = sandbox.applyCardForTest(card);
  await new Promise(setImmediate);
  assert.equal(title.textContent, "Original");
  card.href = "https://www.youtube.com/watch?v=bbbbbbbbbbb";
  title.textContent = "New video";
  complete(null);
  await lookup;
  assert.equal(title.textContent, "New video");
  assert.equal(title.dataset.ytmhDeArrowApplied, undefined);
});

test("default logo favicon follows YouTube updates and restores a detached overridden icon", async () => {
  let href = "/first.ico";
  const link = {
    isConnected: true,
    getAttribute: () => href,
    setAttribute: (_, value) => { href = value; }
  };
  const document = Object.assign(new EventTarget(), {
    querySelector: () => null,
    querySelectorAll: selector => selector.startsWith("link") ? [link] : [],
    createElement: () => ({ isConnected: true, remove() {} }),
    head: { append() {} }
  });
  const sandbox = {
    YTMH: {}, document, console,
    MutationObserver: class { observe() {} disconnect() {} },
    chrome: { runtime: { getURL: path => "chrome-extension://test/" + path } }
  };
  vm.runInNewContext(await read("src/modules/youtube-logo-style.js"), sandbox);
  const module = sandbox.YTMH.createYouTubeLogoStyleModule({ set: async () => {} });
  module.start();
  href = "/second.ico";
  document.dispatchEvent(new Event("yt-page-data-updated"));
  assert.equal(href, "/second.ico");
  await module.setSetting("favicon", "1");
  assert.match(href, /favicon1\.ico$/);
  link.isConnected = false;
  module.stop();
  assert.equal(href, "/second.ico");
});
