import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/hide-live-chat.js",import.meta.url),"utf8");
function fixture(){
  const frames=new Map(),observers=[];let id=0,chat,root;
  class Element{constructor(){this.nodeType=1;this.isConnected=true}closest(){return this}querySelector(){return null}}
  class Chat extends Element{
    constructor(){super();this.collapsed=false;this.id="chat";this.listener=null}
    addEventListener(_,fn){this.listener=fn}removeEventListener(_,fn){if(this.listener===fn)this.listener=null}
    click(echo){this.listener?.({target:new Element()});this.collapsed=!this.collapsed;if(echo)document.dispatchEvent(new Event("yt-page-data-updated"))}
  }
  const body=new Element();
  const makeRoot=()=>{const r=new Element();r.parentElement=body;return r;};
  root=makeRoot();chat=new Chat();
  const document=Object.assign(new EventTarget(),{body,querySelector:()=>root,getElementById:()=>chat});
  const location={pathname:"/watch"};
  class MutationObserver{constructor(cb){this.cb=cb;this.disconnected=false;observers.push(this)}observe(){}disconnect(){this.disconnected=true}}
  const context=vm.createContext({YTMH:{},document,location,MutationObserver,Element,Node:{ELEMENT_NODE:1},requestAnimationFrame(fn){frames.set(++id,fn);return id},cancelAnimationFrame(i){frames.delete(i)}});
  vm.runInContext(source,context);
  return {mod:context.YTMH.createHideLiveChatModule(),document,location,observers,get chat(){return chat},replace(){chat.isConnected=false;root=makeRoot();chat=new Chat();return chat},flush(){const all=[...frames.values()];frames.clear();all.forEach(cb=>cb())}};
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
