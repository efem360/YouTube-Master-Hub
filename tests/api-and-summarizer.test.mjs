import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const panel = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
const storage = await readFile(new URL("../src/shared/storage.js", import.meta.url), "utf8");
const summarizer = await readFile(new URL("../sources/efem360 YouTube Otomatik Özetleyici.js", import.meta.url), "utf8");
const entry = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
const chrome = JSON.parse(await readFile(new URL("../manifest.chrome.json", import.meta.url), "utf8"));
const firefox = JSON.parse(await readFile(new URL("../manifest.firefox.json", import.meta.url), "utf8"));

test("Diğer tab contains quick access and the shared API key control", () => {
  assert.match(panel, /aboutTab\.textContent = "Diğer"/);
  assert.match(panel, /Hızlı Erişim/);
  assert.match(panel, /Ortak API anahtarı/);
  assert.match(panel, /apiInput\.type = "password"/);
  assert.match(panel, /storage\.apiKey\.set\(value\)/);
  assert.match(panel, /storage\.apiKey\.clear\(\)/);
  assert.doesNotMatch(panel, /Panel kullanımı/);
});

test("API key access is centralized in extension storage", () => {
  assert.match(storage, /settings\.apiKey/);
  assert.match(storage, /apiKey: Object\.freeze\(\{ get: getApiKey, set: setApiKey, clear: clearApiKey \}\)/);
  assert.match(storage, /area\.remove\("settings\.apiKey"\)/);
});

test("Auto Summarizer source recognizes Turkish Ask and summary controls", () => {
  assert.match(summarizer, /Yapay zekaya sor/);
  assert.match(summarizer, /Soru sor/);
  assert.match(summarizer, /Videoyu özetle/);
  assert.match(summarizer, /lang\.startsWith\('tr'\)/);
  assert.match(summarizer, /labelTexts\(el\)\.some/);
  assert.doesNotMatch(summarizer, /isChipLike\(el\) && SUM_NORMS/);
});

test("Auto Summarizer remains unregistered until browser acceptance", () => {
  assert.doesNotMatch(entry, /createAutoSummarizerModule|createAutoSummaryModule/);
  for (const manifest of [chrome, firefox]) {
    assert.doesNotMatch(manifest.content_scripts.flatMap(item => item.js).join("\n"), /auto-summarizer|auto-summary/);
  }
});

test("Auto Summarizer source parses without executing it", () => {
  const source = summarizer.replace(/^\/\/ ==UserScript==[\s\S]*?^\/\/ ==\/UserScript==\s*/m, "");
  assert.doesNotThrow(() => new Function(source));
});
