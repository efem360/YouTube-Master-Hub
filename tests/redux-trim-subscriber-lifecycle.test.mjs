import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/youtube-redux.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('function trimStrings()'),source.indexOf('function formatCompactViewCount('));
function fixture(text='125 B abone'){
  const marker='data-ytmh-redux-trimmed-subs',root={isConnected:true,contains(node){return node?.parentElement===parent}},nodes=[],attrs=new Map(),cleanups=[];let disconnects=0,queries=0,observer,display;
  const parent={insertBefore(node,target){node.parentElement=this;node.nextElementSibling=target;node.isConnected=true;display=node;}};
  function native(value){const n={id:'owner-sub-count',nodeType:1,textContent:value,isConnected:true,parentElement:parent,closest:()=>root,contains(x){return x===this},setAttribute(k,v){attrs.set(this,k)},removeAttribute(){attrs.delete(this)}};nodes.push(n);return n}
  let current=native(text);
  const context={document:{querySelector(){queries++;return current},createElement(){return {id:'',classList:{add(){}},textContent:'',parentElement:null,nextElementSibling:null,isConnected:false,remove(){this.isConnected=false;this.parentElement=null}}}},intervalsArray:cleanups,MutationObserver:class{constructor(fn){this.fn=fn;observer=this}observe(node,options){this.node=node;this.options=options;this.observations=(this.observations||[]).concat([{node,options}])}disconnect(){disconnects++}}};
  vm.runInNewContext(helper+'\nthis.trim=trimStrings;',context);context.trim();
  const update=(target,addedNodes=[],removedNodes=[])=>observer.fn([{target,addedNodes,removedNodes}]);
  return {native,source:()=>current,display:()=>display,marked:n=>attrs.get(n)===marker,replace(value){const old=current;old.isConnected=false;current=native(value);update(root,[current],[old]);return old},update,cleanup(){cleanups[0]()},queries:()=>queries,disconnects:()=>disconnects,observer:()=>observer,root};
}
test('legacy compact subscriber option mounts in native or rearranged layout before hiding only its own source',()=>{
  assert.match(source,/trimSubs: `\s*\[data-ytmh-redux-trimmed-subs\]/);
  assert.match(source,/waitForElement\('#reduxSubDiv > #owner-sub-count, #owner #owner-sub-count, #info #owner-sub-count', 10, trimStrings\)/);
  const f=fixture();assert.equal(f.display().textContent,'125 B');assert.equal(f.display().isConnected,true);assert.equal(f.marked(f.source()),true);assert.equal(f.observer().node,f.root);
  const before=f.queries();f.update({unrelated:true},[{nodeType:3}]);assert.equal(f.queries(),before,'unrelated metadata mutation must not rescan');
  f.source().textContent='250 B abone';f.update(f.source());assert.equal(f.display().textContent,'250 B');
  const old=f.replace('375 B abone');assert.equal(f.marked(old),false);assert.equal(f.marked(f.source()),true);assert.equal(f.display().textContent,'375 B');
  const removed=f.display();removed.remove();f.update(f.root,[],[removed]);assert.equal(f.display(),removed);assert.equal(f.display().isConnected,true);
  f.cleanup();assert.equal(f.marked(f.source()),false);assert.equal(f.display().isConnected,false);assert.equal(f.disconnects(),1);
});
test('legacy compact subscriber view never hides a count before a nonempty replacement is available',()=>{
  const f=fixture('');assert.equal(f.marked(f.source()),false);assert.equal(f.display(),undefined);
  f.source().textContent='125K subscribers';f.update(f.source());assert.equal(f.display().textContent,'125K');assert.equal(f.marked(f.source()),true);
  f.source().textContent='';f.update(f.source());assert.equal(f.marked(f.source()),false);assert.equal(f.display().isConnected,false);
});


test('legacy compact count rebinds whole owner through direct ancestor lists and cleans copied marker/span',()=>{
  const marker='data-ytmh-redux-trimmed-subs',cleanups=[],observations=[];let callback,current,disconnects=0,queries=0;
  const metadata={id:'metadata',isConnected:true,parentElement:null,closest(){return this},contains(){return false}};
  function makeOwner(label,copied){
    const owner={id:'owner',isConnected:true,parentElement:metadata,closest(){return metadata},contains(node){return node===count||node===display},nodeType:1,querySelector(){return count}};
    let display=copied?{id:'redux-trim-span',isConnected:true,parentElement:owner,textContent:'stale',remove(){this.isConnected=false}}:null;
    const attrs=new Set(copied?[marker]:[]),count={id:'owner-sub-count',nodeType:1,textContent:label,isConnected:true,parentElement:owner,closest(){return owner},contains(node){return node===this},setAttribute(k){attrs.add(k)},removeAttribute(k){attrs.delete(k)}};
    owner.insertBefore=(node,ref)=>{node.parentElement=owner;node.nextElementSibling=ref;node.isConnected=true;display=node};owner.querySelectorAll=()=>display?.isConnected?[display]:[];
    return {owner,count,attrs,getDisplay:()=>display};
  }
  const first=makeOwner('125 B abone',false);current=first.count;
  const context={document:{querySelector(){queries++;return current},createElement(){return{id:'',classList:{add(){}},textContent:'',isConnected:false,remove(){this.isConnected=false;this.parentElement=null}}}},intervalsArray:cleanups,MutationObserver:class{constructor(fn){callback=fn}observe(node,options){observations.push({node,options})}disconnect(){disconnects++}}};
  vm.runInNewContext(helper+'\nthis.trim=trimStrings;',context);context.trim();assert.equal(first.attrs.has(marker),true);assert.equal(first.getDisplay().textContent,'125 B');
  assert.equal(observations.length,2);assert.equal(observations[0].node,first.owner);assert.equal(observations[0].options.subtree,true);assert.equal(observations[1].node,metadata);assert.equal(observations[1].options.subtree,undefined);
  const priorQueries=queries;callback([{target:metadata,addedNodes:[{nodeType:1}],removedNodes:[]}]);assert.equal(queries,priorQueries);
  const second=makeOwner('500 B abone',true),copied=second.getDisplay();first.owner.isConnected=false;first.count.isConnected=false;current=second.count;
  callback([{target:metadata,addedNodes:[second.owner],removedNodes:[first.owner]}]);assert.equal(first.attrs.has(marker),false);assert.equal(first.getDisplay().isConnected,false);assert.equal(copied.isConnected,false);assert.equal(second.attrs.has(marker),true);assert.equal(second.getDisplay().textContent,'500 B');assert.equal(disconnects,1);
  cleanups[0]();assert.equal(second.attrs.has(marker),false);assert.equal(second.getDisplay().isConnected,false);assert.equal(disconnects,2);
});
