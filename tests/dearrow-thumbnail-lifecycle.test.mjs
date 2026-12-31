import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const helperSource = source.slice(source.indexOf("    function restoreOriginalThumbnail("), source.indexOf("    function addOriginalToggle("));

function fixture({autoLoad = true} = {}) {
  const listeners = new Map(), writes = [], revoked = [], requests = [];
  const image = {
    isConnected: true, naturalWidth: 160, naturalHeight: 90, dataset: {},
    attributes: {src:"native"},
    getAttribute(key) { return this.attributes[key] ?? null; },
    setAttribute(key,value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; },
    set src(value) {
      this.attributes.src = value; writes.push(value);
      if (autoLoad) queueMicrotask(() => this.fire("load"));
    },
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(listener);
    },
    removeEventListener(type, listener) { listeners.get(type)?.delete(listener); },
    fire(type) { for (const callback of [...listeners.get(type) || []]) callback(); },
  };
  const card = {isConnected:true, id:"aaaaaaaaaaa"};
  const record = {card, forcedId:"", videoId:card.id, originalImage:"native", originalImageAttribute:"native", originalSrcset:"",
    customImage:"https://example.invalid/?time=3", customObjectUrl:"", pendingObjectUrl:"",
    thumbnailRequestId:0, originalShown:false, randomFallback:false, customUnavailable:false};
  const item = {record, imageElement:image};
  const trackedByCard = new Map([[card,item]]);
  const runtime = {sendMessage(message) { return new Promise(resolve => requests.push({message,resolve})); }};
  let urls = 0;
  const URLMock = class extends URL {
    static createObjectURL() { return "blob:fixture/" + ++urls; }
    static revokeObjectURL(url) { revoked.push(url); }
  };
  const context = vm.createContext({enabled:true, trackedByCard, URL:URLMock,
    getVideoIdFromHref:()=>card.id, getCardVideoId:target=>target.id,
    location:{href:"https://example.invalid/watch?v=aaaaaaaaaaa"},
    getRuntime:()=>runtime, AbortController, Blob, Uint8Array, atob, console,
    setTimeout, clearTimeout});
  vm.runInContext(helperSource + "\nthis.api={setCommunityThumbnail,restoreOriginalThumbnail};", context);
  const respond = () => requests.at(-1).resolve({
    ok:true, status:200, contentType:"image/png", timestamp:3, base64:"AA==",
  });
  return {image, card, record, context, item, listeners, requests, writes, revoked,
    start:()=>context.api.setCommunityThumbnail(image,record),
    restore:()=>context.api.restoreOriginalThumbnail(image,record),
    respond};
}

for (const scenario of ["stop", "original view", "recycled card", "replaced image"]) {
  test(`DeArrow ignores delayed thumbnail response after ${scenario}`, async () => {
    const f=fixture();const pending=f.start();
    assert.equal(f.requests.length,1);
    if(scenario==="stop"){f.context.enabled=false;f.restore();}
    if(scenario==="original view"){f.record.originalShown=true;f.restore();}
    if(scenario==="recycled card"){f.card.id="bbbbbbbbbbb";f.image.setAttribute("src","native B");}
    if(scenario==="replaced image"){f.item.imageElement={};}
    f.respond();await pending;
    assert.deepEqual(f.writes,[]);
    assert.equal(f.image.getAttribute("src"),scenario==="recycled card"?"native B":"native");
    assert.equal(f.record.thumbnailLoading,false);
  });
}

test("DeArrow cancels pending decode, releases listeners and restores a pending object URL", async () => {
  const f=fixture({autoLoad:false});const pending=f.start();f.respond();
  await new Promise(resolve=>setImmediate(resolve));
  const object=f.record.pendingObjectUrl;
  assert.match(object,/^blob:/);
  assert.equal(f.image.getAttribute("src"),object);
  f.context.enabled=false;f.restore();
  await pending;
  assert.equal(f.image.getAttribute("src"),"native");
  assert.equal(f.record.pendingObjectUrl,"");
  assert.ok(f.revoked.includes(object));
  assert.equal([...f.listeners.values()].reduce((n,set)=>n+set.size,0),0);
});

test("DeArrow valid current thumbnail decodes and is restored on stop", async () => {
  const f=fixture();const pending=f.start();f.respond();await pending;
  assert.match(f.record.customObjectUrl,/^blob:/);
  assert.equal(f.record.pendingObjectUrl,"");
  assert.equal(f.image.getAttribute("src"),f.record.customObjectUrl);
  f.context.enabled=false;f.restore();
  assert.equal(f.image.getAttribute("src"),"native");
  assert.equal(f.record.customObjectUrl,"");
  assert.equal([...f.listeners.values()].reduce((n,set)=>n+set.size,0),0);
});
