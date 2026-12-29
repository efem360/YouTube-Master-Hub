import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
test("saved position remains unmodified when hidden and measures visible panel on open, resize and expansion", () => {
  const start = source.indexOf("    let dragState = null;");
  const end = source.indexOf('    head.addEventListener("pointerdown"', start);
  const panel = { hidden: true, offsetWidth: 0, offsetHeight: 0, style: {} };
  const window = { innerWidth: 650, innerHeight: 526 };
  const context = { panel, window };
  vm.runInNewContext(source.slice(start, end) +
    "\nglobalThis.position = { restorePanelPosition, reclampPanelPosition };", context);
  const { restorePanelPosition, reclampPanelPosition } = context.position;
  restorePanelPosition({ left: 789, top: 317 });
  assert.equal(panel.style.left, undefined);
  panel.hidden = false; panel.offsetWidth = 440; panel.offsetHeight = 446;
  reclampPanelPosition();
  assert.equal(panel.style.left, "210px");
  assert.equal(panel.style.top, "80px");
  // Resize back up uses the stored preference rather than saving a clamp.
  window.innerWidth = 1280; window.innerHeight = 814;
  reclampPanelPosition();
  assert.equal(panel.style.left, "789px");
  assert.equal(panel.style.top, "317px");
  // A newer position received from another tab while closed is applied only on display.
  panel.hidden = true; panel.offsetWidth = panel.offsetHeight = 0;
  restorePanelPosition({ left: 500, top: 400 });
  assert.equal(panel.style.left, "789px");
  panel.hidden = false; panel.offsetWidth = 440; panel.offsetHeight = 500;
  reclampPanelPosition();
  assert.equal(panel.style.left, "500px");
  assert.equal(panel.style.top, "314px");
  restorePanelPosition(null);
  assert.equal(panel.style.left, "");
  assert.equal(panel.style.right, "16px");
});
