import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const queueSource = source.slice(source.indexOf("    function createThumbnailRequestQueue("), source.indexOf("    async function setCommunityThumbnail("));
function fixture() {
  const context={innerWidth:800,innerHeight:600};
  vm.runInNewContext(queueSource+"\nthis.api={createThumbnailRequestQueue,thumbnailRequestPriority};",context);
  const queue=context.api.createThumbnailRequestQueue(), started=[],running=new Map(),controllers=new Map();
  let peak=0;
  function add(id,priority=0,valid=()=>true) {
    const c=new AbortController();controllers.set(id,c);
    return queue.enqueue(()=>new Promise((resolve,reject)=>{
      started.push(id);running.set(id,{resolve,reject});peak=Math.max(peak,running.size);
    }),c.signal,valid,priority);
  }
  function finish(id,error=false){const job=running.get(id);assert.ok(job);running.delete(id);error?job.reject(new Error("fixture failure")):job.resolve(id);}
  return {queue,started,running,controllers,add,finish,peak:()=>peak,priority:context.api.thumbnailRequestPriority};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test("DeArrow thumbnail fan-out holds three slots and drains 125 independent requests with no dropped results",async()=>{
 const f=fixture();const all=Array.from({length:125},(_,i)=>f.add(i));
 assert.deepEqual(f.started,[0,1,2]);assert.equal(f.peak(),3);
 for(let i=0;i<125;i++){f.finish(i);await tick();}
 assert.equal(f.peak(),3);assert.deepEqual(await Promise.all(all),Array.from({length:125},(_,i)=>i));assert.equal(f.started.length,125);
});
test("DeArrow prioritizes manual requests, then visible cards, FIFO within each tier; active work is not preempted",async()=>{
 const f=fixture(),all=[f.add("a"),f.add("b"),f.add("c"),f.add("hidden"),f.add("visible1",1),f.add("visible2",1),f.add("manual1",2),f.add("manual2",2)];
 assert.deepEqual(f.started,["a","b","c"]);
 for(const id of ["a","b","c","manual1","manual2","visible1","visible2","hidden"]){f.finish(id);await tick();}
 assert.deepEqual(f.started,["a","b","c","manual1","manual2","visible1","visible2","hidden"]);
 await Promise.all(all);
 const rect=(left,top,w,h)=>({getBoundingClientRect:()=>({left,top,right:left+w,bottom:top+h,width:w,height:h})});
 assert.equal(f.priority(rect(0,0,10,10),false),1);
 assert.equal(f.priority(rect(0,700,10,10),false),0);
 assert.equal(f.priority(rect(-20,0,10,10),true),2);
});
test("DeArrow aborts waiting owners, skips stale dequeued owners and retains slots for already-started retired calls",async()=>{
 const f=fixture(),active=[f.add("a"),f.add("b"),f.add("c")];
 const aborted=f.add("abort",2);let current=true;const stale=f.add("stale",2,()=>current),next=f.add("next",1);
 f.controllers.get("abort").abort();assert.equal(await aborted,null);current=false;
 f.controllers.get("a").abort();await tick();assert.deepEqual(f.started,["a","b","c"]);
 f.finish("a");await tick();assert.equal(await stale,null);assert.deepEqual(f.started,["a","b","c","next"]);
 f.finish("b");f.finish("c");f.finish("next");await Promise.all([...active,next]);assert.equal(f.peak(),3);
});
test("DeArrow releases a failed slot and teardown clears unsent work without dispatching it later",async()=>{
 const f=fixture(),a=f.add("a"),b=f.add("b"),c=f.add("c"),next=f.add("next"),waiting=f.add("waiting");
 const rejection=assert.rejects(a,/fixture failure/);f.finish("a",true);await rejection;await tick();
 assert.deepEqual(f.started,["a","b","c","next"]);
 f.queue.clear();assert.equal(await waiting,null);f.finish("b");f.finish("c");f.finish("next");await Promise.all([b,c,next]);
 assert.deepEqual(f.started,["a","b","c","next"]);
 const fresh=f.add("fresh");f.finish("fresh");assert.equal(await fresh,"fresh");
});
