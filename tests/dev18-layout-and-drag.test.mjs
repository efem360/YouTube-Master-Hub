import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("comments, video and recommendations use a non-overlapping three-column grid", async () => {
  const source = await read("src/modules/comments-side.js");
  assert.match(source, /display: grid !important/);
  assert.match(source, /--ytmh-grid-template-columns/);
  assert.match(source, /visibleParts = parts\.filter/);
  assert.match(source, /visibleParts\.map/);
  assert.match(source, /grid-template-columns: var\(--ytmh-grid-template-columns/);
  assert.match(source, /#primary[\s\S]*?z-index: 3 !important/);
  assert.match(source, /#primary \.ytp-chrome-bottom[\s\S]*?width: 100% !important/);
  assert.match(source, /#secondary[\s\S]*?overflow-y: auto !important/);
  assert.match(source, /#ytmh-comments-column[\s\S]*?overflow-y: auto !important/);
  assert.match(source, /comments-video-recommendations/);
  assert.equal((source.match(/value: "(?:comments|video|recommendations)[^"]+"/g) || []).length, 6);
  assert.match(source, /@media \(max-width: 1279px\)/);
  new vm.Script(source);
});

test("panel dragging persists and restores viewport-clamped coordinates", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /head\.addEventListener\("pointerdown"/);
  assert.match(source, /head\.addEventListener\("pointermove"/);
  assert.match(source, /head\.addEventListener\("pointerup"/);
  assert.match(source, /storage\?\.set\("panel\.position"/);
  assert.match(source, /storage\?\.get\("panel\.position"/);
  assert.match(source, /clampPanelPosition/);
  new vm.Script(source);
});

test("active/passive and per-tab toolbar state update without reload", async () => {
  const entry = await read("src/content/entry.js");
  const background = await read("src/background.js");
  const panel = await read("src/content/panel.js");
  assert.match(entry, /manager\.suspend\(\)/);
  assert.match(entry, /manager\.resume\(\)/);
  assert.match(entry, /storage\.set\("panel\.active", true\)/);
  assert.match(entry, /storage\.set\("panel\.active", false\)/);
  assert.doesNotMatch(entry, /location\.reload/);
  assert.match(panel, /onSetActive = async active/);
  assert.match(panel, /replaceChildren\(svg\)/);
  assert.match(panel, /setActive: active =>/);
  assert.match(panel, /body\.inert = !state\.active/);
  const manager = await read("src/shared/module-manager.js");
  assert.match(manager, /requiresModule: module\.requiresModule \|\| null/);
  assert.match(background, /makeIcon\("active"\)/);
  assert.match(background, /makeIcon\("closed"\)/);
  assert.match(background, /makeIcon\("passive"\)/);
  assert.match(background, /tabs\?\.onActivated/);
  assert.match(background, /tabs\?\.onUpdated/);
  assert.match(background, /YTMH_GET_PANEL_STATE/);
  assert.match(background, /syncActiveTab/);
  assert.match(background, /tabId, path: ICONS\[state\]/);
  assert.match(background, /YTMH_PANEL_STATE/);
  assert.match(background, /YTMH_TOGGLE_PANEL/);
  new vm.Script(entry);
  new vm.Script(background);
  new vm.Script(panel);
});

test("settings backup imports supported versions without altering release feature markers", async () => {
  const panel = await read("src/content/panel.js");
  const storage = await read("src/shared/storage.js");
  assert.match(panel, /Ayarları İçe-Dışa Aktar/);
  assert.match(panel, /youtube-master-hub-settings/);
  assert.match(panel, /storage\.getAll\(\)/);
  assert.match(panel, /storage\.replaceAll\(replacement\)/);
  assert.match(panel, /delete replacement\["panel\.settingsSourceVersion"\]/);
  assert.match(panel, /location\.reload\(\)/);
  assert.match(panel, /Mevcut tüm Master Hub ayarları/);
  assert.match(storage, /async function getAll\(\)/);
  assert.match(storage, /async function replaceAll\(values\)/);
  new vm.Script(panel);
  new vm.Script(storage);
});

test("dev.34 build version is synchronized and Other tab label is updated", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-dev\.\d+)?$/);
  assert.ok(entry.includes(`BUILD_VERSION = "${pkg.version}"`));
  assert.ok(panel.includes(`version = "${pkg.version}"`));
  assert.match(panel, /aboutTab\.textContent = "Diğer"/);
});

test("toolbar icons are packaged in both browser builds", async () => {
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.equal(manifest.action.default_icon["32"], "icons/panel-passive-32.png");
    assert.equal(manifest.icons["32"], "icons/panel-active-32.png");
  }
  const build = await read("scripts/build.mjs");
  assert.match(build, /cp\(path\.join\(root, "icons"\)/);
  const check = await read("scripts/check.mjs");
  assert.match(check, /manifest\.action\?\.default_icon/);
});


test("Other tab has five independent collapsible sections", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /makeOtherAccordion/);
  assert.ok(panel.indexOf("const makeOtherAccordion") < panel.indexOf('makeOtherAccordion("Ortak API Anahtarı"'), "accordion factory must be initialized before use");
  for (const title of ["Hızlı Erişim", "SponsorBlock / DeArrow Kimlikleri", "Ortak API Anahtarı", "Ayarları İçe-Dışa Aktar", "Performans ve senkronizasyon ölçümü"]) assert.ok(panel.includes(title), title);
  assert.match(panel, /content\.hidden = !content\.hidden/);
  assert.match(panel, /aria-expanded/);
  assert.match(panel, /about\.append\(shortcuts, identitySection, apiSection, backupSection, diagnosticsSection\)/);
  assert.match(panel, /layout-preview-column/);
  assert.doesNotMatch(panel, /layout-order-chip/);
});

test("release feature markers persist across panel visibility changes", async () => {
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.match(entry, /isCurrentRelease\(module\.introducedInVersion\)/);
  assert.match(entry, /module\.isNew = isCurrentRelease/);
  assert.match(entry, /isCurrentRelease\(setting\.introducedInVersion\)/);
  assert.match(entry, /setting\.isNew = module\.isNew \|\|/);
  assert.match(panel, /setting\.isNew === true/);
  assert.match(panel, /layout-preview-screen/);
  assert.match(panel, /layout-preview-recommendation/);
  assert.match(panel, /about\.className = "about-sections"/);
  assert.match(panel, /other-accordion \{[^}]*border:0/);
  assert.match(entry, /const handlePanelVisibility = visible => notifyToolbarState\(visible\)/);
  assert.doesNotMatch(entry, /clearImportBadges/);
  assert.match(panel, /module\.isNew !== true/);
  assert.doesNotMatch(panel, /markSeen\(/);
  assert.match(panel, /diagnosticsSection = makeOtherAccordion/);
});

test("invalidated extension context errors are normalized to a refresh instruction", async () => {
  const storage = await read("src/shared/storage.js");
  const panel = await read("src/content/panel.js");
  assert.match(storage, /INVALID_CONTEXT_MESSAGE/);
  assert.match(storage, /function normalizeError/);
  assert.match(storage, /contextInvalidated = true/);
  assert.match(panel, /function errorText/);
  assert.match(panel, /YouTube sekmesini yenileyin/);
});

test("active/passive header control is vertically centered with adjacent buttons", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /head-actions[^}]*align-items:center/);
  assert.match(panel, /active-toggle-button[^}]*align-self:center/);
  assert.match(panel, /line-height:0/);
});

test("module toggles and settings synchronize across open YouTube tabs", async () => {
  const entry = await read("src/content/entry.js");
  const manager = await read("src/shared/module-manager.js");
  const speed = await read("src/modules/playback-speed.js");
  assert.match(entry, /manager\.syncExternalChanges\(changes\)/);
  assert.match(manager, /async syncExternalChanges\(changes = \{\}\)/);
  assert.match(manager, /pendingStates\.has\(id\)/);
  assert.match(manager, /this\.setEnabled\(id, next, \{ persist: false \}\)/);
  assert.match(manager, /module\.loadSettings\(\)/);
  assert.match(manager, /module\.stop\(\)[\s\S]*?module\.start\(\)/);
  assert.match(speed, /onStorageChange: changes =>/);
  assert.match(speed, /playbackSpeed\.index/);
  const panel = await read("src/content/panel.js");
  assert.match(entry, /panel\?\.syncStorageChanges\?\.\(changes\)/);
  assert.match(entry, /panel\?\.updateModules\?\.\(manager\.list\(\)\)/);
  assert.match(panel, /syncStorageChanges: changes =>/);
  assert.match(panel, /panel\.position/);
  assert.match(panel, /panel\.pinnedModules/);
  assert.match(panel, /settings\.apiKey/);
  assert.match(panel, /updateModules: nextModules =>/);
  new vm.Script(panel);
  new vm.Script(manager);
  new vm.Script(entry);
  new vm.Script(speed);
});

test("comments/video/recommendations use explicit named grid areas in selected order", async () => {
  const source = await read("src/modules/comments-side.js");
  assert.match(source, /--ytmh-grid-template-areas/);
  assert.match(source, /grid-template-areas: var\(--ytmh-grid-template-areas/);
  assert.match(source, /grid-area: video !important/);
  assert.match(source, /grid-area: comments !important/);
  assert.match(source, /grid-area: recommendations !important/);
  assert.doesNotMatch(source, /style\.removeProperty\("--ytmh-(?:comments|video|recommendations)-order"\)/);
  new vm.Script(source);
});
