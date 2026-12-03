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
