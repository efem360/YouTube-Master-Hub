import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("backup export and import exclude transient toolbar, diagnostic and import-marker state", async () => {
  const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  const start = source.indexOf("  function portableBackupSettings(");
  const end = source.indexOf("  function createPanel(", start);
  assert.ok(start >= 0 && end > start);
  assert.match(source, /portableBackupSettings\(await storage\.getAll\(\)\)/);
  assert.match(source, /portableBackupSettings\(importedSettings\)/);
  const context = {};
  vm.runInNewContext(source.slice(start, end) + "\nglobalThis.strip = portableBackupSettings;", context);
  const retained = {
    "panel.active": true,
    "panel.position": { x: 1, y: 2 },
    "panel.pinnedModules": ["rainbow-theme"],
    "settings.apiKey": "synthetic-key",
    "identity.sponsorBlock.localUserId": "A".repeat(36),
    "module.rainbow-theme.enabled": true
  };
  const transient = {
    "panel.toggleRequest": { id: "old", tabToken: "fixture" },
    "diagnostics.syncProbe": { id: "old", startedAt: 1 },
    "diagnostics.syncAck.fixture": { id: "old", receivedAt: 2 },
    "panel.settingsSourceVersion": "old",
    "panel.importBadgePending": true,
    "panel.importBadgeOpened": true,
    "panel.importBadgeSource": "old",
    "panel.importBadgeRelease": "old"
  };
  const input = { ...retained, ...transient };
  const result = context.strip(input);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), retained);
  assert.deepEqual(input, { ...retained, ...transient });
});
