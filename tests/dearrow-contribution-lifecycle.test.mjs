import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");
const a="aaaaaaaaaaa",b="bbbbbbbbbbb",c="ccccccccccc",tick=()=>new Promise(resolve=>setImmediate(resolve));

class Element {
  constructor(tag,connected=false){this.tagName=tag;this.connected=connected;this.children=[];this.parent=null;this.listeners=new Map();this.attributes={};this.disabled=false;this.style={};this.value="";this.text="";}
  get isConnected(){return this.connected||!!this.parent?.isConnected;}
  get textContent(){return this.text+this.children.map(child=>child.textContent).join("");}
  set textContent(text){this.text=String(text);}
  append(...nodes){for(const child of nodes){child.parent=this;this.children.push(child);}}
  replaceChildren(){for(const child of this.children)child.parent=null;this.children=[];}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(child=>child!==this);this.parent=null;this.connected=false;}
  setAttribute(key,value){this.attributes[key]=value;}
  addEventListener(type,fn){this.listeners.set(type,fn);}
  click(){if(!this.disabled)this.listeners.get("click")?.({target:this});}
  descendants(){return this.children.flatMap(child=>[child,...child.descendants()]);}
}
async function fixture(){
  const slot=new Element("div",true),writes=[],identityCalls=[],held=[],events=new Map(),state={"dearrow.submissionEnabled":true,"dearrow.replaceThumbnails":false};
  const location={origin:"https://www.youtube.com",pathname:"/watch",href:"https://www.youtube.com/watch?v="+a,search:"?v="+a};
  let watchId=a,duration=30,scans=0;
  const video={isConnected:true,get duration(){return duration;},currentTime:3};
  const document={title:"Native YouTube",createElement:tag=>new Element(tag),querySelectorAll:()=>{scans++;return[];},
    querySelector:selector=>selector==="#movie_player video"?video:selector==="ytd-watch-flexy[video-id]"?{getAttribute:()=>watchId}:null,
    addEventListener:(type,fn)=>events.set(type,fn),removeEventListener:type=>events.delete(type)};
  const YTMH={serviceIdentity:{getLocal:()=>new Promise(resolve=>identityCalls.push(resolve))}};
  const browser={runtime:{id:"fixture",sendMessage:async message=>{
    if(message.type==="YTMH_DEARROW_BRANDING_FETCH")return{ok:true,videoId:message.videoId,branding:{titles:[{title:"Community",votes:1}],thumbnails:[{timestamp:3,votes:1}]}};
    writes.push(message);
    if(message.title?.title==="hold")return await new Promise(resolve=>held.push(resolve));
    if(message.title?.title==="failure")return{ok:false,error:"Synthetic failure"};
    return{ok:true};
  }}};
  vm.runInNewContext(source,{URL,URLSearchParams,location,document,YTMH,browser,console,setTimeout,clearTimeout,MutationObserver:class {observe(){} disconnect(){}}});
  const mod=YTMH.createDeArrowModule({get:async(k,d)=>state[k]??d,set:async(k,v)=>{state[k]=v;}});
  await mod.loadSettings();mod.start();
  const mount=()=>{mod.settings.find(s=>s.key==="submissionEnabled").mountSubmission(slot);return slot.children[0]};
  const button=(panel,label)=>panel.descendants().find(el=>el.tagName==="button"&&el.textContent===label);
  const send=(panel,title)=>{panel.descendants().find(el=>el.tagName==="input"&&el.type==="text").value=title;button(panel,"Gönder").click();};
  const resolve=async index=>{identityCalls[index]?.("A".repeat(36));await tick();};
  return {mod,slot,writes,identityCalls,held,mount,send,button,resolve,scans:()=>scans,
    nav(id,nextDuration){duration=nextDuration;watchId=id;location.href="https://www.youtube.com/watch?v="+id;location.search="?v="+id;events.get("yt-navigate-finish")();},
    setPlayer(id,nextDuration){watchId=id;duration=nextDuration;}};
}
test("DeArrow locks all contribution buttons before asynchronous identity and unlocks on success or failure",async()=>{
  const f=await fixture(),panel=f.mount();
  f.send(panel,"double");f.send(panel,"double");f.button(panel,"Başlığı beğen").click();
  assert.equal(f.identityCalls.length,1);assert.equal(f.button(panel,"Gönder").disabled,true);assert.equal(f.button(panel,"Başlığı beğen").disabled,true);
  await f.resolve(0);assert.equal(f.writes.length,1);assert.equal(f.button(panel,"Gönder").disabled,false);
  f.send(panel,"failure");await f.resolve(1);assert.equal(f.writes.length,2);assert.match(panel.textContent,/Synthetic failure/);assert.equal(f.button(panel,"Gönder").disabled,false);
  f.mod.stop();
});
test("DeArrow suppresses late contribution work after navigation, opt-out or old-video vote",async()=>{
  const f=await fixture();let panel=f.mount();
  f.send(panel,"old");f.nav(b,50);panel=f.mount();await f.resolve(0);assert.equal(f.writes.length,0);
  f.send(panel,"disabled");await f.mod.setSetting("submissionEnabled","off");await f.resolve(1);assert.equal(f.writes.length,0);
  assert.equal(f.mount(),undefined,"module must not mount contribution controls while opted out");
  await f.mod.setSetting("submissionEnabled","on");panel=f.mount();f.button(panel,"Başlığı beğen").click();await tick();
  f.nav(c,80);panel=f.mount();await f.resolve(2);assert.equal(f.writes.length,0);
  f.send(panel,"current");await f.resolve(3);assert.equal(f.writes.length,1);assert.equal(f.writes[0].videoId,c);assert.equal(f.writes[0].videoDuration,80);
  f.mod.stop();
});
test("DeArrow holds same-video contribution lock across form remount and does not reset the new form after late ack",async()=>{
  const f=await fixture();let panel=f.mount();f.send(panel,"hold");await f.resolve(0);assert.equal(f.writes.length,1);
  f.slot.replaceChildren();panel=f.mount();assert.equal(f.button(panel,"Gönder").disabled,true);f.send(panel,"duplicate");assert.equal(f.identityCalls.length,1);
  const scans=f.scans();f.held[0]({ok:true});await tick();
  assert.equal(f.button(panel,"Gönder").disabled,false);assert.equal(f.writes.length,1);assert.equal(f.scans(),scans);
  f.mod.stop();
});
test("DeArrow rejects submission before identity lookup when current player is stale or duration unavailable",async()=>{
  const f=await fixture(),panel=f.mount();f.setPlayer(b,50);f.send(panel,"wrong player");
  await tick();assert.equal(f.identityCalls.length,0);assert.equal(f.writes.length,0);assert.match(panel.textContent,/henüz bu videoya geçmedi/);
  f.setPlayer(a,NaN);f.send(panel,"unavailable");await tick();assert.equal(f.identityCalls.length,0);assert.match(panel.textContent,/süresi okunamadı/);assert.equal(f.button(panel,"Gönder").disabled,false);
  f.mod.stop();
});
