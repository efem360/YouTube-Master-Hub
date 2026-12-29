import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

test("rainbow reduced motion disables geometric thumbnail scaling and button transitions while preserving the requested color-only progress effect", async () => {
  let style = null;
  const source = await readFile(new URL("../src/modules/rainbow-theme.js", import.meta.url), "utf8");
  const context = {
    YTMH: {},
    document: Object.assign(new EventTarget(), {
      getElementById: () => style,
      createElement: () => ({textContent: "", remove() {style = null;}}),
      head: {append(node) {style = node;}}
    })
  };
  runInNewContext(source, context);
  const module = context.YTMH.createRainbowThemeModule();
  module.start();
  const reduced = style.textContent.split("@media(prefers-reduced-motion:reduce) {")[1];
  assert.ok(reduced);
  assert.doesNotMatch(reduced, /ytp-play-progress|ytp-scrubber-button/);
  assert.match(reduced, /\.ytp-play-button,\.ytp-settings-button,\.ytp-fullscreen-button,[^{}]*\{\s*transition:none !important;/);
  assert.match(reduced, /ytd-thumbnail:hover,yt-thumbnail-view-model:hover,\.ytp-videowall-still:hover\s*\{\s*transform:none !important;/);
  module.stop();
  assert.equal(style, null);
});
