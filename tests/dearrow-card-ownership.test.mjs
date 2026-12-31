import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");

test("DeArrow scopes each recognized card to its own nearest title/image/link owner",()=>{
  const outer={},inner={};
  const nested={closest:()=>inner},own={closest:()=>outer};
  outer.querySelector=()=>nested;outer.querySelectorAll=()=>[nested,own];
  inner.querySelector=()=>nested;inner.querySelectorAll=()=>[nested];
  const context={CARD_SELECTOR:"fixture-card"};
  vm.runInNewContext(source.slice(source.indexOf("    function queryOwned("),source.indexOf("    function findCardTitle("))+"\nthis.queryOwned=queryOwned;",context);
  assert.equal(context.queryOwned(outer,"title"),own);
  assert.equal(context.queryOwned(inner,"title"),nested);
  outer.querySelectorAll=()=>[nested];
  assert.equal(context.queryOwned(outer,"title"),null,"outer wrapper cannot take ownership of nested card");
});

function restorationFixture(){
  const card={isConnected:false},title={isConnected:false,textContent:"community",dataset:{ytmhDeArrowApplied:"aaaaaaaaaaa",ytmhDeArrowOriginal:"native"}};
  const image={isConnected:false,attributes:{src:"blob:owned"},dataset:{ytmhDeArrowApplied:"aaaaaaaaaaa",ytmhDeArrowOriginal:"native-image",ytmhDeArrowRequest:"request"},getAttribute(key){return this.attributes[key]??null},setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k]}};
  const record={videoId:"aaaaaaaaaaa",originalTitle:"native",customTitle:"community",originalImage:"native-image",originalImageAttribute:"native-image",originalSrcset:"native-srcset",customImage:"https://example.invalid/?time=3",customObjectUrl:"blob:owned",pendingObjectUrl:"",fallbackImageUrl:"",thumbnailRequestId:1,button:{remove(){this.removed=true}}};
  const item={card,titleElement:title,imageElement:image,record};
  const tracked=new Set([item]),trackedByCard=new WeakMap([[card,item]]),cardRequests=new WeakMap([[card,{}]]);
  const revoked=[];
  const context={tracked,trackedByCard,cardRequests,URL:{revokeObjectURL:val=>revoked.push(val)},Node:{ELEMENT_NODE:1},collectCards:node=>node.cards||[],findCardImage:()=>image};
  const restoreImage=source.slice(source.indexOf("    function restoreOriginalThumbnail("),source.indexOf("    function thumbnailIsCurrent("));
  const reconcile=source.slice(source.indexOf("    function reconcileCopiedCardThumbnail("),source.indexOf("    function addOriginalToggle("));
  const restore=source.slice(source.indexOf("    function restoreOwnedTitle("),source.indexOf("    function restoreAll("));
  const cleanup=source.slice(source.indexOf("    function cleanupRemovedCards("),source.indexOf("    function attachObserver("));
  vm.runInNewContext(restoreImage+reconcile+restore+cleanup+"\nthis.api={restoreCard,cleanupRemovedCards};",context);
  const node={nodeType:1,cards:[card],matches:()=>false,querySelectorAll:()=>[]};
  return {card,title,image,record,item,tracked,trackedByCard,cardRequests,revoked,node,api:context.api};
}

test("DeArrow removes detached card records and restores native title/image before virtual-list reuse",()=>{
  const f=restorationFixture();
  f.api.cleanupRemovedCards(f.node);
  assert.equal(f.tracked.size,0);assert.equal(f.trackedByCard.has(f.card),false);assert.equal(f.cardRequests.has(f.card),false);
  assert.equal(f.title.textContent,"native");assert.deepEqual(f.title.dataset,{});
  assert.equal(f.image.attributes.src,"native-image");assert.equal(f.image.attributes.srcset,"native-srcset");assert.deepEqual(f.image.dataset,{});
  assert.deepEqual(f.revoked,["blob:owned"]);assert.equal(f.record.button.removed,true);
});

test("DeArrow preserves same-batch connected moves and a later native image URL",()=>{
  const f=restorationFixture();f.card.isConnected=true;
  f.api.cleanupRemovedCards(f.node);
  assert.equal(f.tracked.size,1);assert.equal(f.cardRequests.has(f.card),true);
  f.image.attributes.src="new-native";f.image.attributes.srcset="new-native-set";
  f.api.restoreCard(f.item);
  assert.equal(f.image.attributes.src,"new-native");assert.equal(f.image.attributes.srcset,"new-native-set");
  assert.equal(f.tracked.size,0);
});
