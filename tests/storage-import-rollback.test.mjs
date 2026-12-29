import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/shared/storage.js", import.meta.url), "utf8");
async function fixture(options = {}) {
  const values = { old: "old", keep: { value: 1 }, obsolete: ["saved"] };
  let removes = 0, sets = 0;
  const area = {
    async get() { return structuredClone(values); },
    async set(next) {
      sets++;
      if (options.failSet && sets === 1) throw new Error("write failed");
      Object.assign(values, structuredClone(next));
    },
    async remove(keys) {
      removes++;
      if (removes === 1) {
        options.onFirstRemove?.(values);
        throw new Error("remove failed");
      }
      if (options.failRollback) throw new Error("rollback failed");
      for (const key of keys) delete values[key];
    }
  };
  const context = { YTMH: {}, chrome: { storage: { local: area } }, console };
  vm.runInNewContext(source, context);
  return { storage: context.YTMH.storage, values, removes: () => removes };
}

test("failed obsolete-key deletion restores the original settings and removes imported-only keys", async () => {
  const f = await fixture();
  const before = structuredClone(f.values);
  await assert.rejects(f.storage.replaceAll({ keep: { value: 2 }, added: true }), /remove failed/);
  assert.deepEqual(f.values, before);
});

test("rollback preserves later concurrent changes and restores partially removed obsolete values", async () => {
  const f = await fixture({ onFirstRemove(values) {
    values.keep = { value: 3 };
    values.added = "later";
    values.concurrentOnly = true;
    delete values.obsolete;
  } });
  await assert.rejects(f.storage.replaceAll({ keep: { value: 2 }, added: true, temporary: "new" }), /remove failed/);
  assert.deepEqual(f.values, {
    old: "old", keep: { value: 3 }, added: "later", obsolete: ["saved"], concurrentOnly: true
  });
});

test("a failed initial write never attempts to remove existing settings", async () => {
  const f = await fixture({ failSet: true });
  const before = structuredClone(f.values);
  await assert.rejects(f.storage.replaceAll({ keep: { value: 2 }, added: true }), /write failed/);
  assert.deepEqual(f.values, before);
  assert.equal(f.removes(), 0);
});

test("an incomplete rollback is explicitly reported instead of implying restoration", async () => {
  const f = await fixture({ failRollback: true });
  await assert.rejects(f.storage.replaceAll({ keep: { value: 2 }, added: true }), /önceki ayarların tamamı geri alınamadı/);
  assert.deepEqual(f.values.keep, { value: 1 });
  assert.equal(f.values.added, true);
});
