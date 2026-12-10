import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import init, { WasmEngine } from "./pkg-web/ytmh_adblock_wasm_prototype.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const wasmBytes = new Uint8Array(await readFile(
  path.join(root, "pkg-web/ytmh_adblock_wasm_prototype_bg.wasm")
));
await init(wasmBytes);

async function fixture(name) {
  return readFile(path.resolve(root, "../fixtures", name), "utf8");
}

async function makeEngine(permissionBits = 0) {
  const [filters, smoke, resources] = await Promise.all([
    fixture("uassets-youtube.txt"),
    fixture("engine-smoke.txt"),
    readFile(path.resolve(root, "../resource-assembler/scriptlet-resources.json"), "utf8")
  ]);
  return new WasmEngine(JSON.stringify([
    { text: filters, permissionBits },
    { text: smoke, permissionBits: 0 }
  ]), resources);
}

test("web-target WASM injects untrusted json-prune and rejects trusted scriptlet", async () => {
  const engine = await makeEngine(0);
  const resources = JSON.parse(engine.url_cosmetic_resources(
    "https://www.youtube.com/watch?v=abcdefghijk"
  ));
  assert.match(resources.injected_script, /jsonPrune\(/);
  assert.doesNotMatch(resources.injected_script, /trustedEditInboundObject\(/);
});

test("web-target WASM requires explicit permission for trusted scriptlet", async () => {
  const engine = await makeEngine(1);
  const resources = JSON.parse(engine.url_cosmetic_resources(
    "https://www.youtube.com/watch?v=abcdefghijk"
  ));
  assert.match(resources.injected_script, /trustedEditInboundObject\(/);
});

test("web-target WASM preserves narrow network matching", async () => {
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
