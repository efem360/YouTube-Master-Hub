import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("wallpaper follows same-URL head replacement and stops without a pending repaint", async () => {
  let observer, callback, frame;
  const classes = new Set();
  const createTarget = () => ({ append(style) { style.parentNode = this; style.isConnected = true; } });
  const document = Object.assign(new EventTarget(), {
    documentElement: { ...createTarget(), classList: { add: v => classes.add(v), remove: v => classes.delete(v) } },
    head: createTarget(),
    createElement() { return { isConnected: false, remove() { this.parentNode = null; this.isConnected = false; } }; }
  });
  const context = {
    YTMH: {}, document, window: new EventTarget(),
    MutationObserver: class {
      constructor(fn) { callback = fn; observer = this; this.targets = []; }
      disconnect() { this.targets = []; }
      observe(root, options) { assert.deepEqual(Object.keys(options), ["childList"]); this.targets.push(root); }
    },
    requestAnimationFrame(fn) { frame = fn; return 1; },
    cancelAnimationFrame() { frame = null; }
  };
  vm.runInNewContext(await readFile(new URL("../src/modules/custom-wallpaper.js", import.meta.url), "utf8"), context);
  let style;
  document.createElement = () => style = { isConnected: false, remove() { this.parentNode = null; this.isConnected = false; } };
  const module = context.YTMH.createCustomWallpaperModule({ get: async () => "data:image/png;base64,AA==" });
  await module.loadSettings(); module.start();
  assert.equal(style.parentNode, document.head);
  assert.deepEqual(observer.targets, [document, document.documentElement]);
  style.isConnected = false; document.head = createTarget();
  callback(); frame();
  assert.equal(style.parentNode, document.head);
  assert.equal(style.isConnected, true);
  document.dispatchEvent(new Event("yt-navigate-finish"));
  assert.equal(typeof frame, "function");
  module.stop();
  assert.equal(frame, null);
  assert.equal(observer.targets.length, 0);
  assert.equal(style.isConnected, false);
  assert.equal(classes.size, 0);
});
