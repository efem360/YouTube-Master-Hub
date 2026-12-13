import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("enabled response hooks bootstrap synchronously from saved page-local flags", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const originalFetch = async () => ({ json: async () => ({ untouched: true }) });
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => JSON.stringify({ enabled: true, videoAds: true, shortsAds: false }) },
    fetch: originalFetch,
    addEventListener() {},
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, Reflect, JSON, Promise, Array, String, Number
  });
  assert.notEqual(fakeWindow.fetch, originalFetch, "saved enabled state must install hooks before the first player request");
});

test("YouTube ad response hooks stay dormant until the ad module is enabled", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const originalFetch = async () => ({ json: async () => ({ untouched: true }) });
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => JSON.stringify({ enabled: false, videoAds: false, shortsAds: false }) },
    fetch: originalFetch,
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener(type, callback) { if (listeners.get(type) === callback) listeners.delete(type); },
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  const sandbox = {
    window: fakeWindow,
    location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, Reflect, JSON, Promise, Array, String, Number
  };
  vm.runInNewContext(source, sandbox);
  assert.equal(fakeWindow.fetch, originalFetch, "disabled module must not wrap fetch");

  const payload = {
    adPlacements: [{ ad: true }],
    adSlots: [{ slot: true }],
    playerAds: [{ playerAd: true }],
    playerResponse: { adPlacements: [{ nested: true }], videoDetails: { videoId: "abcdefghijk" } },
    videoDetails: { title: "Test video" }
  };
  const response = { json: async () => payload, text: async () => JSON.stringify(payload), clone() { return { ...this }; } };
  const currentOriginalFetch = async input => String(input).includes("/youtubei/v1/player")
    ? response
    : { json: async () => ({ untouched: true }) };
  fakeWindow.fetch = currentOriginalFetch;

  listeners.get("message")({
    source: fakeWindow,
    origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: true }
  });
  assert.notEqual(fakeWindow.fetch, currentOriginalFetch, "enabled module should install the targeted fetch hook");

  const filtered = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/player")).json();
  assert.equal(Object.hasOwn(filtered, "adPlacements"), false);
  assert.equal(Object.hasOwn(filtered, "adSlots"), false);
  assert.equal(Object.hasOwn(filtered, "playerAds"), false);
  assert.equal(Object.hasOwn(filtered.playerResponse, "adPlacements"), false);
  assert.equal(filtered.videoDetails.title, "Test video");

  const unmodified = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/browse")).json();
  assert.equal(unmodified.untouched, true);

  listeners.get("message")({
    source: fakeWindow,
    origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: false }
  });
  assert.equal(fakeWindow.fetch, currentOriginalFetch, "disabling module must restore fetch");
});

test("Shorts response filtering is limited to the ad marker on reel entries", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const responsePayload = {
    entries: [
      { command: { reelWatchEndpoint: { adClientParams: { isAd: true, keep: "x" } } } },
      { command: { reelWatchEndpoint: { adClientParams: { isAd: false } } } }
    ]
  };
  const fakeWindow = {
    location: { href: "https://www.youtube.com/shorts/abcdefghijk", origin: "https://www.youtube.com" },
    fetch: async () => ({ json: async () => responsePayload }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, Reflect, JSON, Promise, Array, String, Number
  });
  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: false, shortsAds: true }
  });
  const result = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/reel/reel_watch_sequence")).json();
  assert.equal(Object.hasOwn(result.entries[0].command.reelWatchEndpoint.adClientParams, "isAd"), false);
  assert.equal(result.entries[0].command.reelWatchEndpoint.adClientParams.keep, "x");
  assert.equal(Object.hasOwn(result.entries[1].command.reelWatchEndpoint.adClientParams, "isAd"), false);
});

test("ad blocker is enabled by default and exposes independent settings", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  assert.match(source, /defaultEnabled: true/);
  for (const key of ["videoAds", "shortsAds", "networkRules", "feedAds", "autoSkip"]) {
    assert.match(source, new RegExp('key: "' + key + '"'));
  }
  assert.match(source, /sendPageConfig\(false\)/);
  assert.match(source, /sendNetworkRules\(false\)/);
  assert.match(source, /key: "stats"/);
  assert.match(source, /ytmh-adblock-stats/);
  assert.match(source, /__ytmhAdResponseFilterStatus/);
  assert.match(source, /networkRulesActive/);
  assert.match(source, /ytd-companion-slot-renderer/);
  assert.match(source, /ytd-companion-ad-renderer/);
  assert.match(source, /Filtre durumu ve işlenen yanıtlar/);
  assert.doesNotMatch(source, /setInterval\s*\(/);
  assert.match(source, /if \(!active \|\| !autoSkip\) return;/);
});

test("both manifests load the dormant MAIN-world filter and declare DNR permission", async () => {
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.ok(manifest.permissions.includes("declarativeNetRequest"), path);
    assert.ok(manifest.content_scripts.some(script =>
      script.world === "MAIN" && script.run_at === "document_start" &&
      script.js.includes("src/page/youtube-ad-response-filter.js")
    ), path);
  }
  const background = await read("src/background.js");
  assert.match(background, /YTMH_ADBLOCK_RULES/);
  assert.match(background, /updateDynamicRules/);
  assert.match(background, /9301/);
  assert.match(background, /9304/);
  assert.match(background, /googlevideo\.com\/initplayback/);
  assert.match(background, /id: 9305/);
  assert.match(background, /regexFilter:/);
  assert.equal(background.includes('urlFilter: "||googlevideo.com/videoplayback"'), false);
  assert.match(background, /requestMethods: \["get"\]/);
  assert.match(background, /domainType: "thirdParty"/);
  assert.match(background, /resourceTypes: \["xmlhttprequest"\]/);
});

test("ad protection settings render in the inline module control center", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /\["sponsorblock","dearrow","hide-feed-ads","youtube-redux"\]/);
  assert.match(panel, /videoAds: "YouTube oynatıcı yanıtlarındaki/);
  assert.match(panel, /networkRules: "YouTube sayfasından gelen/);
  assert.match(panel, /setting.type === "info"/);
  assert.match(panel, /ytmh-adblock-stats/);
  assert.match(panel, /selectedSetting/);
});

test("subscription export loads saved records even when its module is disabled", async () => {
  const source = await read("src/modules/subscriptions-settings.js");
  assert.match(source, /async function exportTxt\(\)\s*\{\s*if \(!records\.size\) await loadRecords\(\)/);
  assert.match(source, /if \(key === "exportTxt"\) \{ await exportTxt\(\); return; \}/);
});

test("members-only video filter supports current YouTube badge classes and lockup wrappers", async () => {
  const source = await read("src/modules/hide-members-only.js");
  assert.match(source, /yt-badge-shape--membership/);
  assert.match(source, /badge-style-type-members-only/);
  assert.match(source, /badge-shape-wiz__text/);
  assert.match(source, /ytBadgeShapeText/);
  assert.match(source, /ytBadgeShapeCommerce/);
  assert.match(source, /M6 \.5a5\.5 5\.5 0/);
  assert.match(source, /yt-lockup-view-model--wrapper/);
  assert.match(source, /:has\(/);
  assert.match(source, /badge\.matches\(MEMBERSHIP_BADGE_MARKERS\)/);
});

test("ad auto-skip recognizes localized and modern skip buttons and avoids repeated clicks", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  assert.match(source, /button\[aria-label\*='skip' i\]/);
  assert.match(source, /button\[aria-label\*='atla' i\]/);
  assert.match(source, /ytp-ad-skip-button-slot button/);
  assert.match(source, /ytmhAutoSkipped/);
});

test("player response pruning covers array-wrapped responses, nested prefetch responses and no_ads markers", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const payload = [
    { playerResponse: { adPlacements: [1], playerAds: [2], no_ads: true, videoDetails: { title: "Keep" } } },
    { endpoint: { watchEndpoint: { unserializedPrefetchData: { playerResponse: { adSlots: [3] } } } } }
  ];
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    fetch: async () => ({ json: async () => payload }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, Reflect, JSON, Promise, Array, String, Number
  });
  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });
  const result = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/player")).json();
  assert.equal(Object.hasOwn(result[0].playerResponse, "adPlacements"), false);
  assert.equal(Object.hasOwn(result[0].playerResponse, "playerAds"), false);
  assert.equal(Object.hasOwn(result[0].playerResponse, "no_ads"), true);
  assert.equal(result[0].playerResponse.videoDetails.title, "Keep");
  assert.equal(Object.hasOwn(result[1].endpoint.watchEndpoint.unserializedPrefetchData.playerResponse, "adSlots"), false);
});

test("auto-skip clears its per-ad click marker when the player leaves ad-showing state", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  assert.match(source, /if \(!player\.classList\.contains\("ad-showing"\)\)/);
  assert.match(source, /querySelectorAll\("\[data-ytmh-auto-skipped='true'\]"\)/);
  assert.match(source, /delete button\.dataset\.ytmhAutoSkipped/);
});

test("get_watch responses use the current uBlock key-neutralization filters", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const raw = JSON.stringify({ adPlacements: [{ ad: true }], adSlots: [{ slot: true }], keep: true });
  const response = {
    text: async () => raw,
    json: async () => JSON.parse(raw),
    clone() { return { ...this }; }
  };
  const fakeWindow = {
    location: { href: "https://www.youtube.com/", origin: "https://www.youtube.com" },
    fetch: async () => response,
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, Reflect, JSON, Promise, Array, String, Number
  });
  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });
  const result = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/get_watch")).json();
  assert.equal(result.keep, true);
  assert.ok(Object.hasOwn(result, "no_ads"));
  assert.equal(Object.hasOwn(result, "adPlacements"), false);
  assert.equal(Object.hasOwn(result, "adSlots"), false);
});

test("feed ad filtering hides the whole grid item so following videos reflow into the gap", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  assert.match(source, /ytd-rich-item-renderer:has\(> ytd-ad-slot-renderer\)/);
  assert.match(source, /ytd-rich-item-renderer:has\(ytd-in-feed-ad-layout-renderer\)/);
  assert.match(source, /ytd-rich-item-renderer:has\(ytd-promoted-sparkles-web-renderer\)/);
});

test("player response filtering removes ad markers moved into deeply nested response objects", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const payload = {
    playerResponse: {
      videoDetails: { title: "Keep this video" },
      responseContext: {
        serviceTrackingParams: [{
          nested: {
            adPlacements: [{ midroll: true }],
            adSlots: [{ preroll: true }],
            playerAds: [{ ad: true }],
            keep: "unrelated"
          }
        }]
      }
    }
  };
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    fetch: async () => ({ json: async () => payload }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number
  });
  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });
  const result = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/player")).json();
  const nested = result.playerResponse.responseContext.serviceTrackingParams[0].nested;
  assert.equal(Object.hasOwn(nested, "adPlacements"), false);
  assert.equal(Object.hasOwn(nested, "adSlots"), false);
  assert.equal(Object.hasOwn(nested, "playerAds"), false);
  assert.equal(nested.keep, "unrelated");
  assert.equal(result.playerResponse.videoDetails.title, "Keep this video");
});


test("initial ytInitialPlayerResponse assignment is pruned before the first player can consume ad placements", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => null },
    fetch: async () => ({ json: async () => ({ untouched: true }) }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number
  });

  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });

  fakeWindow.ytInitialPlayerResponse = {
    videoDetails: { videoId: "abcdefghijk", title: "Keep this video" },
    adPlacements: [{ ad: true }],
    adSlots: [{ slot: true }],
    playerAds: [{ playerAd: true }],
    responseContext: { nested: { adBreakHeartbeatParams: "remove-me", keep: "yes" } }
  };

  assert.equal(Object.hasOwn(fakeWindow.ytInitialPlayerResponse, "adPlacements"), false);
  assert.equal(Object.hasOwn(fakeWindow.ytInitialPlayerResponse, "adSlots"), false);
  assert.equal(Object.hasOwn(fakeWindow.ytInitialPlayerResponse, "playerAds"), false);
  assert.equal(Object.hasOwn(fakeWindow.ytInitialPlayerResponse.responseContext.nested, "adBreakHeartbeatParams"), false);
  assert.equal(fakeWindow.ytInitialPlayerResponse.videoDetails.title, "Keep this video");
});

test("initial ytInitialData rich-grid ad slots are removed while organic video cards remain", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const fakeWindow = {
    location: { href: "https://www.youtube.com/", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => null },
    fetch: async () => ({ json: async () => ({ untouched: true }) }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number
  });
  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });

  fakeWindow.ytInitialData = {
    contents: {
      twoColumnBrowseResultsRenderer: {
        tabs: [{
          tabRenderer: {
            content: {
              richGridRenderer: {
                contents: [
                  { richItemRenderer: { content: { videoRenderer: { videoId: "abcdefghijk" } } } },
                  { adSlotRenderer: { slotId: "feed-ad" } }
                ]
              }
            }
          }
        }]
      }
    }
  };

  const entries = fakeWindow.ytInitialData.contents.twoColumnBrowseResultsRenderer.tabs[0]
    .tabRenderer.content.richGridRenderer.contents;
  assert.equal(entries.length, 1);
  assert.equal(entries[0].richItemRenderer.content.videoRenderer.videoId, "abcdefghijk");
});


test("MAIN-world response filter reports the actual installed hook state", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const messages = [];
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => JSON.stringify({ enabled: true, videoAds: true, shortsAds: false }) },
    fetch: async () => ({ json: async () => ({ untouched: true }) }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage(message) { messages.push(message); }
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, Reflect, JSON, Promise, Array, String, Number
  });
  let status = messages.find(message => message.__ytmhAdResponseFilterStatus === true);
  assert.equal(status?.enabled, true);
  assert.equal(status?.videoAds, true);
  assert.equal(status?.fetchHook, true);
  listeners.get("message")({
    source: fakeWindow,
    origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilterPing: true }
  });
  assert.equal(messages.filter(message => message.__ytmhAdResponseFilterStatus === true).length, 2);
});


test("first upgrade restores the video ad filter and network rules exactly once", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  const sandbox = { console, YTMH: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(source, sandbox);
  const stored = new Map([
    ["module.hide-feed-ads.enabled", false],
    ["youtubeAdBlock.videoAds", false],
    ["youtubeAdBlock.networkRules", false]
  ]);
  const writes = [];
  const storage = {
    async get(key, fallback) { return stored.has(key) ? stored.get(key) : fallback; },
    async set(key, value) { stored.set(key, value); writes.push([key, value]); }
  };
  const module = sandbox.YTMH.createHideFeedAdsModule(storage);
  await module.loadSettings();
  assert.equal(stored.get("module.hide-feed-ads.enabled"), true);
  assert.equal(stored.get("youtubeAdBlock.videoAds"), true);
  assert.equal(stored.get("youtubeAdBlock.networkRules"), true);
  assert.equal(stored.get("youtubeAdBlock.activationMigration.v1"), true);

  await module.setSetting("videoAds", "off");
  const writeCount = writes.length;
  await module.loadSettings();
  assert.equal(stored.get("youtubeAdBlock.videoAds"), false, "later user changes must not be overwritten");
  assert.equal(writes.length, writeCount, "migration must run only once");
});


test("current uAssets outbound attestation edits are scoped and restored on disable", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const fakeJSON = { stringify: JSON.stringify, parse: JSON.parse };
  const originalStringify = fakeJSON.stringify;
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => null },
    fetch: async () => ({ json: async () => ({ untouched: true }) }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location, JSON: fakeJSON,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, Promise, Array, String, Number
  });

  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });
  assert.notEqual(fakeJSON.stringify, originalStringify);

  const channelRequest = {
    attestationRequest: {
      context: { client: { userAgent: "Mozilla/5.0; channel", clientName: "WEB" } },
      playbackContext: { contentPlaybackContext: { referer: "https://www.youtube.com/watch?v=abcdefghijk" } }
    }
  };
  fakeJSON.stringify(channelRequest);
  assert.equal(channelRequest.attestationRequest.context.client.clientScreen, "CHANNEL");
  assert.equal(channelRequest.attestationRequest.playbackContext.contentPlaybackContext.referer.endsWith("#reloadxhr"), true);

  const oaebRequest = {
    attestationRequest: { context: { client: { userAgent: "Mozilla/5.0; oaeb", clientName: "WEB" } } }
  };
  fakeJSON.stringify(oaebRequest);
  assert.equal(oaebRequest.attestationRequest.params, "oAEBogYBLg");

  const eafgRequest = {
    serializedThirdPartyEmbedConfig: {
      context: { client: { userAgent: "Mozilla/5.0; eafg", clientName: "WEB" } }
    }
  };
  fakeJSON.stringify(eafgRequest);
  assert.equal(eafgRequest.serializedThirdPartyEmbedConfig.params, "eAFgAQ");

  const ordinary = { title: "ordinary request", nested: { value: 1 } };
  const ordinaryBefore = JSON.stringify(ordinary);
  assert.equal(fakeJSON.stringify(ordinary), ordinaryBefore);
  assert.deepEqual(ordinary, { title: "ordinary request", nested: { value: 1 } });

  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: false }
  });
  assert.equal(fakeJSON.stringify, originalStringify, "disabling video filtering restores JSON.stringify");
});

test("player response raw JSON neutralizes ad keys using the current uAssets sentinel", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const raw = JSON.stringify({
    adPlacements: [{ preroll: true }],
    adSlots: [{ midroll: true }],
    playerAds: [{ legacy: true }],
    videoDetails: { title: "keep" }
  });
  const response = {
    text: async () => raw,
    json: async () => JSON.parse(raw),
    clone() { return { ...this }; }
  };
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    fetch: async () => response,
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number
  });
  listeners.get("message")({
    source: fakeWindow, origin: fakeWindow.location.origin,
    data: { __ytmhAdResponseFilter: true, enabled: true, videoAds: true, shortsAds: false }
  });
  const result = await (await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/player")).json();
  assert.equal(result.no_ads instanceof Array, true);
  assert.equal(Object.hasOwn(result, "adPlacements"), false);
  assert.equal(Object.hasOwn(result, "adSlots"), false);
  assert.equal(Object.hasOwn(result, "playerAds"), false);
  assert.equal(result.videoDetails.title, "keep");
});


test("first-run default-enabled ad filter hooks fetch before YouTube's first request", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const originalFetch = async () => new Response("{}", { headers: { "content-type": "application/json" } });
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => null },
    fetch: originalFetch,
    addEventListener() {},
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number,
    Response, Headers
  });
  assert.notEqual(fakeWindow.fetch, originalFetch,
    "default-enabled module must install MAIN-world hooks synchronously when no page-local config exists");
});

test("explicitly disabled page-local ad filter state remains disabled at document_start", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const originalFetch = async () => new Response("{}", { headers: { "content-type": "application/json" } });
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => JSON.stringify({ enabled: false, videoAds: false, shortsAds: false }) },
    fetch: originalFetch,
    addEventListener() {},
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number,
    Response, Headers
  });
  assert.equal(fakeWindow.fetch, originalFetch,
    "persisted disabled state must not be overridden by first-run defaults");
});

test("HAR-shaped get_watch array response is filtered in the actual Response body stream", async () => {
  const source = await read("src/page/youtube-ad-response-filter.js");
  const listeners = new Map();
  const harLikePayload = [
    {
      playerResponse: {
        playerAds: [{ playerLegacyDesktopWatchAdsRenderer: { enabled: true } }],
        adPlacements: [{ adPlacementRenderer: { config: { adTimeOffset: { offsetStartMilliseconds: "73079" } } } }],
        adSlots: [{ adSlotRenderer: { adSlotMetadata: { slotType: "SLOT_TYPE_PLAYER_BYTES" } } }],
        adBreakHeartbeatParams: "Q0FBJTNE",
        videoDetails: { videoId: "abcdefghijk", title: "Keep this video" }
      }
    },
    { responseContext: { responseId: "test" } }
  ];
  const originalFetch = async () => new Response(JSON.stringify(harLikePayload), {
    status: 200,
    headers: { "content-type": "application/json; charset=UTF-8", "content-length": "9999" }
  });
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => JSON.stringify({ enabled: true, videoAds: true, shortsAds: false }) },
    fetch: originalFetch,
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener() {},
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number,
    Response, Headers
  });

  const filteredResponse = await fakeWindow.fetch("https://www.youtube.com/youtubei/v1/get_watch?prettyPrint=false");
  assert.ok(filteredResponse instanceof Response);
  assert.equal(filteredResponse.headers.get("content-length"), null,
    "stale wire Content-Length must not survive body replacement");
  const bodyText = await filteredResponse.text();
  const result = JSON.parse(bodyText);
  const player = result[0].playerResponse;

  assert.equal(Object.hasOwn(player, "playerAds"), false);
  assert.equal(Object.hasOwn(player, "adBreakHeartbeatParams"), false);
  assert.equal(Object.hasOwn(player, "adPlacements"), false);
  assert.equal(Object.hasOwn(player, "adSlots"), false);
  assert.ok(player.no_ads, "uAssets-compatible no_ads sentinel must remain");
  assert.equal(player.videoDetails.title, "Keep this video");
  assert.equal(result[1].responseContext.responseId, "test");
});

test("disabling ad protection persists an explicit false MAIN-world bootstrap config", async () => {
  const source = await read("src/modules/hide-feed-ads.js");
  assert.match(source, /localStorage\.setItem\("__ytmh_ad_response_filter_config__"/);
  assert.doesNotMatch(source, /localStorage\.removeItem\("__ytmh_ad_response_filter_config__"/);
});
