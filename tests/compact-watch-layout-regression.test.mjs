import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/modules/compact-watch-layout.js", import.meta.url), "utf8");

function fixture() {
  const styles = [];
  const document = {
    createElement() { return { isConnected: false, remove() { this.isConnected = false; } }; },
    head: { append(node) { styles.push(node); node.isConnected = true; } },
  };
  const context = vm.createContext({ document, YTMH: {} });
  vm.runInContext(source, context);
  return { module: context.YTMH.createCompactWatchLayoutModule(), styles };
}

test("compact recommendation styles support relocated horizontal and legacy rows without shrinking nested playlist images twice", () => {
  const { module, styles } = fixture();
  module.start();
  const css = styles[0].textContent;
  assert.ok(css.includes("#secondary .ytLockupViewModelContentImage"));
  assert.ok(css.includes("#primary #related yt-lockup-view-model:has(.ytLockupMetadataViewModelCompact.ytLockupMetadataViewModelResponsiveTypography)"));
  assert.ok(css.includes(":is(#secondary, #primary #related)"));
  assert.ok(css.includes("ytd-compact-video-renderer, ytd-compact-radio-renderer, ytd-compact-playlist-renderer"));
  assert.ok(css.includes(":not(ytd-playlist-thumbnail ytd-thumbnail)"));
  assert.ok(css.includes("flex-basis: 33% !important"));
});

test("compact recommendation lifecycle has one CSS resource and releases it on stop", () => {
  const { module, styles } = fixture();
  module.start();
  module.start();
  assert.equal(styles.length, 1);
  module.stop();
  module.stop();
  assert.equal(styles[0].isConnected, false);
  module.start();
  assert.equal(styles.length, 2);
  assert.equal(styles[1].isConnected, true);
});
