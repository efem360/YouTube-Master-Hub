import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");
test("DeArrow forced watch root applies the title without borrowing nested recommendation thumbnails",async()=>{
  const id="aaaaaaaaaaa", title={childNodes:[{textContent:"Native watch"}],get textContent(){return this.childNodes.map(n=>n.textContent).join("")},set textContent(value){this.childNodes=[{textContent:value}]},dataset:{},parentElement:{},matches:()=>false,querySelector:()=>null};
  const relatedImage={dataset:{},src:"native related"}, trackedByCard=new WeakMap(), tracked=new Set(),cardRequests=new WeakMap();
  let imageQueries=0, timestampCalls=0, toggles=0;
  const card={isConnected:true,matches:()=>false,querySelector(selector){
    if(selector.includes("#title h1"))return title;
    if(selector==="fixture-image"){imageQueries++;return relatedImage;}
    return null;
  },querySelectorAll:()=>[]};
  const context={YTMH:{},enabled:true,replaceThumbnails:true,replaceTitles:true,fallback:"random",
    IMAGE_SELECTOR:"fixture-image",trackedByCard,tracked,cardRequests,location:{href:"https://www.youtube.com/watch?v="+id},
    getVideoIdFromHref:()=>id,getCardVideoId:()=>id,
    fetchBranding:async()=>({titles:[{title:"Community watch",votes:1}],thumbnails:[{timestamp:99,votes:1}]}),
    getTimestamp:async()=>{timestampCalls++;return 99;},accepted:items=>items?.[0]??null,
    addOriginalToggle:()=>toggles++,setCommunityThumbnail:()=>{throw Error("related thumbnail must not be requested");}};
  vm.runInNewContext(source.slice(source.indexOf("  const watchTitleLayers"),source.indexOf("  const MESSAGE"))+source.slice(source.indexOf("    async function applyToCard("),source.indexOf("    function collectCards("))+"\nthis.apply=applyToCard;",context);
  await context.apply(card,id);
  assert.equal(title.textContent,"Community watch");
  assert.equal(toggles,1);
  assert.equal(imageQueries,0);
  assert.equal(timestampCalls,0);
  assert.deepEqual(relatedImage.dataset,{});
  assert.equal(relatedImage.src,"native related");
  assert.equal(trackedByCard.get(card).imageElement,null);
});
