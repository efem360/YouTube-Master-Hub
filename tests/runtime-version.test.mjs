import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createContext, runInContext } from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("runtime version uses the same build version as the content entry and package", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const context = createContext({
    document: {readyState: "loading", addEventListener() {}},
    window: {addEventListener() {}},
    console
  });
  runInContext(await read("src/shared/runtime.js"), context);
  assert.equal(context.YTMH.version, undefined, "runtime must not advertise an independent stale version");
  runInContext(await read("src/content/entry.js"), context);
  assert.equal(context.YTMH.version, pkg.version);
});
