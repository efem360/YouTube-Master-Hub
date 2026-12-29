import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/disable-autoplay.js", import.meta.url), "utf8");

function fixture() {
  const timers = new Map(), observers = new Map(), events = new Map();
  let serial = 0;
  const makeVideo = (loop = true) => ({
    loop, pauses: 0, listeners: new Map(),
    addEventListener(type, listener) { this.listeners.set(type, listener); },
    removeEventListener(type, listener) {
      if (this.listeners.get(type) === listener) this.listeners.delete(type);
    },
    play() { this.listeners.get("play")?.({ currentTarget: this }); },
    pause() { this.pauses++; },
  });
  const first = makeVideo(), firstPreview = makeVideo(false);
  const renderer = { player: firstPreview };
  let current = first;
  const manager = { canAutoAdvance_: true };
  const style = { isConnected: false, remove() { this.isConnected = false; } };
  const document = {
    createElement: () => style,
    head: { append(el) { el.isConnected = true; } },
    querySelector(selector) {
      if (selector === "yt-playlist-manager") return manager;
      if (selector === "#shorts-player video") return current;
      if (selector === "ytd-channel-video-player-renderer") return renderer;
      return null;
    },
    querySelectorAll: () => [current, renderer.player].filter(Boolean),
    addEventListener(type, listener) { events.set(type, listener); },
    removeEventListener(type, listener) { if (events.get(type) === listener) events.delete(type); },
  };
  class MutationObserver {
    constructor(callback) { this.callback = callback; }
    observe(target) { observers.set(target, this); }
    disconnect() { for (const [target, obs] of observers) if (obs === this) observers.delete(target); }
  }
  const context = vm.createContext({
    YTMH: {}, document, MutationObserver, console,
    setTimeout(callback) { timers.set(++serial, callback); return serial; },
    clearTimeout(id) { timers.delete(id); },
  });
  vm.runInContext(source, context);
  const mod = context.YTMH.createDisableAutoplayModule();
  const flush = () => { const pending = [...timers.values()]; timers.clear(); pending.forEach(fn => fn()); };
  return { mod, first, firstPreview, renderer, manager, style, observers, makeVideo,
    start() { mod.start(); flush(); },
    replace(video, preview) { current = video; renderer.player = preview; events.get("yt-player-updated")(); flush(); },
  };
}

test("autoplay releases old Shorts loop observer and restores loop on player replacement", () => {
  const f = fixture(); f.start();
  assert.equal(f.first.loop, false);
  assert.equal(f.observers.has(f.first), true);
  const next = f.makeVideo(false);
  f.replace(next, f.firstPreview);
  assert.equal(f.first.loop, true);
  assert.equal(f.observers.has(f.first), false);
  assert.equal(f.observers.has(next), true);
  next.loop = true; f.observers.get(next).callback();
  assert.equal(next.loop, false);
  f.mod.stop();
  assert.equal(next.loop, false);
  assert.equal(f.observers.size, 0);
  assert.equal(f.manager.canAutoAdvance_, true);
  assert.equal(f.style.isConnected, false);
});

test("autoplay releases preview listener on player replacement and stop after detachment", () => {
  const f = fixture(); f.start();
  const next = f.makeVideo(false);
  f.replace(f.first, next);
  assert.equal(f.firstPreview.listeners.has("play"), false);
  f.firstPreview.play(); assert.equal(f.firstPreview.pauses, 0);
  assert.equal(next.listeners.has("play"), true);
  next.play(); next.play(); assert.equal(next.pauses, 1);
  // A new lifecycle event arms the one-shot guard for the same preview.
  f.replace(f.first, next);
  assert.equal(next.listeners.has("play"), true);
  f.renderer.player = null;
  f.mod.stop();
  assert.equal(next.listeners.has("play"), false);
  assert.equal(next.__ytmhAutoPlayGuard, undefined);
  next.play(); assert.equal(next.pauses, 1);
});
