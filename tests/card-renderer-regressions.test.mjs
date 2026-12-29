import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = file => readFile(new URL("../src/modules/" + file, import.meta.url), "utf8");

test("member badge visibility ignores the hidden card itself but checks its internal wrappers", async () => {
  const source = await read("hide-members-only.js");
  const helper = source.slice(source.indexOf("    function badgeVisible("), source.indexOf("    function visibleBadgeText("));
  const card = { display: "none" };
  const wrapper = { display: "none", parentElement: card };
  const badge = { display: "inline", parentElement: wrapper };
  const scope = { getComputedStyle: node => ({ display: node.display, visibility: node.visibility || "visible" }) };
  vm.runInNewContext(helper + "\nthis.badgeVisible=badgeVisible;", scope);
  assert.equal(scope.badgeVisible(badge, card, new Map()), false);
  wrapper.display = "block";
  assert.equal(scope.badgeVisible(badge, card, new Map()), true);
  wrapper.hidden = true;
  assert.equal(scope.badgeVisible(badge, card, new Map()), false);
  wrapper.hidden = false;
  wrapper.visibility = "hidden";
  assert.equal(scope.badgeVisible(badge, card, new Map()), false);
  assert.match(source, /attributeFilter: \[[^\]]*"style"/);
});
test("Shorts stylesheet does not hide a whole mixed section because of one Shorts link", async () => {
  const source = await read("hide-shorts.js");
  const style = { remove() { this.removed = true; } };
  const context = { globalThis: { YTMH: {} }, document: { createElement: () => style, head: { append() {} } } };
  vm.runInNewContext(source, context);
  const module = context.globalThis.YTMH.createHideShortsModule();
  module.start();
  assert.ok(style.textContent.includes('ytd-playlist-video-renderer:has(a[href^="/shorts/"])'));
  assert.ok(style.textContent.includes('ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])'));
  assert.ok(!style.textContent.includes('ytd-rich-section-renderer:has(a[href^="/shorts/"])'));
  module.stop(); assert.equal(style.removed, true);
});
test("DeArrow prefers a nested clickable title, covers direct desktop Shorts and watches native title updates", async () => {
  const source = await read("dearrow.js");
  const helper = source.slice(source.indexOf("    function findCardTitle("), source.indexOf("    function getCardVideoId("));
  const scope = { TITLE_SELECTOR: "h3,a" };
  vm.runInNewContext(helper + "\nthis.findCardTitle=findCardTitle;", scope);
  const ancestor = {}, anchor = {};
  const card = { matches: () => false, querySelector: selector => selector === scope.TITLE_SELECTOR ? ancestor : anchor };
  assert.equal(scope.findCardTitle(card), anchor);
  assert.match(source, /"yt-shorts-lockup-view-model",/);
  assert.match(source, /title\.textContent !== item\.record\.customTitle/);
  assert.match(source, /characterData: true/);
  assert.match(source, /currentTitle !== previousTitle\.customTitle/);
});
