import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/blacklist-manager.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('    function collectIdentityCards('),source.indexOf('    function scan(){'));
function fixture(){
  class Element {constructor(parentElement=null){this.parentElement=parentElement;} matches(){return false;} closest(){for(let n=this;n;n=n.parentElement)if(n.renderer)return n;return null;}}
  const wrapper=new Element(),card=new Element(wrapper),identity=new Element(card),inner=new Element(identity),unrelated=new Element(card),other=new Element();wrapper.renderer=card.renderer=true;
  const identityNodes=new WeakSet([identity]),actual=new Map([[card,identity],[wrapper,identity]]);let reads=0;
  const context={Element,config:{paused:false},enabled:true,identityNodes,USER_LINK:'link',USERS:'user',RENDERERS:'card',readIdentity(n){reads++;return {userEl:actual.get(n)||null}}};
  vm.runInNewContext(helper+'\nthis.collect=collectIdentityCards;',context);
  return {context,wrapper,card,identity,inner,unrelated,other,identityNodes,actual,reads:()=>reads};
}
test('blacklist native identity text rescan covers exact owning renderer and its wrapper, not unrelated text',()=>{
  const f=fixture(),cards=new Set();f.context.collect(f.unrelated,cards);assert.equal(f.reads(),0);assert.equal(cards.size,0);
  f.context.collect(f.inner,cards);assert.deepEqual([...cards],[f.card,f.wrapper]);
  f.context.collect(f.inner,cards);assert.equal(cards.size,2,'batch must deduplicate exact owners');
  cards.clear();f.actual.set(f.card,f.other);f.actual.set(f.wrapper,f.other);f.context.collect(f.inner,cards);assert.equal(cards.size,0,'retired channel node must not rescan a different current identity');
});
test('blacklist title hydration covers newly recognized author and removed previously observed title, without unrelated tooltips',()=>{
  const f=fixture(),cards=new Set();f.context.collect(f.unrelated,cards,true);assert.equal(f.reads(),0);
  f.identityNodes.delete(f.identity);f.identity.matches=()=>true;f.context.collect(f.identity,cards,true);assert.deepEqual([...cards],[f.card,f.wrapper]);
  cards.clear();f.identityNodes.add(f.identity);f.actual.clear();f.identity.matches=()=>false;f.context.collect(f.identity,cards,true);assert.deepEqual([...cards],[f.card,f.wrapper]);
  cards.clear();f.context.config.paused=true;f.context.collect(f.identity,cards,true);assert.equal(cards.size,0);
});
