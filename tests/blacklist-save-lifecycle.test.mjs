import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";
const source=await readFile(new URL("../src/modules/blacklist-manager.js",import.meta.url),"utf8");
function fixture(){
 let stored={blacklist:["alpha"]},reject=false,pending=[],delayed=false,writes=[];
 const storage={get:async()=>structuredClone(stored),set:async(_key,value)=>{writes.push(Array.from(value.blacklist));if(reject)throw Error("rejected");stored=structuredClone(value);if(delayed)await new Promise(resolve=>pending.push(resolve));}};
 const context=vm.createContext({YTMH:{},console});vm.runInContext(source,context);const mod=context.YTMH.createBlacklistManagerModule(storage);
 return {mod,writes,get stored(){return stored},pending,fail(value){reject=value},delay(value){delayed=value},external(value){stored={blacklist:[value]}}};
}
const values=mod=>Array.from(mod.settings[0].value.blacklist);
const flush=()=>new Promise(setImmediate);
test("rejected blacklist save preserves last verified config and successful retry commits",async()=>{
 const f=fixture();await f.mod.loadSettings();f.fail(true);await assert.rejects(f.mod.setSetting("manager",{blacklist:["beta"]}),/rejected/);assert.deepEqual(values(f.mod),["alpha"]);assert.deepEqual(f.stored.blacklist,["alpha"]);
 f.fail(false);await f.mod.setSetting("manager",{blacklist:["beta"]});assert.deepEqual(values(f.mod),["beta"]);assert.deepEqual(f.writes,[["beta"],["beta"]]);
});
test("blacklist saves serialize and old ACK cannot override newer authoritative external read",async()=>{
 const f=fixture();await f.mod.loadSettings();f.delay(true);const first=f.mod.setSetting("manager",{blacklist:["beta"]});const second=f.mod.setSetting("manager",{blacklist:["gamma"]});await flush();assert.deepEqual(f.writes,[["beta"]]);assert.deepEqual(values(f.mod),["alpha"]);
 f.external("remote");await f.mod.loadSettings();assert.deepEqual(values(f.mod),["remote"]);f.pending.shift()();await first;await flush();assert.deepEqual(values(f.mod),["remote"]);assert.deepEqual(f.writes,[["beta"],["gamma"]]);
 f.delay(false);f.pending.shift()();await second;assert.deepEqual(values(f.mod),["gamma"]);
});
test("incremental blacklist action merges latest persisted state, not stale in-memory config, and skips duplicates",async()=>{
 const a=source.indexOf("    function commitConfig("),b=source.indexOf("    function start()",a);
 let stored={blacklist:["alpha","remote"]},writes=0;
 const config={blacklist:["alpha"]},settings=[{value:config}];
 const context=vm.createContext({config,settings,enabled:false,readRevision:0,saveTail:Promise.resolve(),DEFAULTS:{blacklist:[]},normalize:v=>structuredClone(v),storage:{get:async()=>structuredClone(stored),set:async(_key,value)=>{writes++;stored=structuredClone(value)}},console});
 vm.runInContext(source.slice(a,b)+"\nthis.queue=queueConfigChange",context);
 const add=value=>context.queue(current=>current.blacklist.includes(value)?null:{...current,blacklist:[...current.blacklist,value]},true);
 await add("beta");assert.deepEqual(stored.blacklist,["alpha","remote","beta"]);assert.deepEqual(Array.from(settings[0].value.blacklist),["alpha","remote","beta"]);await add("remote");assert.equal(writes,1);
});
test("incremental blacklist read failure never writes a stale draft",async()=>{
 const a=source.indexOf("    function commitConfig("),b=source.indexOf("    function start()",a);let writes=0;
 const config={blacklist:["alpha"]},settings=[{value:config}];const context=vm.createContext({config,settings,enabled:false,readRevision:0,saveTail:Promise.resolve(),DEFAULTS:{blacklist:[]},normalize:v=>v,storage:{get:async()=>{throw Error("read rejected")},set:async()=>{writes++}},console});
 vm.runInContext(source.slice(a,b)+"\nthis.queue=queueConfigChange",context);await assert.rejects(context.queue(current=>({...current,blacklist:["beta"]}),true),/read rejected/);assert.equal(writes,0);assert.deepEqual(settings[0].value.blacklist,["alpha"]);
});
