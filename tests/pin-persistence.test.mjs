import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
function fixture(options = {}) {
  const initial = source.slice(source.indexOf("    let pinSaveTail"), source.indexOf('    const style = document.createElement("style");'));
  const handler = source.slice(source.indexOf("    function savePinned()"), source.indexOf("    function makeCard("));
  let persisted = [], calls = 0, release;
  const statuses = [];
  const context = {
    modules: [{id:"a"},{id:"b"},{id:"c"}], state: { pinned: [] },
    storage: {
      async set(key, value) {
        calls++;
        if (options.reject && calls === 1) throw Error("fixture rejection");
        if (options.delay && calls === 1) await new Promise(resolve => { release = resolve; });
        persisted = [...value];
      },
      async get() { return [...persisted]; }
    },
    renderCards() {}, setStatus(value) { statuses.push(value); },
    errorText: error => error.message, isInvalidExtensionContext: () => false,
    console: { warn() {} }
  };
  vm.runInNewContext(initial + handler + "\nglobalThis.pin = { togglePin, movePinned, settled: () => pinSaveTail, pending: () => pinSavePending };", context);
  return { context, pin: context.pin, persisted: () => [...persisted], calls: () => calls, statuses,
    release: () => release(), ui: () => [...context.state.pinned] };
}

test("failed pin write restores persisted UI and shows an explicit status; retry can succeed", async () => {
  const f = fixture({reject:true});
  f.pin.togglePin("a");
  await f.pin.settled();
  assert.deepEqual(f.persisted(), []);
  assert.deepEqual(f.ui(), []);
  assert.match(f.statuses.at(-1), /kaydedilemedi/);
  assert.equal(f.pin.pending(), 0);
  f.pin.togglePin("a");
  await f.pin.settled();
  assert.deepEqual(f.persisted(), ["a"]);
  assert.deepEqual(f.ui(), ["a"]);
  assert.match(f.statuses.at(-1), /kaydedildi/);
});

test("rapid pin and reorder clicks serialize delayed writes and retain latest intent", async () => {
  const f = fixture({delay:true});
  f.pin.togglePin("a");
  f.pin.togglePin("b");
  f.pin.movePinned("b",-1);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.calls(), 1);
  assert.deepEqual(f.ui(), ["b","a"]);
  f.release();
  await f.pin.settled();
  assert.equal(f.calls(), 3);
  assert.deepEqual(f.persisted(), ["b","a"]);
  assert.deepEqual(f.ui(), ["b","a"]);
  assert.equal(f.pin.pending(), 0);
});
