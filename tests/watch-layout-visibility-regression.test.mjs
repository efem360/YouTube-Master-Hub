import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/modules/hide-comments.js", import.meta.url), "utf8");

test("visibility events reflect the updated remove and hide classes, including module stop", async () => {
  const classes = new Set();
  const root = {
    classList: {
      contains: name => classes.has(name),
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      toggle: (name, yes) => yes ? classes.add(name) : classes.delete(name),
    },
  };
  const events = new EventTarget();
  const document = {
    documentElement: root,
    createElement() { return { isConnected: false, remove() { this.isConnected = false; } }; },
    head: { append(node) { node.isConnected = true; } },
    dispatchEvent: event => events.dispatchEvent(event),
  };
  const areas = ["comments", "video", "recommendations"];
  const notifiedGridAreas = [];
  const snapshots = [];
  // This is the same removal-driven selection used by comments-side.applyOrder.
  events.addEventListener("ytmh-watch-layout-visibility-change", () => {
    notifiedGridAreas.push(areas.filter(name => !root.classList.contains(`ytmh-${name}-remove`)));
    snapshots.push([...classes]);
  });
  const context = vm.createContext({ document, Event, YTMH: {} });
  vm.runInContext(source, context);
  const storage = { async get(key, fallback) { return fallback; }, async set() {} };
  const module = context.YTMH.createHideCommentsModule(storage);
  await module.loadSettings();
  module.start();
  await module.setSetting("visibility", { comments: "remove", video: "normal", recommendations: "hide" });
  await module.setSetting("visibility", { comments: "hide", video: "remove", recommendations: "normal" });
  module.stop();
  assert.deepEqual(notifiedGridAreas, [areas, ["video", "recommendations"], ["comments", "recommendations"], areas]);
  assert.ok(snapshots[1].includes("ytmh-recommendations-hide"));
  assert.ok(snapshots[2].includes("ytmh-comments-hide"));
  assert.deepEqual(snapshots[3], []);
});
