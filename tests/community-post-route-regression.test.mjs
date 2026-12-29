import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/modules/hide-community-posts.js", import.meta.url), "utf8");

test("community filter changes scope across feed and dedicated post SPA routes", () => {
  const className = "ytmh-hide-community-posts-active";
  const classes = new Set();
  const docEvents = new EventTarget(), window = new EventTarget();
  const location = { pathname: "/feed/subscriptions" };
  let style;
  const document = {
    documentElement: { classList: {
      toggle(name, active) { active ? classes.add(name) : classes.delete(name); },
      remove(name) { classes.delete(name); },
    } },
    head: { append(node) { style = node; node.isConnected = true; } },
    createElement: () => ({ isConnected: false, remove() { this.isConnected = false; } }),
    addEventListener: (...args) => docEvents.addEventListener(...args),
    removeEventListener: (...args) => docEvents.removeEventListener(...args),
  };
  const context = vm.createContext({ document, window, location, YTMH: {} });
  vm.runInContext(source, context);
  const module = context.YTMH.createHideCommunityPostsModule();
  module.start();
  assert.ok(classes.has(className));
  assert.match(style.textContent, /:root\.ytmh-hide-community-posts-active ytd-backstage-post-thread-renderer/);
  for (const pathname of ["/@YouTube/posts", "/@handle/community", "/channel/UC_test/posts", "/c/name/community", "/user/name/posts", "/post/Ugkx_test"]) {
    location.pathname = pathname;
    docEvents.dispatchEvent(new Event("yt-navigate-finish"));
    assert.ok(!classes.has(className), `dedicated posts route was hidden: ${pathname}`);
  }
  location.pathname = "/";
  window.dispatchEvent(new Event("popstate"));
  assert.ok(classes.has(className));
  location.pathname = "/results";
  docEvents.dispatchEvent(new Event("yt-page-data-updated"));
  assert.ok(classes.has(className));
  module.stop();
  assert.ok(!classes.has(className));
  assert.ok(!style.isConnected);
  window.dispatchEvent(new Event("popstate"));
  assert.ok(!classes.has(className), "stopped module unexpectedly re-enabled");
});

test("community filter collapses only post-only containers and preserves independent media", () => {
  let style;
  const document = {
    head: { append(node) { style = node; node.isConnected = true; } },
    documentElement: { classList: { toggle() {}, remove() {} } },
    createElement: () => ({ isConnected: false, remove() { this.isConnected = false; } }),
    addEventListener() {},
    removeEventListener() {},
  };
  const context = vm.createContext({ document, window: new EventTarget(), location: { pathname: "/" }, YTMH: {} });
  vm.runInContext(source, context);
  const module = context.YTMH.createHideCommunityPostsModule();
  module.start();
  const css = style.textContent;
  const scope = ":root.ytmh-hide-community-posts-active ";
  const post = ":is(ytd-post-renderer, ytd-backstage-post-thread-renderer, ytm-post-renderer)";
  for (const container of ["ytd-rich-section-renderer", "ytd-rich-item-renderer", "ytm-rich-item-renderer"]) {
    const selector = css.trim().split("\n").map(line => line.trim()).find(line => line.startsWith(scope + container));
    assert.ok(selector, container);
    assert.ok(selector.includes(":has(" + post + "):not(:has(:is("), "collapse must exclude independent media");
    assert.ok(selector.includes(":not(" + post + " *)))"), "media attached to a post must not count as independent");
    for (const renderer of ["ytd-rich-grid-media", "ytd-video-renderer", "ytd-grid-video-renderer",
      "ytd-compact-video-renderer", "yt-lockup-view-model", "ytd-playlist-renderer", "ytd-grid-playlist-renderer",
      "ytd-compact-playlist-renderer", "ytd-reel-item-renderer", "ytd-reel-shelf-renderer",
      "yt-shorts-lockup-view-model", "ytd-rich-shelf-renderer[is-shorts]", "ytm-video-with-context-renderer",
      'a[href^="/watch?"]', 'a[href^="/playlist?"]', 'a[href^="/shorts/"]', 'a[href^="/live/"]',
      'a[href^="https://www.youtube.com/watch?"]', 'a[href^="https://m.youtube.com/live/"]',
      'a[href^="//www.youtube.com/playlist?"]', 'a[href^="https://youtube.com/shorts/"]']) {
      assert.ok(selector.includes(renderer), renderer);
    }
    assert.ok(!selector.includes('href*='), "paths must not be matched inside arbitrary URLs");
  }
  for (const target of ["ytd-post-renderer", "ytd-backstage-post-thread-renderer", "ytm-post-renderer"]) {
    assert.ok(css.includes(scope + target), "standalone post must be filtered: " + target);
  }
  module.stop();
  assert.ok(!style.isConnected);
});
