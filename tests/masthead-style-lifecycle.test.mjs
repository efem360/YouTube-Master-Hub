import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../src/modules/hide-masthead.js',import.meta.url),'utf8');
const id='ytmh-hide-masthead-style';
function fixture({noHead=false}={}){
 const observers=[];let document;
 function notify(target,addedNodes=[],removedNodes=[]){for(const o of observers)if(o.targets.has(target))o.records.push({type:'childList',target,addedNodes,removedNodes});}
 function node(name){return {nodeName:name.toUpperCase(),children:[],attrs:new Map(),parentNode:null,id:'',textContent:'',
  get isConnected(){return this===document||Boolean(this.parentNode?.isConnected);},
  setAttribute(k,v){this.attrs.set(k,v);},getAttribute(k){return this.attrs.get(k)??null;},
  append(n){n.remove();this.children.push(n);n.parentNode=this;notify(this,[n]);},remove(){if(this.parentNode){const p=this.parentNode;p.children=p.children.filter(n=>n!==this);this.parentNode=null;notify(p,[],[this]);}},
  querySelectorAll(selector){const m=selector.match(/^style\[([^=]+)="([^"]+)"\]$/);return this.children.flatMap(n=>[(m&&n.nodeName==='STYLE'&&n.getAttribute(m[1])===m[2])?n:null,...n.querySelectorAll(selector)].filter(Boolean));},
  clone(){const n=node(name);n.id=this.id;n.textContent=this.textContent;n.attrs=new Map(this.attrs);for(const c of this.children)n.append(c.clone());return n;}
 };}
 document=node('document');let html=node('html'),head=noHead?null:node('head');document.append(html);if(head)html.append(head);
 Object.defineProperties(document,{documentElement:{get:()=>html},head:{get:()=>head}});
 document.createElement=node;document.getElementById=k=>head?.children.find(n=>n.id===k)||html.children.find(n=>n.id===k)||null;
 const YTMH={};vm.runInNewContext(source,{YTMH,document,MutationObserver:class{constructor(fn){this.fn=fn;this.targets=new Map();this.records=[];observers.push(this);}observe(target,options){this.targets.set(target,options);}disconnect(){this.targets.clear();this.records=[];}takeRecords(){return this.records.splice(0);}}});
 function flush(){for(let i=0;i<20;i++){const active=observers.filter(o=>o.records.length);if(!active.length)return;for(const o of active){const rs=o.takeRecords();if(rs.length)o.fn(rs);}}throw Error('observer loop');}
 return {mod:YTMH.createHideMastheadModule(),document,observers,node,flush,get head(){return head;},get html(){return html;},
  mountHead(){head=node('head');html.append(head);return head;},
  replaceHead({clone=false}={}){const prev=head,next=clone?prev.clone():node('head');prev.remove();head=next;html.append(next);return{prev,next};},
  replaceHtml(){const prev=html,next=prev.clone();prev.remove();html=next;head=next.children.find(n=>n.nodeName==='HEAD');document.append(next);return{prev,next};}
 };
}
test('enabled masthead style follows a fresh head, direct removal and stop without changing hover/focus rules',()=>{
 const f=fixture();f.mod.start();f.flush();const owned=f.head.children[0],css=owned.textContent;assert.match(css,/:hover, #masthead-container:focus-within/);assert.match(css,/opacity:0/);f.mod.start();f.flush();assert.equal(f.head.children.length,1);
 const {prev,next}=f.replaceHead();f.flush();assert.equal(next.children[0],owned);assert.equal(prev.children.length,0);assert.equal(owned.textContent,css);
 owned.remove();f.flush();assert.equal(next.children[0],owned);assert.ok(f.observers.every(o=>[...o.targets.values()].every(v=>v.childList&&!v.subtree)));
 f.mod.stop();f.flush();assert.equal(next.children.length,0);assert.ok(f.observers.every(o=>o.targets.size===0));
});
test('cloned heads and same-id foreign styles preserve exactly owned node and unrelated native identity',()=>{
 const f=fixture();f.mod.start();f.flush();const owned=f.head.children[0];const {prev,next}=f.replaceHead({clone:true});const copy=next.children[0],foreign=f.node('style');foreign.id=id;foreign.textContent='foreign';next.append(foreign);f.flush();
 assert.ok(next.children.includes(owned));assert.ok(next.children.includes(foreign));assert.equal(copy.parentNode,null);assert.equal(prev.children.length,0);assert.equal(next.children.length,2);
 f.mod.stop();f.flush();assert.deepEqual(next.children,[foreign]);assert.equal(foreign.textContent,'foreign');
});
test('same-task repeated cloned heads then stop removes retired owned copies; restart and whole document root replacement recover',()=>{
 const f=fixture();f.mod.start();f.flush();const actual=f.head.children[0];const a=f.replaceHead({clone:true}),copyA=a.next.children[0],b=f.replaceHead({clone:true}),copyB=b.next.children[0];const foreign=f.node('style');foreign.id=id;f.head.append(foreign);
 f.mod.stop();f.flush();assert.equal(actual.parentNode,null);assert.equal(copyA.parentNode,null);assert.equal(copyB.parentNode,null);assert.deepEqual(f.head.children,[foreign]);
 f.mod.start();f.flush();const owned=f.head.children.find(n=>n!==foreign);const r=f.replaceHtml();const copied=f.head.children.find(n=>n.textContent===owned.textContent);f.flush();assert.equal(copied.parentNode,null);assert.ok(f.head.children.includes(owned));assert.equal(r.prev.querySelectorAll('style[data-ytmh-masthead-style-owner="'+id+'"]').length,0);f.mod.stop();f.flush();assert.ok(!f.head.children.includes(owned));assert.ok(f.head.children.some(n=>n.id===id));
});

test('document-start head fallback transfers to a later head and removes copied fallback styles on stop',()=>{
 const f=fixture({noHead:true});f.mod.start();f.flush();const owned=f.html.children[0];assert.equal(owned.nodeName,'STYLE');const replacement=f.replaceHtml(),copy=f.html.children[0];f.mountHead();f.flush();assert.equal(owned.parentNode,f.head);assert.equal(copy.parentNode,null);assert.equal(replacement.prev.querySelectorAll('style[data-ytmh-masthead-style-owner="'+id+'"]').length,0);f.mod.stop();f.flush();assert.equal(f.head.children.length,0);assert.ok(f.observers.every(o=>o.targets.size===0));
});

test('normal stop removes only its owned stylesheet, never an unrelated same-id native style',()=>{
 const f=fixture();f.mod.start();f.flush();const owned=f.head.children[0],foreign=f.node('style');foreign.id=id;foreign.textContent='native foreign';f.head.append(foreign);f.flush();f.mod.stop();f.flush();assert.equal(owned.parentNode,null);assert.equal(foreign.parentNode,f.head);assert.deepEqual(f.head.children,[foreign]);assert.equal(foreign.textContent,'native foreign');
});
