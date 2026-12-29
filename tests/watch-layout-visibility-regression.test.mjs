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

test("video visibility CSS preserves native comments and related branches, including narrow layouts", async () => {
  let style;
  const root = { classList: { contains: () => false, add() {}, toggle() {} } };
  const document = {
    documentElement: root,
    createElement() { return {}; },
    head: { append(node) { style = node; } },
    dispatchEvent() {},
  };
  const context = vm.createContext({ document, Event, YTMH: {} });
  vm.runInContext(source, context);
  const module = context.YTMH.createHideCommentsModule(null);
  module.start();
  for (const mode of ["hide", "remove"]) {
    assert.ok(style.textContent.includes(":root.ytmh-video-" + mode + " ytd-watch-flexy #columns #primary:not(:has(ytd-comments, #related"));
    assert.ok(style.textContent.includes(":is(#primary-inner, #below):has(ytd-comments, #related"));
    assert.ok(style.textContent.includes(":root.ytmh-recommendations-" + mode + " ytd-watch-flexy #columns #primary #related"));
  }
});

test("external visibility preference reloads active module through the real module manager", async () => {
  const classes = new Set();
  const document = {
    documentElement: {
      classList: { contains: name => classes.has(name), add: name => classes.add(name),
        remove: name => classes.delete(name), toggle: (name, yes) => yes ? classes.add(name) : classes.delete(name) }
    },
    createElement() { return { isConnected: false, remove() { this.isConnected = false; } }; },
    head: { append(node) { node.isConnected = true; } },
    dispatchEvent() {},
  };
  const visibilityKey = "watchLayout.visibility";
  const values = new Map([["module.hide-comments.enabled", true], [visibilityKey, {video:"normal",comments:"normal",recommendations:"normal"}]]);
  const storage = { async get(key, fallback) { return values.has(key) ? values.get(key) : fallback; }, async set(key, value) { values.set(key, value); } };
  const context = vm.createContext({ document, Event, YTMH: {}, console });
  vm.runInContext(source, context);
  vm.runInContext(await readFile(new URL("../src/shared/module-manager.js", import.meta.url), "utf8"), context);
  const module = context.YTMH.createHideCommentsModule(storage);
  const manager = new context.YTMH.ModuleManager([module], storage);
  await manager.restore();
  values.set(visibilityKey, {video:"remove", comments:"normal", recommendations:"hide"});
  await manager.syncExternalChanges({ [visibilityKey]: {newValue: values.get(visibilityKey)} });
  assert.ok(classes.has("ytmh-video-remove"));
  assert.ok(classes.has("ytmh-recommendations-hide"));
  assert.ok(!classes.has("ytmh-comments-remove"));
  assert.equal(module.settings[0].value.video, "remove");
});

test("side layout applies removal-driven grid tracks even before optional comments are mounted", async () => {
  const properties = new Map();
  const columns = { querySelector: () => null, hasAttribute(){return false},setAttribute(){},removeAttribute(){},style: {
    setProperty: (key, value) => properties.set(key, value), removeProperty: key => properties.delete(key),
  }};
  const classes = new Set(["ytmh-video-remove"]);
  const document = {
    documentElement: { classList: {contains: name => classes.has(name), add: name => classes.add(name), remove: name => classes.delete(name)} },
    querySelector: () => columns,querySelectorAll:()=>[],
    createElement() { return { isConnected: false, remove() { this.isConnected = false; } }; },
    head: { append(node) { node.isConnected = true; } }, addEventListener() {}, removeEventListener() {},
  };
  const window = {innerWidth: 1440, addEventListener() {}, removeEventListener() {}};
  class MutationObserver { observe() {} disconnect() {} takeRecords(){return []} }
  const context = vm.createContext({ document, window, MutationObserver, YTMH: {} });
  vm.runInContext(await readFile(new URL("../src/modules/comments-side.js", import.meta.url), "utf8"), context);
  const module = context.YTMH.createCommentsSideModule({ async get(key, fallback) { return fallback; } });
  await module.start();
  assert.equal(properties.get("--ytmh-grid-template-areas"), '"comments recommendations"');
  module.stop();
  assert.equal(properties.size, 0);
});
