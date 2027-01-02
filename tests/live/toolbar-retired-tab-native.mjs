// Native Chromium only, using the exact unpacked package in an isolated profile.
// Network requests are fulfilled/blocked locally. No real YouTube account, media,
// remote provider, credentials or user settings. API delay hooks are test-only.
import assert from "node:assert/strict";
import {mkdir,mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import os from "node:os";
import path from "node:path";
import {chromium} from "playwright";
const pkg=path.resolve("dist/chrome");
const work=await mkdtemp(path.join(os.tmpdir(),"ytmh-retired-native-"));
const manifest=JSON.parse(await readFile(path.join(pkg,"manifest.json"),"utf8"));
const report={scope:"actual native unpacked Chromium, local synthetic fixture, controlled API completion timing; not live YouTube or store release",commit:process.env.GITHUB_SHA||null,sourceSha256:createHash("sha256").update(await readFile(path.join(pkg,"src/background.js"))).digest("hex"),version:manifest.version_name||manifest.version,checks:[],consoleWarnings:[]};
let context;
async function waitFor(read,predicate,stage,timeout=15000){
  const end=Date.now()+timeout;
  do{const v=await read();if(predicate(v))return v;await new Promise(r=>setTimeout(r,50));}while(Date.now()<end);
  throw Error("Timed out: "+stage);
}
function pass(name,details={}){report.checks.push({status:"PASS",name,...details});console.log("PASS",name,JSON.stringify(details));}
try{
  context=await chromium.launchPersistentContext(work,{channel:"chromium",headless:true,args:["--disable-extensions-except="+pkg,"--load-extension="+pkg],timeout:30000});
  const capture=msg=>{const text=msg.text();if(/runtime\.lastError|No tab with id|toolbar icon update failed/i.test(text))report.consoleWarnings.push(text.slice(0,300));};
  context.on("console",capture);
  await context.route("**/*",route=>route.request().url()==="https://www.youtube.com/"?route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>YTMH local native fixture</title><div id=page-manager></div>"}):route.abort());
  const worker=await waitFor(()=>context.serviceWorkers().find(w=>w.url().startsWith("chrome-extension://")),Boolean,"extension worker");
  worker.on("console",capture);
  const native=await worker.evaluate(()=>{
    const m=chrome.runtime.getManifest();
    return {id:chrome.runtime.id,name:m.name.startsWith("__MSG_")?chrome.i18n.getMessage(m.name.slice(6,-2)):m.name,version:m.version,versionName:m.version_name};
  });
  assert.equal(native.name,"YouTube Master Hub");assert.equal(native.version,manifest.version);assert.equal(native.versionName,manifest.version_name);
  pass("exact native extension manifest",native);
  const control=context.pages()[0]||await context.newPage();
  const session=await context.newCDPSession(control); const version=await session.send("Browser.getVersion");await session.detach();
  report.browser=version.product;assert.match(report.browser,/Chrome|Chromium/);
  const target=await context.newPage();
  await target.goto("https://www.youtube.com/",{waitUntil:"domcontentloaded"});
  await target.locator("#ytmh-panel-host").waitFor({state:"attached",timeout:15000});
  await target.bringToFront();
  const targetId=await waitFor(()=>worker.evaluate(async()=>{const tabs=await chrome.tabs.query({active:true,lastFocusedWindow:true});return tabs[0]?.id}),Number.isInteger,"active target tab");
  assert.ok(Number.isInteger(targetId));
  // Wrap genuine browser APIs only to hold delivery of a real tabs.query result.
  // Calls and results still go through their native implementation.
  const installed=await worker.evaluate(id=>{
    const api=globalThis.browser||globalThis.chrome;
    const data={id,armed:true,captured:false,removed:false,released:false,afterRemoved:[],all:[],nativeErrors:[]};
    globalThis.__ytmhRetiredNative=data;
    const originalQuery=api.tabs.query.bind(api.tabs);
    const originalIcon=api.action.setIcon.bind(api.action);
    const originalTitle=api.action.setTitle.bind(api.action);
    const removed=tabId=>{if(tabId===id)data.removed=true;};
    api.tabs.onRemoved.addListener(removed);
    const query=async info=>{
      const rows=await originalQuery(info);
      if(data.armed&&Object.keys(info||{}).length===0&&rows.some(t=>t.id===id)){
        data.armed=false;data.captured=true;
        await new Promise(resolve=>data.release=resolve);
        data.released=true;
      }
      return rows;
    };
    const wrap=(kind,fn)=>async details=>{
      if(details.tabId===id){
        data.all.push(kind);
        if(data.removed)data.afterRemoved.push(kind);
      }
      try{return await fn(details)}catch(e){
        if(details.tabId===id)data.nativeErrors.push(String(e?.message||e).slice(0,200));
        throw e;
      }
    };
    api.tabs.query=query;
    api.action.setIcon=wrap("icon",originalIcon);
    api.action.setTitle=wrap("title",originalTitle);
    return api.tabs.query===query;
  },targetId);
  assert.equal(installed,true,"native query instrumentation installed");
  await worker.evaluate(async()=>{
    const api=globalThis.browser||globalThis.chrome;
    const stored=await api.storage.local.get("panel.active");
    await api.storage.local.set({"panel.active":stored["panel.active"]===false});
  });
  await waitFor(()=>worker.evaluate(()=>globalThis.__ytmhRetiredNative.captured),Boolean,"native query captured target");
  await target.close();
  await waitFor(()=>worker.evaluate(()=>globalThis.__ytmhRetiredNative.removed),Boolean,"native onRemoved");
  const missing=await worker.evaluate(async id=>{try{await chrome.tabs.get(id);return null}catch(e){return String(e?.message||e)}},targetId);
  assert.match(missing,/No tab with id/i);pass("actual Chrome reports the closed tab as missing",{error:missing});
  await worker.evaluate(()=>globalThis.__ytmhRetiredNative.release());
  await waitFor(()=>worker.evaluate(()=>globalThis.__ytmhRetiredNative.released),Boolean,"query delivery completed");
  // An event-loop completion barrier plus a fresh native query, not a live site.
  await worker.evaluate(async()=>{await new Promise(r=>setTimeout(r,300));await chrome.tabs.query({});});
  const stats=await worker.evaluate(()=>{const d=globalThis.__ytmhRetiredNative;return {afterRemoved:d.afterRemoved,all:d.all,nativeErrors:d.nativeErrors}});
  assert.deepEqual(stats.afterRemoved,[],"no icon/title operation on retired tab after delivering stale native query");
  pass("retired native tab ignored after delayed tab enumeration",{writesAfterRemoval:stats.afterRemoved.length,initialWrites:stats.all.length});
  // Positive control: an open replacement remains operational after closure.
  await worker.evaluate(()=>chrome.storage.local.set({"panel.active":true}));
  const replacement=await context.newPage();
  await replacement.goto("https://www.youtube.com/",{waitUntil:"domcontentloaded"});
  await replacement.locator("#ytmh-panel-host").waitFor({state:"attached",timeout:15000});
  await replacement.bringToFront();
  const state=await waitFor(()=>worker.evaluate(async()=>{const t=(await chrome.tabs.query({active:true,lastFocusedWindow:true}))[0];return t?chrome.tabs.sendMessage(t.id,{type:"YTMH_GET_PANEL_STATE"}).catch(()=>null):null}),v=>v?.ready===true,"replacement content state");
  assert.equal(state?.ready,true);pass("replacement fixture receives actual content message",{ready:state.ready});
  report.status="PASS";
}catch(error){report.status="FAIL";report.error=String(error?.stack||error).slice(0,2000);console.error(report.error);process.exitCode=1}
finally{if(context)await context.close().catch(()=>{});await rm(work,{recursive:true,force:true});await mkdir("artifacts",{recursive:true});await writeFile("artifacts/toolbar-retired-native.json",JSON.stringify(report,null,2)+"\n");}
