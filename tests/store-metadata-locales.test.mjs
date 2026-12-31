import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { CHROMIUM_STORE_LOCALES, FIREFOX_STORE_LOCALES, validateStoreMetadata } from "../scripts/store-metadata-locales.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const json = async file => JSON.parse(await readFile(file, "utf8"));
test("native storefront metadata enumerates all 55 supported Chromium locales and Firefox Khmer", async () => {
  assert.equal(CHROMIUM_STORE_LOCALES.length, 55);
  assert.equal(new Set(CHROMIUM_STORE_LOCALES).size, 55);
  assert.equal(FIREFOX_STORE_LOCALES.length, 56);
  assert.ok(CHROMIUM_STORE_LOCALES.includes("tr"));
  assert.ok(!CHROMIUM_STORE_LOCALES.includes("km"));
  assert.ok(FIREFOX_STORE_LOCALES.includes("km"));
  for (const name of ["chrome", "firefox"]) {
    const manifest = await json(path.join(root, "manifest." + name + ".json"));
    validateStoreMetadata(root, manifest, "source");
    assert.equal(manifest.default_locale, "tr");
  }
  const read = locale => json(path.join(root, "_locales", locale, "messages.json"));
  const canonical = await json(path.join(root, "docs", "metadata-short-descriptions.json"));
  assert.equal(canonical.source_sha256, "4c63b6228865ffa383f1a42fe30b92e826542a23f25e183b295a04968ec9af35");
  assert.deepEqual(Object.keys(canonical.locales).sort(), [...FIREFOX_STORE_LOCALES].sort());
  for (const locale of FIREFOX_STORE_LOCALES) {
    const catalog = await read(locale);
    assert.equal(catalog.extensionName.message, "YouTube Master Hub", locale);
    assert.equal(catalog.extensionDescription.message, canonical.locales[locale], locale);
    assert.ok(catalog.extensionDescription.message.length <= 132, locale);
    assert.doesNotMatch(catalog.extensionDescription.message, /\befem360\b|\bKemal\b|\bGülşen\b|\b20\d{2}\b|\b\d+\.\d+\.\d+\b/i, locale);
  }
  assert.match((await read("km")).extensionDescription.message, /[\u1780-\u17ff]/);
  const en = (await read("en")).extensionDescription.message;
  for (const locale of CHROMIUM_STORE_LOCALES.filter(code => !code.startsWith("en"))) {
    assert.notEqual((await read(locale)).extensionDescription.message, en, locale);
  }
});
test("both actual package builders retain localized catalogs, brand and development/native identity", async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), "ytmh-store-locales-"));
  try {
    for (const filename of ["package.json", "manifest.chrome.json", "manifest.firefox.json", "LICENSE", "THIRD-PARTY-NOTICES.md", "_locales"]) {
      await cp(path.join(root, filename), path.join(tmp, filename), {recursive: true});
    }
    await mkdir(path.join(tmp, "src")); await mkdir(path.join(tmp, "icons"));
    const version = (await json(path.join(root, "package.json"))).version;
    for (const target of ["chrome", "firefox"]) {
      execFileSync(process.execPath, [path.join(root, "scripts/build.mjs"), target], {cwd:tmp});
      const dir = path.join(tmp, "dist", target);
      const manifest = await json(path.join(dir, "manifest.json"));
      validateStoreMetadata(dir, manifest, target);
      assert.equal(manifest.version, version.split("-")[0]);
      assert.equal(manifest.version_name, target === "chrome" && version.includes("-") ? version : undefined);
      const source = await json(path.join(root, "manifest." + target + ".json"));
      assert.deepEqual(manifest.permissions, source.permissions);
      assert.deepEqual(manifest.host_permissions, source.host_permissions);
      assert.deepEqual(manifest.content_scripts, source.content_scripts);
      assert.deepEqual(manifest.browser_specific_settings, source.browser_specific_settings);
      const locales = target === "chrome" ? CHROMIUM_STORE_LOCALES : FIREFOX_STORE_LOCALES;
      for (const locale of locales) {
        const relative = path.join("_locales", locale, "messages.json");
        assert.deepEqual(await readFile(path.join(dir, relative)), await readFile(path.join(root, relative)));
      }
    }
  } finally { await rm(tmp, {recursive:true, force:true}); }
});
test("missing, unsupported and hardcoded locale metadata fails closed", async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), "ytmh-store-locales-invalid-"));
  try {
    await cp(path.join(root, "_locales"), path.join(tmp, "_locales"), {recursive:true});
    const manifest = await json(path.join(root, "manifest.chrome.json"));
    assert.throws(() => validateStoreMetadata(tmp, {...manifest,name:"YouTube Master Hub"}, "source"), /references/);
    assert.throws(() => validateStoreMetadata(tmp, manifest, "chrome"), /unsupported/);
    await rm(path.join(tmp, "_locales", "tr"), {recursive:true});
    assert.throws(() => validateStoreMetadata(tmp, manifest, "source"), /Missing/);
  } finally { await rm(tmp, {recursive:true,force:true}); }
});
