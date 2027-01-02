// Issue #29 live probes: install the real built extension on Chromium in a new,
// logged-out test profile. Never sign in, submit, like, vote, comment, or attempt
// to work around consent/login/playability restrictions. Storage writes are to
// this temporary extension profile only. This tests toolbar state/title via the
// real extension API and keyboard/message paths, NOT a native toolbar mouse click.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const profile = await mkdtemp(path.join(os.tmpdir(), "ytmh-live-chromium-"));
const extension = path.resolve("dist/chrome");
const manifest = JSON.parse(await readFile(path.join(extension, "manifest.json"), "utf8"));
const report = {
  timestamp: new Date().toISOString(),
  commit: process.env.GITHUB_SHA || execFileSync("git", ["rev-parse", "HEAD"], {encoding:"utf8"}).trim(),
  extension: manifest.version,
  chromium: null,
  scope: "fresh logged-out Chrome profile; no account actions; no native toolbar click",
  results: [],
  extensionErrors: []
};
const add = (status, scenario, details) => {
  report.results.push({status, scenario, details});
  console.log(status, scenario, JSON.stringify(details));
};
const waitFor = async (fn, predicate, timeoutMs = 8000) => {
  const deadline = Date.now() + timeoutMs;
  let value;
  do {
    value = await fn();
    if (predicate(value)) return value;
    await new Promise(resolve => setTimeout(resolve, 150));
  } while (Date.now() < deadline);
  throw new Error("Timed out waiting for expected state: " + JSON.stringify(value));
};
const check = async (scenario, fn) => {
  try { add("PASS", scenario, await fn()); }
  catch (error) { add("FAIL", scenario, {reason: String(error.message || error)}); }
};
const blocked = (scenario, reason) => add("BLOCKED", scenario, {reason});
let context;
let worker;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: "chromium", headless: true, viewport: {width:1280, height:800},
    args: ["--disable-extensions-except=" + extension, "--load-extension=" + extension],
    timeout: 30000
  });
  report.chromium = context.browser()?.version() || null;
  worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker", {timeout:15000});
  const installed = await worker.evaluate(() => ({name: chrome.runtime.getManifest().name, version: chrome.runtime.getManifest().version}));
  assert.equal(installed.name, "YouTube Master Hub");
  assert.equal(installed.version, manifest.version);
  add("PASS", "unpacked extension and background service worker", installed);
  // Force engagement-producing and network-heavy features OFF for every live page
  // even if a future release changes their defaults. No account data is loaded.
  const safeOff = [
    "auto-like-at-progress", "shorts-auto-skip", "subscriptions-settings", 
    "subscriptions-only-feed", "sponsorblock", "dearrow", "hide-feed-ads", 
    "youtube-language", "youtube-region", "viewer-mode", "anti-translate"
  ];
  await worker.evaluate(ids => chrome.storage.local.set(Object.fromEntries(ids.map(id => ["module." + id + ".enabled", false]))), safeOff);
  const set = values => worker.evaluate(values => chrome.storage.local.set(values), values);
  const tabId = async page => {
    await page.bringToFront();
    return worker.evaluate(async () => (await chrome.tabs.query({active:true, lastFocusedWindow:true}))[0]?.id);
  };
  const state = id => worker.evaluate(id => chrome.tabs.sendMessage(id, {type:"YTMH_GET_PANEL_STATE"}).catch(() => null), id);
  const title = id => worker.evaluate(id => chrome.action.getTitle({tabId:id}), id);
  const panelReady = async (page, id) => {
    await page.waitForSelector("#ytmh-panel-host", {state:"attached", timeout:15000});
    return waitFor(() => state(id), s => s?.ready === true);
  };
  const toggleMessage = (id, requestId) => worker.evaluate(
    ({id, requestId}) => chrome.tabs.sendMessage(id, {type:"YTMH_TOGGLE_PANEL", requestId}),
    {id,requestId}
  );
  const watchErrors = page => {
    page.on("pageerror", error => {
      if (/YTMH/.test(String(error))) report.extensionErrors.push(String(error).slice(0,300));
    });
    page.on("console", message => {
      if (message.type()==="error" && /\[YTMH\]|\[YouTube Master Hub\]/.test(message.text()))
        report.extensionErrors.push(message.text().slice(0,300));
    });
  };
  const connect = async (page, scenario, url) => {
    watchErrors(page);
    try {
      const response = await page.goto(url,{waitUntil:"domcontentloaded",timeout:25000});
      const landed = new URL(page.url());
      if (!response?.ok() || landed.hostname !== "www.youtube.com") {
        blocked(scenario, "HTTP " + (response?.status() ?? "unknown") + "; redirected hostname " + landed.hostname);
        return null;
      }
      const id = await tabId(page);
      if (!Number.isInteger(id)) throw new Error("No active browser tab ID");
      try {
        const ready = await panelReady(page,id);
        add("PASS", scenario + " live response + content panel", {status:response.status(), path:landed.pathname, ready:ready.ready});
        return {id,page};
      } catch(error) {
        // A 200 consent or restricted page is not a successful module test.
        const access = await page.evaluate(() => {
          const t = (document.body?.innerText || "").slice(0,4000);
          return /before you continue|cookies|consent|sign in to confirm|not a bot|captcha|giriş yap/i.test(t);
        });
        if (access) blocked(scenario, "Public page requires consent/access verification; not bypassed");
        else add("FAIL", scenario + " content panel", {reason:String(error.message || error)});
        return null;
      }
    } catch(error) {
      blocked(scenario, "Navigation unavailable: " + String(error.message || error).slice(0,300));
      return null;
    }
  };
  const first = context.pages()[0] || await context.newPage();
  const home = await connect(first,"home","https://www.youtube.com/");
  if (home) {
    await check("panel keyboard shortcut and actual per-tab toolbar title", async () => {
      assert.equal((await state(home.id)).visible,false);
      await first.evaluate(() => document.activeElement?.blur());
      await first.keyboard.press("Control+Alt+KeyY");
      await waitFor(() => state(home.id), s => s?.visible===true);
      const openTitle = await waitFor(() => title(home.id), t => /Panel Görünür/.test(t));
      await first.keyboard.press("Control+Alt+KeyY");
      await waitFor(() => state(home.id), s => s?.visible===false);
      const closedTitle = await waitFor(() => title(home.id), t => /Panel Etkin, Gizli/.test(t));
      return {openTitle, closedTitle, nativeToolbarClick:false};
    });
    await check("panel message routing and same request ID deduplication", async () => {
      const before = await state(home.id);
      const requestId = "issue29-check-1";
      const firstResponse = await toggleMessage(home.id,requestId);
      assert.equal(firstResponse.ok,true);
      const after = await waitFor(() => state(home.id), s => s?.visible!==before.visible);
      const duplicate = await toggleMessage(home.id,requestId);
      assert.equal(duplicate.duplicate,true);
      assert.equal((await state(home.id)).visible,after.visible);
      if (after.visible) await toggleMessage(home.id,"issue29-check-close");
      return {firstResponse,duplicate};
    });
    const masthead = first.locator("#masthead-container");
    // The content panel can be ready before YouTube has rendered its masthead.
    await masthead.waitFor({state:"attached", timeout:8000}).catch(()=>{});
    if (!(await masthead.count())) blocked("masthead hover/focus/mobile", "masthead not available on logged-out page");
    else await check("masthead hover/focus 1280px and 390px plus restore", async () => {
      // Inspect the real hit target and focus state, rather than assuming that
      // a broad container's center or first descendant is interactable.
      // Chromium may report matches(":hover") as false on a pointer-events:none
      // wrapper even while the child hit causes its CSS hover rule to apply.
      // The real hit-test, focus proof and opacity transitions are acceptance;
      // pseudo-state booleans are diagnostic evidence, not extra conditions.
      const inspect=()=>masthead.evaluate(node=>{
        const box=node.getBoundingClientRect();
        const style=getComputedStyle(node);
        return {
          opacity:style.opacity,
          hovered:node.matches(":hover"),
          focused:node.matches(":focus-within"),
          activeTag:document.activeElement?.tagName || null,
          enabledStyle:!!document.querySelector("#ytmh-hide-masthead-style"),
          pointerEvents:style.pointerEvents,
          rect:{x:Math.round(box.x),y:Math.round(box.y),width:Math.round(box.width),height:Math.round(box.height)},
          viewport:{width:innerWidth,height:innerHeight}
        };
      });
      const choosePoint=inside=>masthead.evaluate((node,inside)=>{
        const box=node.getBoundingClientRect();
        const visible=rect=>rect.width>0&&rect.height>0&&rect.right>0&&rect.bottom>0&&rect.left<innerWidth&&rect.top<innerHeight;
        const rects=inside
          ? [...node.querySelectorAll("button,input,a[href],[tabindex]")].map(el=>el.getBoundingClientRect()).filter(visible).concat([box])
          : [{left:0,top:0,right:innerWidth,bottom:innerHeight,width:innerWidth,height:innerHeight}];
        for(const rect of rects){
          const left=Math.max(0,rect.left), right=Math.min(innerWidth-1,rect.right);
          const top=Math.max(0,rect.top), bottom=Math.min(innerHeight-1,rect.bottom);
          if(right<=left||bottom<=top)continue;
          for(const fy of (inside?[.5,.2,.8]:[.85,.65,.5,.25]))for(const fx of [.5,.15,.85]){
            const x=Math.round(left+(right-left)*fx), y=Math.round(top+(bottom-top)*fy);
            const hit=document.elementFromPoint(x,y);
            if(hit && (node===hit||node.contains(hit))===inside)return {x,y,hitTag:hit.tagName};
          }
        }
        return null;
      },inside);
      const focusRealControl=()=>masthead.evaluate(node=>{
        for(const el of node.querySelectorAll("button:not([disabled]), input:not([disabled]), a[href], [tabindex]")){
          if(el.tabIndex<0||el.getAttribute("aria-hidden")==="true"||el.closest("[inert],[hidden]"))continue;
          const rect=el.getBoundingClientRect(), style=getComputedStyle(el);
          if(rect.width<=0||rect.height<=0||style.visibility==="hidden"||style.display==="none")continue;
          if(rect.right<=0||rect.bottom<=0||rect.left>=innerWidth||rect.top>=innerHeight)continue;
          el.focus({preventScroll:true});
          if(node.contains(document.activeElement)||node.matches(":focus-within"))return el.tagName;
        }
        return null;
      });
      const blur=()=>first.evaluate(()=>document.activeElement?.blur());
      const original=(await inspect()).opacity;
      const stages=[];
      const stage=async(name,action,predicate)=>{
        try{
          const input=await action();
          const result=await waitFor(inspect,predicate);
          const evidence={name,...result,input:input??null};
          stages.push(evidence);
          console.log("MASTHEAD_STAGE",JSON.stringify(evidence));
          return result;
        }catch(error){
          const observed=await inspect().catch(()=>null);
          throw new Error(name+": "+String(error.message||error)+"; observed "+JSON.stringify(observed));
        }
      };
      const move=async inside=>{
        const point=await choosePoint(inside);
        assert.ok(point,"No "+(inside?"masthead":"non-masthead")+" hit-testable point in the visible viewport");
        await first.mouse.move(point.x,point.y);
        return point;
      };
      let failure;
      try{
        await blur();
        await move(false);
        await set({"module.hide-masthead.enabled":true});
        for(const width of [1280,390]){
          await first.setViewportSize({width,height:width===1280?800:720});
          await stage(width+"px hidden initially",async()=>{
            await blur(); return move(false);
          },s=>s.enabledStyle&&s.opacity==="0");
          await stage(width+"px pointer hover",()=>move(true),s=>s.enabledStyle&&s.opacity==="1");
          await stage(width+"px pointer departed",()=>move(false),s=>s.enabledStyle&&s.opacity==="0");
          await stage(width+"px focus real masthead descendant",async()=>{
            const focusedTag=await focusRealControl();
            assert.ok(focusedTag,"No visible and actually focusable control in masthead");
            return {focusedTag};
          },s=>s.enabledStyle&&s.opacity==="1");
          await stage(width+"px focus cleared",blur,s=>s.enabledStyle&&s.opacity==="0");
        }
      }catch(error){failure=error;}
      finally {
        await set({"module.hide-masthead.enabled":false});
        await first.setViewportSize({width:1280,height:800});
        await blur();
        await move(false).catch(()=>{});
      }
      try{
        await stage("disable restores original opacity",async()=>{},s=>!s.enabledStyle&&s.opacity===original);
      }catch(error){if(!failure)failure=error;}
      if(failure)throw failure;
      return {original,restored:(await inspect()).opacity,stages};
    });
    const favicon = () => first.locator('link[rel~="icon"]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute("href")));
    const icons = await favicon();
    if (!icons.length) blocked("favicon replacement", "No source favicon observed");
    else await check("favicon choice and restoration",async()=>{
      let changed;
      try {
        await set({"module.youtube-logo-style.classicLogoChoice":"2017","module.youtube-logo-style.favicon":"1","module.youtube-logo-style.enabled":true});
        changed=await waitFor(favicon, list=>list.some(href=>href?.startsWith("chrome-extension://")));
      } finally { await set({"module.youtube-logo-style.enabled":false}); }
      await waitFor(favicon,list=>JSON.stringify(list)===JSON.stringify(icons));
      return {before:icons.length,changed:changed.length,restored:true};
    });
  }
  const search = await connect(await context.newPage(),"search","https://www.youtube.com/results?search_query=javascript");
  if (search && home) await check("two-tab active state, storage synchronization, disable cleanup", async()=>{
    try {
      await set({"module.hide-masthead.enabled":true});
      for(const tab of [home,search]) await tab.page.waitForSelector("#ytmh-hide-masthead-style",{state:"attached",timeout:8000});
      await set({"panel.active":false});
      for(const tab of [home,search]) await waitFor(()=>state(tab.id),s=>s?.active===false);
      for(const tab of [home,search]) await tab.page.waitForSelector("#ytmh-hide-masthead-style",{state:"detached",timeout:8000});
      await set({"panel.active":true});
      for(const tab of [home,search]) await waitFor(()=>state(tab.id),s=>s?.active===true);
      for(const tab of [home,search]) await tab.page.waitForSelector("#ytmh-hide-masthead-style",{state:"attached",timeout:8000});
    } finally { await set({"module.hide-masthead.enabled":false,"panel.active":true}); }
    for(const tab of [home,search]) await tab.page.waitForSelector("#ytmh-hide-masthead-style",{state:"detached",timeout:8000});
    return {tabs:2,restored:true};
  });
  const watch = await connect(await context.newPage(),"watch","https://www.youtube.com/watch?v=jNQXAC9IVRw");
  if (watch) {
    const playability = await watch.page.evaluate(()=>globalThis.ytInitialPlayerResponse?.playabilityStatus?.status || null);
    add("INFO","watch playability observation",{playability});
    if(playability && playability!=="OK") blocked("normal playback, live PiP playback and media progression", "YouTube playability status " + playability + "; not bypassed");
    else blocked("normal playback, live PiP playback and media progression", "This logged-out smoke intentionally does not start media playback");
    const v = watch.page.locator("video.html5-main-video").first();
    if(!(await v.count())) blocked("PiP property and cleanup on live player DOM","No actual video element available");
    else await check("PiP property and cleanup on live player DOM",async()=>{
      const readPiP=()=>v.evaluate(node=>({disabled:node.disablePictureInPicture,attr:node.getAttribute("disablepictureinpicture")}));
      const original=await readPiP();
      try {
        await set({"module.disable-picture-in-picture.enabled":true});
        await waitFor(readPiP,s=>s.disabled===true&&s.attr!==null);
      } finally { await set({"module.disable-picture-in-picture.enabled":false}); }
      await waitFor(readPiP,s=>JSON.stringify(s)===JSON.stringify(original));
      return {initial:original,restored:await readPiP(),nativePipMenuTested:false};
    });
  }
  await connect(await context.newPage(),"shorts","https://www.youtube.com/shorts/");
  blocked("account-required live acceptance","Auto-like, subscriptions scan/TXT, own avatar, authenticated controls, community submissions and votes require separate controlled fixture or expressly authorized test account");
  if(report.extensionErrors.length) add("FAIL","extension-specific page console",{count:report.extensionErrors.length});
  else add("PASS","extension-specific page console",{count:0});
} catch(error) {
  add("BLOCKED","Chromium launch or service worker setup",{reason:String(error.message || error).slice(0,500)});
} finally {
  await context?.close().catch(()=>{});
  await rm(profile,{recursive:true,force:true});
  await mkdir("artifacts",{recursive:true});
  await writeFile("artifacts/issue29-live-chromium.json",JSON.stringify(report,null,2)+"\n");
}
const failures=report.results.filter(row=>row.status==="FAIL");
const accessible=report.results.some(row=>row.status==="PASS"&&row.scenario.endsWith("live response + content panel"));
if(failures.length) process.exitCode=1;
else if(!accessible) process.exitCode=2;
