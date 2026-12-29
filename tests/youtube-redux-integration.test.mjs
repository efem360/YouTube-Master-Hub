import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("YouTube Redux 3.12.0 is registered in Chrome and Firefox", async () => {
  const [chrome, firefox, entry, source] = await Promise.all([
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse),
    read("src/content/entry.js"),
    read("src/modules/youtube-redux.js")
  ]);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/youtube-redux.js"));
    assert.ok(manifest.web_accessible_resources.some(item =>
      item.resources.includes("src/vendor/youtube-redux/images/*") &&
      item.resources.includes("src/vendor/youtube-redux/helpers/resize.js")
    ));
  }
  assert.match(entry, /createYouTubeReduxModule\(storage\)/);
  assert.match(source, /YouTube Redux 3\.12\.0/);
  assert.match(source, /omnidevZero\/YouTubeRedux/);
});

test("all upstream Redux settings are exposed to the Master Hub panel", async () => {
  const source = await read("src/modules/youtube-redux.js");
  const match = source.match(/const REDUX_SETTING_DEFS = (\[[^\n]*\]);/);
  assert.ok(match, "Redux setting definition array must be present");
  const settings = JSON.parse(match[1]);
  const keys = settings.map(setting => setting.key);
  assert.equal(settings.length, 78);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.includes("hideJoinButton"), "legacy default must remain available for preference migration");
  assert.ok(source.includes('"hideJoinButton", "squareSubs", "squareAvatar", "squareSearch", "squareComments", "hideDislikes", "hideDownload", "hideVoiceSearch", "classicLogoChoice", "favicon", "altUploadIcon", "extraComments"].includes(item.key)'), "Redux panel settings must no longer expose the migrated key");
  for (const key of ["gridItems", "smallPlayerWidth", "classicLogoChoice", "favicon", "titleFontValue", "hideThanks", "redirectShorts"]) {
    assert.ok(keys.includes(key), "missing setting " + key);
  }
  for (const setting of settings.filter(item => item.options?.length === 2)) {
    assert.deepEqual(setting.options.map(option => option.value), ["on", "off"]);
  }
});

test("Redux vendor assets required by the runtime exist", async () => {
  const assets = [
    "images/2005logo.svg", "images/2005logo-dark.svg",
    "images/2011logo.svg", "images/2013logo.svg",
    "images/2015logo.svg", "images/XLlogo.png", "images/XLlogo-dark.png",
    "images/favicon1.ico", "images/favicon2.png", "images/favicon3.ico",
    "images/like.png", "images/dislike.png", "images/verified1.png",
    "images/verified2.png", "helpers/resize.js"
  ];
  await Promise.all(assets.map(asset =>
    access(new URL("../src/vendor/youtube-redux/" + asset, import.meta.url))
  ));
});

test("Redux numeric and free-text controls are supported by the panel", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /setting\.type === "number" \|\| setting\.type === "text"/);
  assert.match(panel, /setting\.type === "text"/);
});


test("Redux storage bridge always supplies a complete settings object", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.match(source, /const normalizedSettings = \{\s*\.\.\.REDUX_DEFAULTS/);
  assert.match(source, /result\.reduxSettings = \{ \.\.\.normalizedSettings \}/);
  assert.match(source, /await storage\.set\("youtubeRedux\.settings", normalizedSettings\)/);
});

test("Redux SPA navigation uses YouTube events instead of a permanent URL polling timer", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.match(source, /addEventListener\('yt-navigate-finish', handleReduxNavigation/);
  assert.match(source, /addEventListener\('yt-page-data-updated', handleReduxNavigation/);
  assert.doesNotMatch(source, /setInterval\(function\(\)\s*\{\s*if \(location\.pathname/);
  assert.match(source, /while \(intervalsArray\.length\)/);
});

test("viewer mode avoids broad document-wide aria-label/title scans and forced innerText layout reads", async () => {
  const source = await read("src/modules/viewer-mode.js");
  assert.doesNotMatch(source, /\[aria-label\],\[title\]/);
  assert.doesNotMatch(source, /el\.innerText/);
  assert.match(source, /ytd-masthead ytd-topbar-menu-button-renderer/);
});


test("dev.47 panel focus handling and Redux settings categories are registered", async () => {
  const [panel, source] = await Promise.all([
    read("src/content/panel.js"),
    read("src/modules/youtube-redux.js")
  ]);
  assert.match(panel, /const focusedPanelInputs = new Set\(\)/);
  assert.match(panel, /"youtube-redux"\]\.includes\(module\?\.id\)/);
  assert.match(source, /label: "Eski YouTube Arayüzü"/);
  assert.match(source, /const REDUX_SETTING_DESCRIPTIONS = \{/);
  const settingsMatch = source.match(/const REDUX_SETTING_DEFS = (\[[^\n]*\]);/);
  const descriptionsMatch = source.match(/const REDUX_SETTING_DESCRIPTIONS = \{([\s\S]*?)\n  \};/);
  assert.ok(settingsMatch && descriptionsMatch);
  const settings = JSON.parse(settingsMatch[1]);
  for (const setting of settings) {
    assert.ok(descriptionsMatch[1].includes(setting.key + ":"), "missing user-facing description for " + setting.key);
  }
});

test("Redux and incompatible watch-layout modules reject simultaneous activation", async () => {
  const [redux, tabbed, comments, visibility] = await Promise.all([
    read("src/modules/youtube-redux.js"),
    read("src/modules/tabbed-watch-layout.js"),
    read("src/modules/comments-side.js"),
    read("src/modules/hide-comments.js")
  ]);
  for (const marker of [
    "ytmh-tabbed-watch-layout-enabled",
    "ytmh-comments-side-active",
    "ytmh-watch-layout-visibility-active"
  ]) assert.ok(redux.includes(marker), "Redux must detect " + marker);
  for (const source of [tabbed, comments, visibility]) {
    assert.ok(source.includes("ytmh-youtube-redux-active"), "layout module must detect active Redux");
  }
  assert.ok(tabbed.includes("ytmh-tabbed-watch-layout-enabled"));
  assert.ok(visibility.includes("ytmh-watch-layout-visibility-active"));
});


test("Redux DOM waits are event-driven and short polling loops are reduced", async () => {
  const source = await read("src/modules/youtube-redux.js");
  const waitStart = source.indexOf("function waitForElement(");
  const waitEnd = source.indexOf("\nfunction alignItems()", waitStart);
  assert.ok(waitStart >= 0 && waitEnd > waitStart);
  const waitBlock = source.slice(waitStart, waitEnd);
  assert.match(waitBlock, /new MutationObserver\(check\)/);
  assert.match(waitBlock, /attributeFilter: \["aria-label", "hidden", "page-subtype"\]/);
  assert.doesNotMatch(waitBlock, /setInterval\(\(\) => \{/);
  assert.match(source, /const retryInterval = 50/);
  assert.match(source, /fixLikes\(\);\s*\}, 100\)/);
  assert.doesNotMatch(source, /setInterval\(addOldAutoplay,\s*10\)/);
  assert.match(source, /function clearStoredIntervals\(\)[\s\S]*?typeof pending === "function"/);
});


test("Eski YouTube Arayüzü settings do not reload the page and card clicks do not toggle", async () => {
  const [source, panel, manager] = await Promise.all([
    read("src/modules/youtube-redux.js"),
    read("src/content/panel.js"),
    read("src/shared/module-manager.js")
  ]);
  const moduleBlock = source.slice(source.indexOf("function createYouTubeReduxModule"), source.indexOf("async function runYouTubeReduxRuntime"));
  assert.match(moduleBlock, /return \{ requiresReload: running \}/);
  assert.doesNotMatch(moduleBlock, /if \(running\) location\.reload\(\)/);
  assert.match(moduleBlock, /settingsRequireReload: true/);
  assert.match(manager, /module\.settingsRequireReload !== true/);
  assert.match(manager, /return await module\.setSetting\(key, value\)/);
  assert.doesNotMatch(panel, /toggleInput\.click\(\)/);
  assert.match(panel, /setting\.type === "action"/);
  assert.doesNotMatch(moduleBlock, /key: "setupGuide"|label: "Kurulum Rehberi"/);
  assert.match(moduleBlock, /"hideJoinButton", "squareSubs", "squareAvatar", "squareSearch", "squareComments", "hideDislikes", "hideDownload", "hideVoiceSearch", "classicLogoChoice", "favicon", "altUploadIcon", "extraComments"\]\.includes\(item\.key\)/);
});

test("Eski YouTube Arayüzü safely handles missing video metadata and player nodes", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.doesNotMatch(source, /viewsAndDate\.innerText/);
  assert.match(source, /viewsAndDate\?\.textContent/);
  const align = source.slice(source.indexOf("function alignItems()"), source.indexOf("\nfunction changeLikesCounter()"));
  assert.ok(align.indexOf("if (!playerElement)") < align.indexOf("playerElement.getBoundingClientRect()"));
  assert.ok(align.indexOf("if (!videoPlayer)") < align.indexOf("videoPlayer.getBoundingClientRect()"));
});


test("Eski YouTube Arayüzü layout retries cannot recurse synchronously", async () => {
  const source = await read("src/modules/youtube-redux.js");
  const waitStart = source.indexOf("function waitForElement(");
  const waitEnd = source.indexOf("\nfunction alignItems()", waitStart);
  const waitBlock = source.slice(waitStart, waitEnd);
  assert.match(waitBlock, /setTimeout\(\(\) => \{/);
  assert.doesNotMatch(waitBlock, /cleanup\(\);\s*callback\(\);/);
  const align = source.slice(source.indexOf("function alignItems()"), source.indexOf("\nfunction changeLikesCounter()"));
  assert.match(align, /calcPadding <= 0 \|\| calcPadding >= 1000/);
  assert.match(align, /alignRetry\.startCount <= alignRetry\.maxCount/);
  assert.doesNotMatch(align, /calcPadding <= 0 \|\| calcPadding >= 1000\) \{ waitForElement/);
});


test("Eski YouTube Arayüzü has a structured, responsive category control center", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /module-control-center\[data-module="youtube-redux"\]/);
  assert.match(panel, /categoryOrder/);
  assert.doesNotMatch(panel, /category-count/);
  assert.match(panel, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(panel, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(panel, /width:min\(440px,calc\(100vw - 20px\)\)/);
  for (const category of ["Görünüm", "Oynatıcı", "Video bilgileri", "İçerik filtreleri", "Diğer", "Gelişmiş"]) {
    assert.ok(panel.includes(category), "missing category " + category);
  }
});

test("Eski YouTube Arayüzü handles missing action buttons and invalidated extension contexts", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.ok(source.includes("if (!saveButton || !saveButton.isConnected) return false;"));
  assert.ok(source.includes("waitForElement('#above-the-fold #flexible-item-buttons button .ytSpecButtonShapeNextButtonTextContent'"));
  assert.ok(source.includes("const isInvalidExtensionContext = error =>"));
  assert.ok(source.includes("if (isInvalidExtensionContext(error)) return Promise.resolve();"));
  assert.ok(source.includes("if (!source?.isConnected || !source.parentElement) return;"));
  assert.ok(source.includes("if (!source?.isConnected || !source.parentElement) return;"));
  assert.ok(source.includes("data-ytmh-redux-trimmed-views"));
});

test("optional external dislike compatibility does not emit a missing-target warning", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.ok(source.includes("function waitForElement(selector, interval, callback, timeout = 1 * 60 * 1000, silentTimeout = false, observeRoot = null)"));
  assert.ok(source.includes("if (!silentTimeout) log("));
  assert.ok(source.includes("waitForElement('.ryd-tooltip #tooltip', 10, updateDislikes, 20 * 1000, true)"));
  assert.ok(source.includes("function updateDislikes() {\n\tlet buttonsContainer = document.querySelector('#top-level-buttons-computed');\n\tif (!buttonsContainer) return;"));
});



test("Redux costly optional settings are off by default for fresh installs", async () => {
  const source = await read("src/modules/youtube-redux.js");
  const defaultsStart = source.indexOf("const REDUX_DEFAULTS = ") + "const REDUX_DEFAULTS = ".length;
  const defaultsEnd = source.indexOf("\n};", defaultsStart) + 2;
  assert.ok(defaultsStart >= 0 && defaultsEnd > defaultsStart);
  const defaults = JSON.parse(source.slice(defaultsStart, defaultsEnd));
  assert.equal(defaults.autoConfirm, false);
  assert.equal(defaults.playlistsFirst, false);
  const settingsStart = source.indexOf("const REDUX_SETTING_DEFS = ") + "const REDUX_SETTING_DEFS = ".length;
  const settingsEnd = source.indexOf("];", settingsStart) + 1;
  assert.ok(settingsStart >= 0 && settingsEnd > settingsStart);
  const settings = JSON.parse(source.slice(settingsStart, settingsEnd));
  assert.equal(settings.find(item => item.key === "autoConfirm")?.value, "off");
  assert.equal(settings.find(item => item.key === "playlistsFirst")?.value, "off");
});

test("Redux auto-confirm uses a popup-scoped observer instead of a 500ms polling loop", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.ok(source.includes("function startAutoConfirmObserver()"));
  assert.ok(source.includes("confirmObserver = new MutationObserver(confirmIt)"));
  assert.ok(source.includes("confirmObserver.observe(popupRoot, {"));
  assert.ok(!source.includes("confirmInterval = setInterval(confirmIt, 500)"));
  assert.ok(source.includes("confirmObserver?.disconnect()"));
  assert.ok(source.includes("intervalsArray.push(() => {"));
});

test("Redux playlist sorting uses a short silent wait scoped to the home page", async () => {
  const source = await read("src/modules/youtube-redux.js");
  assert.ok(source.includes("const homeRoot = document.querySelector('#page-manager ytd-browse[page-subtype=\"home\"]')"));
  assert.ok(source.includes("sortPlaylists,\n\t\t\t6000,\n\t\t\ttrue,\n\t\t\thomeRoot"));
  assert.ok(source.includes("observeRoot = null"));
});

test("all setting explanations stay in the creator information area and control bubbles remain compact", async () => {
  const panel = await read("src/content/panel.js");
  assert.ok(panel.includes('creatorName.textContent = "by Robot efem360"'));
  assert.ok(panel.includes("detailText.textContent = setting.description || setting.hint"));
  assert.ok(panel.includes("groupDescriptions[group]"));
  assert.ok(!panel.includes('className = "module-control-hint"'));
  assert.ok(panel.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
  assert.ok(panel.includes("min-height:48px"));
  assert.ok(!panel.includes("grid-template-columns:112px minmax(0,1fr)"));
});


test("standard module settings share the polished program-like card treatment", async () => {
  const panel = await read("src/content/panel.js");
  assert.ok(panel.includes(".setting-row:hover"));
  assert.ok(panel.includes("min-height:40px; padding:7px 9px"));
  assert.ok(panel.includes(".setting-row:focus-within"));
});


test("Katıl Düğmesini Gizle is a standalone, reversible module with legacy-setting migration", async () => {
  const [moduleSource, reduxSource, entry, chrome, firefox] = await Promise.all([
    read("src/modules/hide-join-button.js"),
    read("src/modules/youtube-redux.js"),
    read("src/content/entry.js"),
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse)
  ]);
  assert.match(moduleSource, /id: "hide-join-button"/);
  assert.ok(moduleSource.includes("module.hide-join-button.enabled"));
  assert.ok(moduleSource.includes("legacy?.hideJoinButton === true"));
  assert.match(moduleSource, /function start\(\)/);
  assert.match(moduleSource, /function stop\(\)/);
  assert.match(moduleSource, /getElementById\(STYLE_ID\)\?\.remove\(\)/);
  assert.ok(reduxSource.includes('"hideJoinButton", "squareSubs", "squareAvatar", "squareSearch", "squareComments", "hideDislikes", "hideDownload", "hideVoiceSearch", "classicLogoChoice", "favicon", "altUploadIcon", "extraComments"].includes(item.key)'));
  assert.ok(reduxSource.includes("normalizedSettings.hideJoinButton = false"));
  assert.match(entry, /createHideJoinButtonModule\(storage\)/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/hide-join-button.js"));
  }
});


test("Abone Avatarlarını Kare Yap is independently enabled and migrated from the Redux default", async () => {
  const [moduleSource, reduxSource, entry, chrome, firefox] = await Promise.all([
    read("src/modules/square-subscriber-avatars.js"),
    read("src/modules/youtube-redux.js"),
    read("src/content/entry.js"),
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse)
  ]);
  assert.match(moduleSource, /id: "square-subscriber-avatars"/);
  assert.ok(moduleSource.includes("module.square-subscriber-avatars.enabled"));
  assert.ok(moduleSource.includes("legacy?.squareSubs !== false"));
  assert.match(moduleSource, /function start\(\)/);
  assert.match(moduleSource, /function stop\(\)/);
  assert.ok(reduxSource.includes('"squareSubs", "squareAvatar"'));
  assert.ok(reduxSource.includes("normalizedSettings.squareSubs = false"));
  assert.match(entry, /createSquareSubscriberAvatarsModule\(storage\)/);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/square-subscriber-avatars.js"));
  }
});


test("remaining avatar-shape preferences are standalone modules with legacy migration", async () => {
  const specs = [
    ["square-own-avatar.js", "square-own-avatar", "createSquareOwnAvatarModule", "squareAvatar"],
    ["square-search-avatars.js", "square-search-avatars", "createSquareSearchAvatarsModule", "squareSearch"],
    ["square-comment-avatars.js", "square-comment-avatars", "createSquareCommentAvatarsModule", "squareComments"]
  ];
  const [entry, chrome, firefox, reduxSource] = await Promise.all([
    read("src/content/entry.js"),
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse),
    read("src/modules/youtube-redux.js")
  ]);
  for (const [file, id, factory, legacyKey] of specs) {
    const source = await read("src/modules/" + file);
    assert.ok(source.includes('id: "' + id + '"'));
    assert.ok(source.includes("module." + id + ".enabled"));
    assert.ok(source.includes("legacy?." + legacyKey + " !== false"));
    assert.match(source, /function start\(\)/);
    assert.match(source, /function stop\(\)/);
    assert.ok(entry.includes("create" + factory.slice(6) + "(storage)"));
    for (const manifest of [chrome, firefox]) {
      assert.ok(manifest.content_scripts[0].js.includes("src/modules/" + file));
    }
    assert.ok(reduxSource.includes("normalizedSettings." + legacyKey + " = false"));
  }
  assert.ok(reduxSource.includes('"hideVoiceSearch", "classicLogoChoice", "favicon", "altUploadIcon", "extraComments"].includes(item.key)'));
});


test("dislike, download and voice-search hiding are separate modules", async () => {
  const specs = [
    ["hide-dislike-button.js", "hide-dislike-button", "createHideDislikeButtonModule", "hideDislikes"],
    ["hide-download-button.js", "hide-download-button", "createHideDownloadButtonModule", "hideDownload"],
    ["hide-voice-search.js", "hide-voice-search", "createHideVoiceSearchModule", "hideVoiceSearch"]
  ];
  const [entry, chrome, firefox, reduxSource] = await Promise.all([
    read("src/content/entry.js"),
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse),
    read("src/modules/youtube-redux.js")
  ]);
  for (const [file, id, factory, legacyKey] of specs) {
    const source = await read("src/modules/" + file);
    assert.ok(source.includes('id: "' + id + '"'));
    assert.ok(source.includes("module." + id + ".enabled"));
    assert.ok(source.includes("legacy?." + legacyKey + " === true"));
    assert.match(source, /function start\(\)/);
    assert.match(source, /function stop\(\)/);
    assert.ok(entry.includes(factory + "(storage)"));
    for (const manifest of [chrome, firefox]) {
      assert.ok(manifest.content_scripts[0].js.includes("src/modules/" + file));
    }
    assert.ok(reduxSource.includes("normalizedSettings." + legacyKey + " = false"));
  }
});


test("YouTube logo variants and favicon controls are combined in one independently managed module", async () => {
  const [moduleSource, reduxSource, entry, chrome, firefox] = await Promise.all([
    read("src/modules/youtube-logo-style.js"),
    read("src/modules/youtube-redux.js"),
    read("src/content/entry.js"),
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse)
  ]);
  assert.match(moduleSource, /id: ID/);
  assert.match(moduleSource, /label: "YouTube Logo Değiştir"/);
  assert.match(moduleSource, /classicLogoChoice/);
  assert.match(moduleSource, /favicon/);
  for (const choice of ["premium", "XL", "2005", "2005alt", "2011", "2013", "2015", "2015alt", "2017"]) {
    assert.ok(moduleSource.includes('["' + choice + '"'), "missing logo option " + choice);
  }
  assert.ok(moduleSource.includes("module.premium-style-logo.enabled"));
  assert.ok(moduleSource.includes("restorePremiumLogos"));
  assert.ok(moduleSource.includes("originalFavicons"));
  assert.ok(reduxSource.includes("normalizedSettings.classicLogoChoice = 2017"));
  assert.ok(reduxSource.includes("normalizedSettings.favicon = 3"));
  assert.ok(entry.includes("createYouTubeLogoStyleModule(storage)"));
  assert.ok(!entry.includes("createPremiumStyleLogoModule()"));
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/youtube-logo-style.js"));
    assert.ok(!manifest.content_scripts[0].js.includes("src/modules/premium-style-logo.js"));
  }
});


test("Redux temporary polling intervals are registered for SPA cleanup", async () => {
  const source = await read("src/modules/youtube-redux.js");
  for (const name of ["loop", "repeatInsert", "checkLoop", "checkingVideo", "splitLoop", "checkIfChanged"]) {
    assert.ok(source.includes("intervalsArray.push(() => clearInterval(" + name + "))"), "untracked Redux interval: " + name);
  }
  assert.doesNotMatch(source, /let checkForChannelChange = setInterval/);
  assert.match(source, /intervalsArray\.push\(\(\) => \{\s*observer\?\.disconnect\(\);\s*release\(\);/);
});

test("Redux accepts legacy whole-number grid settings and falls back for invalid column counts", async () => {
  const vm = await import("node:vm");
  const sandbox = { YTMH: {} };
  vm.runInNewContext(await read("src/modules/youtube-redux.js"), sandbox);
  let saved = { gridItems: 3.5 };
  const module = sandbox.YTMH.createYouTubeReduxModule({
    get: async () => saved, set: async (_, value) => { saved = value; }
  });
  const gridSetting = module.settings.find(item => item.key === "gridItems");
  await module.loadSettings();
  assert.equal(gridSetting.value, "6");
  await assert.rejects(module.setSetting("gridItems", "4.5"), /tam sayı/);
  saved = { gridItems: "4" };
  await module.loadSettings();
  assert.equal(gridSetting.value, "4");
  await module.setSetting("gridItems", "5");
  assert.equal(saved.gridItems, 5);
});

test("Redux search Shorts filter follows current card identity without hiding ordinary shelves", async () => {
  const source = await read("src/modules/youtube-redux.js");
  const start=source.indexOf("hideShorts: `");
  const end=source.indexOf("`",start+"hideShorts: `".length);
  const css=source.slice(start,end);
  assert.ok(css.includes('ytd-search ytd-video-renderer:has(#thumbnail[href*="/shorts/"])'));
  assert.ok(css.includes('grid-shelf-view-model:has(a[href*="/shorts/"]):not(:has(a[href*="/watch?"]))'));
  assert.doesNotMatch(css,/grid-shelf-view-model\s*,/);
  assert.doesNotMatch(source,/function hideShortsInSearch\(|waitForElement\([^\n]*hideShortsInSearch/);
});

async function createReduxAmbientFixture() {
  const vm = await import("node:vm");
  const source=await read("src/modules/youtube-redux.js");
  const start=source.indexOf("function adjustAmbient() {"),end=source.indexOf("\nfunction main()",start);
  let value="rgb(24, 24, 24)",priority="important",dark=true,queries=0;
  const root={hasAttribute:()=>dark,isConnected:true,style:{getPropertyValue:()=>value,getPropertyPriority:()=>priority,setProperty(_key,v,p=""){value=v;priority=p},removeProperty(){value="";priority=""}}};
  const makeNode=(children=false)=>({isConnected:true,children,nodeType:1,hasChildNodes(){return this.children},closest(){return null},matches:()=>true,querySelector:()=>null,contains:()=>false});
  let node=makeNode();
  const makeWatch=()=>({isConnected:true,parentElement:root,querySelector:()=>node,nodeType:1,matches:()=>true,contains:()=>false});
  let watch=makeWatch();
  const observers=[];
  class MutationObserver {
    constructor(callback){this.callback=callback;this.disconnected=false;this.targets=new Map();observers.push(this)}
    observe(target,options){this.disconnected=false;this.targets.set(target,options)}
    disconnect(){this.disconnected=true;this.targets.clear()}
  }
  const context=vm.createContext({document:{documentElement:root,querySelector:()=>{queries++;return watch}},MutationObserver});
  vm.runInContext("let cinematicsObserver=null;let intervalsArray=[];"+source.slice(start,end)+"\nglobalThis.adjust=adjustAmbient;globalThis.cleanup=()=>{while(intervalsArray.length) intervalsArray.pop()()};",context);
  const fire=(record)=>observers.at(-1).callback([record]);
  return {source,root,context,observers,fire,makeNode,makeWatch,
    get node(){return node},set node(next){node=next},get watch(){return watch},set watch(next){watch=next},
    set dark(next){dark=next},get value(){return value},get priority(){return priority},get queries(){return queries}};
}

test("Redux ambient observer restores owned background and disconnects across light theme and watch route replacement", async()=>{
  const f=await createReduxAmbientFixture();
  const childChange=()=>f.fire({type:"childList",target:f.node,addedNodes:[],removedNodes:[]});
  const themeChange=()=>f.fire({type:"attributes",target:f.root});
  f.context.adjust();f.node.children=true;childChange();assert.equal(f.value,"transparent");
  f.dark=false;themeChange();assert.equal(f.value,"rgb(24, 24, 24)");assert.equal(f.priority,"important");
  f.dark=true;themeChange();assert.equal(f.value,"transparent");
  f.context.cleanup();assert.equal(f.observers[0].disconnected,true);assert.equal(f.value,"rgb(24, 24, 24)");
  f.node=f.makeNode(true);
  f.context.adjust();assert.equal(f.observers.length,2);assert.equal(f.value,"transparent");
  f.node.children=false;childChange();assert.equal(f.value,"rgb(24, 24, 24)");
  f.context.cleanup();
});

test("Redux ambient rebinds on same-URL cinematics and watch root replacement without losing native priority", async()=>{
  const f=await createReduxAmbientFixture();
  f.node.children=true;
  f.context.adjust();
  assert.equal(f.value,"transparent");
  const old=f.node;old.isConnected=false;f.node=f.makeNode(false);
  f.fire({type:"childList",target:f.watch,addedNodes:[f.node],removedNodes:[old]});
  assert.equal(f.value,"rgb(24, 24, 24)");assert.equal(f.priority,"important");
  f.node.children=true;
  f.fire({type:"childList",target:f.node,addedNodes:[],removedNodes:[]});
  assert.equal(f.value,"transparent");
  const retired=f.watch;retired.isConnected=false;f.node.isConnected=false;
  f.watch=f.makeWatch();f.node=f.makeNode(true);
  f.fire({type:"childList",target:f.root,addedNodes:[f.watch],removedNodes:[retired]});
  assert.ok(f.observers[0].targets.has(f.watch));assert.ok(!f.observers[0].targets.has(retired));
  f.node.children=false;f.fire({type:"childList",target:f.node,addedNodes:[],removedNodes:[]});
  assert.equal(f.value,"rgb(24, 24, 24)");
  f.context.cleanup();
});

test("Redux ambient ignores unrelated scoped mutations and has no deferred watch discovery callback", async()=>{
  const f=await createReduxAmbientFixture();
  f.context.adjust();
  const queries=f.queries;
  const added={nodeType:1,contains:()=>false,matches:()=>false,querySelector:()=>null};
  f.fire({type:"childList",target:f.watch,addedNodes:[added],removedNodes:[]});
  assert.equal(f.queries,queries);
  f.node.children=true;
  f.fire({type:"childList",target:f.node,addedNodes:[added],removedNodes:[]});
  assert.equal(f.value,"transparent");assert.equal(f.queries,queries);
  f.dark=false;f.fire({type:"attributes",target:f.root});
  assert.equal(f.value,"rgb(24, 24, 24)");assert.equal(f.queries,queries);
  assert.doesNotMatch(f.source,/waitForElement\(['"]#cinematics['"]/);
  assert.match(f.source,/!reduxSettings\.ignoreAmbientAdjustment && pageLocation === PAGE_LOCATION\.Video\) \{\s*adjustAmbient\(\)/);
  f.context.cleanup();
});
