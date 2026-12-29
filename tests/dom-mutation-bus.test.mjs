import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

class FakeElement {
  constructor(classes = []) {
    this.nodeType = 1;
    this.classes = new Set(classes);
    this.children = [];
    this.parentElement = null;
  }
  append(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }
  matches(selector) {
    return selector.split(",").some(part => {
      const value = part.trim();
      return value.startsWith(".") && this.classes.has(value.slice(1));
    });
  }
  closest(selector) {
    for (let node = this; node; node = node.parentElement) {
      if (node.matches(selector)) return node;
    }
    return null;
  }
  contains(node) {
    for (let current = node; current; current = current.parentElement) {
      if (current === this) return true;
    }
    return false;
  }
  querySelectorAll(selector) {
    const result = [];
    const visit = node => {
      for (const child of node.children) {
        if (child.matches(selector)) result.push(child);
        visit(child);
      }
    };
    visit(this);
    return result;
  }
}

class FakeMutationObserver {
  static instances = [];
  constructor(callback) {
    this.callback = callback;
    this.observeCalls = [];
    this.disconnected = false;
    FakeMutationObserver.instances.push(this);
  }
  observe(root, options) {
    this.root = root;
    this.options = options;
    this.observeCalls.push(options);
    this.disconnected = false;
  }
  disconnect() { this.disconnected = true; }
  emit(records) { this.callback(records); }
}

function loadBus() {
  FakeMutationObserver.instances = [];
  const root = new FakeElement(["root"]);
  const context = {
    document: { documentElement: root },
    MutationObserver: FakeMutationObserver,
    console: { error() {} }
  };
  context.globalThis = context;
  vm.runInNewContext(
    "(function(){\n" + busSource + "\n})();",
    context,
    { filename: "dom-mutation-bus.js" }
  );
  return { root, bus: context.YTMH.DOMMutationBus };
}

const busSource = await read("src/shared/dom-mutation-bus.js");

test("DOM mutation bus shares one observer per root and filters attributes", () => {
  const { root, bus } = loadBus();
  const cardEvents = [];
  const itemEvents = [];

  const stopCards = bus.subscribe({
    root,
    selector: ".card",
    attributes: ["href"],
    callback: event => cardEvents.push(event)
  });
  const stopItems = bus.subscribe({
    root,
    selector: ".item",
    deep: true,
    callback: event => itemEvents.push(event)
  });

  assert.equal(FakeMutationObserver.instances.length, 1);
  const observer = FakeMutationObserver.instances[0];
  assert.equal(JSON.stringify(observer.options.attributeFilter), JSON.stringify(["href"]));
  assert.equal(JSON.stringify(bus.getStats()), JSON.stringify({ roots: 1, subscriptions: 2 }));

  const card = root.append(new FakeElement(["card"]));
  const wrapper = card.append(new FakeElement(["wrapper"]));
  const item = wrapper.append(new FakeElement(["item"]));
  observer.emit([{
    type: "childList",
    target: root,
    addedNodes: [card]
  }]);

  assert.deepEqual(cardEvents.map(event => event.node), [card]);
  assert.deepEqual(itemEvents.map(event => event.node), [item]);
  assert.equal(cardEvents[0].type, "added");
  assert.equal(itemEvents[0].type, "added");

  observer.emit([{
    type: "attributes",
    target: item,
    attributeName: "href"
  }]);
  assert.equal(cardEvents.length, 2);
  assert.equal(cardEvents[1].node, card);
  assert.equal(cardEvents[1].type, "attributes");
  assert.equal(itemEvents.length, 1, "subscriptions without the changed attribute must ignore it");

  stopCards();
  assert.equal(JSON.stringify(observer.options), JSON.stringify({ childList: true, subtree: true }));
  observer.emit([{
    type: "attributes",
    target: item,
    attributeName: "href"
  }]);
  assert.equal(cardEvents.length, 2);

  stopItems();
  assert.equal(observer.disconnected, true);
  assert.equal(JSON.stringify(bus.getStats()), JSON.stringify({ roots: 0, subscriptions: 0 }));
});

test("DOM mutation bus is shallow by default and deep matching is opt-in", () => {
  const { root, bus } = loadBus();
  const shallow = [];
  const deep = [];
  const stopShallow = bus.subscribe({
    root,
    selector: ".target",
    callback: event => shallow.push(event.node)
  });
  const stopDeep = bus.subscribe({
    root,
    selector: ".target",
    deep: true,
    callback: event => deep.push(event.node)
  });

  const wrapper = root.append(new FakeElement(["wrapper"]));
  const target = wrapper.append(new FakeElement(["target"]));
  FakeMutationObserver.instances[0].emit([{
    type: "childList",
    target: root,
    addedNodes: [wrapper]
  }]);

  assert.equal(shallow.length, 0);
  assert.deepEqual(deep, [target]);
  stopShallow();
  stopDeep();
});

test("DOM mutation bus validates subscription contracts", () => {
  const { root, bus } = loadBus();
  assert.throws(() => bus.subscribe({ root, selector: ".x" }), /callback/);
  assert.throws(() => bus.subscribe({ root, callback() {} }), /selector/);
});

test("opt-in removal subscribers reevaluate only the surviving renderer", () => {
  const { root, bus } = loadBus();
  const card = root.append(new FakeElement(["card"]));
  const channel = card.append(new FakeElement(["channel"]));
  const defaults = [], removals = [];
  bus.subscribe({ root, selector: ".card", callback: event => defaults.push(event) });
  bus.subscribe({ root, selector: ".card", includeRemovals: true, callback: event => removals.push(event) });
  card.children = [];
  channel.parentElement = null;
  FakeMutationObserver.instances[0].emit([{ type: "childList", target: card, addedNodes: [], removedNodes: [channel] }]);
  assert.equal(defaults.length, 0);
  assert.equal(removals.length, 1);
  assert.equal(removals[0].type, "removed");
  assert.equal(removals[0].node, card);
});

test("DOM mutation bus reconfigures native observation only when the attribute union changes", () => {
  const { root, bus } = loadBus();
  const noop = () => {};
  const stopFirst = bus.subscribe({ root, selector: ".card", attributes: ["href"], callback: noop });
  const observer = FakeMutationObserver.instances[0];
  assert.equal(observer.observeCalls.length, 1);
  const stopSame = bus.subscribe({ root, selector: ".item", attributes: ["href"], callback: noop });
  assert.equal(observer.observeCalls.length, 1, "same attribute union needs no re-observe");
  stopSame();
  assert.equal(observer.observeCalls.length, 1, "removing same-filter subscriber needs no re-observe");
  const stopChanged = bus.subscribe({ root, selector: ".item", attributes: ["title"], callback: noop });
  assert.equal(observer.observeCalls.length, 2, "expanded filter requires a re-observe");
  assert.equal(JSON.stringify(observer.options.attributeFilter), JSON.stringify(["href","title"]));
  stopChanged();
  assert.equal(observer.observeCalls.length, 3, "shrinking filter requires a re-observe");
  stopFirst();
  assert.equal(observer.disconnected, true);
});
