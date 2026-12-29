import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("development identifiers are consistent without using unsupported Firefox manifest metadata", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const chrome = JSON.parse(await read("manifest.chrome.json"));
  const firefox = JSON.parse(await read("manifest.firefox.json"));
  const base = pkg.version.split("-")[0];
  assert.equal(chrome.version, base);
  assert.equal(firefox.version, base);
  if (pkg.version !== base) assert.equal(chrome.version_name, pkg.version);
  else if (chrome.version_name !== undefined) assert.equal(chrome.version_name, pkg.version);
  assert.equal(firefox.version_name, undefined);
  assert.ok((await read("src/content/entry.js")).includes(`const BUILD_VERSION = "${pkg.version}";`));
  assert.ok((await read("src/content/panel.js")).includes(`version = "${pkg.version}"`));
  for (const log of ["CHANGELOG.md", "CHANGELOG.tr.md"]) {
    assert.ok((await read(log)).includes(`## ${pkg.version}`));
  }
});
