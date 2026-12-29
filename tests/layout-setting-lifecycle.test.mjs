import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const read=file=>readFile(new URL("../src/modules/"+file,import.meta.url),"utf8");
function fixture(){
 const classes=new Set(),properties=new Map();
 const root={classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,b)=>b?classes.add(k):classes.delete(k)}};
 const columns={querySelector:()=>null,setAttribute(){},removeAttribute(){},hasAttribute(){return false},style:{setProperty:(k,v)=>properties.set(k,v),removeProperty:k=>properties.delete(k)}};
 let styles=[];
 const document=Object.assign(new EventTarget(),{documentElement:root,body:{},querySelector:()=>columns,querySelectorAll:()=>[],createElement:()=>({isConnected:false,setAttribute(){},remove(){this.isConnected=false}}),head:{append(node){node.isConnected=true;node.parentNode=this;styles.push(node)},querySelectorAll(selector){return selector?.includes("data-ytmh-comments-layout")?[]:styles.filter(node=>node.isConnected)}}});
 const window=Object.assign(new EventTarget(),{innerWidth:1600});
 class MutationObserver{observe(){}disconnect(){}takeRecords(){return []}}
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
 const context=vm.createContext({reconcileCopiedWrapper(){},reconcilePrimaryPosition(){return null},retireCopiedWrapper(w){w.remove()},LAYOUT_MARKER:"data-ytmh-comments-layout",current:{comments:retired,placeholder,wrapper,columns:{removeAttribute(){},style:{removeProperty(){}}}}});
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
test("comments-side copied marked layout restores a native renderer at the copied position and preserves foreign aside",async()=>{
 const source=await read("comments-side.js"),a=source.indexOf("    function ownedPlaceholders("),b=source.indexOf("    function restoreRetiredCopies(",a);
 const native={},foreign={},inserted=[],cleared=[];let removed=false,placeholderRemoved=false,marker=true;
 const placeholder={nodeValue:"YTMH comments position",parentNode:{insertBefore(node,position){inserted.push([node,position])}},remove(){placeholderRemoved=true}};
 const primary={querySelector:()=>null};const columns={hasAttribute:()=>marker,querySelector:()=>primary,querySelectorAll:()=>[wrapper],removeAttribute(){marker=false},style:{removeProperty:v=>cleared.push(v)}};
 const wrapper={parentElement:columns,querySelector:()=>native,remove(){removed=true}};
 const context=vm.createContext({retireCopiedWrapper(w){w.remove()},LAYOUT_MARKER:"data-ytmh-comments-layout",WRAPPER_MARKER:"data-ytmh-comments-wrapper",PLACEHOLDER_TEXT:"YTMH comments position",NodeFilter:{SHOW_COMMENT:128},document:{createTreeWalker(){let next=placeholder;return {nextNode(){const node=next;next=null;return node}}}}});
 vm.runInContext(source.slice(a,b)+"\nthis.restore=restoreCopiedLayout",context);
 context.restore(columns);assert.deepEqual(inserted,[[native,placeholder]]);assert.equal(marker,false);assert.equal(removed,true);assert.equal(placeholderRemoved,true);assert.equal(cleared.length,2);assert.deepEqual(foreign,{});
 context.restore(columns);assert.equal(inserted.length,1);
});
test("comments-side direct copied wrapper adopts the current renderer without reviving a retired comment",async()=>{
 const source=await read("comments-side.js"),a=source.indexOf("    function retireCopiedWrapper("),b=source.indexOf("    function restoreComments(",a);
 let previousRemoved=false,markerRemoved=false;const previousNative={remove(){previousRemoved=true}},latest={};
 const columns={hasAttribute:()=>true,querySelectorAll:()=>[copy]};
 const old={parentElement:null,id:"ytmh-comments-column",querySelector:()=>previousNative,removeAttribute(){markerRemoved=true},remove(){}};
 const copy={parentElement:columns,querySelector:()=>latest};const context=vm.createContext({LAYOUT_MARKER:"data-ytmh-comments-layout",WRAPPER_MARKER:"data-ytmh-comments-wrapper",current:{columns,wrapper:old,comments:previousNative}});
 vm.runInContext(source.slice(a,b)+"\nthis.reconcile=reconcileCopiedWrapper",context);context.reconcile();assert.equal(context.current.wrapper,copy);assert.equal(context.current.comments,latest);assert.equal(previousRemoved,true);assert.equal(markerRemoved,true);
});
test("comments-side reconciles a replaced primary's copied placeholder rather than the detached old position",async()=>{
 const source=await read("comments-side.js"),a=source.indexOf("    function reconcilePrimaryPosition("),b=source.indexOf("    function syncLayout()",a);
 const native={},inserted=[];let oldRemoved=false,newRemoved=false;const old={remove(){oldRemoved=true},parentNode:{insertBefore(){throw Error("retired parent")}}};
 const copied={remove(){newRemoved=true},parentNode:{insertBefore(node,position){inserted.push([node,position])}}};
 const primary={contains:node=>node===copied,querySelector:()=>null};const columns={querySelector:()=>primary,removeAttribute(){},style:{removeProperty(){}}};
 const wrapper={querySelector:()=>native,remove(){}};
 const context=vm.createContext({current:{columns,placeholder:old,wrapper},ownedPlaceholders:()=>[copied],reconcileCopiedWrapper(){},retireCopiedWrapper(){},LAYOUT_MARKER:"data-ytmh-comments-layout"});
 vm.runInContext(source.slice(a,b)+"\nthis.restore=restoreComments",context);context.restore();assert.deepEqual(inserted,[[native,copied]]);assert.ok(oldRemoved&&newRemoved);
});
test("comments-side never restores an old moved renderer over a newer native primary on immediate stop",async()=>{
 const source=await read("comments-side.js"),a=source.indexOf("    function reconcilePrimaryPosition("),b=source.indexOf("    function syncLayout()",a);
 const latest={},old={},inserted=[];let retired=false;
 const primary={contains:()=>false,querySelector:()=>latest};const columns={querySelector:()=>primary,removeAttribute(){},style:{removeProperty(){}}};
 const wrapper={querySelector:()=>old};const placeholder={remove(){},parentNode:{insertBefore(node){inserted.push(node)}}};
 const context=vm.createContext({current:{columns,placeholder,wrapper},ownedPlaceholders:()=>[],reconcileCopiedWrapper(){},retireCopiedWrapper(w){assert.equal(w,wrapper);retired=true},LAYOUT_MARKER:"data-ytmh-comments-layout"});
 vm.runInContext(source.slice(a,b)+"\nthis.restore=restoreComments",context);context.restore();assert.equal(inserted.length,0);assert.ok(retired);
});
