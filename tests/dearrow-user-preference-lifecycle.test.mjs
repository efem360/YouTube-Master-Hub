import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";
const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");

test("DeArrow preserves original view on same-watch data and locale events, resetting only for a new route",()=>{
  const location={href:"https://www.youtube.com/watch?v=aaaaaaaaaaa",pathname:"/watch",search:"?v=aaaaaaaaaaa"};
  let scans=0,restores=0,removals=0;const pending=new Map([["old",1]]);
  const context=vm.createContext({enabled:true,activeRoute:"",pending,sponsorSegmentPending:new Map(),location,getVideoIdFromHref:href=>new URL(href).searchParams.get("v"),
    restoreAll:()=>restores++,removeSubmissionControls:()=>removals++,scanPage:()=>scans++});
  const a=source.indexOf("    function currentRouteKey()"),b=source.indexOf("    function start()",a);
  vm.runInContext(source.slice(a,b)+"\nactiveRoute=currentRouteKey();this.navigate=onNavigation;",context);
  context.navigate();
  location.href+="&t=5";location.search+="&t=5";context.navigate();
  assert.equal(scans,2);assert.equal(restores,0);assert.equal(removals,0);assert.equal(pending.size,1);
  location.href="https://www.youtube.com/watch?v=bbbbbbbbbbb";location.search="?v=bbbbbbbbbbb";context.navigate();
  assert.equal(scans,3);assert.equal(restores,1);assert.equal(removals,1);assert.equal(pending.size,0);
});

test("DeArrow rejected preferences retain the last confirmed setting and retry succeeds",async()=>{
  let reject=true;const data={"dearrow.replaceTitles":true,"dearrow.replaceThumbnails":true,"dearrow.fallback":"original"};
  const context=vm.createContext({YTMH:{}});vm.runInContext(source,context);
  const mod=context.YTMH.createDeArrowModule({get:async(k,d)=>data[k]??d,set:async(k,v)=>{if(reject)throw Error("fixture rejected");data[k]=v}});
  await mod.loadSettings();
  await assert.rejects(mod.setSetting("titles","off"),/fixture rejected/);
  await assert.rejects(mod.setSetting("fallback","random"),/fixture rejected/);
  assert.equal(mod.settings[0].value,"on");assert.equal(mod.settings[2].value,"original");
  reject=false;await mod.setSetting("titles","off");assert.equal(mod.settings[0].value,"off");assert.equal(data["dearrow.replaceTitles"],false);
});

test("DeArrow image failure does not consume user's original-title switch; control reflects actual mode",()=>{
  const a=source.indexOf("    async function setCommunityThumbnail"),b=source.indexOf("    function updateOriginalToggle",a);
  assert.doesNotMatch(source.slice(a,b),/record\.originalShown\s*=\s*true/);
  const c=source.indexOf("    function addOriginalToggle",b);
  const context=vm.createContext({});vm.runInContext(source.slice(b,c)+"\nthis.update=updateOriginalToggle;",context);
  const attrs=new Map(),button={style:{},setAttribute:(k,v)=>attrs.set(k,v)};
  context.update(button,{originalShown:false,customUnavailable:true});
  assert.equal(attrs.get("aria-pressed"),"false");assert.ok(attrs.get("aria-label").includes("orijinal"));
  context.update(button,{originalShown:true,customUnavailable:true});
  assert.equal(attrs.get("aria-pressed"),"true");assert.ok(attrs.get("aria-label").includes("topluluk"));
});

test("DeArrow commits an earlier successful thumbnail write even when a newer same-key queued save rejects",async()=>{
 const data={"dearrow.replaceThumbnails":true};let release;const writes=[];const context=vm.createContext({YTMH:{},console});vm.runInContext(source,context);
 const mod=context.YTMH.createDeArrowModule({get:async(k,d)=>data[k]??d,set:async(k,v)=>{writes.push([k,v]);if(v===true)throw Error("rejected");data[k]=v;await new Promise(r=>release=r)}});
 await mod.loadSettings();const older=mod.setSetting("thumbnails","off"),newer=mod.setSetting("thumbnails","on");const rejection=assert.rejects(newer,/rejected/);await new Promise(setImmediate);
 assert.deepEqual(writes,[["dearrow.replaceThumbnails",false]]);assert.equal(mod.settings[1].value,"on");
 release();await older;await rejection;assert.equal(data["dearrow.replaceThumbnails"],false);assert.equal(mod.settings[1].value,"off");
 assert.deepEqual(writes,[["dearrow.replaceThumbnails",false],["dearrow.replaceThumbnails",true]]);
});
test("DeArrow preserves independent preference keys and reconciles authoritative external read before old ACK",async()=>{
 const data={"dearrow.replaceThumbnails":true,"dearrow.replaceTitles":true};let release;const writes=[];const context=vm.createContext({YTMH:{},console});vm.runInContext(source,context);
 const mod=context.YTMH.createDeArrowModule({get:async(k,d)=>data[k]??d,set:async(k,v)=>{writes.push([k,v]);data[k]=v;if(k==="dearrow.replaceThumbnails")await new Promise(r=>release=r)}});
 await mod.loadSettings();const older=mod.setSetting("thumbnails","off");await new Promise(setImmediate);await mod.setSetting("titles","off");assert.equal(mod.settings[0].value,"off");assert.deepEqual(writes,[["dearrow.replaceThumbnails",false],["dearrow.replaceTitles",false]]);
 data["dearrow.replaceThumbnails"]=true;await mod.loadSettings();release();await older;assert.equal(mod.settings[1].value,"on");assert.equal(data["dearrow.replaceThumbnails"],true);assert.equal(mod.settings[0].value,"off");
});
