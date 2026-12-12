import test from "node:test";
import assert from "node:assert/strict";
import adblockRust from "adblock-rs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const readFixture = name => readFile(path.join(root, "fixtures", name), "utf8");

function createEngine() {
  const filterSet = new adblockRust.FilterSet(true);
  return Promise.all([
    readFixture("engine-smoke.txt"),
    readFixture("uassets-youtube.txt")
  ]).then(([smoke, uassets]) => {
    filterSet.addFilters(smoke);
    filterSet.addFilters(uassets);
    return new adblockRust.Engine(filterSet);
  });
}

test("adblock-rust blocks the isolated pagead smoke URL", async () => {
  const engine = await createEngine();
  assert.equal(
    engine.check(
      "https://www.youtube.com/pagead/ads?sample=1",
      "https://www.youtube.com/watch?v=abcdefghijk",
      "xmlhttprequest"
    ),
    true
  );
});

test("adblock-rust does not block an ordinary googlevideo media URL", async () => {
  const engine = await createEngine();
  assert.equal(
    engine.check(
      "https://rr.googlevideo.com/videoplayback?id=sample",
      "https://www.youtube.com/watch?v=abcdefghijk",
      "media"
    ),
    false
  );
});

test("cosmetic CSS selector is exposed for the matching YouTube page", async () => {
  const engine = await createEngine();
  const resources = engine.urlCosmeticResources(
    "https://www.youtube.com/watch?v=abcdefghijk"
  );
  assert.ok(Array.isArray(resources.hide_selectors));
  assert.ok(resources.hide_selectors.includes(".ytp-ad-module"));
});

test("selected upstream uAssets scriptlet rules are loaded as input but not claimed executable", async () => {
  const source = await readFixture("uassets-youtube.txt");
  const scriptletRules = source
    .split(/\r?\n/)
    .filter(line => line.includes("##+js("));

  assert.equal(scriptletRules.length, 17);
  for (const name of ["json-prune", "trusted-edit-inbound-object", "json-prune-fetch-response", "json-prune-xhr-response", "trusted-rpfr", "trusted-prevent-dom-bypass"]) {
    assert.ok(scriptletRules.some(line => line.includes("##+js(" + name + ",")), name);
  }
  assert.ok(scriptletRules.every(line => /##\+js\(/.test(line)));

  // Parsing a +js filter is not proof that its uBO scriptlet implementation
  // and required resources are present. Those need a separate runtime test.
  const engine = await createEngine();
  const resources = engine.urlCosmeticResources(
    "https://www.youtube.com/watch?v=abcdefghijk"
  );
  assert.equal(typeof resources.injected_script, "string");
  assert.equal(
    resources.injected_script,
    "",
    "without the uBO resource bundle, parsing +js rules must not be mistaken for executable scriptlets"
  );
});
