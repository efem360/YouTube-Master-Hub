import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";

const source=await readFile(new URL("../src/shared/youtube-preferences.js",import.meta.url),"utf8");
function fixture(initialCookie="PREF=hl=fr&gl=CA&opaque=a=b&bare&dup=1&dup=2",initialUrl="https://www.youtube.com/watch?v=a&hl=fr&gl=CA&feature=keep#chapter"){
  let cookie=initialCookie, href=initialUrl, timeouts=new Set(), count=0, locked=Promise.resolve();
  const values={}, session=new Map();
  const scope={
    YTMH:{},URL,console,
    document:{get cookie(){return cookie},set cookie(v){const raw=v.split(";")[0];cookie=raw==="PREF="?"":raw;}},
    location:{get href(){return href},reload(){count++;}},
    history:{state:{fixture:true},replaceState(_,__,url){href=url;}},
    sessionStorage:{getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
    navigator:{locks:{request(_name,fn){const work=locked.then(fn);locked=work.catch(()=>{});return work;}}},
    setTimeout:fn=>{const id={fn};timeouts.add(id);return id;},clearTimeout:id=>timeouts.delete(id)
  };
  const storage={async get(key,fallback){return key in values?values[key]:fallback},async set(key,value){values[key]=value}};
  const boot=()=>{vm.runInNewContext(source,scope);return {
    lang:scope.YTMH.createYouTubePreferenceController(storage,"hl","preference.youtube.language",["fr","de","ja","en"]),
    region:scope.YTMH.createYouTubePreferenceController(storage,"gl","preference.youtube.region",["CA","US","JP"])
  }};
  const state=()=>({cookie,href,count});
  return {boot,state,storage,values,nativeCookie:v=>{cookie=v;},nativeUrl:v=>{href=v;},flush:()=>{for(const id of [...timeouts]){timeouts.delete(id);id.fn();}}};
}
test("language and region apply together and restore only owned fields in either order",async()=>{
  const f=fixture();const {lang,region}=f.boot();
  await Promise.all([lang.start("de"),region.start("US")]);
  assert.equal(f.state().cookie,"PREF=hl=de&gl=US&opaque=a=b&bare&dup=1&dup=2");
  assert.equal(new URL(f.state().href).searchParams.get("hl"),"de");
  assert.equal(new URL(f.state().href).searchParams.get("gl"),"US");
  f.flush();assert.equal(f.state().count,1,"both URL changes share one reload");
  await lang.stop();
  assert.equal(f.state().cookie,"PREF=hl=fr&gl=US&opaque=a=b&bare&dup=1&dup=2");
  await region.stop();
  assert.equal(f.state().cookie,"PREF=hl=fr&gl=CA&opaque=a=b&bare&dup=1&dup=2");
  assert.equal(f.state().href,"https://www.youtube.com/watch?v=a&hl=fr&gl=CA&feature=keep#chapter");
});
test("disabled selection has no site effect, reload does not recapture old ownership",async()=>{
  const f=fixture();let {lang}=f.boot();
  await lang.select("de");assert.equal(f.state().count,0);assert.match(f.state().cookie,/hl=fr/);
  await lang.start("de");f.flush();assert.equal(f.state().count,1);
  ({lang}=f.boot());await lang.start("de");f.flush();assert.equal(f.state().count,1,"already applied preference should not reload");
  await lang.select("en");await lang.stop();
  assert.match(f.state().cookie,/hl=fr/);
});
test("manual cookie and URL preferences are protected, including stale owned URL on reload",async()=>{
  const f=fixture();let {lang,region}=f.boot();
  await lang.start("de");await region.start("US");f.flush();
  f.nativeCookie("PREF=hl=ja&gl=US&opaque=changed");
  f.nativeUrl("https://www.youtube.com/watch?v=b&hl=de&gl=JP&feature=keep#chapter");
  await lang.stop();await region.stop();
  assert.equal(f.state().cookie,"PREF=hl=ja&gl=CA&opaque=changed");
  const u=new URL(f.state().href);
  assert.equal(u.searchParams.has("hl"),false);
  assert.equal(u.searchParams.get("gl"),"JP");
  assert.equal(u.hash,"#chapter");
});
test("import-style navigation to old URL after stop retries only the pending rollback",async()=>{
  const f=fixture();let {lang}=f.boot();await lang.start("de");
  const old=f.state().href;
  await lang.stop();
  f.nativeUrl(old);({lang}=f.boot());await lang.stop();
  assert.equal(new URL(f.state().href).searchParams.get("hl"),"fr");
  assert.match(f.state().cookie,/hl=fr/);
});
test("ambiguous cookie or duplicate owned field fails without changing other preferences",async()=>{
  for(const cookie of ["PREF=hl=fr&gl=CA; PREF=hl=ja","PREF=hl=fr&hl=ja&gl=CA"]){
    const f=fixture(cookie);const {lang}=f.boot();
    await assert.rejects(()=>lang.start("de"));
    assert.equal(f.state().cookie,cookie);
    assert.equal(f.values["preference.youtube.language.lifecycle"],undefined);
  }
});
test("portable backup omits transient ownership and import preserves local snapshot",async()=>{
  const panel=await readFile(new URL("../src/content/panel.js",import.meta.url),"utf8");
  assert.match(panel,/youtubePreferenceOwnershipKeys \|\| \[\]\) delete settings\[key\]/);
  assert.match(panel,/delete replacement\[key\];\s*const current = await storage\.get\(key, null\)/);
});

test("native change arriving during ownership persistence does not get overwritten or reload",async()=>{
  const f=fixture(), {lang}=f.boot();
  const save=f.storage.set;
  f.storage.set=async(key,value)=>{
    await save(key,value);
    if(value?.applied==="de")f.nativeCookie("PREF=hl=ja&gl=CA&opaque=latest");
  };
  await lang.start("de");f.flush();
  assert.equal(f.state().cookie,"PREF=hl=ja&gl=CA&opaque=latest");
  assert.equal(f.state().count,0);
  await lang.stop();assert.match(f.state().cookie,/hl=ja/);
});
test("failed ownership persistence restores the cookie before exposing a URL change",async()=>{
  const f=fixture(), {lang}=f.boot();
  const previous=f.state();
  f.storage.set=async()=>{throw new Error("storage unavailable")};
  await assert.rejects(()=>lang.start("de"),/storage unavailable/);
  f.flush();
  assert.deepEqual(f.state(),previous);
});
