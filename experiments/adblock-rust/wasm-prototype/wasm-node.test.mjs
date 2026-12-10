import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { WasmEngine } = require("./pkg/ytmh_adblock_wasm_prototype.js");

async function fixture(name) {
  return readFile(path.resolve(root, "../fixtures", name), "utf8");
}

async function makeEngine(permissionBits = 0) {
  const [filters, smoke, resources] = await Promise.all([
    fixture("uassets-youtube.txt"),
    fixture("engine-smoke.txt"),
    readFile(path.resolve(root, "../resource-assembler/scriptlet-resources.json"), "utf8")
  ]);
  const lists = [
    { text: filters, permissionBits },
    { text: smoke, permissionBits: 0 }
  ];
  return new WasmEngine(JSON.stringify(lists), resources);
}

test("actual WASM runtime injects json-prune and rejects trusted scriptlet without permission", async () => {
  const engine = await makeEngine(0);
  const resources = JSON.parse(engine.url_cosmetic_resources(
    "https://www.youtube.com/watch?v=abcdefghijk"
  ));
  assert.match(resources.injected_script, /jsonPrune\(/);
  assert.doesNotMatch(resources.injected_script, /trustedEditInboundObject\(/);
});

test("actual WASM runtime injects trusted inbound-object only with explicit permission", async () => {
  const engine = await makeEngine(1);
  const resources = JSON.parse(engine.url_cosmetic_resources(
    "https://www.youtube.com/watch?v=abcdefghijk"
  ));
  assert.match(resources.injected_script, /jsonPrune\(/);
  assert.match(resources.injected_script, /trustedEditInboundObject\(/);
});

test("actual WASM runtime preserves narrow network matching", async () => {
  const engine = await makeEngine(0);
  assert.equal(engine.check(
    "https://www.youtube.com/pagead/ads?sample=1",
    "https://www.youtube.com/watch?v=abcdefghijk",
    "xmlhttprequest",
    "GET"
  ), true);
  assert.equal(engine.check(
    "https://rr.googlevideo.com/videoplayback?id=sample",
    "https://www.youtube.com/watch?v=abcdefghijk",
    "media",
    "GET"
  ), false);
});
