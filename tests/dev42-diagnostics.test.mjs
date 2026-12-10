import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("toolbar distinguishes unsupported tabs and clears stale visibility on navigation", async () => {
  const source = await read("src/background.js");
  assert.match(source, /const tabSupported = new Map\(\)/);
  assert.match(source, /if \(tabSupported\.get\(tabId\) === false\) return "passive"/);
  assert.match(source, /tabSupported\.set\(tab\.id, isSupportedTabUrl\(tab\.url\)\)/);
  assert.match(source, /if \(changeInfo\?\.url \|\| changeInfo\?\.status === "complete"\) tabVisibility\.set\(tabId, false\)/);
  assert.match(source, /tabSupported\.delete\(tabId\)/);
  assert.match(source, /tabSupported\.set\(tab\.id, isSupportedTabUrl\(tab\.url\)\);\s*if \(!tabSupported\.get\(tab\.id\)\)/);
});

test("automatic version upgrades never activate imported-setting badges", async () => {
  const source = await read("src/content/entry.js");
  assert.doesNotMatch(source, /compareVersions\(BUILD_VERSION, settingsSourceVersion\) > 0/);
  assert.match(source, /panel\.importBadgeSource/);
  assert.match(source, /importBadgePending = importBadgePending && importBadgeSource/);
  assert.match(source, /changes\["diagnostics\.syncProbe"\]\?\.newValue/);
  assert.match(source, /diagnostics\.syncAck\." \+ diagnosticsTabToken/);
  assert.match(source, /manager\.syncExternalChanges\(changes\)\.then\(async \(\) => \{[\s\S]*diagnostics\.syncAck\./);
  assert.match(source, /setting\.isNew = importBadgePending === true &&\s*Boolean\(setting\.introducedInVersion\)/);
  assert.match(source, /setting\.isNew = importBadgePending &&\s*Boolean\(setting\.introducedInVersion\)/);
  assert.match(source, /module\.isNew = false/);
  assert.doesNotMatch(source, /setting\.isNew = importBadgePending(?: === true)? && \(module\.isNew/);
});

test("quick access, API key, backup and diagnostics controls belong only to the Other tab", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /about\.append\(shortcuts, identitySection, apiSection, backupSection, diagnosticsSection\)/);
  assert.match(source, /moduleView\.hidden = true; about\.hidden = false/);
  assert.match(source, /moduleView\.hidden = false; about\.hidden = true/);
  assert.match(source, /diagnosticsButton\.addEventListener\("click"/);
});

test("performance diagnostics expose observer, long-task and optional heap measurements without claiming CPU percentage", async () => {
  const runtime = await read("src/shared/runtime.js");
  const panel = await read("src/content/panel.js");
  assert.match(runtime, /class TrackedMutationObserver extends NativeMutationObserver/);
  assert.match(runtime, /activeObservers\.size/);
  assert.match(runtime, /supported\.includes\("longtask"\)/);
  assert.match(runtime, /usedJSHeapSize/);
  assert.match(panel, /Ana iş parçacığı uzun görev oranı: .*CPU yüzdesi değildir/);
  assert.match(panel, /Sekmeler arası ayar senkronizasyonu/);
  assert.match(panel, /diagnostics\.syncAck\./);
});

test("development version and changelog are aligned", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const log = await read("CHANGELOG.tr.md");
  assert.equal(pkg.version, "0.1.0-dev.42");
  assert.match(entry, /BUILD_VERSION = "0\.1\.0-dev\.42"/);
  assert.match(log, /^## 0\.1\.0-dev\.42/m);
});
