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
  assert.ok(style.textContent.includes('ytd-playlist-video-renderer:has(:is('));
  assert.ok(style.textContent.includes('a.yt-lockup-view-model__content-image'));
  assert.ok(style.textContent.includes('a[href^="/shorts/"],a[href^="https://www.youtube.com/shorts/"]'));
  assert.ok(style.textContent.includes('a[href^="/watch?"]'));
  assert.ok(style.textContent.includes('yt-lockup-view-model:not(:has(:is('));
  assert.ok(style.textContent.includes(':not(:has(:is('));
  assert.ok(style.textContent.includes('a[href^="https://m.youtube.com/shorts/"]'));
  assert.ok(style.textContent.includes('a[href="https://www.youtube.com/shorts"]'));
  assert.ok(style.textContent.includes('a[href^="/shorts?"]'));
  assert.ok(!style.textContent.includes('href*="/shorts/"'));
  assert.ok(style.textContent.includes('ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])'));
  assert.ok(!style.textContent.includes('ytd-rich-section-renderer:has(a[href^="/shorts/"])'));
  module.stop(); assert.equal(style.removed, true);
});
test("DeArrow prefers a nested clickable title, covers direct desktop Shorts and watches native title updates", async () => {
  const source = await read("dearrow.js");
  const helper = source.slice(source.indexOf("    function findCardTitle("), source.indexOf("    function getCardVideoId("));
  const scope = { TITLE_SELECTOR: "h3,a", queryOwned: (card, selector) => card.querySelector(selector) };
  vm.runInNewContext(helper + "\nthis.findCardTitle=findCardTitle;", scope);
  const ancestor = {}, anchor = {};
  const card = { matches: () => false, querySelector: selector => selector === scope.TITLE_SELECTOR ? ancestor : anchor };
  assert.equal(scope.findCardTitle(card), anchor);
  assert.match(source, /"yt-shorts-lockup-view-model",/);
  assert.match(source, /text !== record\.customTitle/);
  assert.match(source, /characterData: true/);
  assert.match(source, /currentTitle !== previousTitle\.customTitle/);
});

test("DeArrow observes native watch-title updates and retains the latest original-view text", async () => {
  const source = await read("dearrow.js");
  const helper = source.slice(source.indexOf("    function onNativeThumbnailLoad("), source.indexOf("    function restoreCard("));
  const watchRoot = {};
  const title = { isConnected:true, textContent:"new native", dataset:{}, contains:node=>node===title };
  title.nodeType=1;
  title.closest=selector=>selector.includes("ytd-watch-metadata")?watchRoot:null;
  const record = { originalShown:false, originalTitle:"old native", customTitle:"community" };
  const item = { titleElement:title, record };
  const scheduled = [];
  let callback;
  const scope = {
    Node:{ELEMENT_NODE:1}, CARD_SELECTOR:"ytd-video-renderer", replaceThumbnails:false, observedRoot:null, observer:null, boundaryObserver:null, observedAncestors:[],
    document:{querySelector:()=>({addEventListener(){}})}, trackedByCard:new Map([[watchRoot,item]]),
    MutationObserver:class { constructor(fn){callback=fn;} observe(){} },
    scheduleNodes:nodes=>scheduled.push(...nodes)
  };
  vm.runInNewContext(helper + "\nthis.attachObserver=attachObserver;", scope);
  scope.attachObserver();
  callback([{type:"characterData",target:{nodeType:3,parentElement:title},addedNodes:[]}]);
  assert.equal(scheduled.pop(),watchRoot,"native edit of nested watch title is reprocessed");
  title.textContent="community";
  callback([{type:"characterData",target:{nodeType:3,parentElement:title},addedNodes:[]}]);
  assert.equal(scheduled.length,0,"own community title update must not cause reprocessing");
  record.originalShown=true;
  title.textContent="latest native";
  callback([{type:"characterData",target:{nodeType:3,parentElement:title},addedNodes:[]}]);
  assert.equal(record.originalTitle,"latest native");
  assert.equal(title.dataset.ytmhDeArrowOriginal,"latest native");
  assert.equal(scheduled.length,0,"original-view preference must not be reset");
  title.isConnected=false;
  callback([{type:"childList",target:title,addedNodes:[]}]);
  assert.equal(scheduled.pop(),watchRoot,"replaced renderer is rediscovered");
});

test("DeArrow scheduled watch root passes the current video id to targeted application", async () => {
  const source = await read("dearrow.js");
  const helper = source.slice(source.indexOf("    function scheduleNodes("),source.indexOf("    function removeSubmissionControls("));
  const watchRoot = { nodeType:1,isConnected:true,closest:()=>null };
  const requests=[];
  let frameCallback;
  const scope = {
    enabled:true, frame:null, pendingRoots:new Set(), Node:{ELEMENT_NODE:1},
    document:{querySelector:()=>watchRoot}, location:{href:"https://www.youtube.com/watch?v=aaaaaaaaaaa"},
    getVideoIdFromHref:()=>"aaaaaaaaaaa", CARD_SELECTOR:"ytd-video-renderer",
    requestAnimationFrame:fn=>{frameCallback=fn;return 1;}, collectCards:()=>[],
    applyToCard:async(card,id)=>requests.push([card,id])
  };
  vm.runInNewContext(helper+"\nthis.scheduleNodes=scheduleNodes;",scope);
  scope.scheduleNodes([watchRoot]);
  frameCallback();
  assert.equal(requests.length,1);
  assert.equal(requests[0][0],watchRoot);
  assert.equal(requests[0][1],"aaaaaaaaaaa");
});
