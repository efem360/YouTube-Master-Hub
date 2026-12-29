import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/playback-speed.js", import.meta.url), "utf8");

function fixture() {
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
  const storage = { async get() { return 2; }, async set() {} };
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
