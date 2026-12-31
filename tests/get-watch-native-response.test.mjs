import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/page/youtube-ad-response-filter.js", import.meta.url), "utf8");
const target = "https://www.youtube.com/youtubei/v1/get_watch?prettyPrint=false";
const fixture = [
  { playerResponse: {
    playerAds: [{ synthetic: true }],
    adPlacements: [{ adPlacementRenderer: { config: { offset: "73079" } } }],
    adSlots: [{ adSlotRenderer: { slotType: "SLOT_TYPE_PLAYER_BYTES" } }],
    videoDetails: { title: "Keep this video", videoId: "abcdefghijk" }
  } },
  { responseContext: { responseId: "fixture" } }
];
const raw = JSON.stringify(fixture);

function setup({ config = { enabled: true, videoAds: true, shortsAds: false }, makeResponse = () => new Response(raw, {
  headers: { "content-type": "application/json; charset=UTF-8" }
}) } = {}) {
  const listeners = new Map();
  let lastResponse;
  const originalFetch = async () => (lastResponse = makeResponse());
  const fakeWindow = {
    location: { href: "https://www.youtube.com/watch?v=abcdefghijk", origin: "https://www.youtube.com" },
    localStorage: { getItem: () => config === null ? null : JSON.stringify(config) },
    fetch: originalFetch,
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener(type, callback) { if (listeners.get(type) === callback) listeners.delete(type); },
    postMessage() {}
  };
  fakeWindow.window = fakeWindow;
  vm.runInNewContext(source, {
    window: fakeWindow, location: fakeWindow.location,
    document: { addEventListener() {}, removeEventListener() {} },
    URL, Object, Set, WeakMap, WeakSet, Reflect, JSON, Promise, Array, String, Number,
    Response, Headers, TextDecoder, TextEncoder, setTimeout, clearTimeout
  });
  function configure(next) {
    listeners.get("message")({
      source: fakeWindow, origin: fakeWindow.location.origin,
      data: { __ytmhAdResponseFilter: true, ...next }
    });
  }
  return { fakeWindow, originalFetch, configure, last: () => lastResponse };
}
async function viaStream(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let body = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

test("explicitly enabled native get_watch body, arrayBuffer and clone agree with existing JSON reader", async () => {
  const { fakeWindow } = setup();
  const expected = await (await fakeWindow.fetch(target)).json();
  assert.equal(expected[0].playerResponse.videoDetails.title, "Keep this video");
  assert.equal(expected[1].responseContext.responseId, "fixture");
  assert.equal(Object.hasOwn(expected[0].playerResponse, "adPlacements"), false);
  assert.equal(Object.hasOwn(expected[0].playerResponse, "adSlots"), false);
  const stream = await viaStream(await fakeWindow.fetch(target));
  assert.deepEqual(stream, expected, "native Response.body must match json()");
  const response = await fakeWindow.fetch(target);
  assert.deepEqual(JSON.parse(new TextDecoder().decode(await response.arrayBuffer())), expected);
  const clone = (await fakeWindow.fetch(target)).clone();
  assert.deepEqual(JSON.parse(new TextDecoder().decode(await clone.arrayBuffer())), expected);
});

test("no bootstrap preference, explicit off, non-target and disabled video filter preserve native response identity", async () => {
  for (const config of [null, { enabled: false, videoAds: true }, { enabled: true, videoAds: false, shortsAds: true }]) {
    const h = setup({ config });
    const response = await h.fakeWindow.fetch(target);
    assert.equal(response, h.last());
    assert.deepEqual(await viaStream(response), fixture);
  }
  const h = setup();
  const response = await h.fakeWindow.fetch("https://www.youtube.com/youtubei/v1/browse");
  assert.equal(response, h.last());
  assert.deepEqual(await viaStream(response), fixture);
  h.configure({ enabled: false });
  assert.equal(h.fakeWindow.fetch, h.originalFetch);
});

test("changed native response preserves status and metadata on clones and removes stale representation headers", async () => {
  const headers = { "content-type": "application/json; charset=UTF-8", "content-length": String(raw.length),
    "content-encoding": "gzip", "digest": "old", "etag": "old", "x-fixture": "keep" };
  const h = setup({ makeResponse() {
    const response = new Response(raw, { status: 200, statusText: "Fixture OK", headers });
    Object.defineProperties(response, {
      url: { value: target }, redirected: { value: true }, type: { value: "basic" }
    });
    return response;
  } });
  const result = await h.fakeWindow.fetch(target);
  assert.notEqual(result, h.last());
  assert.equal(result.status, 200);
  assert.equal(result.statusText, "Fixture OK");
  assert.equal(result.ok, true);
  assert.equal(result.bodyUsed, false);
  assert.equal(result.headers.get("x-fixture"), "keep");
  for (const name of ["content-length", "content-encoding", "digest", "etag"]) assert.equal(result.headers.get(name), null);
  for (const response of [result, result.clone(), result.clone().clone()]) {
    assert.equal(response.url, target);
    assert.equal(response.redirected, true);
    assert.equal(response.type, "basic");
    assert.equal(Object.hasOwn((await viaStream(response))[0].playerResponse, "adSlots"), false);
  }
});

test("unchanged JSON, malformed JSON, non-JSON and declared oversized data preserve original native body", async () => {
  for (const [body, headers] of [
    ['{"untouched":true}', { "content-type": "application/json" }],
    ['{"adSlots":', { "content-type": "application/json" }],
    [raw, { "content-type": "text/plain" }],
    [raw, { "content-type": "application/json", "content-length": "8000001" }],
    [raw, { "content-type": "application/json", "content-range": "bytes 0-10/12" }]
  ]) {
    const h = setup({ makeResponse: () => new Response(body, { headers }) });
    const result = await h.fakeWindow.fetch(target);
    assert.equal(result, h.last());
    assert.equal(new TextDecoder().decode(await result.arrayBuffer()), body);
  }
});

test("actual byte bound preserves unknown-length original stream instead of replacing it", async () => {
  const huge = "a".repeat(8_000_001);
  const h = setup({ makeResponse: () => new Response(huge, { headers: { "content-type": "application/json" } }) });
  const result = await h.fakeWindow.fetch(target);
  assert.equal(result, h.last());
  assert.equal((await result.arrayBuffer()).byteLength, huge.length);
});

test("slow body returns original promptly after bounded read; original remains available", async () => {
  let nativeController;
  const h = setup({ makeResponse: () => new Response(new ReadableStream({
    start(controller) { nativeController = controller; }
  }), { headers: { "content-type": "application/json" } }) });
  const started = Date.now();
  const result = await h.fakeWindow.fetch(target);
  assert.equal(result, h.last());
  assert.ok(Date.now() - started < 2500, "bounded timeout should release the fetch promise");
  nativeController.enqueue(new TextEncoder().encode(raw)); nativeController.close();
  assert.equal(new TextDecoder().decode(await result.arrayBuffer()), raw);
});

test("disable then re-enable while native body is pending cannot publish a retired transformation", async () => {
  let controller;
  const h = setup({ makeResponse: () => new Response(new ReadableStream({ start(c) { controller = c; } }), {
    headers: { "content-type": "application/json" }
  }) });
  const fetching = h.fakeWindow.fetch(target);
  await new Promise(resolve => setTimeout(resolve, 10));
  h.configure({ enabled: false });
  h.configure({ enabled: true, videoAds: true, shortsAds: false });
  controller.enqueue(new TextEncoder().encode(raw)); controller.close();
  const result = await fetching;
  assert.equal(result, h.last());
  assert.equal(new TextDecoder().decode(await result.arrayBuffer()), raw);
});
