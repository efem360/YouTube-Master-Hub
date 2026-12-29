import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");
function fixture(){
  const context={URL,VIDEO_ID:/^[A-Za-z0-9_-]{11}$/,location:{origin:"https://www.youtube.com"},IMAGE_SELECTOR:"fixture-image",
    queryOwned:(card,selector)=>selector.includes("a#thumbnail")?card.thumbnail:selector.includes("a[href*=")?card.fallback:null,
    findCardTitle:card=>card.title,findCardImage:()=>null};
  vm.runInNewContext(source.slice(source.indexOf("    function getVideoIdFromHref("),source.indexOf("    function getRuntime("))+
    source.slice(source.indexOf("    function getCardVideoId("),source.indexOf("    let cardRequests"))+
    "\nthis.api={getVideoIdFromHref,getCardVideoId};",context);
  const link=href=>href===undefined?null:{matches:()=>true,getAttribute:name=>name==="href"?href:null};
  const card=(thumbnail,title,fallback)=>({matches:()=>false,thumbnail:link(thumbnail),title:link(title),fallback:link(fallback)});
  return {api:context.api,card};
}
test("DeArrow only parses a video ID on supported video routes and YouTube origins",()=>{
  const f=fixture(),id="aaaaaaaaaaa",parse=f.api.getVideoIdFromHref;
  for(const href of [`/watch?v=${id}&list=fixture`,`/watch?list=fixture&v=${id}`,`/shorts/${id}`,`/live/${id}/`,`/embed/${id}`,`https://m.youtube.com/watch?v=${id}`,`https://youtube.com/watch?v=${id}`]) assert.equal(parse(href),id,href);
  for(const href of [`https://outside.invalid/watch?v=${id}`,`https://www.youtube.com.outside.invalid/watch?v=${id}`,`/results?v=${id}`,`/redirect?v=${id}`,`/shorts/${id}extra`,`/shorts/${id}/nested`,`/shorts/bad?v=${id}`,`https://name@www.youtube.com/watch?v=${id}`,`javascript:?v=${id}`]) assert.equal(parse(href),"",href);
});
test("DeArrow card identity fails open when native title and thumbnail links disagree",()=>{
  const f=fixture(),a="/watch?v=aaaaaaaaaaa",b="/watch?v=bbbbbbbbbbb";
  assert.equal(f.api.getCardVideoId(f.card(a,a)),"aaaaaaaaaaa");
  assert.equal(f.api.getCardVideoId(f.card(b,a)),"");
  assert.equal(f.api.getCardVideoId(f.card(b,b)),"bbbbbbbbbbb");
  assert.equal(f.api.getCardVideoId(f.card(a,"https://outside.invalid/watch?v=aaaaaaaaaaa")),"");
  assert.equal(f.api.getCardVideoId(f.card("https://outside.invalid/watch?v=aaaaaaaaaaa",a)),"");
});
test("DeArrow keeps single-link native renderers and valid late hydration supported",()=>{
  const f=fixture(),id="aaaaaaaaaaa",a="/watch?v="+id;
  assert.equal(f.api.getCardVideoId(f.card(a,undefined)),id);
  assert.equal(f.api.getCardVideoId(f.card(undefined,a)),id);
  assert.equal(f.api.getCardVideoId(f.card("",a)),id);
  assert.equal(f.api.getCardVideoId(f.card(undefined,undefined,a)),id);
  assert.equal(f.api.getCardVideoId(f.card(undefined,undefined,"https://outside.invalid/watch?v="+id)),"");
});
