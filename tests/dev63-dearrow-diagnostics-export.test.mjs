import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("DeArrow diagnostics can be reset and copied from its settings panel", async () => {
  const source = await read("src/modules/dearrow.js");
  const panel = await read("src/content/panel.js");

  assert.match(source, /key: "resetDiagnostics"[\s\S]*?actionKey: "resetDiagnostics"/);
  assert.match(source, /key: "copyDiagnostics"[\s\S]*?actionKey: "copyDiagnostics"/);
  assert.match(source, /globalThis\.YTMH\?\.DeArrowDiagnostics\?\.reset\(\)/);
  assert.match(source, /clipboard\.writeText\(JSON\.stringify\(report, null, 2\)\)/);
  assert.match(panel, /setting\.type === "info-action"/);
});
