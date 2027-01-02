import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";

for(const [moduleName,key,initial,requested,newer] of [
  ["youtube-language","language","tr","en","de"],
  ["youtube-region","region","TR","US","DE"]
]){
  const source=await readFile(new URL(`../src/modules/${moduleName}.js`,import.meta.url),"utf8");
  function fixture(){
    let persisted=initial,hook=null,controllerFails=false;
    const selectCalls=[];
    const storage={
      async get(k,fallback){return k.startsWith("preference")?persisted:fallback;},
      async set(k,value){if(hook)await hook(value);persisted=value;}
    };
    const controller={async start(){},async stop(){},async select(value){
      selectCalls.push(value);
      if(controllerFails)throw Error("controller failure");
    }};
    const context=vm.createContext({YTMH:{createYouTubePreferenceController:()=>controller},console});
    vm.runInContext(source,context);
    const m=context.YTMH[key==="language"?"createYouTubeLanguageModule":"createYouTubeRegionModule"](storage);
    return {m,state:()=>({persisted,selectCalls}),setHook:v=>hook=v,failController:()=>controllerFails=true};
  }
  test(`${moduleName}: rejected persistence restores visible selection without site effects`,async()=>{
    const f=fixture(); await f.m.loadSettings();
    f.setHook(async()=>{throw Error("write unavailable");});
    await assert.rejects(f.m.setSetting(key,requested),/write unavailable/);
    assert.equal(f.m.settings[0].value,initial);
    assert.equal(f.state().persisted,initial);
    assert.equal(f.state().selectCalls.length,0);
  });
  test(`${moduleName}: successful persistence applies the chosen value`,async()=>{
    const f=fixture();await f.m.loadSettings();await f.m.setSetting(key,requested);
    assert.equal(f.m.settings[0].value,requested);
    assert.equal(f.state().persisted,requested);
    assert.deepEqual(f.state().selectCalls,[requested]);
  });
  test(`${moduleName}: controller failure retains the existing storage rollback`,async()=>{
    const f=fixture();await f.m.loadSettings();f.failController();
    await assert.rejects(f.m.setSetting(key,requested),/controller failure/);
    assert.equal(f.m.settings[0].value,initial);
    assert.equal(f.state().persisted,initial);
  });
  test(`${moduleName}: delayed rejected write preserves a newer selection`,async()=>{
    const f=fixture();await f.m.loadSettings();
    let rejectOlder,started;
    const signal=new Promise(resolve=>started=resolve);
    f.setHook(async value=>{
      if(value===requested){started();await new Promise((_,reject)=>rejectOlder=reject);}
    });
    const pending=f.m.setSetting(key,requested);
    const rejected=assert.rejects(pending,/late write unavailable/);
    await signal;
    await f.m.setSetting(key,newer);
    rejectOlder(Error("late write unavailable"));
    await rejected;
    assert.equal(f.m.settings[0].value,newer);
    assert.equal(f.state().persisted,newer);
  });
}
