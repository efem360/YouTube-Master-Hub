import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
const chrome = JSON.parse(await readFile(new URL("../manifest.chrome.json", import.meta.url), "utf8"));
const firefox = JSON.parse(await readFile(new URL("../manifest.firefox.json", import.meta.url), "utf8"));

for (const [id, factory, file] of [
  ["premium-style-logo", "createPremiumStyleLogoModule", "src/modules/premium-style-logo.js"],
  ["rainbow-theme", "createRainbowThemeModule", "src/modules/rainbow-theme.js"]
]) {
  test(`${id} is registered for Chrome and Firefox`, async () => {
    assert.match(entry, new RegExp(factory));
    for (const manifest of [chrome, firefox]) {
      assert.ok(manifest.content_scripts[0].js.includes(file));
    }
    const source = await readFile(new URL("../" + file, import.meta.url), "utf8");
    assert.match(source, new RegExp(`id:"${id}"`));
    assert.match(source, /function start\(\)/);
    assert.match(source, /function stop\(\)/);
  });
}
