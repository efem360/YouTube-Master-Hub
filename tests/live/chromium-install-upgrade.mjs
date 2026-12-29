// Native full Chrome for Testing, unpacked build loaded into isolated profiles.
// No real YouTube page/media/account traffic: navigation is fulfilled with a
// local original HTML fixture. The official 0.1.1 Chrome ZIP was not published
// on GitHub; reconstruct the exact extracted files from its source revision,
// including the original version changes, and verify the pinned file-tree hash.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const PRIOR_SOURCE_TREE = "8a85d826314024eba1aebbb84b1bc72887e8658bda7e116df7fb4e6e89e9f300";
const PRIOR_PACKAGE_TREE = "6bfc0a322b72c052971025962b4f3c8c73fef0e132e2c91340b102bdc002c7f0";
const PRIOR_VERSION = "0.1.1";
const fixtureURL = "https://www.youtube.com/";
const artifact = path.resolve("artifacts/native-chromium-install.json");
const prepareOnly = process.argv.includes("--prepare-only");
const priorSource = path.resolve(process.env.YTMH_PRIOR_SOURCE || ".prior-0.1.1");
const candidate = path.resolve(process.env.YTMH_CHROME_PACKAGE || "dist/chrome");
const work = await mkdtemp(path.join(os.tmpdir(), "ytmh-native-chromium-"));
const installedPath = path.join(work, "extension");
const report = {
  timestamp: new Date().toISOString(),
  commit: process.env.GITHUB_SHA || null,
  priorSourceRevision: PRIOR_SOURCE_TREE,
  priorPackageTree: null,
  priorVersion: PRIOR_VERSION,
  candidateVersion: null,
  candidatePackageTree: null,
  chromium: null,
  scope: "native unpacked extension, isolated profiles and local HTML fixture; not Chrome Web Store/CRX upgrade, live YouTube playback or account acceptance",
  results: [],
};
let context;

function record(status, scenario, details = {}) {
  report.results.push({ status, scenario, details });
  console.log(status, scenario, JSON.stringify(details));
}

async function fileTreeDigest(root) {
  async function list(dir) {
    const result = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) result.push(...await list(full));
      else if (entry.isFile()) result.push(full);
      else throw new Error("Unexpected nonregular package entry");
    }
    return result;
  }
  const files = (await list(root)).map(full => ({ full, relative: path.relative(root, full).split(path.sep).join("/") }));
  files.sort((a, b) => a.relative < b.relative ? -1 : a.relative > b.relative ? 1 : 0);
  const tree = createHash("sha256");
  for (const file of files) {
    tree.update(file.relative + "\0");
    tree.update(createHash("sha256").update(await readFile(file.full)).digest());
  }
  return { files: files.length, sha256: tree.digest("hex") };
}

async function replaceExactly(file, before, after) {
  const text = await readFile(file, "utf8");
  assert.equal(text.split(before).length, 2, "Unexpected historical source: " + path.basename(file));
  await writeFile(file, text.replace(before, after), "utf8");
}

async function buildPrevious() {
  // Only copy the historical inputs used to generate the Chrome package.
  // Neither checkout is modified. The output hash also checks every file name.
  const historical = path.join(work, "prior-source");
  await mkdir(path.join(historical, "scripts"), { recursive: true });
  for (const name of ["src", "icons", "package.json", "manifest.chrome.json", "THIRD-PARTY-NOTICES.md", "scripts/build.mjs"]) {
    await cp(path.join(priorSource, name), path.join(historical, name), { recursive: true });
  }
  await replaceExactly(path.join(historical, "package.json"), '"version": "0.1.0-dev.57"', '"version": "0.1.1"');
  await replaceExactly(path.join(historical, "src/content/entry.js"), 'const BUILD_VERSION = "0.1.0-dev.57";', 'const BUILD_VERSION = "0.1.1";');
  await replaceExactly(path.join(historical, "src/content/panel.js"), 'version = "0.1.0-dev.57"', 'version = "0.1.1"');
  execFileSync(process.execPath, ["scripts/build.mjs", "chrome"], { cwd: historical, stdio: "inherit" });
  const output = path.join(historical, "dist/chrome");
  const digest = await fileTreeDigest(output);
  assert.deepEqual(digest, { files: 109, sha256: PRIOR_PACKAGE_TREE }, "Prior package differs from the approved 0.1.1 extracted ZIP");
  report.priorPackageTree = digest;
  record("PASS", "approved prior package content", digest);
  return output;
}

async function manifest(directory) {
  return JSON.parse(await readFile(path.join(directory, "manifest.json"), "utf8"));
}

function assertNoPermissionExpansion(previous, next) {
  for (const key of ["permissions", "host_permissions", "optional_permissions", "optional_host_permissions"]) {
    assert.deepEqual(next[key], previous[key], key);
  }
  const scope = m => m.content_scripts.map(({ matches, world }) => ({ matches, world }));
  assert.deepEqual(scope(next), scope(previous), "content-script match/world");
}

const html = `<!doctype html><html><head><meta charset="utf-8"><title>YTMH controlled fixture</title></head>
<body><div id="page-manager"><ytd-rich-section-renderer id="mixed">
<ytd-post-renderer id="post">Local synthetic post</ytd-post-renderer>
<ytd-video-renderer id="video">Local synthetic normal card</ytd-video-renderer>
</ytd-rich-section-renderer></div></body></html>`;

async function waitFor(fn, predicate, timeout = 12000) {
  const end = Date.now() + timeout;
  let value;
  do {
    value = await fn();
    if (predicate(value)) return value;
    await new Promise(resolve => setTimeout(resolve, 100));
  } while (Date.now() < end);
  throw new Error("Timed out waiting for expected state: " + JSON.stringify(value));
}

async function replaceInstalled(directory) {
  await rm(installedPath, { recursive: true, force: true });
  await cp(directory, installedPath, { recursive: true });
}

async function launch(chromium, profile, expectedVersion, expectedId = null) {
  context = await chromium.launchPersistentContext(profile, {
    channel: "chromium",
    headless: true,
    viewport: { width: 1280, height: 800 },
    args: ["--disable-extensions-except=" + installedPath, "--load-extension=" + installedPath],
    timeout: 30000,
  });
  // Fulfill the matched origin without any connection to the real website.
  // Abort other page requests instead of allowing third-party traffic.
  await context.route("**/*", route => route.request().url() === fixtureURL
    ? route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html })
    : route.abort());
  const worker = await waitFor(
    () => context.serviceWorkers().find(w => w.url().startsWith("chrome-extension://")),
    Boolean, 15000);
  const native = await worker.evaluate(() => ({
    id: chrome.runtime.id,
    name: chrome.runtime.getManifest().name,
    version: chrome.runtime.getManifest().version,
  }));
  assert.equal(native.name, "YouTube Master Hub");
  assert.equal(native.version, expectedVersion);
  if (expectedId) assert.equal(native.id, expectedId, "Unpacked upgrade must keep its extension identity");
  const page = context.pages()[0] || await context.newPage();
  const session = await context.newCDPSession(page);
  const version = await session.send("Browser.getVersion");
  await session.detach();
  assert.match(version.product, /Chrome|Chromium/);
  report.chromium = version.product;
  return { page, worker, native };
}

const ids = ["hide-community-posts", "hide-feed-ads", "hide-shorts"];
const moduleKeys = ids.map(id => "module." + id + ".enabled");
const keys = [...moduleKeys, "panel.pinnedModules", "panel.position", "panel.active"];
const seed = {
  [moduleKeys[0]]: true,
  [moduleKeys[1]]: false,
  [moduleKeys[2]]: false,
  "panel.pinnedModules": ["hide-community-posts"],
  "panel.position": { left: 100, top: 90 },
  "panel.active": true,
};

const readPreferences = run => run.worker.evaluate(keys => chrome.storage.local.get(keys), keys);
const setPreferences = (run, values) => run.worker.evaluate(values => chrome.storage.local.set(values), values);

async function panel(run) {
  await run.page.bringToFront();
  const tabId = await run.worker.evaluate(async () => (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0]?.id);
  assert.ok(Number.isInteger(tabId));
  const state = () => run.worker.evaluate(id => chrome.tabs.sendMessage(id, { type: "YTMH_GET_PANEL_STATE" }).catch(() => null), tabId);
  assert.equal((await waitFor(state, value => value?.ready === true)).active, true);
  return state;
}

async function openFixture(run, hidden, adDefault) {
  const response = await run.page.goto(fixtureURL, { waitUntil: "domcontentloaded", timeout: 15000 });
  assert.equal(response.status(), 200);
  assert.equal(await run.page.title(), "YTMH controlled fixture");
  await run.page.locator("#ytmh-panel-host").waitFor({ state: "attached", timeout: 15000 });
  const state = await panel(run);
  assert.equal((await state()).visible, false);
  // Exercise the actual user's documented panel shortcut, without relying on
  // shadow-root internals. Browser action state is queried from the extension.
  await run.page.keyboard.press("Control+Alt+KeyY");
  await waitFor(state, value => value?.visible === true);
  await run.page.keyboard.press("Control+Alt+KeyY");
  await waitFor(state, value => value?.visible === false);
  const dom = await run.page.evaluate(() => ({
    panel: !!document.querySelector("#ytmh-panel-host"),
    post: getComputedStyle(document.querySelector("#post")).display,
    normal: getComputedStyle(document.querySelector("#video")).display,
    communityStyle: !!document.querySelector("#ytmh-hide-community-posts-style"),
    shortsStyle: !!document.querySelector("#ytmh-hide-shorts-style"),
  }));
  assert.equal(dom.panel, true);
  assert.notEqual(dom.normal, "none");
  assert.equal(dom.post === "none", hidden);
  assert.equal(dom.communityStyle, hidden);
  assert.equal(dom.shortsStyle, false);
  const storage = await readPreferences(run);
  assert.equal(storage[moduleKeys[1]], adDefault);
  return { dom, storage };
}

function assertSeed(storage, hidden = true) {
  for (const [key, expected] of Object.entries({ ...seed, [moduleKeys[0]]: hidden })) {
    assert.deepEqual(storage[key], expected, key);
  }
}

function assertDefaults(storage) {
  assert.notEqual(storage[moduleKeys[0]], true);
  assert.equal(storage[moduleKeys[1]], true);
  assert.notEqual(storage[moduleKeys[2]], true);
  assert.deepEqual(storage["panel.pinnedModules"] || [], []);
}

async function closeContext() {
  if (!context) return;
  const current = context;
  context = undefined;
  await current.close();
}

try {
  const previous = await buildPrevious();
  const oldManifest = await manifest(previous);
  const nextManifest = await manifest(candidate);
  assert.equal(oldManifest.version, PRIOR_VERSION);
  assert.match(nextManifest.version, /^\d+\.\d+\.\d+$/);
  const compare = (a, b) => {
    const x = a.split(".").map(Number), y = b.split(".").map(Number);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
    return false;
  };
  assert.ok(compare(nextManifest.version, oldManifest.version), "Candidate must have a newer numeric manifest version");
  assertNoPermissionExpansion(oldManifest, nextManifest);
  report.candidateVersion = nextManifest.version;
  report.candidatePackageTree = await fileTreeDigest(candidate);
  record("PASS", "candidate manifest version and unchanged permission declarations", {
    version: nextManifest.version, permissions: nextManifest.permissions, hostPermissions: nextManifest.host_permissions,
    packageTree: report.candidatePackageTree,
  });

  if (prepareOnly) {
    record("NOT_RUN", "native browser scenarios", { reason: "prepare-only package verification; no browser verdict" });
  } else {
    const { chromium } = await import("playwright");
    const upgradeProfile = path.join(work, "upgrade-profile");
    await replaceInstalled(previous);
    let run = await launch(chromium, upgradeProfile, PRIOR_VERSION);
    const oldId = run.native.id;
    const oldClean = await openFixture(run, false, true);
    assertDefaults(oldClean.storage);
    record("PASS", "0.1.1 actual native install, panel and defaults", { ...run.native, ...oldClean });
    await setPreferences(run, seed);
    // Read actual persistent browser storage, not an in-page substitute.
    const oldSeeded = await openFixture(run, true, false);
    assertSeed(oldSeeded.storage);
    record("PASS", "0.1.1 actual storage preferences after reload", oldSeeded);
    await closeContext();

    await replaceInstalled(candidate);
    run = await launch(chromium, upgradeProfile, nextManifest.version, oldId);
    const upgraded = await openFixture(run, true, false);
    assertSeed(upgraded.storage);
    record("PASS", "same native extension ID/profile after newer package upgrade", { ...run.native, ...upgraded });
    await setPreferences(run, { [moduleKeys[0]]: false });
    const off = await openFixture(run, false, false);
    assertSeed(off.storage, false);
    record("PASS", "upgraded module can be switched off and cleanup persists", off);
    await closeContext();

    const cleanProfile = path.join(work, "clean-profile");
    run = await launch(chromium, cleanProfile, nextManifest.version, oldId);
    const clean = await openFixture(run, false, true);
    assertDefaults(clean.storage);
    record("PASS", "new candidate clean native profile and defaults", { ...run.native, ...clean });
    await setPreferences(run, { [moduleKeys[0]]: true });
    const on = await openFixture(run, true, true);
    record("PASS", "clean candidate module enabled", on);
    await setPreferences(run, { [moduleKeys[0]]: false });
    const restored = await openFixture(run, false, true);
    assertDefaults(restored.storage);
    record("PASS", "clean candidate module disabled and restored", restored);
    await closeContext();
  }
} catch (error) {
  record("FAIL", "native install/upgrade gate", { reason: String(error?.message || error).slice(0, 500) });
  process.exitCode = 1;
} finally {
  await closeContext().catch(() => {});
  await mkdir(path.dirname(artifact), { recursive: true });
  await writeFile(artifact, JSON.stringify(report, null, 2) + "\n", "utf8");
  await rm(work, { recursive: true, force: true });
}
