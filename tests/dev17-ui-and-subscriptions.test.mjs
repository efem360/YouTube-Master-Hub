import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("dev.17 subscription settings is registered and packaged for both browsers", async () => {
  const entry = await read("src/content/entry.js");
  assert.match(entry, /createSubscriptionsSettingsModule/);
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(file));
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/subscriptions-settings.js"));
  }
  const source = await read("src/modules/subscriptions-settings.js");
  for (const feature of ["Tümünü Tara", "Durdur", "TXT İndir", "Abonelikler sayfasını aç", "subscriptions.records", "ytmh-subscriptions-state"]) {
    assert.ok(source.includes(feature), feature);
  }
  new vm.Script(source);
});

test("subscription consumers require enabled settings and a completed list", async () => {
  for (const file of ["src/modules/subscribed-channel-highlighter.js", "src/modules/subscriptions-only-feed.js"]) {
    const source = await read(file);
    assert.match(source, /requiresModule: "subscriptions-settings"/);
    assert.match(source, /YTMH_SUBSCRIPTIONS_READY === true/);
    new vm.Script(source);
  }
  const manager = await read("src/shared/module-manager.js");
  assert.match(manager, /YTMH_PREREQUISITE_REQUIRED/);
  assert.match(manager, /dependent\.requiresModule === id/);
  const panel = await read("src/content/panel.js");
  assert.match(panel, /module\.id === "subscriptions-settings" && module\.enabled !== true/);
  assert.match(panel, /setPrerequisiteState/);
  assert.match(panel, /globalThis\.YTMH_SUBSCRIPTIONS_READY === true/);
});

test("dev.17 UI labels and cleanup selectors are present", async () => {
  const compact = await read("src/modules/compact-watch-layout.js");
  assert.match(compact, /Küçük Kenar Önerilenler/);
  const comments = await read("src/modules/comments-side.js");
  assert.match(comments, /overflow-y: auto/);
  assert.match(comments, /overscroll-behavior: contain/);
  assert.match(comments, /Video, Yorumlar, Öneriler Konumunu Değiştir/);
  const ads = await read("src/modules/hide-feed-ads.js");
  assert.match(ads, /ytd-statement-banner-renderer/);
  assert.match(ads, /yt-mealbar-promo-renderer/);
  assert.match(ads, /classList\.contains\("ad-showing"\)/);
  assert.match(ads, /location\.pathname === "\/watch"/);
  assert.match(ads, /if \(!active\) return/);
  const shorts = await read("src/modules/hide-shorts.js");
  assert.match(shorts, /ytd-guide-entry-renderer:has\(a#endpoint\[title="Shorts"\]\)/);
});
