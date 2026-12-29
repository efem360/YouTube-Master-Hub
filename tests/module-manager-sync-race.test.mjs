import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";

const source=await readFile(new URL("../src/shared/module-manager.js",import.meta.url),"utf8");
const scope={YTMH:{},console};
vm.runInNewContext(source,scope);
const Manager=scope.YTMH.ModuleManager;
const key="module.fixture.enabled";
const pause=()=>{let resume;const promise=new Promise(resolve=>{resume=resolve});return {promise,resume};};
function setup(defaultEnabled=false,initial=undefined,gate=null){
  const values={};
  if(initial!==undefined)values[key]=initial;
  let active=false, starts=0, stops=0;
  const module={id:"fixture",defaultEnabled,async start(){starts++;if(gate)await gate.promise;active=true;},stop(){stops++;active=false;}};
  const storage={async get(k,fallback){return k in values?values[k]:fallback},async set(k,v){values[k]=v;}};
  const manager=new Manager([module],storage);
  return {manager,values,storage,state:()=>({active,starts,stops})};
}
test("external disabling during pending external start is not lost",async()=>{
  const gate=pause(),{manager,values,state}=setup(false,undefined,gate);
  await manager.restore();
  values[key]=true;
  const enable=manager.syncExternalChanges({[key]:{newValue:true}});
  while(!manager.pendingStates.has("fixture"))await Promise.resolve();
  values[key]=false;
  const disable=manager.syncExternalChanges({[key]:{newValue:false}});
  gate.resume();
  await Promise.all([enable,disable]);
  assert.equal(manager.isEnabled("fixture"),false);
  assert.deepEqual(state(),{active:false,starts:1,stops:1});
});
test("external disabling during local start and stale event payload use persisted state",async()=>{
  const gate=pause(),{manager,values,state}=setup(false,undefined,gate);
  await manager.restore();
  const enable=manager.setEnabled("fixture",true);
  while(!manager.pendingStates.has("fixture"))await Promise.resolve();
  await Promise.resolve();
  values[key]=false;
  const first=manager.syncExternalChanges({[key]:{newValue:false}});
  const stale=manager.syncExternalChanges({[key]:{newValue:true}});
  gate.resume();
  await Promise.all([enable,first,stale]);
  assert.equal(manager.isEnabled("fixture"),false);
  assert.deepEqual(state(),{active:false,starts:1,stops:1});
});
test("removing an imported key restores the module default",async()=>{
  const {manager,values,state}=setup(true,false);
  await manager.restore();
  assert.equal(manager.isEnabled("fixture"),false);
  delete values[key];
  await manager.syncExternalChanges({[key]:{oldValue:false}});
  assert.equal(manager.isEnabled("fixture"),true);
  assert.deepEqual(state(),{active:true,starts:1,stops:0});
});

test("parent disable waits for a pending child and rejects another dependent until parent is enabled", async () => {
  const gate=pause(),entered=pause();
  const values={"module.parent.enabled":true};
  let active=false,otherStarted=false;
  const parent={id:"parent",defaultEnabled:false,start(){},stop(){}};
  const child={id:"child",requiresModule:"parent",defaultEnabled:false,async start(){entered.resume();await gate.promise;active=true},stop(){active=false}};
  const other={id:"other",requiresModule:"parent",defaultEnabled:false,start(){otherStarted=true},stop(){otherStarted=false}};
  const storage={async get(k,fallback){return k in values?values[k]:fallback},async set(k,v){values[k]=v}};
  const manager=new Manager([parent,child,other],storage);
  await manager.restore();
  const childStart=manager.setEnabled("child",true);
  await entered.promise;
  const parentStop=manager.setEnabled("parent",false);
  assert.equal(manager.pendingTargets.get("parent"),false);
  await assert.rejects(manager.setEnabled("other",true),error=>error.code==="YTMH_PREREQUISITE_REQUIRED");
  gate.resume();
  await Promise.all([childStart,parentStop]);
  assert.equal(manager.isEnabled("parent"),false);
  assert.equal(manager.isEnabled("child"),false);
  assert.equal(manager.isEnabled("other"),false);
  assert.equal(values["module.child.enabled"],false);
  assert.equal(values["module.parent.enabled"],false);
  assert.equal(active,false);
  assert.equal(otherStarted,false);
  assert.equal(manager.pendingStates.size,0);
  assert.equal(manager.pendingTargets.size,0);
});

test("failed persistence or lifecycle clears pending state and allows a later retry", async () => {
  const values={};let failStorage=true,failStart=true;
  const module={id:"fixture",defaultEnabled:false,start(){if(failStart)throw Error("start failed")},stop(){}};
  const storage={async get(k,fallback){return k in values?values[k]:fallback},async set(k,v){if(failStorage)throw Error("write failed");values[k]=v}};
  const manager=new Manager([module],storage);
  await manager.restore();
  await assert.rejects(manager.setEnabled("fixture",true),/write failed/);
  assert.equal(manager.pendingStates.size,0);
  assert.equal(manager.pendingTargets.size,0);
  assert.equal(manager.isEnabled("fixture"),false);
  failStorage=false;
  await assert.rejects(manager.setEnabled("fixture",true),/start failed/);
  assert.equal(manager.pendingStates.size,0);
  assert.equal(manager.pendingTargets.size,0);
  assert.equal(values[key],false);
  assert.equal(manager.isEnabled("fixture"),false);
  failStart=false;
  await manager.setEnabled("fixture",true);
  assert.equal(manager.isEnabled("fixture"),true);
  assert.equal(values[key],true);
});

test("bulk backup import enables parent before child regardless of file key order", async () => {
  const values={}, order=[];
  const parent={id:"parent",async start(){order.push("parent")},stop(){}};
  const child={id:"child",requiresModule:"parent",async start(){order.push("child")},stop(){}};
  const storage={async get(k,fallback){return k in values?values[k]:fallback},async set(k,v){values[k]=v}};
  const manager=new Manager([parent,child],storage);
  await manager.restore();
  values["module.child.enabled"]=true;
  values["module.parent.enabled"]=true;
  await manager.syncExternalChanges({"module.child.enabled":{newValue:true},"module.parent.enabled":{newValue:true}});
  assert.deepEqual(order,["parent","child"]);
  assert.equal(manager.isEnabled("parent"),true);
  assert.equal(manager.isEnabled("child"),true);
});

test("bulk backup import updates prerequisite data before starting dependent", async () => {
  const values={"module.parent.enabled":true},order=[];
  let ready=false;
  const parent={id:"parent",storageKeys:["records"],start(){},stop(){},async onStorageChange(){ready=true;order.push("records")}};
  const child={id:"child",requiresModule:"parent",canEnable:()=>ready,start(){order.push("child")},stop(){}};
  const storage={async get(k,fallback){return k in values?values[k]:fallback},async set(k,v){values[k]=v}};
  const manager=new Manager([parent,child],storage);
  await manager.restore();
  values["module.child.enabled"]=true;
  values.records=["one"];
  await manager.syncExternalChanges({"module.child.enabled":{newValue:true},records:{newValue:["one"]}});
  assert.deepEqual(order,["records","child"]);
  assert.equal(manager.isEnabled("child"),true);
});
