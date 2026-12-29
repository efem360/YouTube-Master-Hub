import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const variants=[['subscriptions-only-feed.js','createSubscriptionsOnlyModule','data-ytmh-subs-filtered'],['subscribed-channel-highlighter.js','createSubscribedChannelModule','data-ytmh-subscribed']];
for(const [filename,factory,marker] of variants) {
 const source=await readFile(new URL('../src/modules/'+filename,import.meta.url),'utf8');
 test(filename+' ignores out-of-order, failed, and retired subscription reads; clear fails open',async()=>{
  const isFilter=filename==='subscriptions-only-feed.js',timers=new Map(),styles=new Map(),pending=[];let timer=0,defer=false,saved=[{handle:'/@alpha',name:'Alpha'}],writes=0;
  const makeNode=(handle)=>({isConnected:true,attrs:new Map(handle?[['href','/@'+handle]]:[]),matches(s){return s.includes('href')&&Boolean(handle)},closest(){return null},getAttribute(k){return this.attrs.get(k)||null},hasAttribute(k){return this.attrs.has(k)},setAttribute(k,v){this.attrs.set(k,v)},removeAttribute(k){this.attrs.delete(k)}});
  const a=makeNode('alpha'),b=makeNode('beta'),unknown=makeNode(null);
  const card=link=>Object.assign(makeNode(null),{querySelectorAll:()=>link?[link]:[],querySelector:()=>null,dataset:{}});
  const cards=[card(a),card(b),card(null)],links=[a,b];
  const root={contains:()=>true,querySelectorAll:()=>isFilter?cards:links};
  const document=Object.assign(new EventTarget(),{documentElement:root,body:root,querySelector:()=>root,querySelectorAll:()=>isFilter?cards.filter(n=>n.hasAttribute(marker)):links.filter(n=>n.hasAttribute(marker)),head:{append(n){styles.set(n.id,n)}},getElementById:id=>styles.get(id)||null,createElement:()=>({remove(){styles.delete(this.id)}})});
  const context=vm.createContext({YTMH:{DOMMutationBus:{subscribe:()=>()=>{}}},YTMH_SUBSCRIPTIONS_ENABLED:true,YTMH_SUBSCRIPTIONS_READY:true,document,window:new EventTarget(),Element:Object,URL,location:{pathname:'/',origin:'https://www.youtube.com'},console:{warn(){},info(){},error(){}},setTimeout(fn){timers.set(++timer,fn);return timer},clearTimeout(id){timers.delete(id)}});
  vm.runInContext(source,context);
  const module=context.YTMH[factory]({get:()=>defer?new Promise((resolve,reject)=>pending.push({resolve,reject,snapshot:saved})):Promise.resolve(saved),set:async()=>writes++});
  const flush=async()=>{await new Promise(setImmediate);for(const [id,fn] of [...timers]){timers.delete(id);fn()}await new Promise(setImmediate)};
  const selected=()=>isFilter?cards.map(n=>n.hasAttribute(marker)):links.map(n=>n.hasAttribute(marker));
  const signal=(name)=>{saved=name?[{handle:'/@'+name,name}]:[];defer=true;document.dispatchEvent(new Event('ytmh-subscriptions-updated'))};
  const resolve=index=>pending[index].resolve(pending[index].snapshot);
  await module.start();await flush();assert.deepEqual(selected(),isFilter?[false,true,false]:[true,false]);
  signal('alpha');signal('beta');resolve(1);await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);resolve(0);await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);
  signal('alpha');signal('alpha');pending[3].reject(Error('offline'));resolve(2);await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);
  signal(null);resolve(4);await flush();assert.deepEqual(selected(),isFilter?[false,false,false]:[false,false]);
  signal('alpha');await module.stop();defer=false;saved=[{handle:'/@beta',name:'Beta'}];await module.start();await flush();resolve(5);await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);
  await module.stop();assert.deepEqual(selected(),isFilter?[false,false,false]:[false,false]);assert.equal(styles.size,0);assert.equal(writes,0);
  // A stopped startup read must not inject a style or leave observers alive.
  defer=true;const startup=module.start();await module.stop();resolve(6);await startup;await flush();assert.equal(styles.size,0);assert.deepEqual(selected(),isFilter?[false,false,false]:[false,false]);
  // A record event during initial startup is not lost. Newest result may
  // settle before either older read, and must enable from the newest list.
  saved=[{handle:'/@alpha',name:'Alpha'}];const burstStart=module.start();await module.start();
  signal('alpha');signal('beta');assert.equal(pending.length,10);
  resolve(9);await burstStart;await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);
  resolve(8);resolve(7);await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);
  await module.stop();assert.equal(styles.size,0);
  // Latest startup failure must reject rather than silently "enable" a stale
  // list. Stop removes the listener, so a later event cannot start a read.
  saved=[{handle:'/@alpha',name:'Alpha'}];const failStart=module.start();signal('beta');pending[11].reject(Error('latest offline'));await assert.rejects(failStart,/latest offline/);
  resolve(10);await flush();assert.equal(styles.size,0);signal('alpha');assert.equal(pending.length,12);
  defer=false;saved=[{handle:'/@beta',name:'Beta'}];await module.start();await flush();assert.deepEqual(selected(),isFilter?[true,false,false]:[false,true]);
  await module.stop();assert.equal(styles.size,0);assert.equal(writes,0);

 });
}
