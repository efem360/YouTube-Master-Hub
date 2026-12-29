import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/hide-members-only.js", import.meta.url), "utf8");
const marker = "ytmh-members-only-hidden";

function fixture() {
  const observers = new Set(), subscriptions = new Set(), handlers = new Map();
  class Element {
    constructor(kind, parent = null) {
      this.kind = kind; this.parentElement = parent; this.children = [];
      this.classes = new Set(); this.nodeType = 1; this.attributes = {};
      this.classList = {
        contains: name => this.classes.has(name),
        remove: name => this.classes.delete(name),
        toggle: (name, active) => active ? this.classes.add(name) : this.classes.delete(name),
      };
      parent?.children.push(this);
    }
    matches(selector) {
      if (selector === "." + marker) return this.classes.has(marker);
      if (selector.includes("ytd-page-manager") && this.kind === "root") return true;
      if (selector.includes("ytd-video-renderer") && this.kind === "card") return true;
      if (selector.includes("yt-badge-shape,") && this.kind === "badge") return true;
      if (selector.includes("a[href]") && this.kind === "title") return true;
      if (selector.includes("title*=") && this.kind === "title") return true;
      return selector.includes("." + marker) && this.classes.has(marker);
    }
    closest(selector) {
      for (let node = this; node; node = node.parentElement) {
        if (node.matches(selector)) return node;
      }
      return null;
    }
    querySelectorAll(selector) {
      return this.children.flatMap(child => [
        ...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)
      ]);
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    contains(node) { return this === node || this.children.some(child => child.contains(node)); }
    getAttribute(name) { return this.attributes[name] || null; }
  }
  const makeRoot = () => {
    const root = new Element("root");
    const publicCard = new Element("card", root), publicTitle = new Element("title", publicCard);
    publicTitle.attributes.title = "How members only clubs work";
    const paidCard = new Element("card", root), badge = new Element("badge", paidCard);
    badge.attributes["aria-label"] = "Members only";
    return { root, publicCard, paidCard, badge };
  };
  const first = makeRoot();
  let current = first;
  const style = { isConnected: false, remove() { this.isConnected = false; } };
  const doc = {
    documentElement: new Element("html"), head: { append(el) { el.isConnected = true; } },
    createElement: () => style, querySelector: () => current.root,
    querySelectorAll: selector => current.root.querySelectorAll(selector),
    createTreeWalker: badge => {
      let text = badge.text;
      return { nextNode() { if (!text) return null; const node = { parentElement: badge, nodeValue: text }; text = ""; return node; } };
    },
    addEventListener: (type, handler) => handlers.set(type, handler),
    removeEventListener: type => handlers.delete(type),
  };
  class Observer {
    constructor(callback) { this.callback = callback; }
    observe(root) { this.root = root; observers.add(this); }
    disconnect() { observers.delete(this); }
  }
  const bus = { subscribe({ callback }) { subscriptions.add(callback); return () => subscriptions.delete(callback); } };
  const context = vm.createContext({
    YTMH: { DOMMutationBus: bus, isMembersOnlyLabel: val => /members only/i.test(val) },
    document: doc, Element, MutationObserver: Observer, NodeFilter: { SHOW_TEXT: 4 },
    getComputedStyle: () => ({ display: "block", visibility: "visible" }),
  });
  vm.runInContext(source, context);
  return { first, makeRoot, observers, subscriptions, style, mod: context.YTMH.createHideMembersOnlyModule(),
    replace(next) { handlers.get("yt-navigate-finish")(); current = next; for (const cb of subscriptions) cb(); },
    appendBadgeText(badge, text) {
      badge.text = text;
      for (const o of observers) o.callback([{type:"childList", target:badge, addedNodes:[{nodeType:3}], removedNodes:[]}]);
    },
    removeCard(card) {
      const root = card.parentElement;
      root.children = root.children.filter(child => child !== card); card.parentElement = null;
      for (const o of observers) o.callback([{type:"childList", target:root, addedNodes:[], removedNodes:[card]}]);
    }
  };
}

test("member-only filter distinguishes video titles from actual membership badges", () => {
  const f = fixture(); f.mod.start();
  assert.equal(f.first.publicCard.classList.contains(marker), false);
  assert.equal(f.first.paidCard.classList.contains(marker), true);
  f.mod.stop();
  assert.equal(f.first.paidCard.classList.contains(marker), false);
});

test("member-only filter follows page root replacement and removes detached card markers", () => {
  const f = fixture(); f.mod.start();
  const next = f.makeRoot();
  f.replace(next);
  assert.equal(f.first.paidCard.classList.contains(marker), false);
  assert.equal(next.paidCard.classList.contains(marker), true);
  assert.equal(f.observers.size, 1);
  f.removeCard(next.paidCard);
  assert.equal(next.paidCard.classList.contains(marker), false);
  f.mod.stop();
  assert.equal(f.observers.size, 0);
  assert.equal(f.subscriptions.size, 0);
  assert.equal(f.style.isConnected, false);
});


test("member-only filter reevaluates a native badge hydrated by a newly inserted text node", () => {
  const f = fixture();
  delete f.first.badge.attributes["aria-label"];
  f.mod.start();
  assert.equal(f.first.paidCard.classList.contains(marker), false);
  f.appendBadgeText(f.first.badge, "Members only");
  assert.equal(f.first.paidCard.classList.contains(marker), true);
  f.mod.stop();
});
