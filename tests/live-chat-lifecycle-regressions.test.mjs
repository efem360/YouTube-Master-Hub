import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/hide-live-chat.js",import.meta.url),"utf8");
function fixture(){
  const frames=new Map(),timers=new Map(),observers=[];let id=0,chat,root;
  class Element{constructor(){this.nodeType=1;this.isConnected=true}closest(){return this}querySelector(){return null}}
  class Chat extends Element{
    constructor(){super();this.collapsed=false;this.id="chat";this.listener=null}
    addEventListener(_,fn){this.listener=fn}removeEventListener(_,fn){if(this.listener===fn)this.listener=null}
    beginClick(){this.listener?.({target:new Element()})}
    click(echo){this.beginClick();this.collapsed=!this.collapsed;if(echo)document.dispatchEvent(new Event("yt-page-data-updated"))}
  }
  const body=new Element();
  const makeRoot=()=>{const r=new Element();r.parentElement=body;return r;};
  root=makeRoot();chat=new Chat();
  const document=Object.assign(new EventTarget(),{body,querySelector:()=>root,getElementById:()=>chat});
  const location={pathname:"/watch",search:"?v=aaaaaaaaaaa"};
  class MutationObserver{constructor(cb){this.cb=cb;this.disconnected=false;observers.push(this)}observe(){}disconnect(){this.disconnected=true}}
  const context=vm.createContext({YTMH:{},document,location,MutationObserver,Element,Node:{ELEMENT_NODE:1},requestAnimationFrame(fn){frames.set(++id,fn);return id},cancelAnimationFrame(i){frames.delete(i)},setTimeout(fn){timers.set(++id,fn);return id},clearTimeout(i){timers.delete(i)}});
  vm.runInContext(source,context);
  return {mod:context.YTMH.createHideLiveChatModule(),document,location,observers,timers,get chat(){return chat},replace(){chat.isConnected=false;root=makeRoot();chat=new Chat();return chat},flush(){const all=[...frames.values()];frames.clear();all.forEach(cb=>cb())}};
}
test("pre-existing chat manual toggle survives synchronous page-data echo and disabling",()=>{
  const f=fixture();f.mod.start();assert.equal(f.chat.collapsed,true);assert.ok(f.chat.listener);
  f.chat.click(true);f.flush();assert.equal(f.chat.collapsed,false);
  f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.equal(f.chat.collapsed,false);
  f.mod.stop();assert.equal(f.chat.collapsed,false);assert.equal(f.chat.listener,null);
});
test("late watch root replacement restores retired chat and owns new collapsed state only until disable",()=>{
  const f=fixture(),old=f.chat;f.mod.start();assert.equal(old.collapsed,true);
  f.document.dispatchEvent(new Event("yt-navigate-finish"));
  const next=f.replace();f.observers[0].cb([{addedNodes:[]}]);
  assert.equal(old.collapsed,false);assert.equal(next.collapsed,true);assert.ok(f.observers[0].disconnected);
  f.mod.stop();assert.equal(next.collapsed,false);assert.ok(f.observers.every(o=>o.disconnected));
});

test("delayed manual open remains acknowledged through same-video echo and new video resets default collapse",()=>{
 const f=fixture();f.mod.start();f.chat.beginClick();f.flush();assert.equal(f.chat.collapsed,true);
 f.chat.collapsed=false;f.observers.at(-1).cb([]);f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.equal(f.chat.collapsed,false);
 // Later native hydration is not another physical toggle acknowledgement.
 f.chat.collapsed=true;f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.equal(f.chat.collapsed,false);
 f.location.search="?v=aaaaaaaaaaa&t=15";f.document.dispatchEvent(new Event("yt-navigate-finish"));assert.equal(f.chat.collapsed,false);const old=f.chat;
 f.location.search="?v=bbbbbbbbbbb";const next=f.replace();f.document.dispatchEvent(new Event("yt-navigate-finish"));assert.equal(next.collapsed,true);assert.equal(old.collapsed,false);
 f.mod.stop();assert.equal(next.collapsed,false);assert.equal(f.timers.size,0);assert.ok(f.observers.every(o=>o.disconnected));
});
test("unknown native chat is not coerced and stop cancels delayed manual acknowledgement",()=>{
 const f=fixture();f.chat.collapsed=undefined;f.mod.start();assert.equal(f.chat.collapsed,undefined);
 f.chat.collapsed=false;f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.equal(f.chat.collapsed,true);
 f.chat.beginClick();f.mod.stop();assert.equal(f.chat.collapsed,false);assert.equal(f.timers.size,0);assert.ok(f.observers.every(o=>o.disconnected));f.chat.collapsed=false;assert.equal(f.chat.collapsed,false);
});
test("late old physical ACK on reused chat cannot open a new valid video's default",()=>{
 const f=fixture();f.mod.start();f.chat.beginClick();f.flush();
 f.location.search="?v=bbbbbbbbbbb";f.document.dispatchEvent(new Event("yt-navigate-finish"));assert.equal(f.chat.collapsed,true);
 f.chat.collapsed=false;f.observers.at(-1).cb([]);assert.equal(f.chat.collapsed,true);
 f.mod.stop();assert.equal(f.chat.collapsed,false);assert.equal(f.timers.size,0);
});
test("new-route manual choice cancels old pending guard and invalid routes ignore stale fetches",()=>{
 const f=fixture();f.mod.start();f.chat.beginClick();f.flush();
 f.location.search="?v=bbbbbbbbbbb";f.document.dispatchEvent(new Event("yt-navigate-finish"));
 f.chat.beginClick();f.chat.collapsed=false;f.observers.at(-1).cb([]);assert.equal(f.chat.collapsed,false);
 f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.equal(f.chat.collapsed,false);
 const fetch=()=>{const renderer={initialDisplayState:"LIVE_CHAT_DISPLAY_STATE_EXPANDED"};const event=new Event("yt-page-data-fetched");event.detail={pageData:{response:{contents:{twoColumnWatchNextResults:{conversationBar:{liveChatRenderer:renderer}}}}}};f.document.dispatchEvent(event);return renderer.initialDisplayState;};
 f.location.pathname="/";f.document.dispatchEvent(new Event("yt-navigate-finish"));assert.equal(fetch(),"LIVE_CHAT_DISPLAY_STATE_EXPANDED");
 f.location.pathname="/watch";f.location.search="?v=bad";f.document.dispatchEvent(new Event("yt-navigate-finish"));assert.equal(f.chat.collapsed,false);assert.equal(fetch(),"LIVE_CHAT_DISPLAY_STATE_EXPANDED");
 f.mod.stop();assert.equal(f.timers.size,0);assert.ok(f.observers.every(o=>o.disconnected));
});
test("new manual open ACK before an older video's late close retains latest trusted choice",()=>{
 const f=fixture();f.mod.start();f.chat.beginClick();f.chat.collapsed=false;f.observers.at(-1).cb([]);
 f.chat.beginClick();f.flush();f.location.search="?v=bbbbbbbbbbb";f.document.dispatchEvent(new Event("yt-navigate-finish"));assert.equal(f.chat.collapsed,true);
 const retired=f.observers.at(-1);f.chat.beginClick();f.chat.collapsed=false;f.observers.at(-1).cb([]);assert.equal(f.chat.collapsed,false);
 f.chat.collapsed=true;retired.cb([]);assert.equal(f.chat.collapsed,false);
 f.mod.stop();assert.equal(f.chat.collapsed,false);assert.equal(f.timers.size,0);assert.ok(f.observers.every(o=>o.disconnected));
});
test("retired acknowledgement guard cancels on deadline, replacement, unknown and stop",()=>{
 for(const end of ["deadline","replacement","unknown","stop"]){
  const f=fixture();f.mod.start();const old=f.chat;old.beginClick();f.flush();
  f.location.search="?v=bbbbbbbbbbb";f.document.dispatchEvent(new Event("yt-navigate-finish"));
  const retired=f.observers.at(-1);
  if(end==="deadline") [...f.timers.values()].forEach(cb=>cb());
  if(end==="replacement"){f.replace();f.document.dispatchEvent(new Event("yt-page-data-updated"));}
  if(end==="unknown"){old.collapsed=undefined;retired.cb([]);}
  if(end==="stop") f.mod.stop();
  old.collapsed=false;retired.cb([]);assert.equal(old.collapsed,false,end);
  if(end==="replacement") assert.equal(f.chat.collapsed,true);
  f.mod.stop();assert.equal(f.timers.size,0);assert.ok(f.observers.every(o=>o.disconnected));
 }
});
