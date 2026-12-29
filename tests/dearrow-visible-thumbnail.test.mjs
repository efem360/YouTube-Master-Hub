import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const start = source.indexOf("    function findCardImage(");
const end = source.indexOf("    function findCardTitle(", start);

test("DeArrow excludes every blurred thumbnail subtree and nested card ownership before selecting the visible cover", () => {
  const parent = {}, card = {}, nested = {};
  function image(owner, blurClass) {
    return { closest(selector) {
      if (selector === "card") return owner;
      // closest() represents the matching ancestor, not just the img parent.
      return blurClass && selector.includes("." + blurClass) ? parent : null;
    } };
  }
  const camel = image(card, "ytThumbnailViewModelBlurredImage");
  const kebab = image(card, "yt-thumbnail-view-model__blurred-image");
  const playlistBlur = image(card, "blurred-image");
  const unrelated = image(nested);
  const visible = image(card);
  let candidates = [camel, kebab, playlistBlur, unrelated, visible];
  card.matches = () => false;
  card.querySelectorAll = () => candidates;
  const context = { CARD_SELECTOR: "card", IMAGE_SELECTOR: "img" };
  vm.runInNewContext(source.slice(start, end) + "\nthis.find = findCardImage;", context);
  assert.equal(context.find(card), visible);
  candidates = [camel, kebab, playlistBlur, unrelated];
  assert.equal(context.find(card), null, "never use a blurred or foreign image when the real cover has not hydrated");
  candidates = [visible];
  assert.equal(context.find(card), visible, "ordinary single-image cards continue to work");
});


test("DeArrow prefers the rendered unclassified sibling without excluding offscreen lazy covers",()=>{
  const card={matches:()=>false};let geometryReads=0,styleReads=0;
  function image({hidden=false,width=160,height=90,visibility='visible',top=5000}={}){
    return {visibility,closest(selector){if(selector==='card')return card;if(selector==='[hidden]'&&hidden)return this;return null;},getBoundingClientRect(){geometryReads++;return {width,height,top}}};
  }
  const retired=image({hidden:true,width:0,height:0}),cssHidden=image({width:0,height:0}),invisible=image({visibility:'hidden'}),visible=image(),lazy=image({width:0,height:0});let candidates=[retired,cssHidden,invisible,visible];card.querySelectorAll=()=>candidates;
  const context={CARD_SELECTOR:'card',IMAGE_SELECTOR:'img',getComputedStyle(i){styleReads++;return {visibility:i.visibility}}};
  vm.runInNewContext(source.slice(start,end)+'\nthis.find=findCardImage;',context);
  assert.equal(context.find(card),visible,'actual layout cover may be far outside viewport');
  candidates=[retired,lazy];assert.equal(context.find(card),lazy,'prefer non-hidden native lazy candidate while geometry has not hydrated');
  candidates=[lazy];geometryReads=styleReads=0;assert.equal(context.find(card),lazy);assert.equal(geometryReads,0);assert.equal(styleReads,0);
});
