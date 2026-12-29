import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const SPONSOR = "identity.sponsorBlock.localUserId";
const DEARROW = "identity.deArrow.localUserId";
const PUBLIC = "identity.sponsorBlock.publicUserId";
const tick = () => new Promise(resolve => setImmediate(resolve));

async function harness(initial = {}) {
  const state = { ...initial }, listeners = [];
  let handler, generation = 0, writes = 0, failNext = false;
  const area = {
    async get(key) {
      if (Array.isArray(key)) return Object.fromEntries(key.map(k => [k, state[k]]));
      return { [key]: state[key] };
    },
    async set(values) {
      if (failNext) { failNext = false; throw new Error("fixture storage failure"); }
      const changes = {};
      for (const [key, value] of Object.entries(values)) {
        changes[key] = { oldValue: state[key], newValue: value };
        state[key] = value;
      }
      if (SPONSOR in values || DEARROW in values) writes++;
      setImmediate(() => listeners.forEach(fn => fn(changes, "local")));
    }
  };
  const storage = {
    get: async (key, fallback) => (await area.get(key))[key] ?? fallback,
    set: (key, value) => area.set({ [key]: value })
  };
  const storageApi = { local: area, onChanged: { addListener: fn => listeners.push(fn) } };
  const crypto = {
    getRandomValues(values) { values.fill(++generation); return values; },
    subtle: { async digest() { return new Uint8Array(32).buffer; } }
  };
  const background = {
    crypto, TextEncoder, console,
    chrome: {
      storage: storageApi, action: {}, tabs: { async query() { return []; } },
      runtime: { getURL: value => value, onMessage: { addListener(fn) { handler = fn; } } },
      declarativeNetRequest: { async updateDynamicRules() {} }
    }
  };
  vm.runInNewContext(await read("src/background.js"), background);
  function send(message, url) {
    return new Promise((resolve, reject) => {
      if (handler(message, { url }, resolve) !== true) reject(new Error("No response listener"));
    });
  }
  const source = await read("src/shared/service-identity.js");
  function tab(url = "https://www.youtube.com/watch?v=fixture") {
    const context = {
      YTMH: {}, crypto,
      chrome: { storage: storageApi, runtime: { sendMessage: message => send(message, url) } }
    };
    vm.runInNewContext(source, context);
    return context.YTMH.serviceIdentity;
  }
  return { state, area, storage, send, tab, writes: () => writes,
    failNext: () => { failNext = true; } };
}

test("Concurrent desktop and mobile cold tabs persist one identity per service", async () => {
  const h = await harness();
  const a = h.tab(), b = h.tab("https://m.youtube.com/");
  const [aId, bId, cId, dId] = await Promise.all([
    a.getLocal(h.storage, "sponsorBlock"), b.getLocal(h.storage, "sponsorBlock"),
    a.getLocal(h.storage, "deArrow"), b.getLocal(h.storage, "deArrow")
  ]);
  assert.equal(aId, bId);
  assert.equal(cId, dId);
  assert.notEqual(aId, cId);
  assert.match(aId, /^[A-Za-z0-9]{36}$/);
  assert.equal(h.state[SPONSOR], aId);
  assert.equal(h.state[DEARROW], cId);
  assert.equal(h.writes(), 2);
  await tick();
  assert.equal(await h.tab().getLocal(h.storage, "sponsorBlock"), aId);
});

test("Existing, deliberately changed and subsequently imported identities are retained", async () => {
  const h = await harness({ [SPONSOR]: "A".repeat(36) });
  const a = h.tab(), b = h.tab();
  assert.equal(await a.getLocal(h.storage, "sponsorBlock"), "A".repeat(36));
  assert.equal(await b.getLocal(h.storage, "sponsorBlock"), "A".repeat(36));
  assert.equal(h.writes(), 0);
  assert.equal(await a.setLocal(h.storage, "sponsorBlock", "Z".repeat(36)), "0".repeat(64));
  await tick();
  assert.equal(await b.getLocal(h.storage, "sponsorBlock"), "Z".repeat(36));
  await h.area.set({ [SPONSOR]: "Q".repeat(36), [PUBLIC]: null }); // backup import
  await tick();
  assert.equal(await a.getLocal(h.storage, "sponsorBlock"), "Q".repeat(36));
  assert.equal(await h.tab().getLocal(h.storage, "sponsorBlock"), "Q".repeat(36));
  assert.equal(h.writes(), 2);
});

test("Invalid callers cannot read or overwrite identity; failed writes can retry", async () => {
  const h = await harness();
  const message = { type: "YTMH_SERVICE_IDENTITY_LOCAL", service: "sponsorBlock", operation: "get" };
  assert.equal((await h.send(message, "https://example.com/")).ok, false);
  assert.equal((await h.send({ ...message, service: "__proto__" }, "https://www.youtube.com/")).ok, false);
  assert.equal((await h.send({ ...message, operation: "set", localUserId: "invalid" }, "https://www.youtube.com/")).ok, false);
  assert.equal(h.writes(), 0);
  h.failNext();
  const a = h.tab();
  await assert.rejects(a.getLocal(h.storage, "sponsorBlock"), /fixture storage failure/);
  assert.match(await a.getLocal(h.storage, "sponsorBlock"), /^[A-Za-z0-9]{36}$/);
  assert.equal(h.writes(), 1);
});
