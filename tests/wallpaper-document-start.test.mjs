import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const CLASS = "ytmh-custom-wallpaper-active";
const source = await readFile(new URL("../src/modules/custom-wallpaper.js", import.meta.url), "utf8");

async function fixture(missingHead = false) {
  const target = () => {
    const classes = new Set();
    return {
      append(style) { style.parentNode = this; style.isConnected = true; },
      classList: { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value) }
    };
  };
  let observer, notify, frame, style, styleCount = 0;
  const document = Object.assign(new EventTarget(), {
    documentElement: target(),
    head: missingHead ? null : target(),
    createElement() {
      styleCount++;
      return style = { isConnected: false, remove() { this.parentNode = null; this.isConnected = false; } };
    }
  });
  const context = {
    YTMH: {},
    document,
    window: new EventTarget(),
    MutationObserver: class {
      constructor(fn) { notify = fn; observer = this; this.targets = []; }
      observe(root, options) { assert.deepEqual(Object.keys(options), ["childList"]); this.targets.push(root); }
      disconnect() { this.targets = []; }
    },
    requestAnimationFrame(fn) { frame = fn; return 1; },
    cancelAnimationFrame() { frame = null; }
  };
  vm.runInNewContext(source, context);
  const module = context.YTMH.createCustomWallpaperModule({ get: async () => "data:image/png;base64,AA==" });
  await module.loadSettings();
  module.start();
  return { document, target, module, getObserver: () => observer, getStyle: () => style, count: () => styleCount,
    mutate() { notify(); const next = frame; frame = null; next?.(); } };
}

test("document-start wallpaper moves its fallback style into a newly inserted head", async () => {
  const f = await fixture(true);
  const style = f.getStyle();
  assert.equal(style.parentNode, f.document.documentElement);
  f.document.head = f.target();
  f.mutate();
  assert.equal(style.parentNode, f.document.head);
  assert.equal(f.count(), 1);
  f.module.stop();
  assert.equal(style.isConnected, false);
  assert.equal(f.getObserver().targets.length, 0);
});

test("complete html replacement rebinds the observer and cleans the detached root", async () => {
  const f = await fixture();
  const old = f.document.documentElement;
  const style = f.getStyle();
  assert.equal(old.classList.contains(CLASS), true);
  f.document.documentElement = f.target();
  f.document.head = f.target();
  style.isConnected = false;
  f.mutate();
  assert.equal(old.classList.contains(CLASS), false);
  assert.equal(f.document.documentElement.classList.contains(CLASS), true);
  assert.equal(style.parentNode, f.document.head);
  assert.deepEqual(f.getObserver().targets, [f.document, f.document.documentElement]);
  f.module.stop();
  assert.equal(f.document.documentElement.classList.contains(CLASS), false);
  assert.equal(style.isConnected, false);
});
