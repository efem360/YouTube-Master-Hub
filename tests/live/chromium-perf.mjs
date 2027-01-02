// Read-only #29 measurement: two isolated logged-out browser profiles, no clicks,
// login, playback, consent bypass, account operations, or external writes.
// This is a single paired observation, not an SLA or a fan/thermal measurement.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";

const routes = [
  ["home","https://www.youtube.com/"],
  ["watch","https://www.youtube.com/watch?v=aqz-KE-bpKQ"],
  ["search","https://www.youtube.com/results?search_query=blender+open+movie"],
  ["shorts","https://www.youtube.com/shorts/4Ua7OEjZFxc"]
];
const roots = [];
const contexts = [];
const extension = path.resolve("dist/chrome");
const manifest = JSON.parse(await readFile(path.join(extension, "manifest.json"), "utf8"));
const report = {
  timestamp: new Date().toISOString(),
  commit: process.env.GITHUB_SHA || execFileSync("git", ["rev-parse", "HEAD"], {encoding:"utf8"}).trim(),
  extension: manifest.version,
  chromium: null,
  logicalCpus: os.cpus().length,
  scope: "Paired fresh profiles, no accounts or media playback, default settings except explicit safety-off engagement modules. 60s per route. CPU = observed Linux process-tree user+system CPU time / elapsed, as percentage of one logical core, includes browser and children. Concurrent load, dynamic results, and exits between samples limit comparisons.",
  results: []
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const stat = pid => {
  try {
    const raw = readFileSync("/proc/" + pid + "/stat", "utf8");
    // Fields after command name (may itself contain spaces/parentheses).
    const fields = raw.slice(raw.lastIndexOf(")") + 2).split(" ");
    return {pid:+pid, parent:+fields[1], ticks:+fields[11] + +fields[12], start:fields[19]};
  } catch { return null; }
};
const processes = () => readdirSync("/proc").filter(x => /^\d+$/.test(x)).map(stat).filter(Boolean);
const descendants = (root, rows) => {
  const ids = new Set([root]);
  let changed;
  do {
    changed = false;
    for (const p of rows) if (ids.has(p.parent) && !ids.has(p.pid)) { ids.add(p.pid); changed = true; }
  } while (changed);
  return rows.filter(p => ids.has(p.pid));
};
const findRoot = profile => {
  // The launched browser must be in this Node process's tree; inspect only
  // these descendants, never unrelated browser processes or profiles.
  const candidates = descendants(process.pid, processes()).filter(p => {
    try {
      const args = readFileSync("/proc/" + p.pid + "/cmdline", "utf8").split("\0");
      return args.includes("--user-data-dir=" + profile) && !args.some(a => a.startsWith("--type="));
    } catch { return false; }
  });
  if (candidates.length !== 1) throw new Error("Could not uniquely identify launched browser process");
  return candidates[0].pid;
};
const ticks = (root, rows) => new Map(descendants(root, rows).map(p => [p.pid + ":" + p.start, p.ticks]));
const delta = (before, after) => {
  let total = 0;
  // New descendants contribute accrued ticks; vanished descendants' final ticks
  // cannot be observed. PID+start avoids counting reused process IDs.
  for (const [id, value] of after) total += Math.max(0, value - (before.get(id) || 0));
  return total;
};
const summary = vals => {
  if (!vals.length) return {n:0, p95:null, max:null, over50:0};
  const sorted = [...vals].sort((a,b) => a-b);
  return {n:vals.length, p95:Math.round(sorted[Math.ceil(vals.length*.95)-1]*10)/10,
    max:Math.round(sorted.at(-1)*10)/10, over50:vals.filter(x=>x>=50).length};
};
const add = (route, status, details) => {
  const result = {route,status,...details}; report.results.push(result);
  console.log(JSON.stringify(result));
};
const write = async () => {
  await mkdir("artifacts", {recursive:true});
  await writeFile("artifacts/issue29-live-chromium-perf.json", JSON.stringify(report,null,2));
};
const safetyOff = ["auto-like-at-progress","shorts-auto-skip","subscriptions-settings",
  "subscriptions-only-feed","sponsorblock","dearrow","youtube-language","youtube-region","viewer-mode"];
const launch = async enabled => {
  const profile = await mkdtemp(path.join(os.tmpdir(), "ytmh-chromium-ab-"));
  roots.push(profile);
  const context = await chromium.launchPersistentContext(profile, {
    channel:"chromium", headless:true, viewport:{width:1280,height:900},
    args:["--autoplay-policy=user-gesture-required", ...(enabled ?
      ["--disable-extensions-except="+extension,"--load-extension="+extension] : ["--disable-extensions"])],
    timeout:30000
  });
  contexts.push(context);
  // The Chromium autoplay policy is primary; if a muted video is permitted
  // anyway, stop it locally and record the route as not eligible for sampling.
  await context.addInitScript(() => {
    window.__ytmhABUnexpectedPlayback=false;
    document.addEventListener("play",event=>{
      if(event.target instanceof HTMLMediaElement){
        window.__ytmhABUnexpectedPlayback=true;
        event.target.pause();
      }
    },true);
  });
  if (enabled) {
    const worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker",{timeout:15000});
    const installed = await worker.evaluate(() => ({name:chrome.runtime.getManifest().name,version:chrome.runtime.getManifest().version}));
    if (installed.name !== "YouTube Master Hub" || installed.version !== manifest.version) throw new Error("Wrong extension package");
    await worker.evaluate(ids => chrome.storage.local.set(Object.fromEntries(ids.map(id => ["module."+id+".enabled",false]))),safetyOff);
    report.safetyOff = safetyOff;
  }
  return {context,page:context.pages()[0] || await context.newPage(),pid:findRoot(profile),enabled};
};
const inspect = page => page.evaluate(() => {
  const t = (document.body?.innerText || "").slice(0,3000);
  return {url:location.href, title:document.title, extension:!!document.querySelector("#ytmh-panel-host"),
    accessRestricted:/before you continue|sign in to confirm|not a bot|captcha|consent required/i.test(t),
    cards:document.querySelectorAll("ytd-rich-item-renderer,ytd-video-renderer,yt-lockup-view-model,ytd-reel-video-renderer").length,
    videos:document.querySelectorAll("video").length,
    paused:[...document.querySelectorAll("video")].every(v=>v.paused), unexpectedPlayback:window.__ytmhABUnexpectedPlayback===true, visibility:document.visibilityState};
});
const startProbe = async ({page,enabled}, url) => {
  const response = await page.goto(url,{waitUntil:"domcontentloaded",timeout:25000});
  if (!response?.ok() || new URL(page.url()).hostname !== "www.youtube.com") {
    const status = response?.status();
    return {blocked:"HTTP or redirect: "+(status??"unknown"), stopSite: status===403 || status===429 || new URL(page.url()).hostname !== "www.youtube.com"};
  }
  await sleep(8000);
  const pre = await inspect(page);
  if (pre.accessRestricted) return {blocked:"Consent/access verification required"};
  if (!pre.paused || pre.unexpectedPlayback) return {blocked:"Autoplay not prevented; route not sampled"};
  if (pre.extension !== enabled) return {blocked:"Expected extension state unavailable"};
  await page.evaluate(() => {
    const s = {delays:[],longTasks:[],playing:false, supported:PerformanceObserver.supportedEntryTypes.includes("longtask")};
    window.__ytmhAB = s;
    let last=performance.now();
    s.timer=setInterval(()=>{const now=performance.now();s.delays.push(Math.max(0,now-last-100));last=now;
      if ([...document.querySelectorAll("video")].some(v=>!v.paused)) s.playing=true;
    },100);
    if (s.supported) {
      s.observer=new PerformanceObserver(list=>s.longTasks.push(...list.getEntries().map(e=>e.duration)));
      s.observer.observe({entryTypes:["longtask"]});
    }
  });
  return {pre};
};
const stopProbe = page => page.evaluate(() => {
  const s=window.__ytmhAB;
  if (!s) return null;
  clearInterval(s.timer);
  if(s.observer){s.longTasks.push(...s.observer.takeRecords().map(x=>x.duration));s.observer.disconnect();}
  return {delays:s.delays,longTasks:s.longTasks,supported:s.supported,playing:s.playing};
});

try {
  const hz = Number(execFileSync("getconf",["CLK_TCK"],{encoding:"utf8"}).trim());
  if (!Number.isFinite(hz) || hz<=0) throw new Error("Linux CPU clock ticks unavailable");
  const base = await launch(false), ext = await launch(true);
  const variants = [base,ext];
  const browserVersionSession = await base.context.newCDPSession(base.page);
  report.chromium = (await browserVersionSession.send("Browser.getVersion")).product;
  await browserVersionSession.detach();
  for (const [route,url] of routes) {
    try {
      const prepared = await Promise.allSettled(variants.map(v=>startProbe(v,url)));
      if (prepared.some(r=>r.status==="rejected"||r.value.blocked)) {
        await Promise.allSettled(variants.map(v=>stopProbe(v.page)));
        add(route,"BLOCKED",{reason:prepared.map(r=>r.status==="rejected"?String(r.reason).slice(0,300):r.value.blocked||null)});
        // Do not retry or continue requests on a route/site needing verification.
        if (prepared.some(r=>r.status==="fulfilled" && (r.value.stopSite || /verification/.test(r.value.blocked||"")))) break;
        continue;
      }
      const pre=prepared.map(r=>r.value.pre);
      let sample=processes(), previous=variants.map(v=>ticks(v.pid,sample)), total=[0,0];
      const started=performance.now();
      while(performance.now()-started<60000){
        await sleep(1000);
        sample=processes();
        const current=variants.map(v=>ticks(v.pid,sample));
        if (current.some(x=>!x.size)) throw new Error("Browser process tree disappeared");
        current.forEach((x,i)=>{total[i]+=delta(previous[i],x);});previous=current;
      }
      const elapsed=(performance.now()-started)/1000;
      const probes=await Promise.all(variants.map(v=>stopProbe(v.page)));
      const post=await Promise.all(variants.map(v=>inspect(v.page)));
      if(probes.some(p=>!p || p.playing)||post.some((p,i)=>!p.paused || p.unexpectedPlayback || p.url!==pre[i].url || p.extension!==variants[i].enabled)){
        add(route,"BLOCKED",{reason:"Page changed, probe lost, or playback observed; comparison excluded",pre,post});continue;
      }
      add(route,"MEASURED",{elapsedSeconds:elapsed,cardCountsEqual:pre[0].cards===pre[1].cards&&post[0].cards===post[1].cards,
        variants:variants.map((v,i)=>({variant:v.enabled?"extension":"baseline",pre:pre[i],post:post[i],
          cpuSeconds:total[i]/hz,cpuPercentOneCore:100*total[i]/hz/elapsed,
          timerLagMs:summary(probes[i].delays),longTaskMs:probes[i].supported?summary(probes[i].longTasks):"unsupported"}))});
    } catch(error) { add(route,"BLOCKED",{reason:String(error.message||error).slice(0,300)}); }
    finally { await write(); }
  }
} catch(error) {
  add("setup","BLOCKED",{reason:String(error.message||error).slice(0,400)});
} finally {
  for(const [route] of routes) if(!report.results.some(r=>r.route===route))
    add(route,"NOT_RUN",{reason:"A preceding setup/access blocker prevented the measurement"});
  await Promise.allSettled(contexts.map(c=>c.close()));
  await Promise.allSettled(roots.map(dir=>rm(dir,{recursive:true,force:true})));
  await write();
}
