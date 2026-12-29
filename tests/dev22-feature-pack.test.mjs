import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const entry = await read("src/content/entry.js");
const panel = await read("src/content/panel.js");
const pkg = JSON.parse(await read("package.json"));

const modules = [
  ["blacklist-manager", "createBlacklistManagerModule", "src/modules/blacklist-manager.js"],
  ["tabbed-watch-layout", "createTabbedWatchLayoutModule", "src/modules/tabbed-watch-layout.js"],
  ["custom-wallpaper", "createCustomWallpaperModule", "src/modules/custom-wallpaper.js"],
  ["return-dislike-display", "createReturnDislikeDisplayModule", "src/modules/return-dislike-display.js"],
  ["sponsorblock", "createSponsorBlockModule", "src/modules/sponsorblock.js"]
];

test("dev.34 package version is synchronized", async () => {
  assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-dev\.\d+)?$/);
  assert.ok(entry.includes(`const BUILD_VERSION = "${pkg.version}"`));
});

for (const [id, factory, path] of modules) {
  test(id + " is registered, packaged and syntactically valid", async () => {
    assert.ok(entry.includes(factory), factory);
    const source = await read(path);
    assert.ok(source.includes('id: "' + id + '"') || source.includes('id:"' + id + '"'));
    assert.ok(source.includes("function start()"));
    assert.ok(source.includes("function stop()"));
    assert.ok(!source.includes("GM_getValue"));
    assert.ok(!source.includes("GM_setValue"));
    assert.ok(!source.includes("unsafeWindow"));
    assert.ok(!source.includes("@require"));
    new vm.Script(source);
    for (const manifestPath of ["manifest.chrome.json", "manifest.firefox.json"]) {
      const manifest = JSON.parse(await read(manifestPath));
      assert.ok(manifest.content_scripts[0].js.includes(path), manifestPath);
    }
  });
}

test("blacklist exposes all source controls and uses event-driven scanning", async () => {
  const source = await read("src/modules/blacklist-manager.js");
  for (const key of ["blacklist", "whitelist", "separator", "scanDelay", "showButtons", "includeOwner", "pauseVideo", "hideComments", "hideShorts", "paused"]) {
    assert.ok(source.includes(key), key);
  }
  assert.ok(source.includes("MutationObserver"));
  assert.ok(!source.includes("setInterval"));
  assert.ok(panel.includes('setting.type === "blacklist-manager"'));
  assert.ok(panel.includes("Karaliste ayarlarını kaydet"));
});

test("tabbed layout restores moved DOM nodes and is mutually exclusive with comments-side", async () => {
  const source = await read("src/modules/tabbed-watch-layout.js");
  const comments = await read("src/modules/comments-side.js");
  assert.ok(source.includes("restoreAll()"));
  assert.ok(source.includes("ytmh-comments-side-active"));
  assert.ok(comments.includes("ytmh-tabbed-watch-layout-enabled"));
  assert.ok(panel.includes('setting.type === "tabbed-layout"'));
  assert.ok(panel.includes("tabbed-preview"));
});

test("wallpaper upload is local-only and requires an image before activation", async () => {
  const source = await read("src/modules/custom-wallpaper.js");
  assert.ok(source.includes("wallpaper.imageDataUrl"));
  assert.ok(source.includes("canEnable:()=>Boolean(image)"));
  assert.ok(source.includes("data:image"));
  assert.ok(!source.includes("https://"));
  assert.ok(!source.includes("http://"));
  assert.ok(panel.includes('setting.type === "wallpaper-upload"'));
  assert.ok(panel.includes("createImageBitmap(file)"));
  assert.ok(panel.includes("Duvarkağıdı yerel depolamaya kaydedildi"));
});

test("Return YouTube Dislike feature only reads public vote counts and has host permission", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  const background = await read("src/background.js");
  assert.ok(background.includes("RYD_API_BASE + \"/votes?videoId=\""));
  assert.ok(background.includes('credentials: "omit"'));
  assert.ok(source.includes("YTMH_RETURN_DISLIKE_FETCH"));
  assert.ok(!source.includes("submitVote"));
  assert.ok(!source.includes("POST"));
  assert.ok(!source.includes("voteClient"));
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.ok(manifest.host_permissions.includes("https://returnyoutubedislikeapi.com/*"));
  }
});

test("toolbar state replies correctly and synchronizes every open tab", async () => {
  const background = await read("src/background.js");
  assert.ok(background.includes("async function syncAllTabs()"));
  assert.ok(background.includes("extensionApi.tabs.query({})"));
  assert.ok(background.includes("void syncAllTabs()"));
  assert.ok(entry.includes("sendResponse?.({ active: hubActive, visible: panel?.isVisible() === true, ready: Boolean(panel), tabToken: diagnosticsTabToken })"));
});

test("Other tab controls stay hidden in Features and imported modules reveal their category", async () => {
  assert.ok(panel.includes(".about-sections[hidden] { display:none !important; }"));
  assert.ok(panel.includes("const collapsed = !state.expandedCategories.has(category)"));
  assert.ok(!panel.includes("const hasNewModule = grouped.get(category).some(module => module.isNew === true)"));
  assert.ok(entry.includes("isCurrentRelease(setting.introducedInVersion)"));
  assert.ok(!entry.includes("module.isNew === true ||"));
  const blacklist = await read("src/modules/blacklist-manager.js");
  const tabbed = await read("src/modules/tabbed-watch-layout.js");
  const wallpaper = await read("src/modules/custom-wallpaper.js");
  assert.ok(blacklist.includes('introducedInVersion:"0.1.0-dev.22"'));
  assert.ok(tabbed.includes('introducedInVersion:"0.1.0-dev.22"'));
  assert.ok(wallpaper.includes('introducedInVersion:"0.1.0-dev.22"'));
});

test("wallpaper reapplies after YouTube SPA navigation without page-wide observation", async () => {
  const source = await read("src/modules/custom-wallpaper.js");
  assert.ok(source.includes("function scheduleApply()"));
  assert.ok(source.includes('document.addEventListener("yt-navigate-finish",onNavigation)'));
  assert.ok(source.includes('document.addEventListener("yt-page-data-updated",onNavigation)'));
  assert.ok(source.includes("cancelAnimationFrame(applyFrame)"));
  new vm.Script(source);
});

test("wallpaper upload refreshes the module prerequisite in this and other tabs", async () => {
  assert.ok(panel.includes("current.canEnable = next.canEnable !== false"));
  assert.ok(entry.includes("await manager.configure(id, key, value)"));
  assert.ok(entry.includes("panel?.updateModules?.(manager.list())"));
  assert.ok(entry.includes("manager.syncExternalChanges(changes).then"));
});

test("content-control and view categories are ordered in the panel", async () => {
  assert.ok(panel.includes('"İçerik kontrolü"'));
  assert.doesNotMatch(panel, /"Güvenlik ve Gizlilik"/);
  assert.ok(panel.includes('"Görünüm ve kişiselleştirme"'));
});

// CI rerun after simplifying source assertions.

// Re-run CI for the toolbar, import-marker and Other-tab fixes.

// CI rerun after local wallpaper prerequisite refresh.


test("blacklist matches channel handles and does not globally hide Shorts", async () => {
  const source = await read("src/modules/blacklist-manager.js");
  assert.ok(source.includes('matches(name,handle="",channelId="")'));
  assert.ok(source.replace(/\s+/g, "").includes('matches(name,handle,channelId)&&(!isShort||config.hideShorts)'));
  assert.ok(!source.includes("ytd-reel-shelf-renderer,ytd-rich-section-renderer"));
  assert.ok(panel.includes("Karalistedeki kanalların Shorts'larını gizle"));
});

test("wallpaper avoids fixed-background repaint behavior", async () => {
  const source = await read("src/modules/custom-wallpaper.js");
  assert.ok(!source.includes("background-attachment:fixed"));
  assert.ok(source.includes("background-attachment:scroll"));
});

test("dislike count is inserted into native dislike control without a page-wide observer", async () => {
  const source = await read("src/modules/return-dislike-display.js");
  assert.ok(source.includes("dislike-button-view-model button"));
  assert.ok(source.includes("button.append(badge)"));
  assert.ok(source.includes("function attachButtonObserver(button = null)"));
  assert.ok(source.includes("getButtonRoot(button)"));
  assert.ok(!source.includes("observe(document.documentElement"));
  assert.ok(!source.includes('parent.append(badge)'));
});

test("tabbed layout has no order-selection setting", async () => {
  const source = await read("src/modules/tabbed-watch-layout.js");
  assert.ok(source.includes("const settings=[]"));
  assert.ok(!source.includes('type:"tabbed-layout"'));
});

test("tabbed watch layout only moves the page's primary description/comments and secondary recommendations", async () => {
  const source = await read("src/modules/tabbed-watch-layout.js");
  assert.match(source, /#primary ytd-watch-metadata #description-inner/);
  assert.match(source, /#primary ytd-comments#comments/);
  assert.match(source, /#secondary-inner #related/);
  assert.doesNotMatch(source, /flexy\.querySelector\(selector\)\|\|document\.querySelector\(selector\)/);
  new vm.Script(source);
});


test("Blacklist module is grouped under content control and the empty privacy category is removed", async () => {
  const blacklist = await read("src/modules/blacklist-manager.js");
  const panel = await read("src/content/panel.js");
  assert.match(blacklist, /category:"İçerik kontrolü"/);
  assert.doesNotMatch(panel, /"Güvenlik ve Gizlilik"/);
});

test("clearing an active wallpaper removes its stylesheet and SPA navigation keeps it removed", async () => {
  const classes = new Set();
  const style = { isConnected: false, remove() { this.isConnected = false; } };
  const document = Object.assign(new EventTarget(), {
    documentElement: { classList: { add: value => classes.add(value), remove: value => classes.delete(value) } },
    head: { append(element) { element.isConnected = true; } },
    createElement: () => style
  });
  const window = new EventTarget();
  let scheduledApply;
  const context = vm.createContext({
    YTMH: {}, document, window,
    requestAnimationFrame(callback) { scheduledApply = callback; return 1; }
  });
  vm.runInContext(await read("src/modules/custom-wallpaper.js"), context);
  const image = "data:image/png;base64,AA==";
  const module = context.YTMH.createCustomWallpaperModule({
    get: async () => image, set: async () => {}
  });

  await module.loadSettings();
  module.start();
  assert.equal(style.isConnected, true);
  document.dispatchEvent(new Event("yt-navigate-finish"));
  await module.setSetting("imageDataUrl", "");
  scheduledApply();
  assert.equal(style.isConnected, false);
  assert.equal(classes.size, 0);
  assert.equal(module.canEnable(), false);
});
