import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");

test("module control center remembers the selected group across module refreshes", () => {
  assert.match(source, /controlGroups: new Map\(\)/);
  assert.match(source, /state\.controlGroups\.set\(module\.id, group\)/);
  assert.match(source, /const rememberedGroup = state\.controlGroups\.get\(module\.id\)/);
  assert.match(source, /groups\.has\(rememberedGroup\) \? rememberedGroup : groups\.keys\(\)\.next\(\)\.value/);
});

test("info settings are appended to their visible group grid", () => {
  const infoBranch = source.match(/if \(setting\.type === "info"\) \{[\s\S]*?continue;/)?.[0] || "";
  assert.match(infoBranch, /grid\.append\(card\)/);
});

test("setting action buttons update the selected setting description", () => {
  const actionBranch = source.slice(source.indexOf('if (setting.type === "action")'));
  assert.match(actionBranch, /showSettingInfo\(setting, module\)/);
});

test("setting refreshes do not rebuild module cards or reset the selected control group", () => {
  const block = source.match(/updateModules: nextModules => \{[\s\S]*?\n      \},/)?.[0] || "";
  assert.ok(block, "updateModules method must exist");
  assert.doesNotMatch(block, /renderCards\(\)/);
  assert.match(block, /refreshModuleControls\(\)/);
  assert.match(block, /state\.controlGroups\.get\(selected\.id\)/);
  assert.match(block, /selectedSettingKey/);
  assert.match(source, /event\.stopImmediatePropagation\(\); renderGroup\(group\)/);
});

test("control group selection updates its own explanation instead of leaving the previous category description", () => {
  assert.match(source, /detailTitle\.textContent = flattened \? module\.label : module\.label \+ " · " \+ group/);
  assert.match(source, /groupDescriptions\[group\]/);
  assert.match(source, /state\.selectedSetting = null/);
});

test("subscription settings category remains discoverable and action rows use non-label containers", () => {
  assert.match(source, /category === "Abonelikler" \? "Abonelik Ayarları" : category/);
  assert.match(source, /document\.createElement\(setting\.type === "action" \? "div" : "label"\)/);
});

test("quick access and shared API accordions provide visible explanations when opened", () => {
  assert.match(source, /"Ortak API Anahtarı": "API anahtarı isteyen özellikler/);
  assert.match(source, /"Hızlı Erişim": "YouTube'un İzleme Geçmişi/);
});

test("SponsorBlock nested Shadow DOM controls do not toggle their parent setting card", async () => {
  assert.match(source, /event\.composedPath\(\)/);
  assert.match(source, /node\?\.matches\?\.\("input,select,button,textarea,a,\[role=button\],\.module-control-toggle"\)/);
  const sponsorblock = await readFile(new URL("../src/modules/sponsorblock.js", import.meta.url), "utf8");
  assert.match(sponsorblock, /host\.addEventListener\("click", event => event\.stopPropagation\(\)\)/);
});

test("subscription category starts collapsed and its actions stay inside the selected module settings", async () => {
  assert.match(source, /expandedCategories: new Set\(\)/);
  assert.match(source, /const collapsed = !state\.expandedCategories\.has\(category\)/);
  assert.doesNotMatch(source, /hasNewModule.*expandedCategories\.add/);
  assert.doesNotMatch(source, /subscription-inline-menu|subscription-inline-actions|subscriptionActionButtons/);
  assert.match(source, /if \(setting\.type === "action"\)/);
  assert.match(source, /module\.id === "subscriptions-settings" && module\.enabled !== true/);
  const subscriptions = await readFile(new URL("../src/modules/subscriptions-settings.js", import.meta.url), "utf8");
  for (const key of ["syncNow", "cancelSync", "exportTxt", "openSubscriptions"]) {
    assert.ok(subscriptions.includes('key: "' + key + '"'));
  }
});

test("module card controls occupy a single full-width row with a fixed right-side switch", () => {
  assert.doesNotMatch(source, /module-card-top/);
  assert.match(source, /\.module-name \{ flex:1; min-width:0/);
  assert.match(source, /\.pin \{ flex:0 0 21px/);
  assert.match(source, /\.switch \{ position:relative; flex:0 0 29px/);
  assert.match(source, /card\.append\(name, pin, switchLabel\)/);
  assert.match(source, /order\.append\(up, down\); card\.append\(order\)/);
});

test("action row icons are appended safely and panel dragging avoids per-event layout writes", () => {
  assert.match(source, /row\.append\(icon, caption, button\)/);
  assert.doesNotMatch(source, /row\.insertBefore\(icon, caption\)/);
  assert.match(source, /requestAnimationFrame\(/);
  assert.match(source, /translate3d\(/);
  assert.match(source, /panel\.style\.left = finalPosition\.left/);
  assert.match(source, /panelWidth: rect\.width/);
  assert.match(source, /clampPanelPosition\(\s*dragState\.left \+ pointer\.x - dragState\.x,\s*dragState\.top \+ pointer\.y - dragState\.y,\s*dragState\.bounds\s*\)/);
  assert.match(source, /panel\.style\.willChange = "transform"/);
});

test("only settings and modules introduced in the current release receive persistent feature badges", async () => {
  const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const dearrow = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
  const sponsorblock = await readFile(new URL("../src/modules/sponsorblock.js", import.meta.url), "utf8");
  assert.match(entry, /isCurrentRelease\(module\.introducedInVersion\)/);
  assert.match(entry, /module\.isNew = isCurrentRelease\(module\.introducedInVersion\)/);
  assert.match(entry, /isCurrentRelease\(setting\.introducedInVersion\)/);
  assert.match(entry, /const handlePanelVisibility = visible => notifyToolbarState\(visible\)/);
  assert.match(dearrow, /highlightedInVersion: "0\.1\.0-dev\.40"/);
  assert.match(sponsorblock, /highlightedInVersion: "0\.1\.0-dev\.37"/);
});

test("toolbar action uses three distinct per-tab icon states", async () => {
  const background = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
  assert.match(background, /visible: makeIcon\("active"\)/);
  assert.match(background, /active: makeIcon\("closed"\)/);
  assert.match(background, /passive: makeIcon\("passive"\)/);
  assert.match(background, /visible \? "visible" : "active"/);
  assert.match(background, /action\.setIcon\(\{ tabId, path: ICONS\[state\] \}\)/);
  assert.match(background, /toolbar icon update failed/);
});

test("panel tabs have distinct active color systems and the pinned heading uses a pin glyph", () => {
  assert.match(source, /\.tab\[data-tab="modules"\]\.active/);
  assert.match(source, /\.tab\[data-tab="about"\]\.active/);
  assert.match(source, /modulesTab\.dataset\.tab = "modules"/);
  assert.match(source, /aboutTab\.dataset\.tab = "about"/);
  assert.match(source, /pinnedTitle\.textContent = "📌"/);
});


test("module setting descriptions do not toggle controls; only the actual checkbox does", () => {
  const center = source.slice(source.indexOf("function renderModuleControlCenter"), source.indexOf("function renderSettings"));
  assert.match(center, /const toggle = document\.createElement\("div"\)/);
  assert.doesNotMatch(center, /const toggle = document\.createElement\("label"\)/);
  assert.match(center, /input\.setAttribute\("aria-label", setting\.label\)/);
  assert.match(center, /switchLabel\.append\(control, track\)/);
  assert.match(center, /onConfigure\(module\.configureId \|\| module\.id, setting\.key, nextValue\)/);
  assert.match(center, /showSettingInfo\(setting, module\)/);
});

test("Redux category navigation is separate from two-column setting cards", async () => {
  assert.match(source, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(source, /module-control-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  const redux = await readFile(new URL("../src/modules/youtube-redux.js", import.meta.url), "utf8");
  assert.doesNotMatch(redux, /key: "setupGuide"/);
  assert.match(redux, /"showChangelog", "hideJoinButton", "squareSubs"/);
});

test("category navigation caches group DOM and avoids rebuilding controls on every tab switch", () => {
  assert.match(source, /const groupViews = new Map\(\)/);
  assert.match(source, /const cachedGrid = groupViews\.get\(group\)/);
  assert.match(source, /groupViews\.set\(group, grid\)/);
});


test("Redux no longer creates synthetic category cards or shared category switches", () => {
  assert.doesNotMatch(source, /youtube-redux-view-/);
  assert.doesNotMatch(source, /isReduxView/);
  assert.doesNotMatch(source, /Eski YouTube ayarları/);
  assert.match(source, /module-control-switch-track/);
});
test("main category order follows the requested player, subscription, appearance, content and personalization flow", () => {
  assert.match(source, /const categoryOrder = \["Sabit", "Oynatıcı", "Abonelikler", "Görünüm ve kişiselleştirme", "İçerik kontrolü", "Kişiselleştirme"/);
});


test("Redux settings panel defines flattened mode before rendering groups", () => {
  const center = source.slice(source.indexOf("function renderModuleControlCenter"), source.indexOf("function renderSettings"));
  assert.match(center, /const flattened = module/);
  assert.match(center, /if \\(flattened\\)/);
});

test("download menu item uses YouTube's current menu renderer and subscription avatar label is user-facing", async () => {
  const download = await readFile(new URL("../src/modules/hide-download-button.js", import.meta.url), "utf8");
  const subscribers = await readFile(new URL("../src/modules/square-subscriber-avatars.js", import.meta.url), "utf8");
  assert.match(download, /ytd-menu-service-item-download-renderer/);
  assert.match(download, /ytd-download-button-renderer/);
  assert.match(subscribers, /Abone Olduklarının Avatarını Kare Yap/);
  assert.doesNotMatch(subscribers, /Eski YouTube Arayüzü modülünden bağımsız/);
});
