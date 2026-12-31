import { approval, credentials, readPlan } from './browserstack-gates.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const mode=process.argv[2]||'plan';
const result={provider:'BrowserStack Automate',browser:'Chrome for Testing',mode,status:'BLOCKED',source:process.env.SOURCE_SHA||null,scope:'Synthetic fixture only; no live YouTube/account/media; no release.',checks:[]};
let browser,page,sessionId,auth,stage='approval';
const fixtureURL='https://www.youtube.com/';
const step=(name)=>{result.checks.push(name);};
const wait=async(fn,pred,ms=15000)=>{const end=Date.now()+ms; while(Date.now()<end){try{const v=await fn();if(pred(v))return v;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error('timeout');};
const executor=(action,args)=>page.evaluate(()=>{},`browserstack_executor: ${JSON.stringify({action,...(args?{arguments:args}:{})})}`);
const authFetch=(url,options)=>fetch(url,{...options,headers:{Authorization:auth.authorization,...options.headers},redirect:'error',signal:AbortSignal.timeout(15000)});
try {
  approval(mode);auth=credentials();stage='plan';const plan=await readPlan(auth);result.plan=plan;
  if(mode==='plan'){result.status='READ_ONLY_OK';step('GET plan capacity');}
  else {
    if(!plan.eligible)throw Error('no verified free parallel/no queue');
    stage='validate package';const zip=await readFile('test-package/chrome.zip');const manifest=JSON.parse(await readFile('test-package/chrome-manifest.json','utf8'));const expected=(await readFile('test-package/chrome.sha256','utf8')).trim();assert.match(expected,/^[a-f0-9]{64}$/);assert.equal(createHash('sha256').update(zip).digest('hex'),expected);assert.ok(zip.length>0&&zip.length<10*1024*1024);assert.equal(manifest.manifest_version,3);const manifestName=manifest.name==='__MSG_extensionName__'?(assert.equal(manifest.default_locale,'tr'),JSON.parse(execFileSync('unzip',['-p','test-package/chrome.zip','_locales/tr/messages.json'],{encoding:'utf8'})).extensionName.message):manifest.name;assert.equal(manifestName,'YouTube Master Hub');assert.ok(manifest.version_name);result.packageSha256=expected;
    stage='upload exact package';const form=new FormData();form.append('file',new Blob([zip],{type:'application/zip'}),'ytmh-chrome.zip');const u=await authFetch('https://api-cloud.browserstack.com/automate/upload-media',{method:'POST',body:form});assert.ok(u.ok);const upload=await u.json();assert.match(upload.media_url,/^media:\/\/[A-Za-z0-9._-]+$/);
    // Recheck immediately before starting the single authorised remote session.
    stage='plan capacity recheck';assert.ok((await readPlan(auth)).eligible);
    stage='connect single Chrome for Testing session';const {chromium}=await import('playwright');const caps={browser:'chromefortesting',os:'Windows',osVersion:'11',build:'YTMH sponsored synthetic smoke',name:'Chrome extension smoke', 'browserstack.playwrightVersion':'1.64','browserstack.username':auth.username,'browserstack.accessKey':auth.accessKey,'browserstack.uploadMedia':[upload.media_url],'browserstack.networkLogs':false,'browserstack.debug':false,'browserstack.video':false};
    browser=await chromium.connectOverCDP(`wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(JSON.stringify(caps))}`,{timeout:45000});const context=browser.contexts()[0];assert.ok(context);const html=await readFile(new URL('./browserstack-fixture.html',import.meta.url),'utf8');await context.route('**/*',r=>r.request().url()===fixtureURL&&r.request().resourceType()==='document'?r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}):r.abort());page=await context.newPage();
    stage='session identity';const details=JSON.parse(await executor('getSessionDetails'));sessionId=details.hashed_id;assert.match(sessionId,/^[a-zA-Z0-9_-]{16,100}$/);const actualBrowser=String(details.browser||details.browser_name||'');assert.match(actualBrowser,/^chromefortesting$/i);result.providerBrowser=actualBrowser;result.providerBrowserVersion=String(details.browser_version||'unknown').match(/^[0-9]+(?:\.[0-9]+)*$/)?.[0]||'unknown';step('provider reports Chrome for Testing');
    stage='native extension and fixture';const resp=await page.goto(fixtureURL,{waitUntil:'domcontentloaded',timeout:15000});assert.equal(resp.status(),200);assert.equal(await page.title(),'YTMH controlled extension smoke');await page.locator('#ytmh-panel-host').waitFor({state:'attached',timeout:15000});
    const worker=await wait(async()=>{for(const w of context.serviceWorkers()){if(!w.url().startsWith('chrome-extension://'))continue;try{const m=await w.evaluate(()=>chrome.runtime.getManifest());if(m.name===manifestName&&m.version===manifest.version&&m.version_name===manifest.version_name)return w;}catch{}}return null;},Boolean);step('runtime exact loaded MV3 package and panel');
    const tabId=await worker.evaluate(async url=>(await chrome.tabs.query({url}))[0]?.id,fixtureURL);assert.ok(Number.isInteger(tabId));const state=()=>worker.evaluate(id=>chrome.tabs.sendMessage(id,{type:'YTMH_GET_PANEL_STATE'}).catch(()=>null),tabId);await wait(state,s=>s?.ready===true&&s.active===true&&s.visible===false);await page.bringToFront();
    stage='native keyboard and module';await page.keyboard.press('Control+Alt+KeyY');await wait(state,s=>s?.visible===true);step('physical shortcut opened actual panel');
    if(mode==='percy'){stage='one visual baseline snapshot';const percy=await import('@percy/playwright');const percyScreenshot=percy.percyScreenshot??percy.default?.percyScreenshot;assert.equal(typeof percyScreenshot,'function');await percyScreenshot(page,'YTMH controlled panel');step('one Percy screenshot requested');}
    await page.keyboard.press('Control+Alt+KeyY');await wait(state,s=>s?.visible===false);step('physical shortcut closed actual panel');
    const key='module.hide-community-posts.enabled';const before=await worker.evaluate(k=>chrome.storage.local.get(k),key);assert.notEqual(before[key],true);await worker.evaluate(k=>chrome.storage.local.set({[k]:true}),key);await wait(()=>page.locator('#post').evaluate(el=>getComputedStyle(el).display),v=>v==='none');assert.notEqual(await page.locator('#normal-card').evaluate(el=>getComputedStyle(el).display),'none');
    await worker.evaluate(k=>chrome.storage.local.set({[k]:false}),key);await wait(()=>page.locator('#post').evaluate(el=>getComputedStyle(el).display),v=>v!=='none');step('local module hide/restore');
    stage='hold 12 seconds and reverify';const started=Date.now();await page.waitForTimeout(12000);assert.ok(Date.now()-started>=12000);await wait(state,s=>s?.ready===true);assert.equal(await page.locator('video').count(),0);step('actual session remains usable >10s');result.holdSeconds=12;
    stage='mark provider session';await executor('setSessionStatus',{status:'passed',reason:'Controlled exact extension smoke passed'});result.status='PASS';
  }
} catch {result.status=result.status==='READ_ONLY_OK'?'READ_ONLY_OK':(browser?'FAIL':'BLOCKED');result.stage=stage;if(page){try{await executor('setSessionStatus',{status:'failed',reason:'Controlled smoke stopped at '+stage});}catch{}}}
finally {
  try{await browser?.close();}catch{if(result.status==='PASS')result.status='FAIL';}
  if(sessionId&&auth){try{const r=await authFetch('https://api.browserstack.com/automate/sessions/'+encodeURIComponent(sessionId)+'.json',{method:'GET',headers:{Accept:'application/json'}});if(r.ok){const j=await r.json(),s=j.automation_session;if(s&&s.hashed_id===sessionId&&/^chromefortesting$/i.test(String(s.browser||s.browser_name||''))){result.providerSessionIdDigest=createHash('sha256').update(sessionId).digest('hex');result.providerRestVerified=true;result.providerRestStatus=['passed','failed','running','done','completed'].includes(s.status)?s.status:'unconfirmed';}}}catch{}}
  if(result.status==='PASS'&&(!result.providerRestVerified||result.providerRestStatus==='failed'||result.providerRestStatus==='unconfirmed')){result.status='FAIL';result.stage='provider REST evidence';}
  await mkdir('artifacts',{recursive:true});await writeFile('artifacts/browserstack-result.json',JSON.stringify(result,null,2)+'\n');console.log(`BrowserStack status: ${result.status}; stage: ${result.stage||'completed'}; checks=${result.checks.length}`);if(!['PASS','READ_ONLY_OK'].includes(result.status))process.exitCode=1;
}
