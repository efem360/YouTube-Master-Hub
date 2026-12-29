import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/modules/disable-autoplay.js',import.meta.url),'utf8');
function fixture() {
 const style={isConnected:false,remove(){this.isConnected=false}},events=new Map(),timers=new Map(),observers=new Map(),clicks=[];let serial=0,delayed=false;const location={href:"https://fixture.test/watch?v=aaaaaaaaaaa"};
 function button(name,state){return{name,state,isConnected:true,listeners:new Map(),getAttribute(key){return key==='aria-checked'?this.state:null},addEventListener(type,fn){this.listeners.set(type,fn)},removeEventListener(type,fn){if(this.listeners.get(type)===fn)this.listeners.delete(type)},click(){clicks.push({name,connected:this.isConnected,state:this.state});this.listeners.get('click')?.();if(this.state!==null&&!delayed)this.state=this.state==='true'?'false':'true'}}}
 let current=button('old','true');const manager={canAutoAdvance_:true};
 const document={createElement:()=>style,head:{append(n){n.isConnected=true}},querySelector(selector){if(selector==='yt-playlist-manager')return manager;if(selector.includes('ytp-autonav-toggle-button'))return current?.isConnected?current:null;return null},addEventListener(type,fn){events.set(type,fn)},removeEventListener(type,fn){if(events.get(type)===fn)events.delete(type)}};
 const context=vm.createContext({YTMH:{},document,location,console,MutationObserver:class{constructor(fn){this.fn=fn;this.queued=[]}takeRecords(){return this.queued.splice(0)}observe(node){observers.set(node,this)}disconnect(){for(const [node,observer] of observers)if(observer===this)observers.delete(node)}},setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial},clearTimeout(id){timers.delete(id)}});
 vm.runInContext(source,context);const module=context.YTMH.createDisableAutoplayModule(),flush=(max=120)=>{const queued=[...timers.entries()].filter(([,entry])=>entry.ms<=max);for(const [id,entry] of queued){timers.delete(id);entry.fn()}};
 return{module,clicks,manager,observers,timers,setDelayed(value){delayed=value},ack(value,node=current,queued=false){const oldValue=node.state;node.state=value;const observer=observers.get(node);const record={type:'attributes',attributeName:'aria-checked',oldValue};if(queued)observer?.queued.push(record);else observer?.fn([record])},route(value){location.href=value},expire(){flush(1000)},current:()=>current,start(){module.start();flush()},update(){events.get('yt-player-updated')?.();flush()},replace(name,state,notify=true){const old=current;old.isConnected=false;current=button(name,state);if(notify)this.update();return old}};
}
test('disable autoplay restores only the currently owned control, never a replacement false or detached old button',()=>{
 const f=fixture();f.start();assert.equal(f.current().state,'false');
 const old=f.replace('new','false');assert.equal(old.listeners.size,0);f.module.stop();assert.equal(f.current().state,'false');assert.equal(f.clicks.length,1);
 f.start();f.replace('fresh','true');assert.equal(f.current().state,'false');f.module.stop();assert.equal(f.current().state,'true');
 f.start();const detached=f.replace('silent','false',false);f.module.stop();assert.equal(f.current().state,'false');assert.equal(detached.listeners.size,0);assert.ok(f.clicks.every(c=>c.connected));assert.equal(f.manager.canAutoAdvance_,true);
});
test('disable autoplay preserves explicit external toggle choice, ignores unknown, and restores a late valid control',()=>{
 const f=fixture();f.start();f.current().click();f.current().click();assert.equal(f.current().state,'false');f.module.stop();assert.equal(f.current().state,'false');assert.equal(f.clicks.length,3);
 f.start();f.replace('unknown',null);f.module.stop();assert.equal(f.current().state,null);assert.equal(f.clicks.length,3);
 f.start();f.current().state='true';f.update();assert.equal(f.current().state,'false');f.module.stop();assert.equal(f.current().state,'true');assert.equal(f.clicks.length,5);
});

test('delayed native acknowledgement owns exactly one change and allows bounded same-control stop cleanup',()=>{
 const f=fixture();f.setDelayed(true);f.start();assert.equal(f.current().state,'true');assert.equal(f.clicks.length,1);f.update();assert.equal(f.clicks.length,1);
 f.ack('false');assert.equal(f.observers.size,1);f.module.stop();assert.equal(f.observers.size,1);assert.equal(f.clicks.length,2);f.ack('true');assert.equal(f.observers.size,0);
 f.start();assert.equal(f.clicks.length,3);f.module.stop();assert.equal(f.clicks.length,3);f.ack('false');assert.equal(f.clicks.length,4);assert.equal(f.observers.size,1);assert.equal(f.timers.size,1);f.ack('true');assert.equal(f.observers.size,0);assert.equal(f.timers.size,0);
});
test('delayed stop cleanup cancels on manual click, replacement, unknown or deadline and does not touch another control',()=>{
 for(const reason of ['manual','replace','unknown','timeout']){const f=fixture();f.setDelayed(true);f.start();f.module.stop();const old=f.current();if(reason==='manual')old.click();if(reason==='replace')f.replace('new','false',false);if(reason==='unknown')f.ack(null);if(reason==='timeout')f.expire();const expected=reason==='manual'?2:1;f.ack('false',old);assert.equal(f.clicks.length,expected);assert.equal(f.observers.size,0);assert.equal(f.timers.size,0);assert.ok(f.clicks.every(c=>c.connected))}
});

test('confirmed false ownership is invalidated by native reset or new route even before observer delivery',()=>{
 for(const reason of ['queuedReset','settledReset','route']){const f=fixture();f.start();assert.equal(f.current().state,'false');if(reason==='route')f.route('https://fixture.test/watch?v=bbbbbbbbbbb');else{f.ack(null,f.current(),reason==='queuedReset');f.ack('false',f.current(),reason==='queuedReset')}f.module.stop();assert.equal(f.current().state,'false');assert.equal(f.clicks.length,1);assert.equal(f.observers.size,0)}
 // Same-route reparent/reuse with no reset retains the valid own state.
 const f=fixture();f.start();f.current().isConnected=false;f.current().isConnected=true;f.module.stop();assert.equal(f.current().state,'true');assert.equal(f.clicks.length,2);assert.equal(f.observers.size,0);
});

test('restart during an already dispatched delayed undo reconciles only its acknowledged true state',()=>{
 for(const earlyStop of [false,true]){const f=fixture();f.setDelayed(true);f.start();if(earlyStop){f.module.stop();f.ack('false')}else{f.ack('false');f.module.stop()}assert.equal(f.clicks.length,2);f.start();f.update();assert.equal(f.clicks.length,2);f.ack('true');assert.equal(f.clicks.length,3);f.ack('false');f.module.stop();assert.equal(f.clicks.length,4);f.ack('true');assert.equal(f.observers.size,0);assert.equal(f.timers.size,0);assert.ok(f.clicks.every(c=>c.connected))}
});
test('restart undo reconciliation cancels on external click, new route/control, unknown or timeout',()=>{
 for(const cause of ['manual','route','replace','unknown','timeout','stopAgain']){const f=fixture();f.setDelayed(true);f.start();f.module.stop();f.ack('false');f.start();const old=f.current();if(cause==='manual')old.click();if(cause==='route')f.route('https://fixture.test/watch?v=bbbbbbbbbbb');if(cause==='replace')f.replace('new','false');if(cause==='unknown')f.ack(null);if(cause==='timeout')f.expire();if(cause==='stopAgain')f.module.stop();f.ack('true',old);assert.equal(f.clicks.length,cause==='manual'?3:2);f.module.stop();assert.equal(f.observers.size,0);assert.equal(f.timers.size,0);assert.ok(f.clicks.every(c=>c.connected))}
});
