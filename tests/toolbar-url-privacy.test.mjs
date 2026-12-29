import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

test("actual content-script acknowledgement identifies a supported tab even when Chrome omits tab.url", async () => {
  const source = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
  const start = source.indexOf("  function stateForTab(");
  const end = source.indexOf("  async function syncActiveTab(", start);
  assert.ok(start >= 0 && end > start);
  const titles = new Map();
  const context = {
    hubActive: true,
    tabVisibility: new Map(),
    tabSupported: new Map(),
    tabTokens: new Map(),
    TITLES: {visible:"visible",active:"active",passive:"passive"},
    ICONS: {visible:{},active:{},passive:{}},
    action: {
      async setIcon() {},
      async setTitle({tabId,title}) {titles.set(tabId,title);}
    },
    extensionApi: {tabs: {
      async query() {
        // URL is omitted because the extension does not request the broad
        // tabs permission or a persistent YouTube host permission.
        return [{id:1},{id:2,url:"https://example.com/"}];
      },
      async sendMessage(tabId) {
        if (tabId===1) return {visible:true,ready:true,tabToken:"yt-test"};
        throw Error("Receiving end does not exist");
      }
    }},
    refreshActiveState: async()=>true,
    isSupportedTabUrl: value=>/^https:\/\/(?:www|m)\.youtube\.com\//i.test(String(value||"")),
    console
  };
  runInNewContext(source.slice(start,end)+"\nglobalThis.__syncAllTabs = syncAllTabs;", context);
  await context.__syncAllTabs();
  assert.equal(titles.get(1),"visible","message-returning YouTube tab must override an absent URL");
  assert.equal(titles.get(2),"passive","unrelated tab remains passive");
  assert.equal(context.tabSupported.get(1),true);
  assert.equal(context.tabTokens.get(1),"yt-test");
});
