import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = path => readFile(new URL("../src/modules/" + path, import.meta.url), "utf8");

test("Shorts ignores repeat same-media page-data events after next click", async () => {
  const video = Object.assign(new EventTarget(), { isConnected: true, duration: 2, currentTime: 0, currentSrc: "fixture", loop: true });
  let clicks = 0;
  const next = { getAttribute: () => null, click: () => clicks++ };
  const document = Object.assign(new EventTarget(), { querySelector: selector => selector.includes("[is-active]") ? video : selector.startsWith("#navigation-button-down") ? next : null, querySelectorAll: () => [] });
  const pending = new Map(); let timerId = 0;
  const context = vm.createContext({ YTMH: {}, document, location: { pathname: "/shorts/abcdefghijk" }, setTimeout(fn) { pending.set(++timerId, fn); return timerId; }, clearTimeout(id) { pending.delete(id); } });
  vm.runInContext(await read("shorts-auto-skip.js"), context);
  const mod = context.YTMH.createShortsAutoSkipModule({});
  const expire = () => { for (const [id, fn] of [...pending]) { if (pending.delete(id)) fn(); } };
  mod.start(); video.currentTime = 2; video.dispatchEvent(new Event("ended")); expire();
  assert.equal(clicks, 1);
  document.dispatchEvent(new Event("yt-page-data-updated")); expire();
  assert.equal(clicks, 1);
  document.dispatchEvent(new Event("yt-player-updated")); expire();
  assert.equal(clicks, 1);
  mod.stop(); assert.equal(video.loop, true); assert.equal(pending.size, 0);
});

test("auto-like waits for new media instead of old high progress on SPA URL change", async () => {
  const makeVideo = (time, source) => Object.assign(new EventTarget(), { isConnected: true, duration: 2, currentTime: time, currentSrc: source });
  const previous = makeVideo(1.5, "old"), next = makeVideo(0, "new");
  let current = previous, clicks = 0;
  const button = { getAttribute: () => null, closest: () => null, click: () => clicks++ };
  const document = Object.assign(new EventTarget(), { querySelector: selector => selector.startsWith("#movie_player") ? current : null, querySelectorAll: () => [button] });
  const location = { href: "https://www.youtube.com/watch?v=abcdefghijk" };
  const context = vm.createContext({ YTMH: {}, document, location, URL });
  vm.runInContext(await read("auto-like-at-progress.js"), context);
  const mod = context.YTMH.createAutoLikeAtProgressModule({ set: async () => {} });
  mod.start(); assert.equal(clicks, 1);
  location.href = "https://www.youtube.com/watch?v=lmnopqrstuv";
  document.dispatchEvent(new Event("yt-navigate-finish"));
  previous.dispatchEvent(new Event("timeupdate"));
  assert.equal(clicks, 1);
  current = next;
  const loaded = new Event("loadedmetadata"); Object.defineProperty(loaded, "target", { value: next });
  document.dispatchEvent(loaded);
  assert.equal(clicks, 1);
  next.currentTime = 1.1; next.dispatchEvent(new Event("timeupdate"));
  assert.equal(clicks, 2);
  mod.stop();
});

test("auto-like rejects late high-progress metadata and waits for same-source reused media reset after rapid URL changes", async () => {
  const video = Object.assign(new EventTarget(), {isConnected:true,duration:2,currentTime:1.5,currentSrc:"blob:shared"});
  const location = { href:"https://www.youtube.com/watch?v=abcdefghijk" };
  let clicks=0;
  const button={getAttribute:()=>null,closest:()=>null,click:()=>clicks++};
  const document=Object.assign(new EventTarget(), {querySelector:s=>s.startsWith("#movie_player")?video:null,querySelectorAll:()=>[button]});
  const context=vm.createContext({YTMH:{},document,location,URL});
  vm.runInContext(await read("auto-like-at-progress.js"),context);
  const mod=context.YTMH.createAutoLikeAtProgressModule({set:async()=>{}});
  const loaded=()=>{const e=new Event("loadedmetadata");Object.defineProperty(e,"target",{value:video});document.dispatchEvent(e);};
  mod.start();assert.equal(clicks,1);
  location.href="https://www.youtube.com/watch?v=lmnopqrstuv";document.dispatchEvent(new Event("yt-navigate-finish"));
  loaded();assert.equal(clicks,1,"late previous high-progress metadata must not count");
  location.href="https://www.youtube.com/watch?v=zyxwvutsrqp";document.dispatchEvent(new Event("yt-navigate-finish"));
  loaded();assert.equal(clicks,1);
  video.currentTime=0;loaded();assert.equal(clicks,1);
  video.currentTime=1.2;video.dispatchEvent(new Event("timeupdate"));assert.equal(clicks,2);
  mod.stop();
});

test("Shorts cancels pending advance on manual rewind and waits for the new end", async () => {
  const video = Object.assign(new EventTarget(), {
    isConnected: true, duration: 2, currentTime: 0, currentSrc: "fixture", loop: true, ended: false
  });
  let clicks = 0;
  const next = { getAttribute: () => null, click: () => clicks++ };
  const document = Object.assign(new EventTarget(), {
    querySelector: selector => selector.includes("[is-active]") ? video : selector.startsWith("#navigation-button-down") ? next : null,
    querySelectorAll: () => []
  });
  const pending = new Map(); let timerId = 0;
  const context = vm.createContext({
    YTMH: {}, document, location: { pathname: "/shorts/abcdefghijk" },
    setTimeout(fn) { pending.set(++timerId, fn); return timerId; },
    clearTimeout(id) { pending.delete(id); }
  });
  vm.runInContext(await read("shorts-auto-skip.js"), context);
  const mod = context.YTMH.createShortsAutoSkipModule({});
  const expire = () => { for (const [id, fn] of [...pending]) { if (pending.delete(id)) fn(); } };
  mod.start(); video.currentTime = 2; video.ended = true; video.dispatchEvent(new Event("ended"));
  video.currentTime = 0.2; video.ended = false; video.dispatchEvent(new Event("seeking"));
  assert.equal(pending.size, 0);
  expire(); assert.equal(clicks, 0);
  // Timer also rechecks the native media position, even without a delivered seek event.
  video.currentTime = 2; video.dispatchEvent(new Event("timeupdate"));
  video.currentTime = 0.2; expire(); assert.equal(clicks, 0);
  video.currentTime = 2; video.dispatchEvent(new Event("timeupdate"));
  expire(); assert.equal(clicks, 1);
  mod.stop(); assert.equal(video.loop, true); assert.equal(pending.size, 0);
});
