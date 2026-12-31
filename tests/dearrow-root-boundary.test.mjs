import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../src/modules/dearrow.js',import.meta.url),'utf8');

function fixture({startWithoutRoot=false,bodyFallback=false}={}){
  const observers=[],scanRoots=[],revoked=[],scheduled=[];
  function node(name,parentNode=null){return {name,parentNode,nodeType:1,isConnected:true,cards:[],listeners:new Set(),
    matches(){return false;},closest(){return null;},querySelectorAll(selector){return selector==='card'?this.cards:[];},
    addEventListener(type,fn,capture){assert.equal(type,'load');assert.equal(capture,true);this.listeners.add(fn);},
    removeEventListener(type,fn,capture){assert.equal(type,'load');assert.equal(capture,true);this.listeners.delete(fn);},
    load(target){for(const fn of this.listeners)fn({target});}};}
  const doc=node('document');doc.nodeType=9;const html=node('html',doc),body=node('body',html),old=node('old-app',body),next=node('new-app',body);
  doc.documentElement=html;doc.body=startWithoutRoot?null:body;
  let root=startWithoutRoot||bodyFallback?null:old;
  doc.querySelector=()=>root;doc.removeEventListener=()=>{};
  const card=node('card',old);card.id='aaaaaaaaaaa';card.matches=selector=>selector==='card';old.cards=[card];
  const title={textContent:'community',dataset:{ytmhDeArrowApplied:card.id,ytmhDeArrowOriginal:'native'}};
  const image={tagName:'IMG',isConnected:true,attributes:{src:'blob:owned'},dataset:{ytmhDeArrowApplied:card.id,ytmhDeArrowOriginal:'native-image'},getAttribute(k){return this.attributes[k]??null;},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];}};
  const record={videoId:card.id,originalTitle:'native',customTitle:'community',originalImage:'native-image',originalImageAttribute:'native-image',originalSrcset:'native-set',customImage:'https://example.invalid/?time=3',customObjectUrl:'blob:owned',pendingObjectUrl:'',fallbackImageUrl:'',thumbnailRequestId:1,button:{remove(){this.removed=true;}}};
  const item={card,titleElement:title,imageElement:image,record};
  const tracked=new Set(startWithoutRoot?[]:[item]);const trackedByCard=new WeakMap(startWithoutRoot?[]:[[card,item]]),cardRequests=new WeakMap(startWithoutRoot?[]:[[card,{}]]);
  const context={enabled:true,replaceThumbnails:true,fallback:'original',observer:null,observedRoot:null,boundaryObserver:null,observedAncestors:[],CARD_SELECTOR:'card',document:doc,
    MutationObserver:class {constructor(fn){this.fn=fn;this.targets=new Map();observers.push(this);}observe(target,options){this.targets.set(target,options);}disconnect(){this.targets.clear();}},
    Node:{ELEMENT_NODE:1},tracked,trackedByCard,cardRequests,findCardImage:c=>c===card?image:c.image,getCardVideoId:c=>c.id,URL:{revokeObjectURL:v=>revoked.push(v)},
    collectCards:n=>n.cards||[],scheduleNodes:nodes=>scheduled.push(...nodes),scanPage(){scanRoots.push(root||doc.body);context.api.attachObserver();},
    navigationHandler:null,activeRoute:'',clearQueuedRequests(){},pending:new Map(),sponsorSegmentPending:new Map(),frame:null,pendingRoots:new Set(),
    restoreAll(){for(const i of tracked)context.api.restoreCard(i);},thumbnailRequestQueue:{clear(){}},removeSubmissionControls(){}
  };
  const code=source.slice(source.indexOf('    function restoreOriginalThumbnail('),source.indexOf('    function thumbnailIsCurrent('))+
    source.slice(source.indexOf('    function reconcileCopiedCardThumbnail('),source.indexOf('    function addOriginalToggle('))+
    source.slice(source.indexOf('    function cleanupRemovedCards('),source.indexOf('    function restoreAll('))+
    source.slice(source.indexOf('    function stop()'),source.indexOf('    return {\n      id: "dearrow"'))+
    '\nthis.api={attachObserver,restoreCard,stop};';
  vm.runInNewContext(code,context);
  function mutate(target,removed=[],added=[]){for(const observer of [...observers])if(observer.targets.has(target)&&observer.targets.get(target).childList)observer.fn([{type:'childList',target,removedNodes:removed,addedNodes:added}]);}
  return {doc,html,body,card,old,next,image,title,record,context,observers,tracked,trackedByCard,cardRequests,scanRoots,revoked,scheduled,mutate,
    start(){context.api.attachObserver();},replace({empty=false,keep=false}={}){root=next;old.isConnected=false;card.isConnected=keep;image.isConnected=keep;if(empty||keep)old.cards=[];if(keep){card.parentNode=next;next.cards=[card];}mutate(body,[old],[next]);},
    nestedMount(){root=next;mutate(body,[],[next]);},
    move(){const wrapper=node('new-wrapper',body);old.parentNode=wrapper;mutate(body,[old],[wrapper]);return wrapper;},
    mount(){doc.body=body;root=old;mutate(html,[],[body]);},stop(){context.api.stop();}};
}

test('same-URL outer app replacement triggers current scan, restores retired ownership and moves native-load scope without navigation',()=>{
 const f=fixture();f.start();assert.equal(f.old.listeners.size,1);f.replace();
 assert.deepEqual(f.scanRoots,[f.next]);assert.equal(f.old.listeners.size,0);assert.equal(f.next.listeners.size,1);
 assert.equal(f.tracked.size,0);assert.equal(f.cardRequests.has(f.card),false);assert.equal(f.title.textContent,'native');assert.deepEqual(f.title.dataset,{});
 assert.equal(f.image.attributes.src,'native-image');assert.equal(f.image.attributes.srcset,'native-set');assert.deepEqual(f.image.dataset,{});assert.deepEqual(f.revoked,['blob:owned']);assert.equal(f.record.button.removed,true);
 const currentCard={id:'bbbbbbbbbbb'},native={tagName:'IMG',isConnected:true,currentSrc:'native',dataset:{},closest:()=>currentCard};currentCard.image=native;
 f.next.load(native);assert.deepEqual(f.scheduled,[currentCard]);f.old.load(native);assert.equal(f.scheduled.length,1);
 f.stop();assert.equal(f.next.listeners.size,0);assert.ok(f.observers.every(o=>o.targets.size===0));
});

test('same connected root reparent keeps user ownership and rebinds boundary without extra scan or broad ancestor subtree',()=>{
 const f=fixture();f.start();const wrapper=f.move();assert.equal(f.tracked.size,1);assert.deepEqual(f.revoked,[]);assert.deepEqual(f.scanRoots,[]);assert.equal(f.old.listeners.size,1);
 const boundary=f.observers.find(o=>o.targets.has(wrapper));assert.ok(boundary);for(const options of boundary.targets.values())assert.equal(Boolean(options.subtree),false);
 f.mutate(wrapper,[],[]);assert.deepEqual(f.scanRoots,[]);f.stop();assert.ok(f.observers.every(o=>o.targets.size===0));
});

test('document-start without app or body can observe later root mount and stop cleans all scopes',()=>{
 const f=fixture({startWithoutRoot:true});f.start();f.mount();assert.deepEqual(f.scanRoots,[f.old]);assert.equal(f.old.listeners.size,1);
 f.stop();assert.ok(f.observers.every(o=>o.targets.size===0));assert.equal(f.old.listeners.size,0);
});

test('root replacement restores a retired emptied tree but preserves a connected card moved to the new app',()=>{
 const empty=fixture();empty.start();empty.replace({empty:true});assert.equal(empty.tracked.size,0);assert.deepEqual(empty.revoked,['blob:owned']);assert.equal(empty.image.attributes.src,'native-image');empty.stop();
 const moved=fixture();moved.start();moved.replace({keep:true});assert.deepEqual(moved.scanRoots,[moved.next]);assert.equal(moved.tracked.size,1);assert.deepEqual(moved.revoked,[]);assert.equal(moved.image.attributes.src,'blob:owned');moved.stop();assert.deepEqual(moved.revoked,['blob:owned']);
});

test('body fallback detects a nested app mount, transfers load listener and ignores stopped callbacks',()=>{
 const f=fixture({bodyFallback:true});f.start();assert.equal(f.body.listeners.size,1);f.nestedMount();assert.deepEqual(f.scanRoots,[f.next]);assert.equal(f.body.listeners.size,0);assert.equal(f.next.listeners.size,1);const cb=f.observers.find(o=>o.targets.has(f.body))?.fn;f.stop();cb?.([]);assert.deepEqual(f.scanRoots,[f.next]);assert.ok(f.observers.every(o=>o.targets.size===0));
});
