import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/modules/subscriptions-settings.js", import.meta.url), "utf8");
function fixture() {
  const renderer = handle => ({querySelector: selector => selector.startsWith("a") ? {getAttribute:()=>"/@"+handle} : {textContent:handle}});
  let renderers=[renderer("alice")];
  const window=Object.assign(new EventTarget(),{scrollY:0,scrollTo(){}});
  const document=Object.assign(new EventTarget(),{scrollingElement:{scrollHeight:100},body:{append(e){e.isConnected=true}},querySelectorAll:()=>renderers,createElement:()=>({style:{},remove(){this.isConnected=false}})});
  const timers=[];const storage=new Map([["subscriptions.records",[{handle:"/@initial",name:"Initial"}]]]);
  const location={pathname:"/feed/channels",origin:"https://www.youtube.com"};
  const context=vm.createContext({YTMH:{},document,window,CustomEvent,URL,location,console,setTimeout(fn){timers.push(fn);return timers.length},clearTimeout(){}});
  vm.runInContext(source,context);
  let delayedRead = null;
  const module=context.YTMH.createSubscriptionsSettingsModule({get:async(k,d)=>{const value=structuredClone(storage.get(k)??d);if(k==="subscriptions.records"&&delayedRead){const wait=delayedRead;delayedRead=null;await wait;}return value;},set:async(k,v)=>storage.set(k,structuredClone(v))});
  const flush=()=>new Promise(setImmediate);
  const tick=async()=>{assert.ok(timers.length);timers.shift()();await flush();};
  return {module,storage,location,document,context,delayRead(){let resolve; delayedRead=new Promise(r=>resolve=r);return resolve;},clearRows(){renderers=[]},flush,tick,timers};
}
test("concurrent subscription record updates preserve unsaved scanned channels across SPA cancellation", async()=> {
  const f=fixture();await f.module.start();const scan=f.module.setSetting("syncNow");await f.flush();await f.tick();
  f.clearRows();
  f.storage.get("subscriptions.records").push({handle:"/@bob",name:"Bob"});
  await f.module.onStorageChange({"subscriptions.records":{newValue:f.storage.get("subscriptions.records")}});
  f.location.pathname="/results";f.document.dispatchEvent(new Event("yt-navigate-finish"));
  await f.tick();await f.tick();await scan;
  assert.equal(f.storage.get("subscriptions.records").map(x=>x.handle).sort().join(","),"/@alice,/@bob,/@initial");
});
test("leaving channels during initial empty scan stops even without a navigation event", async()=> {
  const f=fixture();await f.module.start();const scan=f.module.setSetting("syncNow");await f.flush();
  f.location.pathname="/results";f.clearRows();await f.tick();
  assert.equal(f.storage.get("subscriptions.autoSyncPending"),false,"scan should have persisted and exited rather than retrying empty rows");
  await f.tick();await scan;
});

test("scan retains distinct authoritative IDs sharing a handle and respects an explicit empty-list reset", async()=>{
  const f=fixture(),idA="UC"+"a".repeat(22),idB="UC"+"b".repeat(22);
  f.storage.set("subscriptions.records",[{id:idA,handle:"/@reused",name:"First"}]);
  await f.module.start();const scan=f.module.setSetting("syncNow");await f.flush();await f.tick();
  f.storage.set("subscriptions.records",[{id:idB,handle:"/@reused",name:"Second"}]);
  await f.module.onStorageChange({"subscriptions.records":{newValue:f.storage.get("subscriptions.records")}});
  f.location.pathname="/results";f.document.dispatchEvent(new Event("yt-navigate-finish"));await f.tick();await f.tick();await scan;
  assert.deepEqual(f.storage.get("subscriptions.records").map(x=>x.id).filter(Boolean).sort(),[idA,idB]);
  f.location.pathname="/feed/channels";const scan2=f.module.setSetting("syncNow");await f.flush();await f.tick();
  f.storage.set("subscriptions.records",[]);
  await f.module.onStorageChange({"subscriptions.records":{newValue:[]}});
  await f.tick();await f.tick();await scan2;
  assert.deepEqual(f.storage.get("subscriptions.records"),[]);
});


test("a delayed storage read does not repopulate records following an explicit reset", async()=>{
  const f=fixture();await f.module.start();const scan=f.module.setSetting("syncNow");await f.flush();await f.tick();
  f.storage.set("subscriptions.records",[{handle:"/@bob",name:"Bob"}]);
  const resume=f.delayRead();const stale=f.module.onStorageChange({"subscriptions.records":{newValue:f.storage.get("subscriptions.records")}});
  await f.flush();f.storage.set("subscriptions.records",[]);
  await f.module.onStorageChange({"subscriptions.records":{newValue:[]}});resume();await stale;
  assert.equal(f.context.YTMH_SUBSCRIPTIONS_READY,false);
  await f.tick();await f.tick();await scan;
  assert.deepEqual(f.storage.get("subscriptions.records"),[]);
});
