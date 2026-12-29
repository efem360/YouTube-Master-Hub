import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("toolbar click is acknowledged, queued during bootstrap, and has a storage fallback", async () => {
  const background = await read("src/background.js");
  const entry = await read("src/content/entry.js");
  assert.ok(background.includes("action.onClicked?.addListener(handleActionClick)"));
  assert.match(background, /response\?\.ok === true \|\| response\?\.queued === true/);
  assert.match(background, /panel\.toggleRequest/);
  assert.ok(background.includes("tabTokens.set(tabId, panelState.tabToken)"));
  assert.ok(background.indexOf("action.onClicked?.addListener(handleActionClick)") < background.indexOf("void syncStoredAdBlockRules"));
  assert.ok(background.includes("const tabToken = tabTokens.get(tab.id)"));
  assert.match(background, /if \(changeInfo\?\.url\) tabTokens\.delete\(tabId\)/);
  assert.match(entry, /pendingPanelToggle = !pendingPanelToggle/);
  assert.match(entry, /tabToken: diagnosticsTabToken/);
  assert.ok(entry.includes("toggleRequest.tabToken === diagnosticsTabToken"));
  assert.match(entry, /sendResponse\?\.\(\{ active: hubActive, visible: panel\?\.isVisible\(\) === true, ready: Boolean\(panel\), tabToken: diagnosticsTabToken \}\)/);
  assert.match(entry, /sendResponse\?\.\(\{ ok: true, visible: panel\.isVisible\(\) \}\)/);
  assert.match(entry, /if \(pendingPanelToggle\)[\s\S]*panel\.toggle\(\)/);
});

test("toolbar icons use per-tab state and a single-image fallback", async () => {
  const background = await read("src/background.js");
  assert.match(background, /visible: makeIcon\("active"\)/);
  assert.match(background, /active: makeIcon\("closed"\)/);
  assert.match(background, /passive: makeIcon\("passive"\)/);
  assert.match(background, /extensionApi\.runtime\.getURL\(`icons\/panel-\$\{state\}-\$\{size\}\.png`\)/);
  assert.match(background, /extensionApi\.runtime\.getURL\("icons\/panel-" \+/);
  assert.match(background, /action\.setIcon\(\{ tabId, path: ICONS\[state\] \}\)/);
  assert.ok(background.includes('"-16.png"'));
  assert.match(background, /const tabUrl = typeof tab\.url === "string" \? tab\.url : ""/);
  assert.match(background, /tabSupported\.delete\(tab\.id\)/);
  assert.match(background, /tabSupported\.set\(tab\.id, true\)/);
  assert.match(background, /extensionApi\.tabs\.get\(tab\.id\)/);
  assert.match(background, /toolbar icon update failed/);
});

test("release markers are derived from exact current-release metadata and survive panel close", async () => {
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.match(entry, /const isCurrentRelease = value => typeof value === "string" && value === BUILD_VERSION/);
  assert.match(entry, /module\.isNew = isCurrentRelease\(module\.introducedInVersion\)/);
  assert.match(entry, /setting\.isNew = module\.isNew \|\|/);
  assert.match(entry, /const handlePanelVisibility = visible => notifyToolbarState\(visible\)/);
  assert.doesNotMatch(entry, /clearImportBadges/);
  assert.match(panel, /setting\.isNew === true/);
  assert.match(panel, /diagnosticsLabel\.append\(newDot\)/);
  assert.ok(panel.includes('delete replacement["panel.importBadgePending"]'));
});

test("diagnostics are a collapsible Other section and produce a copyable 10-second report", async () => {
  const panel = await read("src/content/panel.js");
  const runtime = await read("src/shared/runtime.js");
  assert.match(panel, /makeOtherAccordion\("Performans ve senkronizasyon ölçümü", diagnosticsContent\)/);
  assert.match(panel, /10 sn ölçüm başlat/);
  assert.match(panel, /Raporu kopyala/);
  assert.match(panel, /YTMH-Diagnostics-v1/);
  assert.match(panel, /navigator\.clipboard\.writeText/);
  assert.match(runtime, /async function measure\(options = \{\}\)/);
  assert.match(runtime, /timerLags/);
  assert.match(runtime, /timerExpected = current \+ 100/);
  assert.match(runtime, /longest: longTaskEntries\.sort/);
  assert.match(runtime, /frameDeltas/);
  assert.match(runtime, /longTaskObserver/);
  assert.match(runtime, /cpuUsagePercent: null/);
  assert.match(runtime, /scope: "Yalnızca eklentinin izole content-script JavaScript dünyası\."/);
});

test("pinned-module persistence treats localized extension reload as invalidated context", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /eklenti güncellendi\|yeniden yüklendi\|panel iletişimini yeniden kurmak/i);
  assert.match(panel, /const snapshot = \[\.\.\.state\.pinned\]/);
  assert.match(panel, /Sabitleme değişikliği kaydedilemedi/);
  assert.match(panel, /if \(!isInvalidExtensionContext\(error\)\) console\.warn/);
});

test("development version and changelog are aligned", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  const log = await read("CHANGELOG.tr.md");
  assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-dev\.\d+)?$/);
  assert.ok(entry.includes(`BUILD_VERSION = "${pkg.version}"`));
  assert.ok(panel.includes(`version = "${pkg.version}"`));
  assert.ok(log.includes(`## ${pkg.version}`));
});


test("backup comparisons order development versions numerically and reject unknown metadata", async () => {
  const context = {};
  runInNewContext(await read("src/shared/runtime.js"), context);
  const { compareVersions } = context.YTMH;
  assert.equal(compareVersions("0.1.0-dev.9", "0.1.0-dev.10"), -1);
  assert.equal(compareVersions("0.1.0-dev.57", "0.1.0"), -1);
  assert.equal(compareVersions("0.2.0-dev.1", "0.1.0"), 1);
  assert.equal(compareVersions("0.1.0-dev.57", "0.1.0-dev.57"), 0);
  assert.equal(compareVersions(undefined, "0.1.0-dev.57"), null);
  assert.equal(compareVersions("unknown", "0.1.0-dev.57"), null);
});
