import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../src/modules/dearrow.js',import.meta.url),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const id='aaaaaaaaaaa';
const success=(videoId=id,segments=[{actionType:'skip',segment:[40,60]}])=>({ok:true,videoId,segments});
function fixture(){
  const calls=[],scan=[];let route='A';
  const context={enabled:true,requestQueue:[],activeRequests:0,MAX_CONCURRENT_REQUESTS:3,
    getRuntime:()=>({sendMessage:m=>new Promise(resolve=>calls.push({message:m,resolve}))}),deterministicRandomTime:()=>.25,
    activeRoute:'A',currentRouteKey:()=>route,pending:new Map(),restoreAll(){},removeSubmissionControls(){},scanPage(){scan.push(route);},
    document:{removeEventListener(){}},navigationHandler:null,observer:null,boundaryObserver:null,observedAncestors:[],observedRoot:null,frame:null,pendingRoots:new Set(),thumbnailRequestQueue:{clear(){}}
  };
  const code=source.slice(source.indexOf('    function enqueueRequest('),source.indexOf('    let submissionLauncher'))+
    source.slice(source.indexOf('    const sponsorSegmentCache'),source.indexOf('    async function getTimestamp('))+
    source.slice(source.indexOf('    function onNavigation()'),source.indexOf('    function start()'))+
    source.slice(source.indexOf('    function stop()'),source.indexOf('    return {\n      id: "dearrow"'))+
    '\nthis.api={avoidSponsorSegments,enqueueRequest,onNavigation,stop};';
  vm.runInNewContext(code,context);
  return {context,calls,scan,api:context.api,route(next){route=next;context.api.onNavigation();},resolveAll(reply){for(const call of calls)call.resolve(reply);}};
}
test('concurrent same-video fallback cards share one segment reply and choose consistent safe timestamps',async()=>{
 const f=fixture(),p=f.api.avoidSponsorSegments(id,100,50),q=f.api.avoidSponsorSegments(id,100,50);await tick();
 const count=f.calls.length;f.calls.forEach((c,i)=>c.resolve(i===0?success():{ok:false,status:503}));
 const results=await Promise.all([p,q]);assert.deepEqual(results,[20.5,20.5]);assert.equal(count,1);
 assert.equal(await f.api.avoidSponsorSegments(id,100,10),10);assert.equal(f.calls.length,1,'completed ranges are reusable with a different candidate');
});
test('a shared rejected segment response falls back consistently and remains retryable; successful empty ranges cache',async()=>{
 const f=fixture(),p=f.api.avoidSponsorSegments(id,100,50),q=f.api.avoidSponsorSegments(id,100,30);await tick();const count=f.calls.length;f.resolveAll({ok:false,status:503});assert.deepEqual(await Promise.all([p,q]),[50,30]);assert.equal(count,1);
 const next=f.api.avoidSponsorSegments(id,100,50);await tick();assert.equal(f.calls.length,2);f.calls[1].resolve(success(id,[]));assert.equal(await next,50);assert.equal(await f.api.avoidSponsorSegments(id,100,50),50);assert.equal(f.calls.length,2);
});
test('different durations and different video ids do not share a pending segment lookup',async()=>{
 const f=fixture(),other='bbbbbbbbbbb';const p=f.api.avoidSponsorSegments(id,100,50),q=f.api.avoidSponsorSegments(id,101,50),r=f.api.avoidSponsorSegments(other,100,50);await tick();assert.equal(f.calls.length,3);f.calls.forEach(c=>c.resolve(success(c.message.videoId,[])));assert.deepEqual(await Promise.all([p,q,r]),[50,50,50]);
});
test('route retirement suppresses an undispatched old segment job and allows a current request',async()=>{
 const f=fixture(),held=[];for(let i=0;i<3;i++)f.api.enqueueRequest(()=>new Promise(resolve=>held.push(resolve)));await tick();const p=f.api.avoidSponsorSegments(id,100,50);await tick();assert.equal(f.calls.length,0);f.route('B');held.forEach(r=>r(null));await tick();const staleCount=f.calls.length;f.resolveAll(success());assert.equal(await p,50);assert.equal(staleCount,0);
 const current=f.api.avoidSponsorSegments(id,100,50);await tick();assert.equal(f.calls.length,1);f.calls[0].resolve(success());assert.equal(await current,20.5);
});
test('late active segment response after route retirement does not seed the current cache; stop cancels waiting work',async()=>{
 const f=fixture();const old=f.api.avoidSponsorSegments(id,100,50);await tick();assert.equal(f.calls.length,1);f.route('B');const now=f.api.avoidSponsorSegments(id,100,50);await tick();assert.equal(f.calls.length,2);f.calls[0].resolve(success());assert.equal(await old,50);f.calls[1].resolve(success(id,[]));assert.equal(await now,50);assert.equal(await f.api.avoidSponsorSegments(id,100,50),50);assert.equal(f.calls.length,2);
 const g=fixture(),held=[];for(let i=0;i<3;i++)g.api.enqueueRequest(()=>new Promise(resolve=>held.push(resolve)));await tick();const pending=g.api.avoidSponsorSegments(id,100,50);await tick();g.api.stop();held.forEach(r=>r(null));assert.equal(await pending,50);assert.equal(g.calls.length,0);
});
