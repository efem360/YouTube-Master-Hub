import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/youtube-redux.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('function moveAutoplay()'),source.indexOf('function removeMiniplayer()'));
function fixture(){
 const marker='data-ytmh-redux-autoplay-moved',cleanups=[],observations=[];let callback,queries=0,disconnects=0;
 const node=(id,parentElement=null)=>({id,nodeType:1,parentElement,isConnected:true,contains(other){for(let n=other;n;n=n.parentElement)if(n===this)return true;return false},matches(){return false},querySelector(){return null}});
 const html=node('html'),body=node('body',html),app=node('app',body),player=node('movie_player',app),relatedRoot=node('secondary-inner',app),parent=node('related-parent',relatedRoot),container=node('related-container',parent);let control;
 const input={checked:false,attrs:new Map(),addEventListener(type,fn){this[type]=fn},getAttribute(k){return this.attrs.get(k)||null},setAttribute(k,v){this.attrs.set(k,v)}};const label={textContent:''};
 parent.insertBefore=(n,target)=>{n.parentElement=parent;n.nextElementSibling=target;n.isConnected=true;control=n};parent.querySelectorAll=()=>control?.isConnected?[control]:[];
 container.closest=()=>relatedRoot;
 function native(name,checked=false){const n=node(name,player);n.attrs=new Map([['aria-label',checked?'Autoplay on':'Autoplay off']]);let state=node('checked',n);state.attrs=new Map([['aria-checked',String(checked)]]);state.getAttribute=k=>state.attrs.get(k)||null;n.getAttribute=k=>n.attrs.get(k)||null;n.hasAttribute=k=>n.attrs.has(k);n.setAttribute=(k,v)=>n.attrs.set(k,v);n.removeAttribute=k=>n.attrs.delete(k);n.querySelector=selector=>selector==='[aria-checked]'?state:null;n.closest=()=>player;n.clicks=0;n.click=()=>{n.clicks++;const val=state.getAttribute('aria-checked')!=='true';state.attrs.set('aria-checked',String(val));n.attrs.set('aria-label',val?'Autoplay on':'Autoplay off')};return {n,get state(){return state},replaceState(value){const old=state;state=node('checked',n);state.attrs=new Map(value===null?[]:[['aria-checked',String(value)]]);state.getAttribute=k=>state.attrs.get(k)||null;return old}};}
 let current=native('old');const context={URL,location:{href:'https://www.youtube.com/watch?v=aaaaaaaaaaa'},intervalsArray:cleanups,waitForElement(){},document:{documentElement:html,body,querySelector(selector){queries++;if(selector.includes('ytp-autonav-toggle-button'))return current.n;if(selector==='#movie_player')return player;if(selector==='#secondary-inner')return relatedRoot;return container},createElement(){return{id:'',parentElement:null,isConnected:false,remove(){this.isConnected=false;this.parentElement=null},querySelector(s){return s==='#redux-autoplay-checkbox'?input:label}}}},MutationObserver:class{constructor(fn){callback=fn}observe(target,opts){observations.push({target,opts})}disconnect(){disconnects++}}};
 vm.runInNewContext(helper+'\nthis.move=moveAutoplay;',context);context.move();
 const notify=(record)=>callback([record]);const click=()=>{input.checked=!input.checked;input.change({currentTarget:input})};
 return{current:()=>current,native,replace(){const old=current;old.n.isConnected=false;current=native('new');notify({type:'childList',target:player,addedNodes:[current.n],removedNodes:[old.n]});return old},notify,click,input,label,control:()=>control,marker,observations,body,player,relatedRoot,queries:()=>queries,cleanup:cleanups[0]};
}
test('moved autoplay forwards one user toggle to the current native control, and mirrors native changes',()=>{
 const f=fixture();const first=f.current();assert.equal(first.n.hasAttribute(f.marker),true);assert.equal(f.input.checked,false);f.click();assert.equal(first.n.clicks,1);assert.equal(f.input.checked,true);
 const old=f.replace();assert.equal(old.n.hasAttribute(f.marker),false);assert.equal(f.input.checked,false);assert.equal(f.label.textContent,'Autoplay off');f.click();assert.equal(old.n.clicks,1);assert.equal(f.current().n.clicks,1);assert.equal(f.input.checked,true);
 f.current().state.attrs.set('aria-checked','false');f.current().n.attrs.set('aria-label','Autoplay off');f.notify({type:'attributes',target:f.current().state});assert.equal(f.input.checked,false);assert.equal(f.current().n.clicks,1);
 f.current().state.attrs.delete('aria-checked');f.notify({type:'attributes',target:f.current().state});assert.equal(f.current().n.hasAttribute(f.marker),false);assert.equal(f.control().isConnected,false);
 f.current().state.attrs.set('aria-checked','false');f.notify({type:'attributes',target:f.current().state});assert.equal(f.current().n.hasAttribute(f.marker),true);assert.equal(f.control().isConnected,true);assert.equal(f.current().n.clicks,1);
 f.cleanup();assert.equal(f.current().n.hasAttribute(f.marker),false);assert.equal(f.control().isConnected,false);
});
test('moved autoplay observes only scoped roots, direct ancestors and relevant native changes',()=>{
 const f=fixture();assert.equal(f.observations.find(x=>x.target===f.player).opts.subtree,true);assert.equal(f.observations.find(x=>x.target===f.relatedRoot).opts.subtree,true);assert.equal(f.observations.find(x=>x.target===f.body).opts.subtree,undefined);
 const before=f.queries();f.notify({type:'childList',target:f.body,addedNodes:[{nodeType:1}],removedNodes:[]});assert.equal(f.queries(),before);
 assert.match(source,/moveAutoplay: `[\s\S]*?\[data-ytmh-redux-autoplay-moved\]/);
});

test('moved autoplay mirrors replacement of the native inner state node and reveals unknown native state',()=>{
 const f=fixture(),native=f.current();
 for(const value of [true,null,false]){const old=native.replaceState(value);f.notify({type:'childList',target:native.n,addedNodes:[native.state],removedNodes:[old]});assert.equal(native.n.hasAttribute(f.marker),value!==null);assert.equal(f.control().isConnected,value!==null);if(value!==null)assert.equal(f.input.checked,value);assert.equal(native.n.clicks,0)}
 f.click();assert.equal(native.n.clicks,1);assert.equal(f.input.checked,true);f.cleanup();assert.equal(native.n.hasAttribute(f.marker),false);
});
