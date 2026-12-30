import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../src/modules/dearrow.js',import.meta.url),'utf8');
const helpers=source.slice(source.indexOf('    function restoreOriginalThumbnail('),source.indexOf('    function updateOriginalToggle('));
function fixture(){
  const timers=new Map(), listeners=new Map(), requests=[], revoked=[];
  let seq=0, rendered='native', nextTimer=0;
  const image={isConnected:true,naturalWidth:0,naturalHeight:0,complete:false,attributes:{src:'native',srcset:'native2x 2x'},dataset:{},
    get src(){return this.attributes.src;},get currentSrc(){return rendered;},set src(v){this.attributes.src=v;if(this.cached===v){rendered=v;this.complete=true;this.naturalWidth=160;this.naturalHeight=90;return;}this.complete=false;this.naturalWidth=0;this.naturalHeight=0;},
    getAttribute(k){return this.attributes[k]??null;},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},
    addEventListener(k,fn){if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(fn);},removeEventListener(k,fn){listeners.get(k)?.delete(fn);},
    fire(k){for(const fn of [...listeners.get(k)||[]])fn();},decode(){rendered=this.src;this.naturalWidth=160;this.naturalHeight=90;this.complete=true;this.fire('load');}
  };
  const card={id:'aaaaaaaaaaa',isConnected:true},record={card,videoId:card.id,forcedId:'',originalImage:'native',originalImageAttribute:'native',originalSrcset:'native2x 2x',customImage:'https://example.invalid/?time=3',customObjectUrl:'',pendingObjectUrl:'',thumbnailRequestId:0,originalShown:false,randomFallback:false};
  const trackedByCard=new Map([[card,{imageElement:image,record}]]);
  const URLMock=class extends URL{static createObjectURL(){return 'blob:fixture'+(++seq);}static revokeObjectURL(v){revoked.push(v);}};
  const context={enabled:true,trackedByCard,getCardVideoId:()=>card.id,URL:URLMock,AbortController,Blob,Uint8Array,atob,console,getRuntime:()=>({sendMessage:m=>new Promise(resolve=>requests.push({m,resolve}))}),setTimeout(fn,delay){const id=++nextTimer;timers.set(id,{fn,delay});return id;},clearTimeout(id){timers.delete(id);}};
  vm.runInNewContext(helpers+'\nthis.api={setCommunityThumbnail,restoreOriginalThumbnail,loadThumbnail};',context);
  return {image,record,timers,listeners,requests,revoked,api:context.api,fireTimer(delay){const pair=[...timers].find(([,t])=>t.delay===delay);assert.ok(pair,`missing ${delay}ms timer`);timers.delete(pair[0]);pair[1].fn();},respond(){requests.at(-1).resolve({ok:true,status:200,contentType:'image/png',timestamp:3,base64:'AA=='});},countListeners(){return [...listeners.values()].reduce((n,s)=>n+s.size,0);}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('missing terminal decode event restores native, releases owned blob/listeners and enters bounded retry',async()=>{
  const f=fixture(),pending=f.api.setCommunityThumbnail(f.image,f.record);f.respond();await settle();
  assert.equal(f.image.src,'blob:fixture1');assert.equal(f.record.thumbnailLoading,true);assert.equal(f.countListeners(),2);
  f.fireTimer(10000);await settle();
  assert.equal(f.image.src,'native');assert.equal(f.image.attributes.srcset,'native2x 2x');assert.equal(f.countListeners(),0);assert.equal(f.record.pendingObjectUrl,'');assert.ok(f.revoked.includes('blob:fixture1'));
  f.fireTimer(1800);await settle();assert.equal(f.requests.length,2);f.respond();await settle();f.image.decode();await pending;
  assert.equal(f.image.currentSrc,'blob:fixture2');assert.equal(f.record.customObjectUrl,'blob:fixture2');assert.equal(f.record.thumbnailLoading,false);assert.equal(f.timers.size,0);assert.equal(f.countListeners(),0);
  f.api.restoreOriginalThumbnail(f.image,f.record);assert.equal(f.image.src,'native');
});
test('successful decode, cached assignment and abort settle immediately and cancel decode timer',async()=>{
  const f=fixture();const controller=new AbortController();const pending=f.api.loadThumbnail(f.image,'blob:success',controller.signal);assert.equal(f.timers.size,1);f.image.decode();assert.equal(await pending,true);assert.equal(f.timers.size,0);assert.equal(f.countListeners(),0);
  f.image.cached='blob:success';const cached=f.api.loadThumbnail(f.image,'blob:success',controller.signal);assert.equal(await cached,true);assert.equal(f.timers.size,0);assert.equal(f.countListeners(),0);
  const aborted=f.api.loadThumbnail(f.image,'blob:cancel',controller.signal);assert.equal(f.timers.size,1);controller.abort();assert.equal(await aborted,false);assert.equal(f.timers.size,0);assert.equal(f.countListeners(),0);
  const alreadyAborted=f.api.loadThumbnail(f.image,'blob:never',controller.signal);assert.equal(await alreadyAborted,false);assert.equal(f.image.src,'blob:cancel');assert.equal(f.timers.size,0);
});

test('exhausted silent decode attempts finish with native cover, no loading state or timer',async()=>{
  const f=fixture(),pending=f.api.setCommunityThumbnail(f.image,f.record);
  for(const [index,retry] of [0,1800,4000,8000,14000].entries()){
    if(retry){f.fireTimer(retry);await settle();}
    assert.equal(f.requests.length,index+1);f.respond();await settle();f.fireTimer(10000);await settle();
    assert.equal(f.image.src,'native');assert.equal(f.image.attributes.srcset,'native2x 2x');assert.equal(f.countListeners(),0);
  }
  await pending;assert.equal(f.record.thumbnailLoading,false);assert.equal(f.record.customUnavailable,true);assert.equal(f.record.customObjectUrl,'');assert.equal(f.record.pendingObjectUrl,'');assert.equal(f.timers.size,0);assert.equal(f.revoked.length,5);
});
