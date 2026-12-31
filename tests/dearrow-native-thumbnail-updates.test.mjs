import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");
const helpers=source.slice(source.indexOf("    function restoreOriginalThumbnail("),source.indexOf("    function updateOriginalToggle("));
function fixture(){
  const image={isConnected:true,naturalWidth:160,naturalHeight:90,attributes:{src:"native-low",srcset:"native-high 2x"},dataset:{ytmhDeArrowApplied:"aaaaaaaaaaa",ytmhDeArrowFallback:""},listeners:new Map(),
    get src(){return this.attributes.src},
    set src(v){this.attributes.src=v;},
    getAttribute(k){return this.attributes[k]??null},setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k]},
    addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn);},
    removeEventListener(type,fn){this.listeners.get(type)?.delete(fn);},
    fire(type){for(const fn of [...this.listeners.get(type)||[]])fn();}
  };
  const card={isConnected:true,id:"aaaaaaaaaaa"},record={card,videoId:card.id,forcedId:"",originalImage:"native-high",originalImageAttribute:"native-low",originalSrcset:"native-high 2x",customObjectUrl:"blob:old",pendingObjectUrl:"",fallbackImageUrl:"",thumbnailRequestId:0,customImage:"https://example.invalid/?time=3"};
  const trackedByCard=new Map([[card,{imageElement:image,record}]]),revoked=[],requests=[];
  let sequence=0;
  const URLMock=class extends URL{static createObjectURL(){return "blob:new"+ ++sequence;}static revokeObjectURL(url){revoked.push(url);}};
  const context={enabled:true,trackedByCard,getCardVideoId:()=>card.id,getVideoIdFromHref:()=>card.id,location:{href:"https://example.invalid/watch?v=aaaaaaaaaaa"},getRuntime:()=>({sendMessage:message=>new Promise(resolve=>requests.push({message,resolve}))}),URL:URLMock,AbortController,Blob,Uint8Array,atob,console,setTimeout:(fn,ms)=>{if(ms!==10000)queueMicrotask(fn);return 1;},clearTimeout};
  vm.runInNewContext(helpers+"\nthis.api={rememberNativeThumbnail,restoreOriginalThumbnail,clearThumbnailMarkers,setCommunityThumbnail};",context);
  return {image,record,context,requests,revoked,api:context.api,respond:r=>r.resolve({ok:true,status:200,contentType:"image/png",timestamp:3,base64:"AA=="})};
}
test("DeArrow retains resolved native original until a different native src is observed",()=>{
  const f=fixture();
  f.api.rememberNativeThumbnail(f.image,f.record);
  assert.equal(f.record.originalImage,"native-high","unchanged low-res raw src must not override resolved native image");
  f.image.src="native-new";f.image.attributes.srcset="native-new 2x";f.api.rememberNativeThumbnail(f.image,f.record);
  assert.equal(f.record.originalImage,"native-new");assert.equal(f.record.originalSrcset,"native-new 2x");
  f.image.src="blob:old";f.image.removeAttribute("srcset");
  assert.equal(f.api.rememberNativeThumbnail(f.image,f.record),false);
  f.api.restoreOriginalThumbnail(f.image,f.record);
  assert.equal(f.image.src,"native-new");assert.equal(f.image.attributes.srcset,"native-new 2x");
});
test("DeArrow remembers native srcset-only changes without recording the owned blob",()=>{
  const f=fixture();f.image.src="blob:old";f.image.attributes.srcset="new-responsive 2x";
  assert.equal(f.api.rememberNativeThumbnail(f.image,f.record),true);
  assert.equal(f.record.originalImage,"native-high");assert.equal(f.record.originalSrcset,"new-responsive 2x");
  f.api.restoreOriginalThumbnail(f.image,f.record);
  assert.equal(f.image.src,"native-low");assert.equal(f.image.attributes.srcset,"new-responsive 2x");
  f.api.clearThumbnailMarkers(f.image);assert.deepEqual(f.image.dataset,{});
});
test("DeArrow failed image decode restores native source during backoff and never stores a revoked blob",async()=>{
  const f=fixture();f.record.customObjectUrl="";const pending=f.api.setCommunityThumbnail(f.image,f.record);
  f.respond(f.requests[0]);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.image.src,"blob:new1");f.image.fire("error");
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.image.src,"native-low");assert.ok(f.revoked.includes("blob:new1"));assert.equal(f.record.originalImage,"native-high");
  assert.equal(f.requests.length,2);f.respond(f.requests[1]);await new Promise(resolve=>setImmediate(resolve));f.image.fire("load");await pending;
  assert.equal(f.image.src,"blob:new2");f.api.restoreOriginalThumbnail(f.image,f.record);
  assert.equal(f.image.src,"native-low");assert.equal(f.image.attributes.srcset,"native-high 2x");
});


test("DeArrow restores exact raw responsive src and distinguishes absent from empty attributes",()=>{
  for (const raw of ["native-low", null, ""]) {
    const f=fixture();f.record.originalImageAttribute=raw;
    f.image.src="blob:old";f.image.removeAttribute("srcset");
    f.api.restoreOriginalThumbnail(f.image,f.record);
    assert.equal(f.image.getAttribute("src"),raw);
    assert.equal(f.image.getAttribute("srcset"),"native-high 2x");
    assert.equal(f.record.originalImage,"native-high");
    assert.equal(f.record.originalImageAttribute,raw);
  }
});
test("DeArrow records native removal or empty responsive attrs without adopting the old blob",()=>{
  const f=fixture();f.image.currentSrc="blob:old";f.image.removeAttribute("src");
  f.image.setAttribute("srcset","");f.api.rememberNativeThumbnail(f.image,f.record);
  assert.equal(f.record.originalImage,"native-high");assert.equal(f.record.originalImageAttribute,null);
  assert.equal(f.record.originalSrcset,"");f.image.src="blob:old";
  f.api.restoreOriginalThumbnail(f.image,f.record);
  assert.equal(f.image.getAttribute("src"),null);assert.equal(f.image.getAttribute("srcset"),"");
});
