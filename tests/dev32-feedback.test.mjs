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
  assert.match(source, /imageElement\.setAttribute\("src", record\.originalImageAttribute \|\| record\.originalImage\)/);
});

test("Master Hub control descriptions are shown in the creator information area", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /creatorName\.textContent = "by Robot efem360"/);
  assert.match(source, /function showSettingInfo\(setting, module\)/);
  assert.match(source, /card\.addEventListener\("mouseenter", \(\) => showSettingInfo/);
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
  assert.match(subscriptions, /Abonelik listenizi görsel olarak yönetin/);
  assert.match(wallpaper, /Kişisel duvarkağıdını JPG, PNG veya WebP dosyasından seç/);
  assert.match(autoLike, /Beğeni eşiğini yüzde olarak belirle/);
});
