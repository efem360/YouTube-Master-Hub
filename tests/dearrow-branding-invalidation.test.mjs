import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const background = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
const content = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const id = "aaaaaaaaaaa";
const tick = () => new Promise(resolve => setImmediate(resolve));
const waitFor = async fn => {
  for (let i=0;i<100;i++) { if (fn()) return; await tick(); }
  throw Error("fixture did not settle");
};
const label = result => result?.branding?.titles?.[0]?.title;

function backgroundFixture() {
  let handler, failWrite = false;
  const gets = [];
  const context = {
    chrome: {
      runtime:{getURL:p=>p,getManifest:()=>({version:"0.1.1"}),onMessage:{addListener:fn=>handler=fn}},
      action:{},storage:{local:{get:async()=>({})}},tabs:{query:async()=>[]},
    },
    crypto:{subtle:{digest:async()=>new Uint8Array(32).buffer}},TextEncoder,
    AbortController,setTimeout,clearTimeout,console,
    fetch(url, options) {
      if (options.method === "POST") return Promise.resolve({ok:!failWrite,status:failWrite?500:200,text:async()=>""});
      assert.match(url,/\/api\/branding\//);
      return new Promise((resolve,reject)=>gets.push({resolve,reject,signal:options.signal}));
    },
  };
  vm.runInNewContext(background,context);
  const send = m => new Promise((resolve,reject) => {
    if(handler(m,{url:"https://www.youtube.com/watch?v="+id},resolve)!==true)reject(Error("no handler"));
  });
  const lookup = (videoId=id) => send({type:"YTMH_DEARROW_BRANDING_FETCH",videoId});
  const write = casual => casual
    ? send({type:"YTMH_DEARROW_CASUAL_VOTE",videoId:id,localUserId:"A".repeat(36),title:"synthetic",categories:["funny"]})
    : send({type:"YTMH_DEARROW_BRANDING_SUBMIT",videoId:id,localUserId:"A".repeat(36),title:{title:"synthetic",original:false},thumbnail:null,videoDuration:10});
  const respond=(entry,title,videoId=id)=>entry.resolve({ok:true,status:200,json:async()=>({[videoId]:{titles:[{title,votes:1}]}})});
  return {gets,lookup,write,respond,failWrite:()=>{failWrite=true;}};
}

test("successful synthetic DeArrow contribution invalidates the in-flight background read", async () => {
  const f=backgroundFixture(),old=f.lookup();await waitFor(()=>f.gets.length===1);
  assert.equal((await f.write(false)).ok,true);assert.equal(f.gets[0].signal.aborted,true);
  const next=f.lookup();await waitFor(()=>f.gets.length===2);
  f.respond(f.gets[1],"fresh");assert.equal(label(await next),"fresh");
  f.respond(f.gets[0],"stale");assert.equal((await old).ok,false);
  assert.equal(label(await f.lookup()),"fresh");
  assert.equal(f.gets.length,2);
});

test("invalidated 404 cannot remove the newer pending read after a synthetic casual update", async () => {
  const f=backgroundFixture(),old=f.lookup();await waitFor(()=>f.gets.length===1);
  assert.equal((await f.write(true)).ok,true);
  const next=f.lookup();await waitFor(()=>f.gets.length===2);
  f.gets[0].resolve({ok:false,status:404});assert.equal((await old).ok,false);
  const deduped=f.lookup();await tick();assert.equal(f.gets.length,2);
  f.respond(f.gets[1],"fresh");assert.equal(label(await next),"fresh");assert.equal(label(await deduped),"fresh");
});

test("failed synthetic DeArrow contribution preserves the existing in-flight background read", async () => {
  const f=backgroundFixture(),old=f.lookup();await waitFor(()=>f.gets.length===1);
  f.failWrite();assert.equal((await f.write(false)).ok,false);assert.equal(f.gets[0].signal.aborted,false);
  const deduped=f.lookup();await tick();assert.equal(f.gets.length,1);
  f.respond(f.gets[0],"existing");assert.equal(label(await old),"existing");assert.equal(label(await deduped),"existing");
});

function contentFixture() {
  const pending=new Map(),cache=new Map(),gets=[],timers=[];
  const context={pending,cache,enabled:true,MESSAGE:"YTMH_DEARROW_BRANDING_FETCH",
    getRuntime:()=>({sendMessage:m=>new Promise(resolve=>gets.push({m,resolve}))}),
    enqueueRequest:fn=>Promise.resolve().then(fn),isInvalidExtensionContext:()=>false,console,setTimeout:(fn,delay)=>{timers.push({fn,delay});}};
  vm.runInNewContext(content.slice(content.indexOf("    function invalidateBranding("),content.indexOf("    function accepted("))+
    "\nthis.api={invalidateBranding,fetchBranding};",context);
  return {gets,pending,cache,timers,context,lookup:(videoId=id)=>context.api.fetchBranding(videoId),
    invalidate:()=>context.api.invalidateBranding(id),
    respond:(entry,title,videoId=id)=>entry.resolve({ok:true,videoId,branding:{titles:[{title,votes:1}]}})};
}

test("content invalidation detaches old pending branding without letting it repopulate the cache", async () => {
  const f=contentFixture(),old=f.lookup();await tick();
  f.invalidate();const next=f.lookup();await tick();assert.equal(f.gets.length,2);
  f.respond(f.gets[1],"fresh");assert.equal((await next).titles[0].title,"fresh");
  f.respond(f.gets[0],"stale");assert.equal(await old,null);
  assert.equal((await f.lookup()).titles[0].title,"fresh");
});

test("content old completion cannot delete newer pending branding deduplication", async () => {
  const f=contentFixture(),old=f.lookup();await tick();
  f.invalidate();const next=f.lookup();await tick();
  f.respond(f.gets[0],"stale");assert.equal(await old,null);
  assert.equal(f.lookup(),next);assert.equal(f.gets.length,2);
  f.respond(f.gets[1],"fresh");assert.equal((await next).titles[0].title,"fresh");
});

test("background invalidation is scoped to the contributed video and preserves other cached or pending reads", async () => {
  const f=backgroundFixture(),other="bbbbbbbbbbb",another="ccccccccccc";
  const cached=f.lookup(other);await waitFor(()=>f.gets.length===1);f.respond(f.gets[0],"cached other",other);await cached;
  const pending=f.lookup(another);await waitFor(()=>f.gets.length===2);
  const old=f.lookup();await waitFor(()=>f.gets.length===3);
  assert.equal((await f.write(false)).ok,true);
  assert.equal(f.gets[1].signal.aborted,false);
  assert.equal(label(await f.lookup(other)),"cached other");
  f.respond(f.gets[1],"pending other",another);assert.equal(label(await pending),"pending other");
  f.respond(f.gets[2],"old");assert.equal((await old).ok,false);
  assert.equal(label(await f.lookup(another)),"pending other");
  assert.equal(f.gets.length,3);
});

test("content invalidation ignores all old same-video callers without discarding other video cache entries", async () => {
  const f=contentFixture(),other="bbbbbbbbbbb",another="ccccccccccc";
  const cached=f.lookup(other);await tick();f.respond(f.gets[0],"cached other",other);await cached;
  const pending=f.lookup(another);await tick();
  const old=f.lookup(),oldSecond=f.lookup();await tick();
  assert.equal(old,oldSecond);
  f.invalidate();
  const next=f.lookup();await tick();
  f.respond(f.gets[2],"stale");assert.equal(await old,null);assert.equal(await oldSecond,null);
  assert.equal(f.lookup(),next);
  f.respond(f.gets[3],"fresh");assert.equal((await next).titles[0].title,"fresh");
  f.respond(f.gets[1],"pending other",another);assert.equal((await pending).titles[0].title,"pending other");
  assert.equal((await f.lookup(other)).titles[0].title,"cached other");
  assert.equal((await f.lookup(another)).titles[0].title,"pending other");
  assert.equal((await f.lookup()).titles[0].title,"fresh");
  assert.equal(f.gets.length,4);
});


test("background classifies only temporary DeArrow service failures for retry", async()=>{
  for (const [status,retryable] of [[500,true],[502,true],[503,true],[504,true],[400,false],[401,false],[403,false],[429,false]]) {
    const f=backgroundFixture(),pending=f.lookup();await waitFor(()=>f.gets.length===1);
    f.gets[0].resolve({ok:false,status});const result=await pending;
    assert.equal(result.ok,false);assert.equal(result.status,status);assert.equal(result.retryable,retryable);
  }
  const missing=backgroundFixture(),request=missing.lookup();await waitFor(()=>missing.gets.length===1);
  missing.gets[0].resolve({ok:false,status:404});assert.equal((await request).ok,true);
  for(const name of ["TypeError","AbortError","SyntaxError"]){
    const f=backgroundFixture(),pending=f.lookup();await waitFor(()=>f.gets.length===1);
    f.gets[0].reject(Object.assign(Error("synthetic"),{name}));assert.equal((await pending).retryable,name!=="SyntaxError");
  }
});

test("DeArrow transient branding failure has one bounded retry shared by duplicate cards",async()=>{
  const f=contentFixture(),first=f.lookup(),second=f.lookup();assert.equal(first,second);
  await waitFor(()=>f.gets.length===1);f.gets[0].resolve({ok:false,status:503,retryable:true});
  await waitFor(()=>f.timers.length===1);assert.equal(f.timers[0].delay,1200);assert.equal(f.lookup(),first);
  f.timers[0].fn();await waitFor(()=>f.gets.length===2);f.respond(f.gets[1],"recovered");
  assert.equal((await first).titles[0].title,"recovered");assert.equal((await second).titles[0].title,"recovered");
  assert.equal((await f.lookup()).titles[0].title,"recovered");assert.equal(f.gets.length,2);
});

test("DeArrow exhausted branding failures and rate limits do not hammer the service",async()=>{
  const f=contentFixture(),first=f.lookup();await waitFor(()=>f.gets.length===1);
  f.gets[0].resolve({ok:false,status:503,retryable:true});await waitFor(()=>f.timers.length===1);f.timers[0].fn();await waitFor(()=>f.gets.length===2);
  f.gets[1].resolve({ok:false,status:503,retryable:true});assert.equal(await first,null);assert.equal(await f.lookup(),null);assert.equal(f.gets.length,2);assert.equal(f.timers.length,1);
  for(const status of [429,401,403]){
    const g=contentFixture(),pending=g.lookup();await waitFor(()=>g.gets.length===1);
    g.gets[0].resolve({ok:false,status,retryable:false});assert.equal(await pending,null);assert.equal(await g.lookup(),null);assert.equal(g.gets.length,1);assert.equal(g.timers.length,0);
  }
});

test("DeArrow deferred retries are canceled on invalidation, route departure, and disable",async()=>{
  for(const cancel of [f=>f.invalidate(),f=>f.pending.clear(),f=>{f.context.enabled=false;f.pending.clear();}]){
    const f=contentFixture(),first=f.lookup();await waitFor(()=>f.gets.length===1);
    f.gets[0].resolve({ok:false,status:503,retryable:true});await waitFor(()=>f.timers.length===1);
    cancel(f);f.timers[0].fn();assert.equal(await first,null);assert.equal(f.gets.length,1);
  }
});
