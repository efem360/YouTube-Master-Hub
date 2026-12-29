import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const background = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
const preferences = await readFile(new URL("../src/shared/youtube-preferences.js", import.meta.url), "utf8");

function event() {
  const listeners = new Set();
  return { addListener(fn) { listeners.add(fn); }, emit(value) { for (const fn of [...listeners]) fn(value); } };
}
function port(url="https://www.youtube.com/results", frameId=0, id="fixture") {
  const messages = [], onDisconnect = event(), onMessage = event();
  return { name:"YTMH_YOUTUBE_PREFERENCE_LOCK",sender:{url,frameId,id},messages,onDisconnect,onMessage,
    disconnected:false, postMessage(message){messages.push(message);},
    disconnect(){if(!this.disconnected){this.disconnected=true;onDisconnect.emit();}} };
}
const ownerKey="preference.youtube.language.lifecycle";
function backgroundFixture(storage = { get:async()=>({}), set:async()=>{} }) {
  const onConnect = event();
  const context = {
    extensionApi: { runtime:{id:"fixture",onConnect}, storage:{local:storage} }, URL,
    isSupportedTabUrl: value => /^https:\/\/(?:www|m)\.youtube\.com\//i.test(value)
  };
  vm.runInNewContext(background.slice(background.indexOf("  const preferenceLockQueue"),background.indexOf("  async function waitForContentScriptAck")),context);
  return onConnect;
}
test("extension background grants shared desktop/mobile domain FIFO, rejects foreign callers, and releases disconnects", () => {
  const onConnect=backgroundFixture();
  const a=port(), b=port(), c=port(), d=port("https://m.youtube.com/watch?v=fixture");
  const foreign=[port("https://outside.invalid/"),port("https://www.youtube.com.evil/"),port("http://www.youtube.com/"),port("https://www.youtube.com:444/"),port(undefined,1),port(undefined,0,"other")];
  for(const candidate of foreign){onConnect.emit(candidate);assert.equal(candidate.disconnected,true);assert.equal(candidate.messages.length,0);}
  onConnect.emit(a);onConnect.emit(b);onConnect.emit(c);onConnect.emit(d);
  assert.equal(a.messages[0].type,"granted");assert.equal(b.messages.length,0);assert.equal(c.messages.length,0);
  assert.equal(d.messages.length,0,"mobile shares the desktop PREF cookie and owner state");
  b.disconnect();assert.equal(c.messages.length,0);
  a.disconnect();assert.equal(c.messages[0].type,"granted");
  c.disconnect();assert.equal(d.messages[0].type,"granted");d.disconnect();
  const again=port();onConnect.emit(again);assert.equal(again.messages[0].type,"granted");
  again.disconnect();
});

test("allowlisted background storage write settles before disconnected active lease grants the next tab", async () => {
  let settle;const calls=[];
  const onConnect=backgroundFixture({ get:async()=>({}), set:values=>{calls.push(values);return new Promise(r=>{settle=r;});} });
  const a=port(), b=port("https://m.youtube.com/results");onConnect.emit(a);onConnect.emit(b);
  a.onMessage.emit({type:"persistOwner",id:0,key:"unrelated.secret",value:null});
  assert.equal(a.messages.at(-1).ok,false);assert.equal(calls.length,0);
  const owner={previous:"fr",applied:"de",prepared:true,preparedFrom:"fr",prior:null};
  a.onMessage.emit({type:"persistOwner",id:1,key:ownerKey,value:owner});await tick();
  assert.equal(calls.length,1);assert.equal(calls[0][ownerKey].applied,"de");
  a.disconnect();assert.equal(b.messages.length,0);
  settle();await tick();assert.equal(b.messages[0].type,"granted");b.disconnect();
});
function fixture(gecko=true) {
  const p=port(), timers = new Map(); let timerId=0, nativeCalls=0;
  const context = {browser:{runtime:{connect(options){assert.equal(options.name,p.name);return p;}}},
    navigator:{locks:{request(_name,callback){nativeCalls++;return callback();}}},
    setTimeout(fn){timers.set(++timerId,fn);return timerId;},clearTimeout(id){timers.delete(id)}};
  if(gecko)context.exportFunction=()=>{};
  vm.runInNewContext(preferences.slice(preferences.indexOf("  function withBackgroundLock("),preferences.indexOf("  function createController("))+"\nthis.lock=withLock;",context);
  return {p,timers,lock:context.lock,nativeCalls:()=>nativeCalls};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test("Gecko never enters native lock or mutates before grant, completion and disconnect release without rerunning the operation", async () => {
  const f=fixture();let executions=0, release;
  const pending=f.lock(async assertHeld=>{executions++;assertHeld();await new Promise(r=>{release=r});assertHeld();});
  await tick();assert.equal(executions,0);assert.equal(f.nativeCalls(),0);
  f.p.onMessage.emit({type:"granted"});f.p.onMessage.emit({type:"granted"});await tick();assert.equal(executions,1);
  release();await pending;assert.equal(f.p.disconnected,true);assert.equal(f.timers.size,0);
  const g=fixture();let touched=false;
  const waiting=g.lock(()=>{touched=true;});
  const rejected=assert.rejects(waiting,/kullanılamadı/);g.p.disconnect();await rejected;assert.equal(touched,false);
  const h=fixture();let resume, wrote=false;
  const active=h.lock(async assertHeld=>{await new Promise(r=>{resume=r});assertHeld();wrote=true;});
  h.p.onMessage.emit({type:"granted"});await tick();
  const lost=assert.rejects(active,/kesildi/);h.p.disconnect();resume();await lost;assert.equal(wrote,false);
});
test("Gecko queued lock timeout fails before mutation; Chromium preserves native Web Locks", async () => {
  const f=fixture();let touched=false;
  const waiting=f.lock(()=>{touched=true;});const rejected=assert.rejects(waiting,/zaman aşımına/);
  for(const callback of [...f.timers.values()])callback();await rejected;
  assert.equal(touched,false);assert.equal(f.p.disconnected,true);assert.equal(f.nativeCalls(),0);
  const c=fixture(false);assert.equal(await c.lock(()=>42),42);
  assert.equal(c.nativeCalls(),1);assert.equal(c.p.disconnected,false);
});

function journalFixture() {
  let cookie="PREF=hl=fr&gl=CA&opaque=a=b";
  let href="https://www.youtube.com/results?hl=fr&gl=CA";
  let failCookie=false, ambiguousAfterWrite=false, timerId=0;
  const values={}, ports=[], timers=new Map(), session=new Map();
  const hooks={write:null,read:null};
  const onConnect=backgroundFixture({
    async get(key) { if(hooks.read)await hooks.read(key);return {[key]:values[key]}; },
    async set(update) {
      const value=update[ownerKey];
      if(hooks.write)await hooks.write(value);
      values[ownerKey]=value;
    }
  });
  function connect(){
    const c=port(),s=port();let disconnected=false;
    c.postMessage=message=>queueMicrotask(()=>{if(!disconnected)s.onMessage.emit(message)});
    s.postMessage=message=>queueMicrotask(()=>{if(!disconnected)c.onMessage.emit(message)});
    c.disconnect=s.disconnect=()=>{if(disconnected)return;disconnected=true;c.onDisconnect.emit();s.onDisconnect.emit();};
    ports.push(c);queueMicrotask(()=>onConnect.emit(s));return c;
  }
  const context={
    YTMH:{}, URL, browser:{runtime:{connect}}, exportFunction(){}, navigator:{},
    document:{get cookie(){return cookie;},set cookie(value){if(failCookie)throw Error("fixture cookie failure");cookie=value.split(";")[0];if(ambiguousAfterWrite){ambiguousAfterWrite=false;cookie+="; PREF=hl=ja";}}},
    location:{get href(){return href;},reload(){}}, history:{state:null,replaceState(_a,_b,url){href=url;}},
    sessionStorage:{getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
    setTimeout(fn){timers.set(++timerId,fn);return timerId;},clearTimeout(id){timers.delete(id);}
  };
  vm.runInNewContext(preferences,context);
  const storage={get:async()=>{throw Error("Gecko ownership must read in background");},set:async()=>{throw Error("Gecko ownership must persist in background");}};
  const controller=()=>context.YTMH.createYouTubePreferenceController(storage,"hl","preference.youtube.language",["fr","de","ja","en"]);
  return {controller,hooks,ports,values, cookie:()=>cookie,href:()=>href,manual:value=>{cookie=value},failCookie:()=>{failCookie=true;},ambiguousAfterWrite:()=>{ambiguousAfterWrite=true;},lastPort:()=>ports.at(-1)};
}
async function until(predicate) { for(let n=0;n<50;n++){if(predicate())return;await tick();}throw Error("condition not reached"); }

test("Gecko interrupted prewrite leaves native unchanged, durable pending journal recovers on a later start/stop", async ()=>{
  const f=journalFixture(), lang=f.controller();let resume;
  f.hooks.write=value=>value?.prepared?new Promise(r=>{resume=r;}):undefined;
  const start=lang.start("de"), rejected=assert.rejects(start,/kesildi/);
  await until(()=>resume);f.lastPort().disconnect();await rejected;
  assert.match(f.cookie(),/hl=fr/);resume();await tick();
  assert.equal(f.values[ownerKey].prepared,true);
  f.hooks.write=null;
  const retry=f.controller();await retry.start("de");
  assert.match(f.cookie(),/hl=de/);await retry.stop();assert.match(f.cookie(),/hl=fr/);assert.equal(f.values[ownerKey],null);
});

test("Gecko interrupted after native write or failed finalization recovers original from the durable journal", async ()=>{
  const f=journalFixture(), lang=f.controller();let fail;
  f.hooks.write=value=>value?.applied==="de"&&!value.prepared?new Promise((_r,j)=>{fail=j;}):undefined;
  const start=lang.start("de"), rejected=assert.rejects(start,/kesildi/);
  await until(()=>fail);assert.match(f.cookie(),/hl=de/);assert.equal(f.values[ownerKey].prepared,true);
  f.lastPort().disconnect();await rejected;fail(Error("fixture finalization failure"));await tick();f.hooks.write=null;
  await f.controller().stop();
  assert.equal(f.values[ownerKey],null);assert.match(f.cookie(),/hl=fr/);
});

test("Gecko interrupted selection recovers earlier owner and external native change during preparation is not overwritten", async ()=>{
  const f=journalFixture(), lang=f.controller();await lang.start("de");
  let resume;
  f.hooks.write=value=>value?.applied==="ja"&&value.prepared?new Promise(r=>{resume=r;}):undefined;
  const select=lang.select("ja"), rejected=assert.rejects(select,/kesildi/);
  await until(()=>resume);f.lastPort().disconnect();await rejected;resume();await tick();f.hooks.write=null;
  assert.match(f.cookie(),/hl=de/);await f.controller().stop();assert.match(f.cookie(),/hl=fr/);
  const g=journalFixture(), next=g.controller();
  g.hooks.write=value=>{if(value?.prepared)g.manual("PREF=hl=en&gl=CA&opaque=manual")};
  await next.start("de");assert.equal(g.cookie(),"PREF=hl=en&gl=CA&opaque=manual");assert.equal(g.values[ownerKey],null);
});

test("Gecko cookie assignment failure and strict background owner read failure never alter native state", async ()=>{
  const f=journalFixture();f.failCookie();await assert.rejects(f.controller().start("de"),/fixture cookie failure/);
  assert.match(f.cookie(),/hl=fr/);assert.equal(f.values[ownerKey],null);
  const g=journalFixture();g.hooks.read=()=>{throw Error("fixture read failure")};
  await assert.rejects(g.controller().start("de"),/yapılamadı/);assert.match(g.cookie(),/hl=fr/);assert.equal(g.values[ownerKey],undefined);
});

test("Gecko a third-value native change after an interrupted prepared record is never recaptured on ordinary start", async()=>{
  const f=journalFixture();
  f.values[ownerKey]={previous:"fr",applied:"de",prepared:true,preparedFrom:"fr",prior:null};
  f.manual("PREF=hl=ja&gl=CA&opaque=manual");
  const lang=f.controller();await lang.start("de");
  assert.equal(f.cookie(),"PREF=hl=ja&gl=CA&opaque=manual");
  await lang.stop();assert.equal(f.cookie(),"PREF=hl=ja&gl=CA&opaque=manual");assert.equal(f.values[ownerKey],null);
});

test("Gecko failed owner clear after native restore is explicit and subsequent stop clears safely", async()=>{
  const f=journalFixture(), lang=f.controller();await lang.start("de");
  f.hooks.write=value=>{if(value===null)throw Error("fixture clear failure");};
  await assert.rejects(lang.stop(),/yapılamadı/);
  assert.match(f.cookie(),/hl=fr/);assert.equal(f.values[ownerKey].applied,"de");
  f.hooks.write=null;await lang.stop();
  assert.match(f.cookie(),/hl=fr/);assert.equal(f.values[ownerKey],null);
});

test("Gecko ambiguous read after native assignment retains durable owner for later safe restoration", async()=>{
  const f=journalFixture(), lang=f.controller();f.ambiguousAfterWrite();
  await assert.rejects(lang.start("de"),/birden fazla|Birden fazla/);
  assert.match(f.cookie(),/^PREF=hl=de/);assert.equal(f.values[ownerKey].prepared,true);
  f.manual(f.cookie().split(";")[0]); // overlapping native cookie has disappeared
  await f.controller().stop();
  assert.match(f.cookie(),/hl=fr/);assert.equal(f.values[ownerKey],null);
});
