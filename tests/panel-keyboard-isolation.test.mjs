import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

test("closed-shadow panel forwards keydown only inside its own shadow root", async () => {
  const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  const start = source.indexOf("      handleKeydown: event => {");
  const end = source.indexOf("      isVisible:", start);
  assert.ok(start >= 0 && end > start);
  const received = [];
  let cancelForwarded = false;
  const target = {dispatchEvent(event) {received.push(event); return !cancelForwarded;}};
  const context = {
    shadow: {activeElement: target},
    host: {},
    KeyboardEvent: class {constructor(type, options){this.type=type; Object.assign(this,options);}}
  };
  runInNewContext("globalThis.testPanel = {" + source.slice(start,end) + "};", context);
  context.testPanel.handleKeydown({key:"k", code:"KeyK", ctrlKey:true, shiftKey:true});
  assert.equal(received.length,1);
  assert.equal(received[0].type,"keydown");
  assert.equal(received[0].key,"k");
  assert.equal(received[0].code,"KeyK");
  assert.equal(received[0].ctrlKey,true);
  assert.equal(received[0].shiftKey,true);
  assert.equal(received[0].bubbles,true);
  assert.equal(received[0].cancelable,true);
  assert.equal(received[0].composed,false,"forwarded event must not escape to page listeners");
  cancelForwarded = true;
  let nativeCanceled = false;
  context.testPanel.handleKeydown({key:" ", code:"Space", preventDefault() {nativeCanceled=true;}});
  assert.equal(nativeCanceled,true,"a panel control canceling Space/Enter also cancels the original browser default");
  context.shadow.activeElement = null;
  context.testPanel.handleKeydown({key:"a"});
  assert.equal(received.length,2);
});

test("Firefox forced-composed KeyboardEvent uses a non-composed local Event instead", async () => {
  const source = await readFile(new URL("../src/content/panel.js", import.meta.url), "utf8");
  const start = source.indexOf("      handleKeydown: event => {");
  const end = source.indexOf("      isVisible:", start);
  const received = [];
  const target = { dispatchEvent(event) { received.push(event); return false; } };
  const context = {
    shadow: { activeElement: target }, host: {},
    // Firefox 162.0.2 returns true even when the constructor receives false.
    KeyboardEvent: class { constructor(type, opts) { this.type = type; Object.assign(this, opts); this.composed = true; } },
    Event: class { constructor(type, opts) { this.type = type; Object.assign(this, opts); } }
  };
  runInNewContext("globalThis.testPanel = {" + source.slice(start,end) + "};", context);
  let canceled = false;
  context.testPanel.handleKeydown({ key: " ", code: "Space", ctrlKey: true, preventDefault() { canceled = true; } });
  assert.equal(received.length, 1);
  assert.equal(received[0].composed, false);
  assert.equal(received[0].bubbles, true);
  assert.equal(received[0].cancelable, true);
  assert.equal(received[0].key, " ");
  assert.equal(received[0].code, "Space");
  assert.equal(received[0].ctrlKey, true);
  assert.equal(canceled, true);
});
