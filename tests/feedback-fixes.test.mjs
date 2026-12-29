import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

test("rainbow theme animates the visible player scrubber", async () => {
  const source = await read("src/modules/rainbow-theme.js");
  assert.match(source, /\.ytp-scrubber-button::before/);
  assert.match(source, /\.ytp-scrubber-button::after/);
  assert.match(source, /background-color:#ff3030;(?!\s*!important)/);
  assert.match(source, /animation:ytmh-rainbow-progress 10s linear infinite/);
  const reducedMotionRules = source.split("@media(prefers-reduced-motion:reduce)")[1] || "";
  assert.doesNotMatch(reducedMotionRules, /ytp-play-progress|ytp-scrubber-button/);
  new vm.Script(source);
});

test("Premium logo replaces and restores the original SVG", async () => {
  const source = await read("src/modules/youtube-logo-style.js");
  assert.match(source, /SVG_MARKUP/);
  assert.match(source, /svg\.replaceChildren/);
  assert.match(source, /original\.children/);
  assert.doesNotMatch(source, /ytd-logo::after/);
  assert.match(source, /viewBox", "0 0 101 20/);
  assert.match(source, /label: "YouTube Logo Değiştir"/);
  assert.match(source, /function getExtensionRuntime\(\)/);
  assert.match(source, /collectOpenShadowElements\(logo, "svg"\)/);
  assert.match(source, /data-ytmh-premium-logo/);
  new vm.Script(source);
});

test("viewer mode matches Studio label descendants and hides their row", async () => {
  const source = await read("src/modules/viewer-mode.js");
  assert.match(source, /ytd-guide-entry-renderer/);
  assert.match(source, /youtube studio/);
  assert.match(source, /ytd-compact-link-renderer,ytd-guide-entry-renderer/);
  assert.match(source, /hideOwned\(target\)/);
  assert.match(source, /element\.classList\.add\(hiddenClass\)/);
  assert.match(source, /data-ytmh-viewer-owned/);
  new vm.Script(source);
});

test("panel keyboard events are intercepted before YouTube and safely forwarded", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /handleKeydown: event =>/);
  assert.match(source, /shadow\.activeElement/);
  assert.match(source, /host\.addEventListener\(type, stopForwardedPanelKeys, false\)/);
  assert.match(source, /if \(!event\.isTrusted\) event\.stopPropagation\(\)/);
  assert.match(source, /apiPaste\.addEventListener\("click"/);
  assert.match(source, /navigator\.clipboard\?\.readText/);
  assert.match(source, /apiActions\.append\(apiSave, apiPaste, apiClear, apiReveal\)/);
  assert.match(source, /apiDescription\.hidden = true/);
  assert.match(source, /apiInfoButton\.addEventListener/);
  assert.match(source, /versionInfo\.textContent = "Sürüm " \+ version/);
  assert.match(source, /isInvalidExtensionContext/);
  const entry = await read("src/content/entry.js");
  assert.match(entry, /event\.composedPath\?\.\(\)\.some\(node => node\?\.id === "ytmh-panel-host"\)/);
  new vm.Script(source);
  new vm.Script(entry);
});

test("both browser manifests grant clipboard read for the explicit Paste button", async () => {
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.ok(manifest.permissions.includes("clipboardRead"), path);
  }
});

test("panel receives the complete development version", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-dev\.\d+)?$/);
  assert.ok(entry.includes(`"${pkg.version}"`));
  assert.ok(panel.includes(`version = "${pkg.version}"`));
});
