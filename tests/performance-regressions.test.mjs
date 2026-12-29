import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("blacklist handles newly inserted renderers incrementally", async () => {
  const source = await read("src/modules/blacklist-manager.js");
  assert.ok(source.includes("function scanAdded(root)"));
  assert.ok(source.includes('style.textContent="["+BLOCKED+"]{display:none!important;}"'));
  assert.ok(!source.includes('style.textContent="["+BLOCKED+"=true]'));
  assert.ok(source.includes("for (const node of record.addedNodes)"));
  assert.ok(source.includes("scanNode(item)"));
  assert.match(source, /if\s*\(!name\s*&&\s*!handle\s*&&\s*!channelId\)\s*\{\s*node\.removeAttribute\(BLOCKED\)/);
  assert.ok(source.includes("function getChannelId(node,userEl)"));
  assert.ok(source.includes('attributeFilter: ["href", "channel-id", "data-channel-id", "title"]'));
  assert.match(source, /attributes: true,\s+attributeFilter:/);
  assert.ok(source.includes("matches(name, handle, channelId)"));
  new vm.Script(source);
});

test("premium logo observer processes only inserted logo subtrees", async () => {
  const source = await read("src/modules/youtube-logo-style.js");
  assert.ok(source.includes("function applyPremiumRoot(root)"));
  assert.ok(source.includes("for (const node of record.addedNodes)"));
  assert.ok(source.includes("applyPremiumRoot(node)"));
  assert.ok(source.includes('document.querySelector("ytd-masthead, #masthead-container")'));
  assert.ok(source.includes('document.querySelector("ytd-app") || document.documentElement'));
  assert.ok(source.includes('svg.getAttribute("data-ytmh-premium-logo") === "true"'));
  assert.ok(source.includes('svg.setAttribute("data-ytmh-premium-logo", "true")'));
  assert.ok(source.includes('document.addEventListener("yt-navigate-finish", refresh)'));
  assert.ok(source.includes('document.addEventListener("yt-page-data-updated", refresh)'));
  assert.ok(source.includes("function observe()"));
  assert.ok(source.includes("A missing tab-icon asset must never stop Premium logo discovery."));
  assert.ok(source.includes("Sekme simgesi yüklenemedi; logo değişimi devam ediyor."));
  assert.ok(source.includes("Seçilen eski logo yüklenemedi; mevcut logo korunuyor."));
  assert.ok(!source.includes("new MutationObserver(apply)"));
  new vm.Script(source);
});

test("storage synchronization is restricted to modules declaring changed keys", async () => {
  const manager = await read("src/shared/module-manager.js");
  assert.ok(manager.includes("Array.isArray(module.storageKeys)"));
  assert.ok(manager.includes("keys.some(key => changedKeys.has(key))"));
  assert.ok(manager.includes("const changedKeys = new Set(entries.map"));
  new vm.Script(manager);
});

test("dislike count fetch is bounded and follows YouTube data lifecycle events", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  const background = await read("src/background.js");
  assert.ok(background.includes("setTimeout(() => controller.abort(), 8000)"));
  assert.ok(source.includes("yt-page-data-fetched"));
  assert.ok(source.includes("button.append(badge)"));
  assert.ok(source.includes("anchorTimer"));
  assert.ok(source.includes("anchorAttempts >= 20"));
  assert.ok(source.includes("function attachButtonObserver(button = null)"));
  assert.ok(source.includes("buttonObserver.observe(root, { childList: true, subtree: true })"));
  assert.ok(!source.includes("observe(document.documentElement"));
  new vm.Script(source);
});

test("panel keyboard isolation is installed before YouTube page listeners", async () => {
  const panel = await read("src/content/panel.js");
  const entry = await read("src/content/entry.js");
  const chrome = JSON.parse(await read("manifest.chrome.json"));
  const firefox = JSON.parse(await read("manifest.firefox.json"));
  assert.ok(panel.includes("handleKeydown: event =>"));
  assert.ok(panel.includes("shadow.activeElement"));
  assert.ok(entry.includes('window.addEventListener(type, isolatePanelKeyboard, true)'));
  assert.ok(entry.includes("event.stopImmediatePropagation()"));
  assert.ok(entry.includes("if (!event.isTrusted) return;"));
  assert.ok(panel.includes("if (!event.isTrusted) event.stopPropagation();"));
  assert.ok(entry.indexOf("window.addEventListener(type, isolatePanelKeyboard, true)") < entry.indexOf("async function boot()"));
  assert.equal(chrome.content_scripts[0].run_at, "document_start");
  assert.equal(firefox.content_scripts[0].run_at, "document_start");
  new vm.Script(panel);
  new vm.Script(entry);
});

test("subscription modules share the DOM mutation bus and process added renderer subtrees", async () => {
  const filter = await read("src/modules/subscriptions-only-feed.js");
  const highlighter = await read("src/modules/subscribed-channel-highlighter.js");
  for (const source of [filter, highlighter]) {
    assert.ok(source.includes("globalThis.YTMH.DOMMutationBus.subscribe"));
    assert.ok(source.includes('attributes: ["href", "channel-id", "data-channel-id"]'));
    assert.ok(source.includes("deep: true"));
    assert.ok(source.includes("unsubscribeMutations?.()"));
    assert.ok(!source.includes("new MutationObserver"));
  }
  assert.ok(filter.includes("callback: ({ node }) => updateCard(node)"));
  assert.ok(highlighter.includes("function processMutationNode(node)"));
  assert.ok(highlighter.includes("processLink(link, pageRoot)"));
  new vm.Script(filter);
  new vm.Script(highlighter);
});

test("live chat keeps its collapsed-by-default contract across SPA page data", async () => {
  const chat = await read("src/modules/hide-live-chat.js");
  assert.ok(chat.includes("syncChatElement(true)"));
  assert.ok(!chat.includes("preferredCollapsed = Boolean(chat.collapsed)"));
  assert.ok(chat.includes("function syncChatElement(force = false)"));
  assert.ok(chat.includes("function onChatInteraction(event)"));
  assert.ok(chat.includes('chat.addEventListener("click", chatClickHandler, true)'));
  assert.ok(chat.includes("preferredCollapsed = state"));
  assert.ok(chat.includes("MANUAL_ACK_TIMEOUT"));
  assert.ok(chat.includes("cancelAnimationFrame(entry.frame)"));
  new vm.Script(chat);
});

test("members-only and live-chat observers avoid unnecessary document-wide watches", async () => {
  const members = await read("src/modules/hide-members-only.js");
  const chat = await read("src/modules/hide-live-chat.js");
  assert.ok(!members.includes("pageObserver"));
  assert.ok(chat.includes("function attachChatObserver()"));
  assert.ok(chat.includes('document.querySelector("#secondary, ytd-watch-flexy #columns, ytm-watch, ytd-watch-flexy")'));
  assert.ok(!chat.includes("observe(document.documentElement"));
  new vm.Script(members);
  new vm.Script(chat);
});


test("module restore loads independent settings concurrently before ordered startup", async () => {
  const source = await read("src/shared/module-manager.js");
  const context = { globalThis: { YTMH: {} }, console };
  vm.runInNewContext(source, context);
  const events = [];
  let activeLoads = 0;
  let maxConcurrentLoads = 0;
  const makeModule = (id, extra = {}) => ({
    id,
    defaultEnabled: true,
    async loadSettings() {
      activeLoads++;
      maxConcurrentLoads = Math.max(maxConcurrentLoads, activeLoads);
      await new Promise(resolve => setTimeout(resolve, 5));
      activeLoads--;
      events.push("loaded:" + id);
    },
    async start() { events.push("started:" + id); },
    async stop() {},
    ...extra
  });
  const modules = [
    makeModule("base"),
    makeModule("dependent", { requiresModule: "base" }),
    makeModule("independent")
  ];
  const storage = { async get() { return true; } };
  const manager = new context.globalThis.YTMH.ModuleManager(modules, storage);
  await manager.restore();

  assert.equal(maxConcurrentLoads, 3);
  assert.deepEqual(events.filter(value => value.startsWith("started:")), [
    "started:base", "started:dependent", "started:independent"
  ]);
  const loadedIndexes = events.map((value, index) => value.startsWith("loaded:") ? index : -1).filter(index => index >= 0);
  const startedIndexes = events.map((value, index) => value.startsWith("started:") ? index : -1).filter(index => index >= 0);
  assert.ok(Math.max(...loadedIndexes) < Math.min(...startedIndexes));
});


test("panel dragging caches geometry and avoids layout reads during pointer movement", async () => {
  const panel = await read("src/content/panel.js");
  const drag = panel.slice(panel.indexOf('head.addEventListener("pointerdown"'), panel.indexOf('head.addEventListener("pointerup"'));
  assert.match(drag, /getBoundingClientRect\(\)/);
  assert.match(drag, /panelWidth: rect\.width/);
  assert.match(drag, /viewportWidth: window\.innerWidth/);
  assert.match(drag, /clampPanelPosition\(\s*dragState\.left \+ pointer\.x - dragState\.x,\s*dragState\.top \+ pointer\.y - dragState\.y,\s*dragState\.bounds\s*\)/);
  assert.doesNotMatch(drag, /panel\.offsetWidth|panel\.offsetHeight/);
  assert.match(drag, /panel\.style\.willChange = "transform"/);
  assert.match(drag, /getCoalescedEvents\?\.\(\)/);
  assert.match(panel, /lostpointercapture/);
  assert.match(drag, /pendingDragPointer/);
  new vm.Script(panel);
});
