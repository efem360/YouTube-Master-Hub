import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("dev.17 subscription settings is registered and packaged for both browsers", async () => {
  const entry = await read("src/content/entry.js");
  assert.match(entry, /createSubscriptionsSettingsModule/);
  for (const file of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(file));
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/subscriptions-settings.js"));
  }
  const source = await read("src/modules/subscriptions-settings.js");
  for (const feature of ["Tümünü Tara", "Durdur", "TXT İndir", "Abonelikler sayfasını aç", "subscriptions.records", "ytmh-subscriptions-state"]) {
    assert.ok(source.includes(feature), feature);
  }
  new vm.Script(source);
});

test("subscription consumers require enabled settings and a completed list", async () => {
  for (const file of ["src/modules/subscribed-channel-highlighter.js", "src/modules/subscriptions-only-feed.js"]) {
    const source = await read(file);
    assert.match(source, /requiresModule: "subscriptions-settings"/);
    assert.match(source, /YTMH_SUBSCRIPTIONS_READY === true/);
    new vm.Script(source);
  }
  const manager = await read("src/shared/module-manager.js");
  assert.match(manager, /YTMH_PREREQUISITE_REQUIRED/);
  assert.match(manager, /dependent\.requiresModule === id/);
  const panel = await read("src/content/panel.js");
  assert.match(panel, /module\.id === "subscriptions-settings" && module\.enabled !== true/);
  assert.match(panel, /setPrerequisiteState/);
  assert.match(panel, /globalThis\.YTMH_SUBSCRIPTIONS_READY === true/);
});

test("dev.17 UI labels and cleanup selectors are present", async () => {
  const compact = await read("src/modules/compact-watch-layout.js");
  assert.match(compact, /Küçük Kenar Önerilenler/);
  const comments = await read("src/modules/comments-side.js");
  assert.match(comments, /overflow-y: auto/);
  assert.match(comments, /overscroll-behavior: contain/);
  assert.match(comments, /Video, Yorumlar, Öneriler Konumunu Değiştir/);
  const ads = await read("src/modules/hide-feed-ads.js");
  assert.match(ads, /ytd-statement-banner-renderer/);
  assert.match(ads, /yt-mealbar-promo-renderer/);
  assert.match(ads, /classList\.contains\("ad-showing"\)/);
  assert.match(ads, /location\.pathname === "\/watch"/);
  assert.match(ads, /if \(!active\) return/);
  const shorts = await read("src/modules/hide-shorts.js");
  assert.match(shorts, /ytd-guide-entry-renderer:has\(a#endpoint\[title="Shorts"\]\)/);
});

test("subscription scan preserves collected channels on cancellation and TXT uses current saved records", async () => {
  const renderer = handle => ({
    querySelector: selector => selector.startsWith("a")
      ? { getAttribute: () => "/@" + handle }
      : { textContent: "Kanal " + handle }
  });
  const renderers = [renderer("bir")];
  const scrolls = [];
  const window = Object.assign(new EventTarget(), {
    scrollY: 45,
    scrollTo: (_, y) => scrolls.push(y)
  });
  let blob;
  let downloaded;
  let revoked;
  const document = Object.assign(new EventTarget(), {
    scrollingElement: { scrollHeight: 500 },
    body: { append(element) { element.isConnected = true; } },
    querySelectorAll: () => renderers,
    createElement: () => ({
      style: {},
      remove() { this.isConnected = false; },
      click() { downloaded = this.download; }
    })
  });
  const timers = [];
  const storage = new Map();
  const context = vm.createContext({
    YTMH: {}, document, window, CustomEvent, Blob, console,
    location: { pathname: "/feed/channels", origin: "https://www.youtube.com" },
    URL: class extends URL {
      static createObjectURL(value) { blob = value; return "blob:txt"; }
      static revokeObjectURL(value) { revoked = value; }
    },
    setTimeout(callback) { timers.push(callback); }
  });
  vm.runInContext(await read("src/modules/subscriptions-settings.js"), context);
  const module = context.YTMH.createSubscriptionsSettingsModule({
    get: async (key, fallback) => storage.get(key) ?? fallback,
    set: async (key, value) => storage.set(key, value)
  });
  await module.start();
  const scan = module.setSetting("syncNow");
  await new Promise(setImmediate);
  timers.shift()();
  await new Promise(setImmediate);
  renderers.push(renderer("iki"));
  timers.shift()();
  await new Promise(setImmediate);
  await module.setSetting("cancelSync");
  renderers.push(renderer("gec"));
  timers.shift()();
  await new Promise(setImmediate);
  timers.shift()();
  await scan;
  assert.deepEqual(scrolls, [0, 500, 500, 45]);
  assert.equal(storage.get("subscriptions.records").map(item => item.handle).join(","), "/@bir,/@iki");

  storage.set("subscriptions.records", [{ handle: "/@yeni", name: "Çığ" }]);
  await module.setSetting("exportTxt");
  assert.match(downloaded, /^youtube-abone-listesi-\d{4}-\d{2}-\d{2}\.txt$/);
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer()).slice(0, 3)], [239, 187, 191]);
  assert.match(await blob.text(), /Çığ \| \/@yeni/);
  assert.doesNotMatch(await blob.text(), /\/@bir/);
  timers.shift()();
  assert.equal(revoked, "blob:txt");
});

test("subscription highlights use ID and handle and clear marks from recycled links", async () => {
  const marker = "data-ytmh-subscribed";
  const knownId = "UC" + "a".repeat(22);
  const unknownId = "UC" + "b".repeat(22);
  class Link {
    isConnected = true;
    marked = false;
    constructor(href) { this.href = href; }
    matches(selector) {
      return (selector.includes(marker) && this.marked) ||
        (selector.includes("href") && /\/(?:channel\/|@)/.test(this.href));
    }
    closest(selector) {
      return selector.includes("ytd-channel-name") ? { textContent: "Aynı Ad" } : null;
    }
    getAttribute() { return this.href; }
    hasAttribute() { return this.marked; }
    setAttribute() { this.marked = true; }
    removeAttribute() { this.marked = false; }
  }
  const first = new Link("/channel/" + knownId);
  const second = new Link("/channel/" + unknownId);
  const root = { contains: () => true, querySelectorAll: () => [first, second] };
  const document = Object.assign(new EventTarget(), {
    body: root, head: { append() {} }, getElementById: () => null,
    querySelector: () => root, createElement: () => ({})
  });
  let mutation;
  let scan;
  const context = vm.createContext({
    YTMH: { DOMMutationBus: { subscribe(options) { mutation = options.callback; return () => {}; } } },
    YTMH_SUBSCRIPTIONS_READY: true, YTMH_SUBSCRIPTIONS_ENABLED: true,
    document, window: new EventTarget(), Element: Link, URL,
    location: { pathname: "/", origin: "https://www.youtube.com" },
    setTimeout(callback) { scan = callback; return 1; }
  });
  vm.runInContext(await read("src/modules/subscribed-channel-highlighter.js"), context);
  const module = context.YTMH.createSubscribedChannelModule({
    get: async () => [{ id: knownId, name: "Aynı Ad", handle: "/@bilinen" }]
  });
  await module.start();
  scan();
  assert.equal(first.marked, true);
  assert.equal(second.marked, false);
  const appended = new Link("/@bilinen");
  mutation({ node: appended });
  assert.equal(appended.marked, true);
  appended.href = "/watch?v=other";
  mutation({ node: appended });
  assert.equal(appended.marked, false);
});
