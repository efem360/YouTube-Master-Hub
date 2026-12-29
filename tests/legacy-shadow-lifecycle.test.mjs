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
