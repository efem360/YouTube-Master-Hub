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
