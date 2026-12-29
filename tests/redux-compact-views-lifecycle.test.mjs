import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/youtube-redux.js',import.meta.url),'utf8');
const start=source.indexOf('function formatCompactViewCount('),end=source.indexOf('function alternativeStrings()',start),helpers=source.slice(start,end);
const normalized=value=>value.replace(/\s+/gu,' ');
test('Redux compact view count preserves native units and only compacts unambiguous TR/EN integers',()=>{
 const context={Intl};vm.runInNewContext(helpers+'\nthis.format=formatCompactViewCount;',context);
 const f=context.format;
 for(const [raw,lang,expected] of [
 ['1,2 Mn görüntüleme','tr','1,2 Mn'],['2,5 Mn görüntüleme','tr-TR','2,5 Mn'],['1.250.000 görüntüleme','tr','1,2 Mn'],['125.000 görüntüleme','tr','125 B'],['1.2M views','en','1.2M'],['1,250,000 views','en-US','1.2M'],['99 views','en','99'],['1,25 görüntüleme','tr','1,25 görüntüleme'],['1.25 views','en','1.25 views'],['12.50.000 görüntüleme','tr','12.50.000 görüntüleme'],['2 Foo views','en','2 Foo views'],['1.250.000 Aufrufe','de','1.250.000 Aufrufe'],['No views','en','No views'],['','tr','']]) assert.equal(normalized(f(raw,lang)),expected,raw);
});
function fixture(text='1,2 Mn görüntüleme'){
 const marker='data-ytmh-redux-trimmed-views',metadata={isConnected:true,parentElement:null,closest(){return this},contains(node){return node===current||node===display}},cleanups=[],attrs=new Map();let current,display,observer,queries=0,disconnects=0;
 const parent={insertBefore(node,target){node.parentElement=this;node.nextElementSibling=target;node.isConnected=true;display=node},querySelectorAll(){return display?.isConnected?[display]:[]}};
 function native(text){return {id:'owner-sub-count',nodeType:1,textContent:text,isConnected:true,parentElement:parent,closest(){return metadata},contains(node){return node===this},setAttribute(k){attrs.set(this,k)},removeAttribute(){attrs.delete(this)}}}
 current=native(text);metadata.querySelector=s=>s==='#redux-views-count'?null:current;
 const context={Intl,navigator:{language:'tr'},document:{documentElement:{lang:'tr'},querySelector(){queries++;return metadata},createElement(){return{id:'',classList:{add(){}},textContent:'',isConnected:false,remove(){this.isConnected=false;this.parentElement=null}}}},intervalsArray:cleanups,MutationObserver:class{constructor(fn){this.fn=fn;observer=this}observe(node,options){this.node=node;this.options=options}disconnect(){disconnects++}}};
 vm.runInNewContext(helpers+'\nthis.trim=trimViews;',context);context.trim();const update=(target,addedNodes=[],removedNodes=[])=>observer.fn([{target,addedNodes,removedNodes}]);
 return {source:()=>current,display:()=>display,marked:n=>attrs.get(n)===marker,replace(value){const old=current;old.isConnected=false;current=native(value);update(metadata,[current],[old]);return old},update,queries:()=>queries,cleanup(){cleanups[0]()},disconnects:()=>disconnects,metadata};
}
test('Redux views observes native text and owned replacement only, restores exact native source and cleanup',()=>{
 const f=fixture();assert.equal(f.display().textContent,'1,2 Mn');assert.equal(f.marked(f.source()),true);
 const before=f.queries();f.update({},[{nodeType:3}]);assert.equal(f.queries(),before);
 f.source().textContent='2,5 Mn görüntüleme';f.update(f.source());assert.equal(f.display().textContent,'2,5 Mn');
 const old=f.replace('1.250.000 görüntüleme');assert.equal(f.marked(old),false);assert.equal(normalized(f.display().textContent),'1,2 Mn');
 const removed=f.display();removed.remove();f.update(f.metadata,[],[removed]);assert.equal(f.display(),removed);assert.equal(removed.isConnected,true);
 f.source().textContent='1,25 görüntüleme';f.update(f.source());assert.equal(f.marked(f.source()),false);assert.equal(f.display().isConnected,false);
 f.source().textContent='5,2 Mn görüntüleme';f.update(f.source());assert.equal(f.display().textContent,'5,2 Mn');f.cleanup();assert.equal(f.marked(f.source()),false);assert.equal(f.display().isConnected,false);assert.equal(f.disconnects(),1);
 assert.match(source,/trimViews: `\s*\[data-ytmh-redux-trimmed-views\]/);
});

test('compact view owner observes only direct ancestor lists and rebinds when higher ancestor changes with the same immediate parent',()=>{
 const marker='data-ytmh-redux-trimmed-views',cleanups=[],observations=[];let callback,queries=0,disconnects=0;
 const node=(id,parent=null)=>({id,nodeType:1,parentElement:parent,isConnected:true,contains(other){for(let n=other;n;n=n.parentElement)if(n===this)return true;return false},matches(){return false},querySelector(){return null}});
 const html=node('html'),body=node('body',html),app=node('app',body),oldOuter=node('old',app),newOuter=node('new',app),primary=node('primary',oldOuter),metadata=node('metadata',primary),parent=node('count',metadata);let currentRoot=metadata,source,display;
 function makeSource(container,text,copied=false){const n=node('views',container);n.textContent=text;n.attrs=new Set(copied?[marker]:[]);n.closest=()=>currentRoot;n.setAttribute=k=>n.attrs.add(k);n.removeAttribute=k=>n.attrs.delete(k);return n;}
 function setup(root,container,text,copied=false){currentRoot=root;source=makeSource(container,text,copied);root.querySelector=s=>s==='#redux-views-count'?null:source;container.querySelectorAll=()=>display?.isConnected?[display]:[];container.insertBefore=(n,target)=>{n.parentElement=container;n.nextElementSibling=target;n.isConnected=true;display=n};}
 setup(metadata,parent,'1,2 Mn görüntüleme');
 const context={Intl,navigator:{language:'tr'},document:{documentElement:Object.assign(html,{lang:'tr'}),body,querySelector(){queries++;return currentRoot},createElement(){const n=node('display');n.classList={add(){}};n.textContent='';n.isConnected=false;n.remove=()=>{n.isConnected=false;n.parentElement=null};return n}},intervalsArray:cleanups,MutationObserver:class{constructor(fn){callback=fn}observe(target,opts){observations.push({target,opts})}disconnect(){disconnects++}}};
 vm.runInNewContext(helpers+'\nthis.trim=trimViews;',context);context.trim();
 assert.equal(observations[0].target,metadata);assert.equal(observations[0].opts.subtree,true);assert.deepEqual(observations.slice(1).map(x=>x.target.id),['primary','old','app','body','html']);assert.ok(observations.slice(1).every(x=>x.opts.subtree===undefined));
 const before=queries;callback([{target:body,addedNodes:[node('unrelated')],removedNodes:[]}]);assert.equal(queries,before);
 primary.parentElement=newOuter;callback([{target:oldOuter,addedNodes:[],removedNodes:[primary]}]);assert.equal(disconnects,1);assert.deepEqual(observations.slice(-5).map(x=>x.target.id),['primary','new','app','body','html']);
 const oldSource=source,oldDisplay=display;metadata.isConnected=false;oldSource.isConnected=false;
 const clonedPrimary=node('primary-clone',newOuter),clonedMetadata=node('meta-clone',clonedPrimary),clonedParent=node('count-clone',clonedMetadata);setup(clonedMetadata,clonedParent,'9.250.000 görüntüleme',true);
 callback([{target:newOuter,addedNodes:[clonedPrimary],removedNodes:[primary]}]);assert.equal(oldSource.attrs.has(marker),false);assert.equal(oldDisplay.isConnected,false);assert.equal(source.attrs.has(marker),true);assert.equal(normalized(display.textContent),'9,2 Mn');assert.equal(disconnects,2);
 cleanups[0]();assert.equal(source.attrs.has(marker),false);assert.equal(display.isConnected,false);assert.equal(disconnects,3);
});
