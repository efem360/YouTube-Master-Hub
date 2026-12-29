import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const read=file=>readFile(new URL("../src/modules/"+file,import.meta.url),"utf8");
function fixture(){
 const classes=new Set(),properties=new Map();
 const root={classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,b)=>b?classes.add(k):classes.delete(k)}};
 const columns={querySelector:()=>null,style:{setProperty:(k,v)=>properties.set(k,v),removeProperty:k=>properties.delete(k)}};
 let styles=[];
 const document=Object.assign(new EventTarget(),{documentElement:root,body:{},querySelector:()=>columns,createElement:()=>({isConnected:false,remove(){this.isConnected=false}}),head:{append(node){node.isConnected=true;styles.push(node)}}});
 const window=Object.assign(new EventTarget(),{innerWidth:1600});
 class MutationObserver{observe(){}disconnect(){}}
 const context=vm.createContext({YTMH:{},document,window,MutationObserver,Event,queueMicrotask});
 return {context,classes,properties,window,styles};
}
test("watch visibility only commits successful save and retry survives restart",async()=>{
 const f=fixture();vm.runInContext(await read("hide-comments.js"),f.context);
 let failed=true;const mod=f.context.YTMH.createHideCommentsModule({get:async(_k,d)=>d,set:async()=>{if(failed)throw Error("rejected")}});
 await mod.loadSettings();mod.start();
 const next={video:"normal",comments:"remove",recommendations:"normal"};
 await assert.rejects(mod.setSetting("visibility",next),/rejected/);
 assert.equal(mod.settings[0].value.comments,"normal");
 mod.stop();mod.start();assert.ok(!f.classes.has("ytmh-comments-remove"));
 failed=false;await mod.setSetting("visibility",next);assert.equal(mod.settings[0].value.comments,"remove");assert.ok(f.classes.has("ytmh-comments-remove"));mod.stop();
});
test("comments-side rejected order cannot leak into grid through responsive update; retry succeeds",async()=>{
 const f=fixture();vm.runInContext(await read("comments-side.js"),f.context);
 let failed=true;const mod=f.context.YTMH.createCommentsSideModule({get:async(_k,d)=>d,set:async()=>{if(failed)throw Error("rejected")}});
 await mod.loadSettings();await mod.start();
 await assert.rejects(mod.setSetting("order","video-comments-recommendations"),/rejected/);
 f.window.dispatchEvent(new Event("resize"));await new Promise(setImmediate);
 assert.equal(f.properties.get("--ytmh-grid-template-areas"),'"comments video recommendations"');
 assert.equal(mod.settings[0].value,"comments-video-recommendations");
 failed=false;await mod.setSetting("order","video-comments-recommendations");
 assert.equal(f.properties.get("--ytmh-grid-template-areas"),'"video comments recommendations"');mod.stop();
});
test("comments-side delayed start read cannot recreate stopped layout",async()=>{
 const f=fixture();vm.runInContext(await read("comments-side.js"),f.context);
 let resolve;const mod=f.context.YTMH.createCommentsSideModule({get:()=>new Promise(r=>resolve=r)});
 const start=mod.start();mod.stop();resolve("comments-video-recommendations");await start;
 assert.equal(f.styles.length,0);assert.ok(!f.classes.has("ytmh-comments-side-active"));assert.equal(f.properties.size,0);
});
test("comments-side restoration chooses current native wrapper node and does not resurrect retired comments",async()=>{
 const source=await read("comments-side.js"),a=source.indexOf("    function restoreComments("),b=source.indexOf("    function syncLayout()",a);
 const retired={},latest={};let child=latest;const inserted=[];
 const placeholder={parentNode:{insertBefore(node){inserted.push(node)}},remove(){}};
 const wrapper={querySelector:()=>child,remove(){}};
 const context=vm.createContext({current:{comments:retired,placeholder,wrapper,columns:{style:{removeProperty(){}}}}});
 vm.runInContext(source.slice(a,b)+"\nthis.restore=restoreComments",context);
 context.restore();assert.deepEqual(inserted,[latest]);
 child=null;context.current={comments:retired,placeholder,wrapper};
 context.restore();assert.deepEqual(inserted,[latest]);
});


test("comments-side failed startup read permits a successful retry",async()=>{
 const f=fixture();vm.runInContext(await read("comments-side.js"),f.context);
 let fail=true;const mod=f.context.YTMH.createCommentsSideModule({get:async()=>{if(fail)throw Error("read rejected");return "video-comments-recommendations"}});
 await assert.rejects(mod.start(),/read rejected/);
 assert.equal(f.styles.length,0);assert.ok(!f.classes.has("ytmh-comments-side-active"));
 fail=false;await mod.start();assert.equal(f.properties.get("--ytmh-grid-template-areas"),'"video comments recommendations"');
 mod.stop();assert.ok(!f.classes.has("ytmh-comments-side-active"));
});
