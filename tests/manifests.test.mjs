import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("both browser manifests allow user-triggered diagnostics report copying", async () => {
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    assert.ok(manifest.permissions.includes("clipboardWrite"), file);
  }
});

for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
  test(`${file} is a valid Manifest V3 document`, async () => {
    const manifest = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    assert.equal(manifest.manifest_version, 3);
    assert.ok(manifest.content_scripts.length > 0);
    assert.ok(manifest.permissions.includes("storage"));
    assert.ok(!(manifest.host_permissions ?? []).includes("<all_urls>"));
  });
}

test("Firefox manifest declares an extension ID and the data categories used by network features", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.firefox.json", import.meta.url), "utf8"));
  assert.ok(manifest.browser_specific_settings.gecko.id);
  assert.deepEqual(
    manifest.browser_specific_settings.gecko.data_collection_permissions.required,
    ["browsingActivity", "websiteContent", "websiteActivity", "personallyIdentifyingInfo"]
  );
});

test("subscription modules are included in both browser manifests", async () => {
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    assert.ok(
      manifest.content_scripts.some(script => script.js.includes("src/modules/subscribed-channel-highlighter.js") && script.js.includes("src/modules/subscriptions-only-feed.js") && script.js.includes("src/modules/hide-members-only.js") && script.js.includes("src/modules/compact-watch-layout.js")),
      `${file} must load the subscribed-channel module`
    );
  }
});

test("subscription highlighter uses extension storage and has a cleanup lifecycle", async () => {
  const source = await readFile(new URL("../src/modules/subscribed-channel-highlighter.js", import.meta.url), "utf8");
  assert.match(source, /storage\.get\(STORAGE_KEY/);
  assert.match(source, /storage\.set\(STORAGE_KEY/);
  assert.match(source, /async function stop\(\)/);
  assert.match(source, /unsubscribeMutations\?\.\(\)/);
  assert.match(source, /DOMMutationBus\.subscribe/);
  assert.doesNotMatch(source, /unsafeWindow|GM_getValue|GM_setValue|@require/);
});

test("subscribed-only filter preserves unknown cards and restores its own hidden markers", async () => {
  const source = await readFile(new URL("../src/modules/subscriptions-only-feed.js", import.meta.url), "utf8");
  assert.match(source, /status === false/);
  assert.match(source, /status === true \|\| status === null/);
  assert.match(source, /restoreHidden\(\)/);
  assert.match(source, /async function stop\(\)/);
  assert.doesNotMatch(source, /unsafeWindow|GM_getValue|GM_setValue|@require/);
});

 
test("panel has no in-page launcher and supports toolbar messaging", async () => {
  const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const background = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
  assert.doesNotMatch(panel, /launcher|YouTube Hub/);
  assert.match(panel, /subscription-settings/);
  assert.match(panel, /setPrerequisiteState/);
  assert.match(entry, /createSubscriptionsSettingsModule/);
  assert.match(entry, /YTMH_TOGGLE_PANEL/);
  assert.match(background, /action\.onClicked/);
});

test("both manifests define a toolbar action and background handler", async () => {
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    assert.ok(manifest.action?.default_title);
    assert.ok(manifest.background);
    const backgroundFiles = manifest.background.service_worker
      ? [manifest.background.service_worker]
      : manifest.background.scripts;
    assert.ok(backgroundFiles.includes("src/background.js"));
  }
});

test("subscription highlighter uses a conspicuous red marker", async () => {
  const source = await readFile(new URL("../src/modules/subscribed-channel-highlighter.js", import.meta.url), "utf8");
  assert.match(source, /#d93025/);
  assert.match(source, /outline:1px solid/);
});

test("missing subscription data exposes a navigation action code", async () => {
  const source = await readFile(new URL("../src/modules/subscriptions-only-feed.js", import.meta.url), "utf8");
  assert.match(source, /YTMH_PREREQUISITE_REQUIRED/);
});


test("panel follows the efem360 Google Control Panel visual language", async () => {
  const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  for (const token of [
    "linear-gradient(120deg,#1b2850,#29265a)",
    "background:#101626",
    "border-left:3px solid #8b9cff",
    "background:#151f34",
    "className = \"module-card\"",
    "className = \"module-grid\"",
    "subscription-settings"
  ]) assert.ok(source.includes(token), `panel must include visual token: ${token}`);
  assert.match(source, /createPanel/);
  assert.match(source, /else if \(panel\.classList\.contains\("minimized"\)\)/);
  assert.doesNotMatch(source, /id = "goai-launch"|id="goai-launch"/);
});


test("compact panel has branded inline search, selectable details, categories and pin ordering", async () => {
  const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const manager = await readFile(new URL("../src/shared/module-manager.js", import.meta.url), "utf8");
  assert.match(panel, /creatorName\.textContent = "by Robot efem360"/);
  assert.match(panel, /creatorTop\.append\(creatorAvatar, creatorName, search\)/);
  assert.match(panel, /creator-avatar/);
  assert.doesNotMatch(panel, /ytmh-robot-glow/);
  assert.match(panel, /updateDetail\(module\)/);
  assert.match(panel, /module\.details/);
  assert.match(panel, /panel\.pinnedModules/);
  assert.match(panel, /movePinned\(module\.id, -1\)/);
  assert.match(panel, /movePinned\(module\.id, 1\)/);
  assert.doesNotMatch(panel, /panel\.moduleSeen\./);
  assert.match(panel, /module\.isNew !== true/);
  assert.match(entry, /manager\.list\(\),\s*\(id, enabled\) =>[\s\S]*?storage/);
  assert.match(manager, /category: module\.category/);
  assert.match(manager, /isNew: module\.isNew === true/);
});

test("current modules have explicit categories and detailed descriptions", async () => {
  const files = [
    ["../src/modules/playback-speed.js", "Oynatıcı"],
    ["../src/modules/subscribed-channel-highlighter.js", "Abonelikler"],
    ["../src/modules/subscriptions-only-feed.js", "Abonelikler"]
  ];
  for (const [path, category] of files) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.ok(source.includes(`category: "${category}"`));
    assert.match(source, /details: "[^"]{100,}"/);
    assert.match(source, /isNew: false/);
  }
});


test("panel keyboard isolation is registered before YouTube page listeners", async () => {
  const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  assert.ok(panel.includes("handleKeydown: event =>"));
  assert.ok(panel.includes("stopForwardedPanelKeys"));
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  assert.ok(entry.includes('window.addEventListener(type, isolatePanelKeyboard, true)'));
  assert.ok(entry.includes("event.stopImmediatePropagation()"));
  assert.ok(entry.includes("if (!event.isTrusted) return;"));
  assert.ok(entry.indexOf("isolatePanelKeyboard") < entry.indexOf("async function boot()"));
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
    assert.equal(manifest.content_scripts[0].run_at, "document_start");
  }
});

test("additional content and player features are registered and clean up", async () => {
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const cases = [
    ["hide-members-only.js", "createHideMembersOnlyModule", "isMembersOnlyLabel"],
    ["disable-picture-in-picture.js", "createDisablePictureInPictureModule", "disablePictureInPicture"],
    ["youtube-language.js", "createYouTubeLanguageModule", "preference.youtube.language"],
    ["youtube-region.js", "createYouTubeRegionModule", "preference.youtube.region"],
    ["viewer-mode.js", "createViewerModeModule", "ytmh-viewer-hidden"]
  ];
  for (const [file, factory, selector] of cases) {
    const source = await readFile(new URL("../src/modules/" + file, import.meta.url), "utf8");
    assert.match(entry, new RegExp(factory));
    assert.ok(source.includes(selector), file + " must target the intended YouTube control");
    assert.match(source, /function stop\(\)/);
    assert.match(source, /isNew\s*:\s*true/);
  }
});

test("panel explanations use everyday feature terminology", async () => {
  const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  assert.match(panel, /Özellikler/);
  assert.match(panel, /Özelliklerde ara/);
  assert.doesNotMatch(panel, /Modüller varsayılan olarak kapalıdır/);
});


test("members-only filter uses shared localized badge detection and restores hidden cards", async () => {
  const source = await readFile(new URL("../src/modules/hide-members-only.js", import.meta.url), "utf8");
  const helper = await readFile(new URL("../src/shared/membership.js", import.meta.url), "utf8");
  assert.match(helper, /üyelere\\s\+özel/);
  assert.match(helper, /members\?\\s\*\[-–—\]\?/);
  assert.match(source, /aria-description/);
  assert.match(source, /data-tooltip-text/);
  assert.match(source, /attributeFilter: \["class", "aria-label", "aria-description", "data-tooltip-text", "title", "hidden"[,\]]/);
  assert.match(source, /record\.type === "attributes"\) \{/);
  assert.match(source, /ytd-playlist-video-renderer/);
  assert.match(source, /ytm-video-with-context-renderer/);
  assert.match(source, /classList\.remove\(HIDDEN_CLASS\)/);
});

test("deferred features are absent from active entry and manifests", async () => {
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  assert.doesNotMatch(entry, /createHideLiveChatModule|createDisableAutoplayModule/);
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL("../" + file, import.meta.url), "utf8"));
    assert.doesNotMatch(manifest.content_scripts[0].js.join("\\n"), /hide-live-chat|disable-autoplay/);
  }
});

test("live chat feature handles late chat insertion without polling and preserves page state", async () => {
  const source = await readFile(new URL("../src/modules/hide-live-chat.js", import.meta.url), "utf8");
  assert.match(source, /yt-page-data-fetched/);
  assert.match(source, /LIVE_CHAT_DISPLAY_STATE_COLLAPSED/);
  assert.match(source, /preferredCollapsed/);
  assert.match(source, /new MutationObserver\(onDomChanged\)/);
  assert.match(source, /domObserver\?\.disconnect\(\)/);
  assert.doesNotMatch(source, /setInterval/);
});

test("autoplay feature disables playlist manager and player autonav without permanent polling", async () => {
  const source = await readFile(new URL("../src/modules/disable-autoplay.js", import.meta.url), "utf8");
  assert.match(source, /canAutoAdvance_/);
  assert.match(source, /#autoplay-button button/);
  assert.match(source, /playerAutoplayChanged/);
  assert.match(source, /findPlayerAutoplayButton\(\) === restoreButton/);
  assert.match(source, /readPlayerAutoplay\(restoreButton\) === false/);
  assert.match(source, /#video-preview/);
  assert.match(source, /#shorts-player video/);
  assert.match(source, /previousAutoAdvance/);
  assert.match(source, /discoveryObserver\?\.disconnect\(\)/);
  assert.match(source, /video\.loop = Boolean\(state\.loop\)/);
  assert.doesNotMatch(source, /setInterval/);
});


test("compact watch layout uses CSS only and removes its style on disable", async () => {
  const source = await readFile(new URL("../src/modules/compact-watch-layout.js", import.meta.url), "utf8");
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL("../" + file, import.meta.url), "utf8"));
    assert.ok(manifest.content_scripts.some(script => script.js.includes("src/modules/compact-watch-layout.js")));
  }
  assert.match(entry, /createCompactWatchLayoutModule/);
  assert.match(source, /ytLockupViewModelContentImage/);
  assert.match(source, /ytLockupMetadataViewModelTitle/);
  assert.match(source, /style\?\.remove\(\)/);
  assert.doesNotMatch(source, /setInterval|MutationObserver/);
});


test("new user-facing controls are registered and panel settings are supported", async () => {
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  const manager = await readFile(new URL("../src/shared/module-manager.js", import.meta.url), "utf8");
  for (const factory of ["createDisablePictureInPictureModule","createYouTubeLanguageModule","createYouTubeRegionModule","createViewerModeModule"]) assert.ok(entry.includes(factory));
  assert.match(panel, /function renderSettings\(module\)/);
  assert.match(panel, /onConfigure\(module\.id, setting\.key, select\.value\)/);
  assert.match(manager, /async configure\(id, key, value\)/);
});


test("members-only label matcher handles Turkish Unicode and English badge variants", async () => {
  const vm = await import("node:vm");
  const helper = await readFile(new URL("../src/shared/membership.js", import.meta.url), "utf8");
  const sandbox = { YTMH: {} };
  vm.runInNewContext(helper, sandbox);
  const matches = sandbox.YTMH.isMembersOnlyLabel;
  for (const label of [
    "Üyelere özel", "Yalnızca üyelere özel", "Katıl'a özel",
    "Katıla özel", "KATIL’A ÖZEL", "Members only", "Members-only",
    "Join to watch", "JOIN TO WATCH", "JoIn To WaTcH",
    "Nur für Mitglieder", "NUR FÜR MITGLIEDER", "EXKLUSIV FÜR MITGLIEDER",
    "Solo para miembros", "SOLO PARA MIEMBROS", "EXCLUSIVO PARA MIEMBROS",
    "YALNIZCA ÜYELERE ÖZEL", "MEMBERS ONLY"
  ]) assert.equal(matches(label), true, label);
  for (const label of [
    "Abone ol", "Katıl", "Ücretsiz video",
    "Üyelik hakkında bilgi", "Members", "Join", "JOIN", "MITGLIEDER", "MIEMBROS"
  ]) assert.equal(matches(label), false, label);
});

test("membership helper loads before the members-only module in both manifests", async () => {
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL("../" + file, import.meta.url), "utf8"));
    const scripts = manifest.content_scripts[0].js;
    assert.ok(scripts.indexOf("src/shared/membership.js") >= 0);
    assert.ok(scripts.indexOf("src/shared/membership.js") < scripts.indexOf("src/modules/hide-members-only.js"));
  }
});

test("registered modules stay opt-in except for the requested default-on ad protection", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.chrome.json", import.meta.url), "utf8"));
  const modulePaths = [...new Set(manifest.content_scripts.flatMap(script => script.js).filter(path => path.startsWith("src/modules/")))];
  for (const path of modulePaths) {
    const source = await readFile(new URL("../" + path, import.meta.url), "utf8");
    if (path === "src/modules/hide-feed-ads.js") {
      assert.match(source, /defaultEnabled:\s*true/);
    } else {
      assert.doesNotMatch(source, /defaultEnabled:\s*true/, path + " must not start without explicit user activation");
    }
  }
});

test("subscription export and navigation remain usable while scanning stays opt-in", async () => {
  const source = await readFile(new URL("../src/modules/subscriptions-settings.js", import.meta.url), "utf8");
  const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  assert.match(source, /key === "syncNow" \|\| key === "cancelSync"/);
  assert.match(panel, /!\["exportTxt", "openSubscriptions"\]\.includes\(setting\.key\)/);
  assert.match(source, /if \(key === "exportTxt"\) \{ await exportTxt\(\); return; \}/);
  assert.match(source, /if \(key === "openSubscriptions"\) \{ location\.assign\("\/feed\/channels"\); return; \}/);
});
