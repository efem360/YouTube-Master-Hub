import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/auto-like-at-progress.js',import.meta.url),'utf8');
const flush=()=>new Promise(setImmediate);
function fixture(){
 let saved=50,defer=false,deferRead=false,persistEarly=false;const pending=[],reads=[],writes=[],children=[];
 const bar={append(element){children.push(element);element.isConnected=true;element.parentNode=this}};
 const document=Object.assign(new EventTarget(),{querySelector:selector=>selector==='.ytp-progress-bar'?bar:null,createElement:()=>({style:{},isConnected:false,setAttribute(){},remove(){this.isConnected=false;this.parentNode=null;const idx=children.indexOf(this);if(idx>=0)children.splice(idx,1)}})});
 const context=vm.createContext({YTMH:{},document,URL,location:{href:'https://fixture.test/watch?v=aaaaaaaaaaa'},console});
 vm.runInContext(source,context);
 const module=context.YTMH.createAutoLikeAtProgressModule({get:async(k,d)=>{if(!k.endsWith('.percent'))return d;const snapshot=saved;if(deferRead)return new Promise(resolve=>reads.push(()=>resolve(snapshot)));return snapshot},set:async(k,v)=>{writes.push(v);if(persistEarly)saved=v;if(defer)await new Promise((resolve,reject)=>pending.push({v,resolve,reject}));if(!persistEarly)saved=v}});
 return{module,pending,reads,writes,children,get saved(){return saved},defer(){defer=true},persistEarly(){persistEarly=true},external(v){saved=v},deferRead(){deferRead=true},marker(){return children[0]?.style.left??children[0]?.style.cssText.match(/left:([^;]+)/)?.[1]??null}};
}
test('auto-like threshold setting stays persisted off-state without creating any progress marker',async()=>{
 const f=fixture();await f.module.loadSettings();await f.module.setSetting('percent',75);assert.equal(f.saved,75);assert.equal(f.children.length,0);
 f.module.start();assert.equal(f.marker(),'75%');f.module.stop();assert.equal(f.children.length,0);await f.module.setSetting('percent',80);assert.equal(f.saved,80);f.module.stop();assert.equal(f.children.length,0);assert.deepEqual(f.writes,[75,80]);
});
test('auto-like threshold commits only successful ordered saves and ignores stale reads without reviving inactive markers',async()=>{
 const f=fixture();await f.module.loadSettings();f.module.start();f.defer();
 const first=f.module.setSetting('percent',60),second=f.module.setSetting('percent',80);await flush();assert.deepEqual(f.writes,[60]);assert.equal(f.marker(),'50%');
 f.module.stop();f.pending[0].resolve();await first;await flush();assert.equal(f.children.length,0);assert.equal(f.saved,60);assert.deepEqual(f.writes,[60,80]);
 f.module.start();assert.equal(f.marker(),'60%');f.pending[1].resolve();await second;assert.equal(f.marker(),'80%');
 const failed=f.module.setSetting('percent',25);await flush();f.pending[2].reject(Error('offline'));await assert.rejects(failed,/offline/);assert.equal(f.marker(),'80%');assert.equal(f.module.settings[0].value,'80');assert.equal(f.saved,80);
 f.deferRead();const stale=f.module.loadSettings();await flush();const latest=f.module.setSetting('percent',90);await flush();f.pending[3].resolve();await latest;f.reads[0]();await stale;assert.equal(f.marker(),'90%');assert.equal(f.saved,90);
 f.module.stop();assert.equal(f.children.length,0);assert.deepEqual(f.writes,[60,80,25,90]);
});

test('a delayed local save acknowledgement cannot replace a newer verified external threshold',async()=>{
 const f=fixture();await f.module.loadSettings();f.module.start();f.defer();f.persistEarly();const old=f.module.setSetting('percent',60);await flush();assert.equal(f.saved,60);f.external(85);await f.module.loadSettings();assert.equal(f.marker(),'85%');f.pending[0].resolve();await old;assert.equal(f.saved,85);assert.equal(f.module.settings[0].value,'85');assert.equal(f.marker(),'85%');assert.deepEqual(f.writes,[60]);f.module.stop();assert.equal(f.children.length,0);
});

test('owned progress marker copies are cleaned across native clone and same-task stop, preserving unrelated native id',async()=>{
 const owner='data-ytmh-auto-like-marker-owner';let current,observer;const records=[];
 const node=(id='')=>({id,attrs:new Map(),children:[],style:{},parentNode:null,get isConnected(){return this===root||Boolean(this.parentNode?.isConnected)},setAttribute(k,v){this.attrs.set(k,v)},getAttribute(k){return this.attrs.get(k)},append(n){n.remove();n.parentNode=this;this.children.push(n)},remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this);this.parentNode=null},querySelectorAll(){return this.children.flatMap(n=>[...(n.getAttribute(owner)==='1'?[n]:[]),...n.querySelectorAll()])},clone(){const n=node(this.id);n.attrs=new Map(this.attrs);n.style={...this.style};this.children.forEach(c=>n.append(c.clone()));return n}});
 const root=node('root'),player=node('player');root.append(player);current=node('bar');const foreign=node('ytmh-auto-like-marker');current.append(foreign);player.append(current);
 const document=Object.assign(new EventTarget(),{querySelector:s=>s==='.ytp-progress-bar'?current:null,querySelectorAll:()=>root.querySelectorAll(),createElement:()=>node()});
 const context=vm.createContext({YTMH:{},document,URL,location:{href:'https://fixture.test/watch?v=aaaaaaaaaaa'},MutationObserver:class{constructor(fn){this.fn=fn;observer=this}observe(){}disconnect(){}takeRecords(){return records.splice(0)}}});
 vm.runInContext(source,context);const module=context.YTMH.createAutoLikeAtProgressModule({get:async(k,d)=>d,set:async()=>{}});await module.loadSettings();module.start();assert.equal(root.querySelectorAll().length,1);
 const clone=()=>{const old=current;current=old.clone();old.remove();player.append(current);records.push({addedNodes:[current],removedNodes:[old]});return old};
 const retired=clone();observer.fn(records.splice(0));assert.equal(root.querySelectorAll().length,1);assert.equal(retired.querySelectorAll().length,0);assert.equal(current.children.filter(n=>n.id==='ytmh-auto-like-marker'&&n.getAttribute(owner)!=='1').length,1);
 const retired2=clone();module.stop();assert.equal(root.querySelectorAll().length,0);assert.equal(retired2.querySelectorAll().length,0);assert.equal(current.children.filter(n=>n.id==='ytmh-auto-like-marker').length,1);
});
