import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("SponsorBlock labels each segment category instead of calling every segment Sponsor", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /intro:\s*"Giriş"/);
  assert.match(source, /outro:\s*"Bitiş"/);
  assert.match(source, /function getCategoryLabel\(/);
  assert.match(source, /getCategoryLabel\(segment\.category, segment\.actionType\)/);
  assert.match(source, /Atlanacak bölüm:/);
  assert.match(source, /CATEGORY_ICONS/);
  assert.match(source, /categoryBadge\.textContent = \(CATEGORY_ICONS\[voteSegment\.category\]/);
});

test("DeArrow includes current home-feed cards and keeps original control inline", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.match(source, /"ytd-rich-grid-media"/);
  assert.match(source, /"a#video-title-link"/);
  assert.match(source, /titleLink\.insertAdjacentElement\("afterend", button\)/);
  assert.match(source, /originalImageAttribute/);
  assert.match(source, /const src = record\.originalImageAttribute;/);
  assert.match(source, /imageElement\.setAttribute\("src", src\)/);
  assert.match(source, /imageElement\.removeAttribute\("src"\)/);
});

test("dev34 keeps module controls compact and subscriptions visible", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /min-height:48px/);
  assert.ok(source.includes('expandedCategories: new Set()'));
  assert.match(source, /settingDescriptions/);
  assert.match(source, /categoryDescriptions/);
  assert.match(source, /Videonun sonundaki kapanış konuşması/);
  assert.match(source, /Abonelik Ayarları/);
  assert.match(source, /creator-avatar/);
  assert.doesNotMatch(source, /toggleInput\.click\(\)/);
});

test("SponsorBlock contribution form is inline, compact and rejects an end marker without a start", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.match(source, /style\.textContent \+=/);
  assert.match(source, /view\[data-view=submit\]\{display:block!important\}/);
  assert.match(source, /Önce Başlangıcı işaretle düğmesine bas/);
  assert.match(source, /const currentVideoId = getVideoId\(\)/);
});

test("DeArrow thumbnail cache requests can generate a feed thumbnail and contribution form is inline", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.ok(source.includes("generateNow: String(isCurrentWatchVideo)"));
  assert.match(source, /retryDelays = \[0, 1800, 4000, 8000, 14000\]/);
  assert.match(source, /container\.append\(panel\)/);
  assert.doesNotMatch(source, /container\.append\(launcher,panel\)/);
});

test("Master Hub control descriptions are shown in the creator information area", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /creatorName\.textContent = "by Robot efem360"/);
  assert.match(source, /function showSettingInfo\(setting, module\)/);
  assert.doesNotMatch(source, /addEventListener\("mouseenter"/);
  assert.doesNotMatch(source, /identityDescription\.textContent/);
  assert.match(source, /identityHelp/);
  assert.match(source, /module-control-tab/);
});

test("Requested module labels and descriptions are updated", async () => {
  const [hide, subscriptions, wallpaper, autoLike] = await Promise.all([
    read("src/modules/hide-comments.js"),
    read("src/modules/subscriptions-settings.js"),
    read("src/modules/custom-wallpaper.js"),
    read("src/modules/auto-like-at-progress.js")
  ]);
  assert.match(hide, /label:\s*"İzleme Alanı Gizle-Kaldır"/);
  assert.match(subscriptions, /Abone olduğun kanalların listesini yönetebilirsin/);
  assert.match(wallpaper, /Bilgisayarından bir görsel seç/);
  assert.match(autoLike, /Beğeni eşiğini yüzde olarak belirle/);
});
