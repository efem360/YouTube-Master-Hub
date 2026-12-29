import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/anti-translate.js",import.meta.url),"utf8");

test("Anti-Translate root guard watches direct ancestor changes, rebinds on replacement and rediscovers a late root",()=>{
  const top={parentNode:null}, body={parentNode:top}, wrapper={parentNode:body};
  const first={parentNode:wrapper}, second={parentNode:wrapper};
  let current=first, restored=0, applied=0;
  const instances=[];
  class MutationObserver{
    constructor(callback){this.callback=callback;this.targets=[];instances.push(this);}
    observe(node,config){this.targets.push({node,config});}
    disconnect(){this.targets=[];}
  }
  const context={
    observer:null,rootObserver:null,rootGuard:null,observedRoot:null,applying:false,
    document:{documentElement:top,querySelector:()=>current},MutationObserver,
    restoreDetachedContent(){restored++;},scheduleApply(){applied++;}
  };
  vm.runInNewContext(source.slice(source.indexOf("    function disconnectObservers()"),source.indexOf("    function syncLifecycle()"))+
    "\nthis.api={bindWatchObserver,disconnectObservers};",context);
  context.api.bindWatchObserver();
  const firstObserver=instances[0], firstGuard=instances[1];
  assert.equal(firstObserver.targets[0].node,first);
  assert.equal(firstObserver.targets[0].config.subtree,true);
  assert.deepEqual(firstGuard.targets.map(t=>t.node),[wrapper,body,top]);
  assert.ok(firstGuard.targets.every(t=>t.config.childList===true&&!t.config.subtree));
  firstGuard.callback();assert.equal(instances.length,2);
  current=second;first.parentNode=null;firstGuard.callback();
  assert.equal(firstObserver.targets.length,0);assert.equal(firstGuard.targets.length,0);
  assert.equal(instances.at(-2).targets[0].node,second);assert.equal(applied,1);
  current=null;second.parentNode=null;instances.at(-1).callback();
  const discovery=instances.at(-1);
  assert.equal(discovery.targets[0].node,top);assert.equal(discovery.targets[0].config.subtree,true);
  current=first;first.parentNode=wrapper;discovery.callback();
  assert.equal(discovery.targets.length,0);assert.equal(instances.at(-2).targets[0].node,first);
  assert.ok(applied>=3);assert.ok(restored>=3);
  context.api.disconnectObservers();assert.ok(instances.every(item=>item.targets.length===0));
});

test("detached Anti-Translate owned metadata restores native node identity, chapter and thumbnail without affecting still-connected or native-overwritten nodes",()=>{
  const originalChild={id:"native handler"};
  const element=(key,connected,text)=>({
    isConnected:connected,textContent:text,childNodes:[{id:"owned text"}],attrs:{"data-ytmh-anti-translate":key},
    getAttribute(k){return this.attrs[k]??null;},removeAttribute(k){delete this.attrs[k];},
    setAttribute(k,v){this.attrs[k]=v;},replaceChildren(...children){this.children=children;this.textContent="native";}
  });
  const detached=element("title",false,"applied");
  const connected=element("description",true,"applied");
  const nativeChanged=element("title",false,"new native");
  const chapter=element("chapter",false,"applied chapter");
  const sameTextNative=element("title",false,"applied");
  const latestNative={id:"latest native child"};
  const chapterChild={id:"chapter native handler"};
  const thumbnail=element("thumbnail",false,"");
  thumbnail.attrs.src="https://i.ytimg.com/applied";thumbnail.attrs.sizes="new native size";
  const originalMarkup=new Map([
    [detached,{key:"title",applied:"applied",children:[originalChild],appliedChildren:[...detached.childNodes]}],
    [connected,{key:"description",applied:"applied",children:[originalChild],appliedChildren:[...connected.childNodes]}],
    [nativeChanged,{key:"title",applied:"applied",children:[originalChild],appliedChildren:[...nativeChanged.childNodes]}],
    [sameTextNative,{key:"title",applied:"applied",children:[originalChild],appliedChildren:[...sameTextNative.childNodes]}]
  ]);
  sameTextNative.childNodes=[latestNative];
  const originalChapterText=new Map([[chapter,{applied:"applied chapter",children:[chapterChild],appliedChildren:[...chapter.childNodes]}]]);
  const originalImageAttributes=new Map([[thumbnail,{src:"native-src",srcset:"native-src 1x",sizes:"old size",appliedSource:"https://i.ytimg.com/applied"}]]);
  const context={originalMarkup,originalChapterText,originalImageAttributes};
  vm.runInNewContext(source.slice(source.indexOf("    function ownsTextChildren("),source.indexOf("    function applyText("))+
    source.slice(source.indexOf("    function restoreText("),source.indexOf("    async function restoreAudioState("))+
    "\nthis.api={restoreDetachedContent,restoreText};",context);
  context.api.restoreDetachedContent();
  assert.equal(detached.children[0],originalChild);
  assert.equal(detached.getAttribute("data-ytmh-anti-translate"),null);
  assert.equal(nativeChanged.textContent,"new native");
  assert.equal(chapter.children[0],chapterChild);
  assert.equal(sameTextNative.childNodes[0],latestNative,"new native same-text structure must not be replaced");
  assert.equal(sameTextNative.getAttribute("data-ytmh-anti-translate"),null);
  assert.equal(thumbnail.getAttribute("src"),"native-src");
  assert.equal(thumbnail.getAttribute("srcset"),"native-src 1x");
  assert.equal(thumbnail.getAttribute("sizes"),"new native size");
  assert.equal(originalMarkup.size,1);
  assert.equal(connected.textContent,"applied");
  context.api.restoreText("description");
  assert.equal(connected.children[0],originalChild);
  assert.equal(originalMarkup.size,0);
  assert.equal(originalChapterText.size,0);
  assert.equal(originalImageAttributes.size,0);
});
