import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
const start = source.indexOf("  function summarizeSyncProbe(");
const end = source.indexOf("  function createPanel(", start);
assert.ok(start >= 0 && end > start);
const context = {};
vm.runInNewContext(source.slice(start, end) + "\nglobalThis.summarize = summarizeSyncProbe;", context);
const report = (all, id = "first", started = 100) => JSON.parse(JSON.stringify(context.summarize(all, id, started)));

test("a superseded or cleared probe produces unknown tab count and timing, not zero", () => {
  for (const all of [{}, {
    "diagnostics.syncProbe": {id:"second", startedAt:110},
    "diagnostics.syncAck.tabA": {id:"first",receivedAt:104},
    "diagnostics.syncAck.tabB": {id:"second",receivedAt:115}
  }]) {
    const result = report(all);
    assert.equal(result.status, "superseded");
    assert.equal(result.respondingYouTubeTabs, null);
    assert.equal(result.minMs, null);
    assert.equal(result.averageMs, null);
    assert.equal(result.maxMs, null);
    assert.match(result.note, /yeniden ölçün/);
  }
});

test("a current probe reports valid matching acknowledgements and end-to-end timing", () => {
  const result = report({
    "diagnostics.syncProbe": {id:"first",startedAt:100},
    "diagnostics.syncAck.tabA": {id:"first",receivedAt:104},
    "diagnostics.syncAck.tabB": {id:"first",receivedAt:110},
    "diagnostics.syncAck.tabC": {id:"old",receivedAt:200},
    "diagnostics.syncAck.tabD": {id:"first",receivedAt:99}
  });
  assert.equal(result.status, "available");
  assert.equal(result.respondingYouTubeTabs, 2);
  assert.equal(result.minMs, 4);
  assert.equal(result.averageMs, 7);
  assert.equal(result.maxMs, 10);
  assert.match(result.measurement, /uçtan uca/);
  assert.equal(report({"diagnostics.syncProbe":{id:"first",startedAt:100}}).respondingYouTubeTabs, 0);
});

test("the panel uses the protected report and clears stale copy label/report on new measurement", () => {
  assert.match(source, /crossTabSettingsSync: summarizeSyncProbe\(all, id, startedAt\)/);
  const click = source.slice(source.indexOf('diagnosticsButton.addEventListener("click"'), source.indexOf('diagnosticsCopyButton.addEventListener("click"'));
  assert.match(click, /diagnosticsCopyButton\.disabled = true;\s+diagnosticsCopyButton\.textContent = "Raporu kopyala";\s+lastDiagnosticsReport = "";/);
  assert.match(click, /finally[\s\S]*diagnosticsButton\.disabled = false/);
});
