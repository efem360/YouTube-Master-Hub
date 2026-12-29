import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/playback-speed.js", import.meta.url), "utf8");

function fixture(storage = { async get() { return 2; }, async set() {} }) {
  const mutations = [];
  const observers = new Set();
  const frames = new Map();
  const timers = new Map();
  let taskId = 0;
  let root;
  class Element {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this.children = [];
      this.parentElement = null;
      this.dataset = {};
      this.attributes = {};
      this.listeners = new Map();
      this.playbackRate = 1;
      this.id = "";
    }
    get isConnected() { return this === root || !!this.parentElement?.isConnected; }
    contains(element) { return this === element || this.children.some(child => child.contains(element)); }
    setAttribute(key, value) { this.attributes[key] = value; }
    addEventListener(type, listener) { this.listeners.set(type, listener); }
    removeEventListener(type, listener) { if (this.listeners.get(type) === listener) this.listeners.delete(type); }
    click() { this.listeners.get("click")?.({ preventDefault() {}, stopPropagation() {} }); }
    append(...elements) {
      for (const element of elements) { element.parentElement = this; this.children.push(element); }
      mutations.push(this);
    }
    prepend(element) { element.parentElement = this; this.children.unshift(element); mutations.push(this); }
    remove() {
      const parent = this.parentElement;
      if (!parent) return;
      parent.children.splice(parent.children.indexOf(this), 1);
      this.parentElement = null;
      mutations.push(parent);
    }
    querySelector(selector) {
      if (selector === "video") return this.find(element => element.tagName === "VIDEO");
      if (selector === ".ytp-right-controls") return this.find(element => element.className === "ytp-right-controls");
      throw new Error(`Unsupported player selector: ${selector}`);
    }
    find(predicate) {
      if (predicate(this)) return this;
      for (const child of this.children) { const found = child.find(predicate); if (found) return found; }
      return null;
    }
  }
  root = new Element("html");
  const head = new Element("head"), body = new Element("body"), container = new Element("div");
  root.append(head, body); body.append(container);
  const makePlayer = () => {
    const player = new Element("div"), video = new Element("video"), controls = new Element("div");
    player.id = "movie_player"; controls.className = "ytp-right-controls";
    player.append(video, controls);
    return { player, video, controls };
  };
  const initial = makePlayer(); container.append(initial.player);
  const document = {
    documentElement: root, head,
    createElement: tag => new Element(tag),
    getElementById: id => root.find(element => element.id === id),
    querySelector(selector) {
      if (selector === "#movie_player") return this.getElementById("movie_player");
      if (selector === ".html5-video-player") return root.find(element => element.className === "html5-video-player");
      if (selector === "ytd-watch-flexy") return root.find(element => element.tagName === "YTD-WATCH-FLEXY");
      if (selector === "#ytmh-playback-speed [data-speed-value]") return this.getElementById("ytmh-playback-speed")?.find(element => element.dataset.speedValue);
      throw new Error(`Unsupported fixture selector: ${selector}`);
    },
    on: new Map(),
    addEventListener(type, listener) { this.on.set(type, listener); },
    removeEventListener(type) { this.on.delete(type); },
  };
  class MutationObserver {
    constructor(callback) { this.callback = callback; this.targets = new Map(); observers.add(this); }
    observe(target, options) { this.targets.set(target, options); }
    disconnect() { this.targets.clear(); observers.delete(this); }
  }
  function flushMutations() {
    for (let i = 0; i < 10 && (mutations.length || frames.size); i++) {
      const targets = mutations.splice(0);
      for (const observer of [...observers]) {
        if (targets.some(target => [...observer.targets].some(([watched, opts]) => watched === target || (opts.subtree && watched.contains(target))))) observer.callback();
      }
      const nextFrames = [...frames.values()]; frames.clear(); nextFrames.forEach(callback => callback());
    }
  }
  const context = vm.createContext({ YTMH: {}, document, MutationObserver, console,
    requestAnimationFrame(callback) { frames.set(++taskId, callback); return taskId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    setTimeout(callback) { timers.set(++taskId, callback); return taskId; },
    clearTimeout(id) { timers.delete(id); },
  });
  vm.runInContext(source, context);
  const module = context.YTMH.createPlaybackSpeedModule(storage);
  return { module, initial, container, makePlayer, Element, document, flushMutations,
    finishNavigation() {
      document.on.get("yt-navigate-finish")();
      const scheduled = [...timers.values()]; timers.clear(); scheduled.forEach(callback => callback());
      flushMutations();
    },
  };
}

test("playback speed follows full player replacement after the route timer", async () => {
  const f = fixture();
  await f.module.start(); f.flushMutations();
  assert.equal(f.initial.video.playbackRate, 1.5);
  assert.ok(f.document.getElementById("ytmh-playback-speed"));
  // Navigation finishes while the old player is still mounted; the entire
  // player is then replaced after the 450 ms route callback has fired.
  f.finishNavigation();
  f.initial.player.remove();
  const next = f.makePlayer(); f.container.append(next.player);
  f.flushMutations();
  assert.equal(next.video.playbackRate, 1.5);
  assert.ok(next.controls.find(element => element.id === "ytmh-playback-speed"));
  await f.module.stop();
  assert.equal(next.video.playbackRate, 1);
  assert.equal(f.document.getElementById("ytmh-playback-speed"), null);
});

for (const action of ["cross-tab", "local click"]) {
  test(`playback speed restores the previous connected video on ${action} during replacement`, async () => {
    const f = fixture();
    await f.module.start(); f.flushMutations();
    assert.equal(f.initial.video.playbackRate, 1.5);
    const next = new f.Element("video"); f.initial.player.prepend(next);
    // On a SPA, a new video is selected before the previous one leaves the DOM.
    // Change speed before pending mutation observers have a chance to rebind.
    if (action === "cross-tab") f.module.onStorageChange({ "playbackSpeed.index": { newValue: 3 } });
    else f.document.getElementById("ytmh-playback-speed").find(e => e.attributes["aria-label"] === "Increase speed by 0.5x").click();
    assert.equal(f.initial.video.playbackRate, 1);
    assert.equal(next.playbackRate, 2);
    await f.module.stop();
    assert.equal(f.initial.video.playbackRate, 1);
    assert.equal(next.playbackRate, 1);
  });
}

test("playback speed ignores an unrelated preview before the real player", async () => {
  const f = fixture();
  const preview = new f.Element("video");
  f.container.prepend(preview);
  f.initial.video.playbackRate = 1.25;
  await f.module.start(); f.flushMutations();
  assert.equal(preview.playbackRate, 1);
  assert.equal(f.initial.video.playbackRate, 1.5);
  await f.module.stop();
  assert.equal(preview.playbackRate, 1);
  assert.equal(f.initial.video.playbackRate, 1.25);
});

test("playback speed restores detached players and removes their controls before reuse", async () => {
  const f = fixture();
  f.initial.video.playbackRate = 1.25;
  await f.module.start(); f.flushMutations();
  assert.equal(f.initial.video.playbackRate, 1.5);
  const oldControl = f.document.getElementById("ytmh-playback-speed");
  f.initial.player.remove();
  const next = f.makePlayer();
  f.container.append(next.player); f.flushMutations();
  assert.equal(f.initial.video.playbackRate, 1.25);
  assert.equal(oldControl.parentElement, null);
  assert.equal(next.video.playbackRate, 1.5);
  const nextControl = f.document.getElementById("ytmh-playback-speed");
  next.player.remove(); f.container.append(f.initial.player); f.flushMutations();
  assert.equal(next.video.playbackRate, 1);
  assert.equal(nextControl.parentElement, null);
  assert.equal(f.initial.video.playbackRate, 1.5);
  await f.module.stop();
  assert.equal(f.initial.video.playbackRate, 1.25);
  assert.equal(f.document.getElementById("ytmh-playback-speed"), null);
});

test("playback speed restores a vanished player even before a replacement renders", async () => {
  const f = fixture();
  f.initial.video.playbackRate = 1.25;
  await f.module.start(); f.flushMutations();
  f.initial.player.remove(); f.flushMutations();
  assert.equal(f.initial.video.playbackRate, 1.25);
  assert.equal(f.initial.controls.find(element => element.id === "ytmh-playback-speed"), null);
  await f.module.stop();
});

const speedLabel = f => f.document.querySelector("#ytmh-playback-speed [data-speed-value]")?.textContent;
const clickPlus = f => f.document.getElementById("ytmh-playback-speed").find(e => e.attributes["aria-label"] === "Increase speed by 0.5x").click();
const flushPromises = () => new Promise(setImmediate);

test("rejected latest speed persistence restores last confirmed native rate and label", async () => {
  const f = fixture({ get: async () => 2, set: async () => { throw new Error("fixture failure"); } });
  await f.module.start(); f.flushMutations();
  clickPlus(f); assert.equal(f.initial.video.playbackRate, 2);
  await flushPromises();
  assert.equal(f.initial.video.playbackRate, 1.5); assert.equal(speedLabel(f), "1.5x");
  await f.module.stop(); assert.equal(f.initial.video.playbackRate, 1);
});

test("late failed persistence cannot roll back a newer cross-tab update and replacement player", async () => {
  let reject;
  const f = fixture({get:async()=>2,set:()=>new Promise((_resolve,r)=>reject=r)});
  await f.module.start(); f.flushMutations(); clickPlus(f); await flushPromises();
  const next=f.makePlayer(); f.initial.player.remove();f.container.append(next.player);
  f.module.onStorageChange({"playbackSpeed.index":{newValue:5}});f.flushMutations();
  reject(new Error("old write rejected"));await flushPromises();
  assert.equal(f.initial.video.playbackRate,1);assert.equal(next.video.playbackRate,3);assert.equal(speedLabel(f),"3.0x");
  await f.module.stop();assert.equal(next.video.playbackRate,1);
});

test("cross-tab speed update wins over stale initial storage read", async () => {
  let resolve;
  const f=fixture({get:()=>new Promise(r=>resolve=r),set:async()=>{}});
  const start=f.module.start();
  f.module.onStorageChange({"playbackSpeed.index":{newValue:4}});
  resolve(2);await start;f.flushMutations();
  assert.equal(f.initial.video.playbackRate,2.5);assert.equal(speedLabel(f),"2.5x");
  await f.module.stop();
});

test("old startup read cannot overwrite a restarted module's next speed click",async()=>{
  const resolvers=[];const f=fixture({get:()=>new Promise(r=>resolvers.push(r)),set:async()=>{}});
  const first=f.module.start();await f.module.stop();const second=f.module.start();
  resolvers[1](4);await second;f.flushMutations();assert.equal(speedLabel(f),"2.5x");
  resolvers[0](2);await first;clickPlus(f);assert.equal(f.initial.video.playbackRate,3);assert.equal(speedLabel(f),"3.0x");
  await f.module.stop();assert.equal(f.initial.video.playbackRate,1);assert.equal(f.document.getElementById("ytmh-playback-speed"),null);
});

test("rapid local clicks remain optimistic through earlier own storage echoes and writes persist in order", async()=>{
  const writes=[];const f=fixture({get:async()=>2,set:(_key,value)=>new Promise((resolve,reject)=>writes.push({value,resolve,reject}))});
  await f.module.start();f.flushMutations();clickPlus(f);clickPlus(f);await flushPromises();
  assert.equal(f.initial.video.playbackRate,2.5);
  assert.deepEqual(writes.map(x=>x.value),[3]);
  f.module.onStorageChange({"playbackSpeed.index":{newValue:3}});
  assert.equal(speedLabel(f),"2.5x");clickPlus(f);assert.equal(speedLabel(f),"3.0x");
  writes[0].resolve();await flushPromises();assert.deepEqual(writes.map(x=>x.value),[3,4]);
  f.module.onStorageChange({"playbackSpeed.index":{newValue:4}});assert.equal(speedLabel(f),"3.0x");
  writes[1].resolve();await flushPromises();assert.deepEqual(writes.map(x=>x.value),[3,4,5]);
  writes[2].reject(Error("latest write failed"));await flushPromises();
  assert.equal(speedLabel(f),"2.5x");assert.equal(f.initial.video.playbackRate,2.5);
  await f.module.stop();
});

test("explicit center reset to saved 1x persists across native non-1x video replacement and restores original rate on stop", async () => {
  let saved=2;
  const f=fixture({async get(){return saved;},async set(_key,value){saved=value;}});
  f.initial.video.playbackRate=1.25;
  await f.module.start(); f.flushMutations();
  const center=f.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue);
  center.click(); await new Promise(resolve=>setImmediate(resolve));
  assert.equal(saved,1);
  assert.equal(f.initial.video.playbackRate,1);
  f.initial.player.remove();
  const next=f.makePlayer();next.video.playbackRate=2;f.container.append(next.player);f.flushMutations();
  assert.equal(f.initial.video.playbackRate,1.25);
  assert.equal(next.video.playbackRate,1);
  assert.equal(next.controls.find(e=>e.dataset.speedValue).textContent,"1.0x");
  await f.module.stop();
  assert.equal(next.video.playbackRate,2);
});
test("explicit saved or cross-tab 1x is distinct from a never-saved default",async()=>{
  const saved=fixture({async get(){return 1;},async set(){}});
  saved.initial.video.playbackRate=2;
  await saved.module.start();saved.flushMutations();assert.equal(saved.initial.video.playbackRate,1);
  await saved.module.stop();assert.equal(saved.initial.video.playbackRate,2);
  const absent=fixture({async get(_k,fallback){return fallback;},async set(){}});
  absent.initial.video.playbackRate=2;
  await absent.module.start();absent.flushMutations();assert.equal(absent.initial.video.playbackRate,2);
  absent.module.onStorageChange({"playbackSpeed.index":{newValue:1}});
  absent.initial.player.remove();
  const next=absent.makePlayer();next.video.playbackRate=2.5;absent.container.append(next.player);absent.flushMutations();
  assert.equal(next.video.playbackRate,1);
  await absent.module.stop();assert.equal(next.video.playbackRate,2.5);
});

test("failed first speed save returns to an honest unforced native rate, preserving a newer manual choice", async()=>{
  const f=fixture({async get(_k,fallback){return fallback;},async set(){throw Error("fixture first write failed");}});
  f.initial.video.playbackRate=2;
  await f.module.start();f.flushMutations();
  assert.equal(f.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue).textContent,"2.0x");
  f.document.getElementById("ytmh-playback-speed").find(e=>e.attributes["aria-label"]==="Increase speed by 0.5x").click();
  assert.equal(f.initial.video.playbackRate,2.5);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.initial.video.playbackRate,2);
  assert.equal(f.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue).textContent,"2.0x");
  let fail;const g=fixture({async get(_k,fallback){return fallback;},set(){return new Promise((_r,j)=>{fail=j;});}});
  g.initial.video.playbackRate=2;
  await g.module.start();g.flushMutations();
  g.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue).click();
  await new Promise(resolve=>setImmediate(resolve));g.initial.video.playbackRate=2.5;fail(Error("fixture late first write failed"));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(g.initial.video.playbackRate,2.5);
  assert.equal(g.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue).textContent,"2.5x");
  await g.module.stop();assert.equal(g.initial.video.playbackRate,2.5);
});
test("external deleted speed preference restores only owned native rate and is never treated as explicit reset echo",async()=>{
  const f=fixture();f.initial.video.playbackRate=1.25;
  await f.module.start();f.flushMutations();assert.equal(f.initial.video.playbackRate,1.5);
  f.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue).click();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.initial.video.playbackRate,1);
  f.module.onStorageChange({"playbackSpeed.index":{oldValue:1}});
  assert.equal(f.initial.video.playbackRate,1.25);
  assert.equal(f.document.getElementById("ytmh-playback-speed").find(e=>e.dataset.speedValue).textContent,"1.25x");
  const next=f.makePlayer();next.video.playbackRate=2.5;f.initial.player.remove();f.container.append(next.player);f.flushMutations();
  assert.equal(next.video.playbackRate,2.5);
  assert.equal(next.controls.find(e=>e.dataset.speedValue).textContent,"2.5x");
  // A new explicit reset after deletion is a fresh preference, not the
  // stale own echo from the earlier center click.
  f.module.onStorageChange({"playbackSpeed.index":{newValue:1}});
  assert.equal(next.video.playbackRate,1);
  await f.module.stop();
  const g=fixture();g.initial.video.playbackRate=1.25;
  await g.module.start();g.flushMutations();g.initial.video.playbackRate=2.5;
  g.module.onStorageChange({"playbackSpeed.index":{oldValue:2}});
  assert.equal(g.initial.video.playbackRate,2.5);
  await g.module.stop();assert.equal(g.initial.video.playbackRate,2.5);
});
