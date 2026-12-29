import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

for(const [file,factory,hostType] of [
 ["legacy-upload-icon","createLegacyUploadIconModule","ytd-masthead"],
 ["legacy-comment-view","createLegacyCommentViewModule","ytd-comments"]
]) test(file+" styles late open roots without navigation and cleans up detached hosts",async()=>{
 const source=await readFile(new URL("../src/modules/"+file+".js",import.meta.url),"utf8");
 const observers=[];
 const makeRoot=host=>({
  host,childNodes:[],nodeType:host?11:9,
  querySelector(selector){return this.childNodes.find(x=>"#"+x.id===selector)||null},
  querySelectorAll(selector){return this.childNodes.filter(x=>x.matches?.(selector))},
  append(node){node.parent=this;this.childNodes.push(node)}
 });
 const document=makeRoot(null);document.head=document;document.documentElement=document;
 document.createElement=()=>({id:"",remove(){if(this.parent){this.parent.childNodes=this.parent.childNodes.filter(x=>x!==this);this.parent=null;}}});
 const routes=new Map();
 document.addEventListener=(type,handler)=>routes.set(type,handler);document.removeEventListener=type=>routes.delete(type);
 const context={document,YTMH:{},chrome:{runtime:{getURL:p=>"extension://"+p}},MutationObserver:class{
  constructor(cb){this.cb=cb;observers.push(this)} observe(root){this.root=root} disconnect(){this.stopped=true}
 }};
 runInNewContext(source,context);
 const module=context.YTMH[factory]({get:async(k,d)=>d,set:async()=>{}});
 module.start();assert.equal(observers.length,1);
 if(file==="legacy-upload-icon"){
  const css=document.querySelector("#ytmh-"+file+"-style").textContent;
  assert.ok(css.includes('button:is([aria-label="Create" i]'));
  assert.ok(css.includes('[aria-label="Oluştur" i]'));
  assert.ok(css.includes(':is(:not([aria-label]),[aria-label=""]):is([title="Create" i]'));
  assert.ok(!css.includes("ytd-button-renderer:first-child"));
 }else{
  const css=document.querySelector("#ytmh-"+file+"-style").textContent;
  for(const id of ["vote-count-middle","like-button","dislike-button"]){
   const selector=css.split("\n").find(line=>line.includes("#"+id+" {"));
   assert.ok(selector.includes("ytd-comment-view-model"));
   assert.ok(selector.includes(":host(ytd-comment-view-model)"));
   assert.ok(!selector.includes(":host(ytd-app)"));
  }
 }
 const host={nodeType:1,isConnected:true,matches:s=>s.includes(hostType),querySelectorAll:()=>[]};
 host.shadowRoot=makeRoot(host);document.append(host);
 observers[0].cb([{addedNodes:[host],removedNodes:[]}]);
 assert.equal(observers.length,2);assert.ok(host.shadowRoot.querySelector("#ytmh-"+file+"-style"));
 const firstStyle=host.shadowRoot.querySelector("#ytmh-"+file+"-style");
 firstStyle.remove();
 observers[1].cb([{addedNodes:[],removedNodes:[firstStyle]}]);
 assert.equal(host.shadowRoot.querySelector("#ytmh-"+file+"-style"),null,"avoid removal-driven style reinsertion loop");
 routes.get("yt-page-data-updated")();
 assert.equal(host.shadowRoot.querySelector("#ytmh-"+file+"-style"),firstStyle,"normal navigation restores tracked style");
 assert.equal(observers.length,2,"style recovery reuses existing observer");
 const lateHost={nodeType:1,isConnected:true,matches:s=>s.includes(hostType),querySelectorAll:()=>[]};
 document.append(lateHost);
 observers[0].cb([{addedNodes:[lateHost],removedNodes:[]}]);
 lateHost.shadowRoot=makeRoot(lateHost);
 routes.get("yt-navigate-finish")();
 assert.ok(lateHost.shadowRoot.querySelector("#ytmh-"+file+"-style"),"navigation discovers open root attached after insertion");
 assert.equal(observers.length,3);
 host.isConnected=false;document.childNodes=document.childNodes.filter(x=>x!==host);
 observers[0].cb([{addedNodes:[],removedNodes:[host]}]);
 assert.equal(observers[1].stopped,true);assert.equal(host.shadowRoot.querySelector("#ytmh-"+file+"-style"),null);
 module.stop();assert.ok(observers.every(observer=>observer.stopped));assert.equal(document.querySelector("#ytmh-"+file+"-style"),null);assert.equal(lateHost.shadowRoot.querySelector("#ytmh-"+file+"-style"),null);
});

test("legacy comment root cleanup skips all-root scans for unrelated text and controls", async () => {
 const source=await readFile(new URL("../src/modules/legacy-comment-view.js",import.meta.url),"utf8");
 const observers=[];
 let checks=0;
 const makeRoot=host=>({
  host,childNodes:[],nodeType:host?11:9,
  querySelector(selector){return this.childNodes.find(x=>"#"+x.id===selector)||null},
  querySelectorAll(selector){return this.childNodes.filter(x=>x.matches?.(selector))},
  append(node){node.parent=this;this.childNodes.push(node)}
 });
 const document=makeRoot(null);document.head=document;document.documentElement=document;
 document.createElement=()=>({id:"",remove(){if(this.parent){this.parent.childNodes=this.parent.childNodes.filter(x=>x!==this);this.parent=null;}}});
 document.addEventListener=()=>{};document.removeEventListener=()=>{};
 const context={document,YTMH:{},chrome:{runtime:{getURL:p=>"extension://"+p}},MutationObserver:class{
  constructor(cb){this.cb=cb;observers.push(this)} observe(root){this.root=root} disconnect(){this.stopped=true}
 }};
 runInNewContext(source,context);
 const module=context.YTMH.createLegacyCommentViewModule({get:async(k,d)=>d,set:async()=>{}});
 module.start();
 const hosts=Array.from({length:20},()=>{
  const host={nodeType:1,connected:true,get isConnected(){checks++;return this.connected},
   matches:s=>s.includes("ytd-comment-view-model"),querySelectorAll:()=>[]};
  host.shadowRoot=makeRoot(host);document.append(host);return host;
 });
 observers[0].cb([{addedNodes:hosts,removedNodes:[]}]);
 assert.equal(observers.length,21);
 checks=0;
 for (const observer of observers.slice(1)) {
  observer.cb([{addedNodes:[],removedNodes:[{nodeType:3}]}]);
  observer.cb([{addedNodes:[],removedNodes:[{nodeType:1,matches:()=>false,querySelectorAll:()=>[]}]}]);
 }
 assert.equal(checks,0,"ordinary edits must not walk all observed comment hosts");
 const departed=hosts[0];departed.connected=false;
 document.childNodes=document.childNodes.filter(node=>node!==departed);
 const wrapper={nodeType:1,matches:()=>false,querySelectorAll:()=>[departed]};
 observers[0].cb([{addedNodes:[],removedNodes:[wrapper]}]);
 assert.ok(checks>=hosts.length,"actual host removal still triggers cleanup");
 assert.equal(observers[1].stopped,true);
 assert.equal(departed.shadowRoot.querySelector("#ytmh-legacy-comment-view-style"),null);
 module.stop();
 assert.ok(observers.every(observer=>observer.stopped));
});
