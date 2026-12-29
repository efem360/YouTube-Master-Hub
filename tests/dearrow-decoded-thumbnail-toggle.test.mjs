import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");
const helpers=source.slice(source.indexOf("    function restoreOriginalThumbnail("),source.indexOf("    function updateOriginalToggle("));

function fixture(){
  const requests=[],revoked=[],listeners=new Map();
  let sequence=0,rendered="native",failNext=false;
  const image={isConnected:true,complete:true,naturalWidth:160,naturalHeight:90,attributes:{src:"native"},dataset:{},
    get src(){return this.attributes.src;},get currentSrc(){return rendered;},
    set src(value){this.attributes.src=value;this.complete=false;queueMicrotask(()=>{
      if(failNext){failNext=false;this.complete=true;this.fire("error");return;}
      rendered=value;this.complete=true;this.fire("load");
    });},
    getAttribute(key){return this.attributes[key]??null;},setAttribute(k,v){this.attributes[k]=v;if(k==="src")rendered=v;},removeAttribute(k){delete this.attributes[k];},
    addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);},
    removeEventListener(type,fn){listeners.get(type)?.delete(fn);},
    fire(type){for(const fn of [...listeners.get(type)||[]])fn();}
  };
  const card={isConnected:true,id:"aaaaaaaaaaa"},record={card,videoId:card.id,forcedId:"",originalImage:"native",originalImageAttribute:"native",originalSrcset:"",customImage:"https://example.invalid/?time=3",customObjectUrl:"",pendingObjectUrl:"",fallbackImageUrl:"",fallbackDecoded:false,originalShown:false,thumbnailRequestId:0};
  const trackedByCard=new Map([[card,{record,imageElement:image}]]);
  const URLMock=class extends URL{static createObjectURL(){return "blob:fixture"+ ++sequence;}static revokeObjectURL(url){revoked.push(url);}};
  const context={enabled:true,trackedByCard,getCardVideoId:v=>v.id,getVideoIdFromHref:()=>card.id,location:{href:"https://example.invalid/watch?v=aaaaaaaaaaa"},getRuntime:()=>({sendMessage:m=>new Promise(resolve=>requests.push({m,resolve}))}),URL:URLMock,AbortController,Blob,Uint8Array,atob,console,setTimeout,clearTimeout};
  vm.runInNewContext(helpers+"\nthis.api={restoreOriginalThumbnail,setCommunityThumbnail,loadThumbnail};",context);
  return {image,record,requests,revoked,context,api:context.api,failNext:()=>{failNext=true;},
    respond:()=>requests.at(-1).resolve({ok:true,status:200,contentType:"image/png",timestamp:3,base64:"AA=="})};
}
test("DeArrow reuses one decoded thumbnail through repeated original/community switches and revokes on teardown",async()=>{
  const f=fixture();const first=f.api.setCommunityThumbnail(f.image,f.record);f.respond();await first;
  const decoded=f.record.customObjectUrl;assert.match(decoded,/^blob:/);
  for(let i=0;i<4;i++){
    f.record.originalShown=true;f.api.restoreOriginalThumbnail(f.image,f.record,true);
    assert.equal(f.image.currentSrc,"native");assert.equal(f.record.customObjectUrl,decoded);assert.deepEqual(f.revoked,[]);
    f.record.originalShown=false;await f.api.setCommunityThumbnail(f.image,f.record);assert.equal(f.image.currentSrc,decoded);
  }
  assert.equal(f.requests.length,1);
  f.record.originalShown=true;f.api.restoreOriginalThumbnail(f.image,f.record,true);
  f.context.enabled=false;f.api.restoreOriginalThumbnail(null,f.record);
  assert.deepEqual(f.revoked,[decoded]);assert.equal(f.record.customObjectUrl,"");
});
test("DeArrow retains only successfully decoded images when an original-view click interrupts a pending response",async()=>{
  const f=fixture();const pending=f.api.setCommunityThumbnail(f.image,f.record);
  f.record.originalShown=true;f.api.restoreOriginalThumbnail(f.image,f.record,true);
  f.respond();await pending;assert.equal(f.record.customObjectUrl,"");assert.equal(f.image.currentSrc,"native");
  f.record.originalShown=false;const next=f.api.setCommunityThumbnail(f.image,f.record);assert.equal(f.requests.length,2);f.respond();await next;
  assert.match(f.image.currentSrc,/^blob:/);f.api.restoreOriginalThumbnail(f.image,f.record);
});
test("DeArrow validates displayed currentSrc and recovers when a cached thumbnail can no longer decode",async()=>{
  const f=fixture();const first=f.api.setCommunityThumbnail(f.image,f.record);f.respond();await first;
  const old=f.record.customObjectUrl;f.record.originalShown=true;f.api.restoreOriginalThumbnail(f.image,f.record,true);
  f.record.originalShown=false;f.failNext();const next=f.api.setCommunityThumbnail(f.image,f.record);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.image.currentSrc,"native");assert.ok(f.revoked.includes(old));assert.equal(f.requests.length,2);f.respond();await next;
  assert.notEqual(f.image.currentSrc,old);assert.equal(f.image.currentSrc,f.record.customObjectUrl);
  f.api.restoreOriginalThumbnail(f.image,f.record);
});
test("DeArrow retains a decoded fallback across original toggles but not a pending fallback",async()=>{
  const f=fixture();f.record.fallbackImageUrl="https://example.invalid/fallback.webp";f.record.fallbackDecoded=true;f.record.customUnavailable=true;
  f.record.originalShown=true;f.api.restoreOriginalThumbnail(f.image,f.record,true);
  assert.equal(f.record.fallbackDecoded,true);f.record.originalShown=false;await f.api.setCommunityThumbnail(f.image,f.record);
  assert.equal(f.image.currentSrc,f.record.fallbackImageUrl);assert.equal(f.requests.length,0);
  f.record.fallbackDecoded=false;f.api.restoreOriginalThumbnail(f.image,f.record,true);assert.equal(f.record.fallbackImageUrl,"");
});
