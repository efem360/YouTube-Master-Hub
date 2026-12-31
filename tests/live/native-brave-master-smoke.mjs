// Actual branded Brave binary, exact candidates, synthetic site only.
// No live YouTube/Google or store/account action; use a disposable profile.
import {chromium} from "playwright";
import assert from "node:assert/strict";
import {readFile,mkdir,mkdtemp,rm,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import os from "node:os";
import path from "node:path";
const browser=process.env.BRAVE_BINARY;
const exact={ytmh:"b1f858ec312d06c4cae0a61aebd5440e4fe2e9f4dc42a768dc4b00270b8e080c",gmh:"8c1bac83ec137ee2a53fd011e3f8115094923937"};
const report={browser:"Brave Browser",binaryVersion:execFileSync(browser,["--version"],{encoding:"utf8"}).trim(),scope:"exact source; real branded browser, fresh local developer install, controlled synthetic documents; no store, account or live site",projects:[]};
assert.match(report.binaryVersion,/Brave/i);
const poll=async(fn,pred,ms=10000)=>{let end=Date.now()+ms,v;do{v=await fn();if(pred(v))return v;await new Promise(r=>setTimeout(r,150));}while(Date.now()<end);throw Error("Expected state unavailable "+JSON.stringify(v));};
for(const [key,source] of Object.entries(exact)){
 const cwd=path.resolve(key),extension=path.join(cwd,"dist/chrome"),profile=await mkdtemp(path.join(os.tmpdir(),"master-brave-"));
 const rec={project:key,source,status:"BLOCKED",checks:[]};report.projects.push(rec);
 const pass=(n,c)=>{assert.ok(c,n);rec.checks.push(n);console.log("PASS",key,n)};
 let ctx;
 try{
  assert.equal(execFileSync("git",["-C",cwd,"rev-parse","HEAD"],{encoding:"utf8"}).trim(),source);
  const manifest=JSON.parse(await readFile(path.join(extension,"manifest.json"),"utf8"));
  const origin=key==="ytmh"?"https://www.youtube.com/":"https://www.google.com/";
  const html=key==="ytmh"?await readFile(path.join(cwd,"tests/live/browserstack-fixture.html"),"utf8"):"<!doctype html><title>GMH controlled Brave fixture</title><h1>Controlled search fixture</h1>";
  ctx=await chromium.launchPersistentContext(profile,{executablePath:browser,headless:false,chromiumSandbox:true,viewport:{width:1280,height:800},ignoreDefaultArgs:["--disable-extensions"],args:["--no-first-run","--disable-extensions-except="+extension,"--load-extension="+extension],timeout:45000});
  await ctx.route("**/*",r=>r.request().url()===origin&&r.request().resourceType()==="document"?r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}):r.abort());
  const pg=ctx.pages()[0]||await ctx.newPage();const response=await pg.goto(origin,{waitUntil:"domcontentloaded",timeout:20000});assert.equal(response.status(),200);
  pass("actual Brave identity",await pg.evaluate(async()=>typeof navigator.brave?.isBrave==="function"&&await navigator.brave.isBrave()));
  let worker=await poll(async()=>{for(const w of ctx.serviceWorkers()){if(!w.url().startsWith("chrome-extension://"))continue;try{const m=await w.evaluate(()=>({name:chrome.i18n.getMessage("extensionName")||chrome.runtime.getManifest().name,version:chrome.runtime.getManifest().version,label:chrome.runtime.getManifest().version_name}));if(m.name===(key==="ytmh"?"YouTube Master Hub":"Google Master Hub")&&m.version===manifest.version&&m.label===manifest.version_name)return w}catch{}}return null},Boolean,15000);
  pass("exact active MV3 runtime",!!worker);rec.status="FAIL";
  if(key==="ytmh"){
   const id=await worker.evaluate(async()=>(await chrome.tabs.query({active:true,lastFocusedWindow:true}))[0].id);
   const state=()=>worker.evaluate(id=>chrome.tabs.sendMessage(id,{type:"YTMH_GET_PANEL_STATE"}).catch(()=>null),id);
   await pg.waitForSelector("#ytmh-panel-host",{state:"attached",timeout:15000});await poll(state,s=>s?.ready===true);
   pass("actual panel host and message readiness",true);
   await pg.bringToFront();if((await state()).visible)await pg.keyboard.press("Control+Alt+KeyY");
   await pg.keyboard.press("Control+Alt+KeyY");await poll(state,s=>s?.visible===true);await pg.keyboard.press("Control+Alt+KeyY");await poll(state,s=>s?.visible===false);
   pass("physical shortcut opens and closes",true);
   await pg.keyboard.press("Control+Alt+KeyY");await poll(state,s=>s?.visible===true);
   // Use actual closed-root inspection only; do not modify site/extension logic.
   const cdp=await ctx.newCDPSession(pg);await cdp.send("DOM.enable");const doc=await cdp.send("DOM.getDocument",{depth:1,pierce:true});
   const host=await cdp.send("DOM.querySelector",{nodeId:doc.root.nodeId,selector:"#ytmh-panel-host"});const nd=await cdp.send("DOM.describeNode",{nodeId:host.nodeId,depth:1,pierce:true});const sr=nd.node.shadowRoots.find(x=>x.shadowRootType==="closed");assert.ok(sr);
   const root=(await cdp.send("DOM.resolveNode",{backendNodeId:sr.backendNodeId})).object.objectId;
   const lookup=async(sel,body,byValue=true)=>(await cdp.send("Runtime.callFunctionOn",{objectId:root,functionDeclaration:"function(selector){const node=this.querySelector(selector);"+body+"}",arguments:[{value:sel}],returnByValue:byValue})).result;
   const click=async(sel)=>{const obj=(await lookup(sel,"return node;",false)).objectId;assert.ok(obj);await cdp.send("DOM.scrollIntoViewIfNeeded",{objectId:obj});let box=(await cdp.send("DOM.getBoxModel",{objectId:obj})).model.content;await pg.mouse.click((box[0]+box[2]+box[4]+box[6])/4,(box[1]+box[3]+box[5]+box[7])/4);await cdp.send("Runtime.releaseObject",{objectId:obj});};
   const mod="hide-community-posts",inp='input[data-module-id="'+mod+'"]',cat='section:has('+inp+') > button.category-toggle[aria-expanded="false"]',label='article:has('+inp+') label.switch';
   if((await lookup(cat,"return !!node")).value)await click(cat);
   const checked=async()=>(await lookup(inp,"return !!node&&node.checked")).value;
   const initial=await checked();if(initial)await click(label);await poll(checked,x=>x===false);
   await click(label);await poll(checked,x=>x===true);await pg.waitForFunction(()=>getComputedStyle(document.querySelector("#post")).display==="none");
   assert.notEqual(await pg.locator("#normal-card").evaluate(e=>getComputedStyle(e).display),"none");
   await click(label);await poll(checked,x=>x===false);await pg.waitForFunction(()=>getComputedStyle(document.querySelector("#post")).display!=="none");
   if(initial)await click(label);pass("physical local control hides/restores fixture",true);
  }else{
   const launcher=pg.locator("#goai-launch"),panel=pg.locator("#goai-panel");
   await launcher.waitFor();assert.equal(await launcher.count(),1);await launcher.click();await panel.waitFor({state:"visible"});
   pass("actual launcher and original panel appearance",await panel.evaluate(e=>getComputedStyle(e).backgroundColor)==="rgb(16, 22, 38)");
   const q=pg.locator("#goai-query");await q.fill("controlled Brave fixture");await pg.locator("#goai-content details").first().locator("summary").click();await pg.locator('[data-op="intitle:"]').click();
   pass("advanced operator",await pg.locator('[data-remove-token="operator:intitle:"]').count()===1);
   for(const tab of ["search","tactics","translate","tools"]){await pg.locator('#goai-root [data-tab="'+tab+'"]').click();pass(tab+" tab renders",(await pg.locator("#goai-content").textContent()).length>50);}
   await pg.keyboard.press("Escape");await panel.waitFor({state:"hidden"});pass("Escape closes",true);
   await pg.keyboard.press("Control+Shift+o");await panel.waitFor({state:"visible"});pass("keyboard opens",true);
  }
  rec.status="PASS";
 }catch(e){rec.reason=String(e.message||e).slice(0,350);console.log(rec.status,key,rec.reason)}
 finally{await ctx?.close().catch(()=>{});await rm(profile,{recursive:true,force:true});}
}
await mkdir("artifacts",{recursive:true});await writeFile("artifacts/brave-native.json",JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report));if(report.projects.some(p=>p.status!=="PASS"))process.exitCode=1;
