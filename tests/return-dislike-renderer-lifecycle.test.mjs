import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/return-dislike-display.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('    function attachButtonObserver('),source.indexOf('    function ensureBadge('));
function fixture(){
  const html={id:'html'},body={id:'body',nodeType:1,parentElement:html,contains:n=>n.id==='metadata'},app={id:'app',nodeType:1,parentElement:body,matches:()=>true,contains:n=>n.id==='metadata'},watch={id:'watch',parentElement:app,matches:()=>false},wrapper={id:'below',nodeType:1,parentElement:watch,matches:()=>false,contains:n=>n.id==='metadata'},button={id:'dislike'},badge={id:'ytmh-return-dislike-count',isConnected:true,nodeType:1};
  const root={id:'metadata',nodeType:1,isConnected:true,parentElement:wrapper,contains:n=>n===button};
  const observations=[],callbacks=[];let scheduled=0,disconnected=0;
  const context={document:{body,documentElement:html},badge,observedButtonRoot:null,buttonObserver:null,getButtonRoot:()=>root,Node:{ELEMENT_NODE:1},scheduleEnsureBadge:()=>scheduled++,MutationObserver:class {constructor(fn){callbacks.push(fn)} observe(target,options){observations.push({target:target.id,childList:options.childList,subtree:options.subtree===true})} disconnect(){disconnected++}}};
  vm.runInNewContext(helper+'\nthis.attach=attachButtonObserver;',context);context.attach();
  const change=(target,addedNodes=[],removedNodes=[])=>callbacks[0]([{target,addedNodes,removedNodes}]);
  return {root,button,badge,wrapper,watch,app,body,html,context,observations,change,scheduled:()=>scheduled,disconnected:()=>disconnected};
}
test('dislike badge observer restores a native text-only overwrite but ignores its own append',()=>{
  const f=fixture();f.change(f.button,[f.badge]);assert.equal(f.scheduled(),0);
  f.badge.isConnected=false;f.change(f.button,[{nodeType:3}],[f.badge]);assert.equal(f.scheduled(),1);
});
test('dislike observer detects removed metadata wrapper without observing the page subtree',()=>{
  const f=fixture();assert.deepEqual(f.observations,[{target:'metadata',childList:true,subtree:true},{target:'below',childList:true,subtree:false},{target:'watch',childList:true,subtree:false},{target:'app',childList:true,subtree:false},{target:'body',childList:true,subtree:false},{target:'html',childList:true,subtree:false}]);
  f.change(f.watch,[{nodeType:1}]);assert.equal(f.scheduled(),0,'unrelated sibling additions must not rescan');
  f.root.isConnected=false;f.change(f.watch,[{nodeType:1}]);assert.equal(f.scheduled(),0,'unrelated sibling changes while detached must not wake');
  f.change(f.watch,[{nodeType:1}],[f.wrapper]);assert.equal(f.scheduled(),1);
});


test('dislike visibility observer wakes only for the current intersecting native button and tears down',()=>{
  const a=source.indexOf('    function observeButtonVisibility('),b=source.indexOf('    function attachButtonObserver(',a),callbacks=[];let scheduled=0,disconnected=0;
  const first={id:1}, second={id:2};const context={enabled:true,observedVisibilityButton:null,visibilityObserver:null,isRendered:()=>true,scheduleEnsureBadge:()=>scheduled++,IntersectionObserver:class{constructor(fn){callbacks.push(fn)}observe(){}disconnect(){disconnected++}}};
  vm.runInNewContext(source.slice(a,b)+'\nthis.observe=observeButtonVisibility;',context);
  context.observe(first);callbacks[0]([{target:first,isIntersecting:false}]);assert.equal(scheduled,0);
  callbacks[0]([{target:first,isIntersecting:true}]);assert.equal(scheduled,1);
  context.observe(first);assert.equal(callbacks.length,1);
  context.observe(second);assert.equal(disconnected,1);callbacks[0]([{target:first,isIntersecting:true}]);assert.equal(scheduled,1);
  callbacks[1]([{target:second,isIntersecting:true}]);assert.equal(scheduled,2);
  context.observe(null);assert.equal(disconnected,2);callbacks[1]([{target:second,isIntersecting:true}]);assert.equal(scheduled,2);
});

test('dislike badge updates are idempotent and hidden discovery does not poll a known native control',()=>{
  const a=source.indexOf('    function ensureBadge('),b=source.indexOf('    function formatCount(',a),button={};let writes=0;
  const badge={isConnected:true,parentElement:button,get textContent(){return '321'},set textContent(value){writes++}};
  const context={location:{pathname:'/watch'},findDislikeButton:()=>button,attachButtonObserver(){},observeButtonVisibility(){},badge,lastCount:'321'};
  vm.runInNewContext(source.slice(a,b)+'\nthis.ensure=ensureBadge;this.show=show;',context);
  assert.equal(context.ensure(),true);context.show('321');assert.equal(writes,0);
  const c=source.indexOf('    function watchForButton('),d=source.indexOf('    async function loadCount(',c);let timers=0;
  const discovery={enabled:true,anchorTimer:null,ensureBadge:()=>false,observedVisibilityButton:button,visibilityObserver:{},attachButtonObserver(){},anchorAttempts:0,setTimeout(){timers++}};
  vm.runInNewContext(source.slice(c,d)+'\nthis.watch=watchForButton;',discovery);discovery.watch();assert.equal(timers,0);
});


test('dislike metadata observer catches whole app/body replacement without observing document subtree',()=>{
  for(const boundary of ['body','html']){
    const f=fixture(),parent=f[boundary],removed=boundary==='body'?f.app:f.body;
    f.change(parent,[{nodeType:1}]);assert.equal(f.scheduled(),0);
    f.root.isConnected=false;f.change(parent,[{nodeType:1}]);assert.equal(f.scheduled(),0);
    f.change(parent,[{nodeType:1}],[removed]);assert.equal(f.scheduled(),1);
  }
});


test('dislike badge ownership reuses a detached node rather than leaving a copy in the retired renderer',()=>{
  const a=source.indexOf('    function ensureBadge('),b=source.indexOf('    function formatCount(',a),old={children:[]},active={children:[],append(node){node.parentElement.children.splice(node.parentElement.children.indexOf(node),1);this.children.push(node);node.parentElement=this;node.isConnected=true;}};
  const badge={isConnected:false,parentElement:old,textContent:'321'};old.children.push(badge);
  const context={location:{pathname:'/watch'},findDislikeButton:()=>active,attachButtonObserver(){},observeButtonVisibility(){},badge,lastCount:'321',document:{createElement(){throw Error('must not allocate a second owned badge')}}};
  vm.runInNewContext(source.slice(a,b)+'\nthis.ensure=ensureBadge;',context);
  assert.equal(context.ensure(),true);assert.equal(context.badge,badge);assert.deepEqual(old.children,[]);assert.deepEqual(active.children,[badge]);
  assert.equal(context.ensure(),true);assert.equal(active.children.length,1);
});
