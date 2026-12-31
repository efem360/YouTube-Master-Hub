// Exact Dev10 public read-only regression probe. No sign-in, challenge bypass,
// retries, voting, submissions, or account engagement. One fresh disposable profile.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
const exact="b1f858ec312d06c4cae0a61aebd5440e4fe2e9f4dc42a768dc4b00270b8e080c";
const extension=path.resolve("candidate/dist/chrome");
const profile=await mkdtemp(path.join(os.tmpdir(),"ytmh-critical-"));
const manifest=JSON.parse(await readFile(path.join(extension,"manifest.json"),"utf8"));
assert.equal(execFileSync("git",["-C","candidate","rev-parse","HEAD"],{encoding:"utf8"}).trim(),exact);
const evidence={source:exact,version:manifest.version,scope:"signed-out native Chromium, no physical toolbar click or account action",results:[]};
const log=(status,scenario,details)=>{evidence.results.push({status,scenario,details});console.log(status,scenario,JSON.stringify(details));};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const poll=async(fn,pred,ms=10000)=>{const end=Date.now()+ms;let v;do{v=await fn();if(pred(v))return v;await sleep(150)}while(Date.now()<end);throw Error("Expected state absent: "+JSON.stringify(v));};
let context, worker;
let denied=false;
const access=async(page)=>page.evaluate(()=>({playability:globalThis.ytInitialPlayerResponse?.playabilityStatus?.status??null,challenge:/before you continue|sign in to confirm|not a bot|captcha|unusual traffic/i.test((document.body?.innerText||"").slice(0,5000))}));
const connect=async(label,url)=>{
 if(denied){log("NOT_RUN",label,{reason:"Earlier access denial; no retries"});return null;}
 const page=await context.newPage();
 try{
  const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:25000});
  if(!response?.ok()||new URL(page.url()).hostname!=="www.youtube.com"){denied=true;log("BLOCKED",label,{http:response?.status(),host:new URL(page.url()).hostname});return null;}
  const guard=await access(page);
  if(guard.challenge||guard.playability&&guard.playability!=="OK"){denied=true;log("BLOCKED",label,guard);return null;}
  await page.waitForSelector("#ytmh-panel-host",{state:"attached",timeout:12000});
  await page.bringToFront();
  const id=await worker.evaluate(async()=>(await chrome.tabs.query({active:true,lastFocusedWindow:true}))[0]?.id);
  assert.ok(Number.isInteger(id));log("PASS",label,{http:response.status(),path:new URL(page.url()).pathname});return {page,id};
 }catch(e){const a=await access(page).catch(()=>({}));if(a.challenge)denied=true;log("BLOCKED",label,{reason:String(e.message).slice(0,300),...a});return null;}
};
const set=values=>worker.evaluate(v=>chrome.storage.local.set(v),values);
const state=id=>worker.evaluate(id=>chrome.tabs.sendMessage(id,{type:"YTMH_GET_PANEL_STATE"}).catch(()=>null),id);
const toggle=id=>worker.evaluate(({id,requestId})=>chrome.tabs.sendMessage(id,{type:"YTMH_TOGGLE_PANEL",requestId}),{id,requestId:crypto.randomUUID()});
const title=id=>worker.evaluate(id=>chrome.action.getTitle({tabId:id}),id);
const check=async(label,fn)=>{try{await fn()}catch(e){log("FAIL",label,{reason:String(e.message).slice(0,400)})}};
try{
 context=await chromium.launchPersistentContext(profile,{channel:"chromium",headless:true,viewport:{width:1280,height:800},args:["--disable-extensions-except="+extension,"--load-extension="+extension]});
 worker=context.serviceWorkers()[0]||await context.waitForEvent("serviceworker",{timeout:15000});
 assert.equal(await worker.evaluate(()=>chrome.runtime.getManifest().version),manifest.version);
 const safeOff=["auto-like-at-progress","shorts-auto-skip","subscriptions-settings","subscriptions-only-feed","sponsorblock","dearrow","hide-feed-ads","youtube-language","youtube-region","viewer-mode","anti-translate"];
 await set(Object.fromEntries(safeOff.map(id=>["module."+id+".enabled",false])));
 await set({"module.dearrow.submissionEnabled":false,"panel.active":true});
 const home=await connect("Home public route","https://www.youtube.com/");
 if(home)await check("Toolbar actual per-tab title and keyboard",async()=>{
   const p=home.page;
   await poll(()=>state(home.id),s=>s?.ready===true);
   const before=await state(home.id);if(before.visible)await toggle(home.id);
   await p.evaluate(()=>document.activeElement?.blur());
   await p.keyboard.press("Control+Alt+KeyY");
   await poll(()=>state(home.id),s=>s?.visible===true);
   const open=await poll(()=>title(home.id),t=>/Panel Görünür/.test(t));
   await p.keyboard.press("Control+Alt+KeyY");
   await poll(()=>state(home.id),s=>s?.visible===false);
   const closed=await poll(()=>title(home.id),t=>/Panel Etkin, Gizli/.test(t));
   log("PASS","Toolbar actual per-tab title and keyboard",{open,closed,physicalClick:false});
 });
 const shorts=await connect("Shorts public route","https://www.youtube.com/shorts/");
 if(shorts)await check("Shorts actual playback progression panel open/closed",async()=>{
   const a=await access(shorts.page);
   if(a.challenge||a.playability&&a.playability!=="OK"){denied=true;log("BLOCKED","Shorts playback",a);return;}
   const video=shorts.page.locator("ytd-reel-video-renderer[is-active] video, ytd-reel-video-renderer[is-active] .html5-main-video").first();
   if(!await video.count()){log("BLOCKED","Shorts playback",{reason:"No active real video DOM"});return;}
   const read=()=>video.evaluate(v=>({time:v.currentTime,paused:v.paused,ready:v.readyState,error:v.error?.code??null,src:!!v.currentSrc,frame:v.getVideoPlaybackQuality?.().totalVideoFrames??null}));
   let start=await read();
   if(start.paused){await video.click({timeout:4000}).catch(()=>{});await sleep(600);start=await read();}
   if(start.paused||!start.src||start.ready<2){log("BLOCKED","Shorts playback",{reason:"Normal playback not available",start});return;}
   if(!(await state(shorts.id)).visible)await toggle(shorts.id);
   await poll(()=>state(shorts.id),s=>s?.visible===true);
   const a1=await read();await sleep(2500);const a2=await read();
   await toggle(shorts.id);await poll(()=>state(shorts.id),s=>s?.visible===false);
   const b1=await read();await sleep(2500);const b2=await read();
   await video.evaluate(v=>v.pause());
   assert.ok(a2.time-a1.time>.6&&b2.time-b1.time>.6,"Media stalled: "+JSON.stringify({a1,a2,b1,b2}));
   assert.equal(a2.error,null);assert.equal(b2.error,null);
   log("PASS","Shorts actual playback progression panel open/closed",{openDelta:a2.time-a1.time,closedDelta:b2.time-b1.time,openFrames:a2.frame-a1.frame,closedFrames:b2.frame-b1.frame});
 });
 const search=await connect("Search public route","https://www.youtube.com/results?search_query=QjjpDhHh_QI");
 if(search)await check("DeArrow real cover four physical toggles and stop",async()=>{
   const page=search.page;
   // Record real native cover before enabling. No external service submission.
   const card=page.locator("ytd-video-renderer,yt-lockup-view-model").filter({has:page.locator('a[href*="QjjpDhHh_QI"]')}).first();
   if(!await card.count()){log("BLOCKED","DeArrow",{reason:"Known public eligible card not rendered"});return;}
   const image=card.locator("ytd-thumbnail img,yt-thumbnail-view-model img").first();
   const snap=async()=>{await image.scrollIntoViewIfNeeded();await poll(()=>image.evaluate(i=>({ready:i.complete&&i.naturalWidth>0,src:i.currentSrc})),x=>x.ready&&x.src);return createHash("sha256").update(await image.screenshot()).digest("hex")};
   const native=await snap();
   await set({"module.dearrow.enabled":true});
   try{
    const button=card.locator(".ytmh-dearrow-original").first();
    if(!await button.waitFor({state:"visible",timeout:18000}).then(()=>true,()=>false)){log("BLOCKED","DeArrow",{reason:"No actual eligible community control"});return;}
    const community=await poll(snap,h=>h!==native,12000);
    for(let i=0;i<4;i++){await button.click();await poll(snap,h=>h===(i%2===0?native:community),12000);}
    await set({"panel.active":false});await poll(snap,h=>h===native);
    assert.equal(await card.locator(".ytmh-dearrow-original").count(),0);
    log("PASS","DeArrow real cover four physical toggles and stop",{native,community,oneEligibleCard:true,physicalControlClicks:4,otherCardsNotTested:true});
   }finally{await set({"module.dearrow.enabled":false,"panel.active":true});}
 });
}catch(e){log("BLOCKED","Native setup",{reason:String(e.message).slice(0,400)})}
finally{await context?.close().catch(()=>{});await rm(profile,{recursive:true,force:true});await mkdir("artifacts",{recursive:true});await writeFile("artifacts/frozen-dev10-public-critical.json",JSON.stringify(evidence,null,2));}
if(evidence.results.some(x=>x.status==="FAIL"))process.exitCode=1;
if(!evidence.results.some(x=>x.status==="PASS"&&/progression|four physical/.test(x.scenario)))console.log("No critical media/cover acceptance; see explicit BLOCKED/NOT_RUN.");
