import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const background = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
const watchId="aaaaaaaaaaa", otherId="bbbbbbbbbbb";
const durationHelpers=source.slice(source.indexOf("    function parseDuration("),source.indexOf("    function aleaRandom("));
const timestampHelper=source.slice(source.indexOf("    async function getTimestamp("),source.indexOf("    function makeThumbnailUrl("));
const urlHelper=source.slice(source.indexOf("    function makeThumbnailUrl("),source.indexOf("    function restoreOriginalThumbnail("));
function fixture(){
  const location={pathname:"/watch",href:"https://www.youtube.com/watch?v="+watchId};
  const win={ytInitialPlayerResponse:{videoDetails:{videoId:watchId,lengthSeconds:"1800"}}};
  const watch={getAttribute:()=>watchId};
  const document={querySelector:s=>s.includes("[video-id]")?watch:s.includes("is-live")?watch:s.includes("video")?{duration:1800}:null};
  const context={URL,URLSearchParams,location,window:win,document,
    getCardVideoId:card=>card?.id||"",getVideoIdFromHref:v=>new URL(v).searchParams.get("v"),accepted:items=>items?.[0]??null,fallback:"random",deterministicRandomTime:()=>.5,avoidSponsorSegments:async(id,duration,candidate)=>candidate};
  vm.runInNewContext(durationHelpers+timestampHelper+urlHelper+"\nthis.api={getDuration,parseDuration,makeThumbnailUrl,getTimestamp};",context);
  const card=(id,text,live=false)=>({id,querySelector:selector=>selector.includes("time-status")&&!selector.includes("overlay-style")&&text?{textContent:text}:selector.includes('overlay-style')&&live?{}:null});
  return {context,card,watch,api:context.api};
}

test("DeArrow random duration uses the card's own time and never borrows a different watch video's duration",()=>{
  const f=fixture();
  assert.equal(f.api.getDuration({},f.card(otherId,"0:20"),otherId),20);
  assert.equal(f.api.getDuration({videoDuration:80},f.card(otherId,"0:20"),otherId),80);
  assert.equal(f.api.getDuration({},f.card(otherId,""),otherId),0);
  assert.equal(f.api.getDuration({},f.card(otherId,"1.2K views"),otherId),0);
  assert.equal(f.api.getDuration({},f.card(watchId,""),watchId),1800);
  f.context.location.href="https://www.youtube.com/watch?v="+otherId;
  assert.equal(f.api.getDuration({},f.card(otherId,""),otherId),0,"stale watch metadata and stale player DOM must not supply duration");
  assert.equal(f.api.parseDuration("1:02:03"),3723);
  assert.equal(f.api.parseDuration("0:99"),0);
});

test("DeArrow thumbnail flags discriminate live watch, normal recommendation and explicitly live recommendation",()=>{
  const f=fixture();
  const params=(id,card)=>new URL(f.api.makeThumbnailUrl(id,4.5,"title",card)).searchParams;
  assert.equal(params(watchId,f.card(watchId,"")).get("generateNow"),"true");
  assert.equal(params(watchId,f.card(watchId,"")).get("isLivestream"),"true");
  assert.equal(params(otherId,f.card(otherId,"")).get("generateNow"),"false");
  assert.equal(params(otherId,f.card(otherId,"")).get("isLivestream"),"false");
  assert.equal(params(otherId,f.card(otherId,"",true)).get("isLivestream"),"true");
  f.context.location.href="https://www.youtube.com/watch?v="+otherId;
  assert.equal(params(otherId,f.card(otherId,"")).get("isLivestream"),"false","old live watch state during SPA cannot mark the new video live");
});

test("DeArrow background rejects absent or blank timestamp headers and malformed request values; explicit zero remains valid",async()=>{
  let handler,header=null,calls=0,status=200,ctype="image/png";
  const context={chrome:{runtime:{getURL:p=>p,onMessage:{addListener:fn=>handler=fn}},action:{},storage:{local:{get:async()=>({})}},tabs:{query:async()=>[]}},AbortController,setTimeout,clearTimeout,URLSearchParams,btoa,console,
    fetch:async()=>{calls++;return {ok:status===200,status,headers:{get:k=>k==="x-timestamp"?header:ctype},arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer,text:async()=>""};}};
  vm.runInNewContext(background,context);
  const send=timestamp=>new Promise((resolve,reject)=>{if(handler({type:"YTMH_DEARROW_THUMBNAIL_FETCH",videoId:watchId,timestamp},{url:"https://www.youtube.com/watch?v="+watchId},resolve)!==true)reject(new Error("no listener"));});
  assert.equal((await send(0)).ok,false);
  header=" ";assert.equal((await send(0)).ok,false);
  header="0";assert.equal((await send(0)).ok,true);
  let count=calls;
  assert.equal((await send(null)).ok,false);
  assert.equal((await send("0")).ok,false);
  assert.equal(calls,count);
  header="4.5";assert.equal((await send(4.5)).ok,true);
  assert.equal((await send(8)).ok,false);
  status=204;assert.equal((await send(4.5)).pending,true);
  status=503;assert.equal((await send(4.5)).status,503);
  status=200;ctype="text/html";assert.equal((await send(4.5)).ok,false);
});

test("DeArrow official timestamps preserve zero and valid fractions but reject malformed/out-of-range frame choices", async()=>{
  const f=fixture(),card=f.card(otherId,"0:20");
  for(const timestamp of [0,4.5]) assert.equal(await f.api.getTimestamp({videoDuration:20,thumbnails:[{timestamp}]},card,otherId),timestamp);
  for(const timestamp of [null,"4.5",-1,20,86401,NaN]) assert.equal(await f.api.getTimestamp({videoDuration:20,thumbnails:[{timestamp}]},card,otherId),null);
  assert.equal(await f.api.getTimestamp({thumbnails:[{original:true}]},card,otherId),null);
  assert.equal(await f.api.getTimestamp({randomTime:.5,thumbnails:[]},card,otherId),10);
});
