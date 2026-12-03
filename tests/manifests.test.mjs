import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
  test(`${file} is a valid Manifest V3 document`, async () => {
    const manifest = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    assert.equal(manifest.manifest_version, 3);
    assert.ok(manifest.content_scripts.length > 0);
    assert.ok(manifest.permissions.includes("storage"));
    assert.ok(!(manifest.host_permissions ?? []).includes("<all_urls>"));
  });
}

test("Firefox manifest declares an extension ID and no-data collection state", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.firefox.json", import.meta.url), "utf8"));
  assert.ok(manifest.browser_specific_settings.gecko.id);
  assert.deepEqual(manifest.browser_specific_settings.gecko.data_collection_permissions.required, ["none"]);
});

test("subscription modules are included in both browser manifests", async () => {
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), "utf8"));
    assert.ok(
      manifest.content_scripts.some(script => script.js.includes("src/modules/subscribed-channel-highlighter.js") && script.js.includes("src/modules/subscriptions-only-feed.js")),
      `${file} must load the subscribed-channel module`
    );
  }
});

test("subscription highlighter uses extension storage and has a cleanup lifecycle", async () => {
  const source = await readFile(new URL("../src/modules/subscribed-channel-highlighter.js", import.meta.url), "utf8");
  assert.match(source, /storage\.get\(STORAGE_KEY/);
  assert.match(source, /storage\.set\(STORAGE_KEY/);
  assert.match(source, /async function stop\(\)/);
  assert.match(source, /observer\?\.disconnect\(\)/);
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
