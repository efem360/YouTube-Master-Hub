import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/modules/sponsorblock.js", import.meta.url), "utf8");
const show = source.slice(source.indexOf("    function removeNotice("), source.indexOf("    const CATEGORY_COLORS ="));
const vote = source.slice(source.indexOf("    async function voteSegmentAction("), source.indexOf("    function removeSubmissionControls("));

function fixture() {
  class Element {
    constructor(tag) { this.tag=tag; this.children=[]; this.parent=null; this.textContent=""; this.title=""; this.disabled=false; this.listeners={};this.style={cssText:"",getPropertyValue:()=>"",getPropertyPriority:()=>"",setProperty(){},removeProperty(){}}; }
    get isConnected(){return this.tag==="root" || Boolean(this.parent?.isConnected);}
    append(...children){for(const c of children){c.parent=this;this.children.push(c);}}
    remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
    addEventListener(t,fn){this.listeners[t]=fn;}
    click(){if(!this.disabled)this.listeners.click?.({preventDefault(){},stopPropagation(){}});}
  }
  const root=new Element("root"), requests=[],calls=[];
  let identityResolve=null;
  const f={root, requests,calls, identityDeferred:false};
  const context={document:{querySelector:()=>root,createElement:t=>new Element(t)},getComputedStyle:()=>({position:"relative"}),
    setTimeout:()=>1,clearTimeout(){},console:{warn(){}},showNotices:true,noticeKey:"",noticeElement:null,
    noticeTimer:null,noticeRoot:null,noticeRootPosition:"",noticeRootPositionPriority:"",enabled:true,
    CATEGORY_ICONS:{sponsor:"S"},CATEGORY_COLORS:{sponsor:"#0f0"},CATEGORIES:{all:["sponsor","intro"]},
    getCategoryLabel:c=>c,storage:{},VOTE_MESSAGE:"YTMH_SPONSORBLOCK_VOTE",videoId:"aaaaaaaaaaa",
    routeId:"aaaaaaaaaaa",getVideoId(){return context.routeId;},
    YTMH:{serviceIdentity:{getLocal:async()=>f.identityDeferred?new Promise(r=>{identityResolve=r}):"x".repeat(36)}},
    getRuntime:()=>({sendMessage:m=>{calls.push(m);return new Promise(resolve=>requests.push(resolve));}})};
  vm.runInNewContext(show+vote+"\nthis.api={showActionNotice,removeNotice};",context);
  const segment={id:"fixture-uuid",category:"sponsor",actionType:"skip"};
  f.show=(key="fixture")=>context.api.showActionNotice(key,"Fixture notice","Atla",()=>{},0,true,segment);
  f.remove=()=>context.api.removeNotice();
  f.button=label=>root.children.at(-1)?.children.find(x=>x.tag==="button"&&x.textContent===label);
  f.context=context;
  f.resolveIdentity=()=>identityResolve?.("x".repeat(36));
  return f;
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test("SponsorBlock vote acknowledgement waits for success and restores the actual control after rejection",async()=>{
 const f=fixture();f.show();
 const positive=f.button("▲");positive.click();
 assert.equal(positive.disabled,true);assert.notEqual(positive.textContent,"✓");
 positive.click();await tick();assert.equal(f.calls.length,1);
 f.requests.shift()({ok:false,error:"fixture rejection"});await tick();
 assert.equal(positive.disabled,false);assert.equal(positive.textContent,"▲");
 assert.match(positive.title,/gönderilemedi/i);
 assert.equal(f.root.children.length,1);
 positive.click();await tick();f.requests.shift()({ok:true});await tick();
 assert.equal(positive.isConnected,false);assert.match(f.root.children[0].children[0].textContent,/kaydedildi/i);
});
test("SponsorBlock category rejection permits retry without optimistic success",async()=>{
 const f=fixture();f.show();const control=f.button("Düzelt");
 const select=f.root.children[0].children.find(x=>x.tag==="select");select.value="intro";
 control.click();await tick();assert.notEqual(control.textContent,"✓");assert.equal(f.calls[0].category,"intro");
 f.requests.shift()({ok:false});await tick();assert.equal(control.disabled,false);assert.equal(control.textContent,"Düzelt");
 select.value="sponsor";control.click();await tick();assert.equal(f.calls[1].category,"sponsor");
 f.requests.shift()({ok:true});await tick();assert.match(f.root.children[0].children[0].textContent,/kaydedildi/i);
});
test("SponsorBlock vote identity and delayed success cannot act on a retired native notice or route",async()=>{
 const f=fixture();f.show();f.identityDeferred=true;f.button("▼").click();await tick();
 f.context.videoId="bbbbbbbbbbb";f.context.routeId="bbbbbbbbbbb";f.remove();f.resolveIdentity();await tick();
 assert.equal(f.calls.length,0);
 f.identityDeferred=false;f.show("current");f.button("▲").click();await tick();assert.equal(f.calls.length,1);
 const request=f.requests.shift();f.remove();f.show("new-notice");const newNotice=f.root.children[0];
 request({ok:true});await tick();assert.equal(f.root.children[0],newNotice);
});

test("SponsorBlock disabled module or a retired same-video notice suppresses a pending identity acknowledgement",async()=>{
 for(const stop of [true,false]){
  const f=fixture();f.show();f.identityDeferred=true;f.button("▲").click();await tick();
  if(stop)f.context.enabled=false;
  f.remove();if(!stop)f.show("replacement-same-video");
  f.resolveIdentity();await tick();assert.equal(f.calls.length,0);
 }
});
