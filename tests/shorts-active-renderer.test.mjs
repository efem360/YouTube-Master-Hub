import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/modules/shorts-auto-skip.js", import.meta.url), "utf8");

test("late active renderer marker changes rebind the existing media and restore native loops", () => {
  const videos = [0, 1].map(n => Object.assign(new EventTarget(), {
    duration: 2, currentTime: 0, currentSrc: "fixture" + n, loop: true, isConnected: true
  }));
  let active = 0;
  const root = {};
  const document = Object.assign(new EventTarget(), {
    querySelector(selector) {
      if (selector.includes("[is-active]") && selector.includes(" video")) return videos[active];
      if (selector.startsWith("ytd-shorts,")) return root;
      return null;
    },
    querySelectorAll: () => []
  });
  const observerList = [];
  class MutationObserver {
    constructor(callback) { this.callback = callback; observerList.push(this); }
    observe(target, config) { this.target = target; this.config = config; }
    disconnect() { this.config = null; }
  }
  const context = { YTMH: {}, document, location: { pathname: "/shorts/abcdefghijk" }, MutationObserver, setTimeout, clearTimeout };
  vm.runInNewContext(source, context);
  const module = context.YTMH.createShortsAutoSkipModule({});
  module.start();
  assert.deepEqual(videos.map(v => v.loop), [false, true]);
  context.location.pathname = "/shorts/lmnopqrstuv";
  document.dispatchEvent(new Event("yt-navigate-finish"));
  active = 1;
  for (const observer of [...observerList]) {
    if (observer.config?.attributeFilter?.includes("is-active")) observer.callback([{type:"attributes",attributeName:"is-active"}]);
  }
  assert.deepEqual(videos.map(v => v.loop), [true, false]);
  active = 0;
  for (const observer of [...observerList]) {
    if (observer.config?.attributeFilter?.includes("active")) observer.callback([{type:"attributes",attributeName:"active"}]);
  }
  assert.deepEqual(videos.map(v => v.loop), [false, true]);
  module.stop();
  assert.deepEqual(videos.map(v => v.loop), [true, true]);
  assert.ok(observerList.every(item => item.config === null));
});

test("progress indicator returns the old native control and selects the active reel control", () => {
  const old = {}, active = {};
  const buttonFor = owner => ({
    isConnected: true, matches: () => true, getAttribute: name => name === "aria-label" ? "Remix" : null,
    textContent: "Remix", closest: () => owner
  });
  const original = buttonFor(old), next = buttonFor(active);
  let restored = 0;
  const context = {
    progressButton: buttonFor(old),
    document: {
      querySelector: () => active,
      querySelectorAll: selector => selector.includes("Remix") ? [original, next] : []
    },
    restoreRemixControl() { restored++; context.progressButton = null; }
  };
  const start = source.indexOf("    function findRemixControl()");
  const end = source.indexOf("    function restoreRemixControl()", start);
  vm.runInNewContext(source.slice(start, end) + "\nglobalThis.find = findRemixControl;", context);
  assert.equal(context.find(), next);
  assert.equal(restored, 1);
  context.progressButton = next;
  assert.equal(context.find(), next);
  assert.equal(restored, 1);
});


test("same-URL Shorts root replacement rebinds current video and disconnects retired observers", () => {
  const videos = [0, 1].map(n => Object.assign(new EventTarget(), {
    duration: 2, currentTime: 0, currentSrc: "fixture" + n, loop: true, isConnected: true
  }));
  const outer = {}, parent = { parentNode: outer };
  let current = 0;
  const roots = [0,1].map(n => ({ parentNode: parent, contains: v => v === videos[n] }));
  const document = Object.assign(new EventTarget(), {
    querySelector(selector) {
      if (selector.startsWith("ytd-shorts,")) return roots[current];
      if (selector.includes("[is-active]") && selector.includes(" video")) return videos[current];
      return null;
    }, querySelectorAll: () => []
  });
  const observations=[];
  class MutationObserver {
    constructor(callback){this.callback=callback;this.targets=new Map();observations.push(this);}
    observe(target,config){this.targets.set(target,config);}
    disconnect(){this.targets.clear();}
  }
  const context={YTMH:{},document,location:{pathname:"/shorts/fixture"},MutationObserver,setTimeout,clearTimeout};
  vm.runInNewContext(source,context);const mod=context.YTMH.createShortsAutoSkipModule({});mod.start();
  assert.deepEqual(videos.map(v=>v.loop),[false,true]);
  const boundary=observations.find(o=>o.targets.has(parent));
  assert.ok(boundary);assert.equal(boundary.targets.get(parent).subtree,undefined);
  current=1;videos[0].isConnected=false;boundary.callback([{type:"childList",target:parent}]);
  assert.deepEqual(videos.map(v=>v.loop),[true,false]);
  assert.ok(!observations.some(o=>o.targets.has(roots[0])));
  assert.ok(observations.some(o=>o.targets.has(roots[1])));
  mod.stop();assert.deepEqual(videos.map(v=>v.loop),[true,true]);assert.ok(observations.every(o=>o.targets.size===0));
});


test("late Shorts root after outer wrapper replacement is found within bounded discovery and observers are cleaned", () => {
  const videos=[0,1].map(n=>Object.assign(new EventTarget(),{duration:2,currentTime:0,currentSrc:"fixture"+n,loop:true,isConnected:true}));
  const body={}, parent={parentNode:body}, nextParent={parentNode:body};
  const roots=[{parentNode:parent},{parentNode:nextParent}];
  let current=0;
  const document=Object.assign(new EventTarget(),{body,querySelector(s){
    if(s.startsWith("ytd-shorts,"))return current===null?null:roots[current];
    if(s.includes(" video"))return current===null?null:videos[current];
    return null;
  },querySelectorAll:()=>[]});
  const observations=[];const timers=new Map();let serial=0;
  class MutationObserver {constructor(callback){this.callback=callback;this.targets=new Map();observations.push(this)}observe(t,c){this.targets.set(t,c)}disconnect(){this.targets.clear()}}
  const context={YTMH:{},document,location:{pathname:"/shorts/fixture"},MutationObserver,setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial},clearTimeout(id){timers.delete(id)}};
  vm.runInNewContext(source,context);const mod=context.YTMH.createShortsAutoSkipModule({});mod.start();assert.equal(videos[0].loop,false);
  const boundary=observations.find(o=>o.targets.get(body)?.subtree===undefined&&o.targets.has(body));
  current=null;videos[0].isConnected=false;boundary.callback([{type:"childList",target:body}]);assert.equal(videos[0].loop,true);
  const discovery=observations.find(o=>o.targets.get(body)?.subtree===true);assert.ok(discovery);
  for(let i=0;i<6;i++){const entry=[...timers].find(([,m])=>m.ms===150);if(entry){timers.delete(entry[0]);entry[1].fn()}}
  assert.ok(discovery.targets.has(body));
  current=1;discovery.callback([{type:"childList",target:nextParent}]);
  assert.equal(videos[1].loop,false);assert.equal(discovery.targets.size,0);assert.ok(![...timers.values()].some(t=>t.ms===5000));
  current=null;videos[1].isConnected=false;const currentBoundary=observations.find(o=>o.targets.get(nextParent)?.subtree===undefined&&o.targets.has(nextParent));currentBoundary.callback([{type:"childList",target:body}]);
  const waiting=observations.find(o=>o.targets.get(body)?.subtree===true);assert.ok(waiting);
  const timeout=[...timers].find(([,t])=>t.ms===5000);timers.delete(timeout[0]);timeout[1].fn();assert.equal(waiting.targets.size,0);
  mod.stop();assert.ok(observations.every(o=>o.targets.size===0));assert.equal(timers.size,0);
});
