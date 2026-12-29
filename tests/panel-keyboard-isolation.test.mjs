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

test("reserved panel shortcut closes a focused closed-shadow panel without forwarding or leaking", async () => {
  const source = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const start = source.indexOf("  const isPanelShortcut =");
  const end = source.indexOf("  for (const type", start);
  assert.ok(start >= 0 && end > start);
  let toggles = 0, forwarded = 0;
  const context = { panel: { toggle() { toggles++; }, handleKeydown() { forwarded++; } } };
  runInNewContext(source.slice(start, end) + "\nglobalThis.isolate = isolatePanelKeyboard;", context);
  const host = { id: "ytmh-panel-host" };
  const make = overrides => {
    const state = { prevented: false, stopped: false };
    const event = {
      type: "keydown", isTrusted: true, target: host, composedPath: () => [host],
      code: "KeyY", ctrlKey: true, altKey: true, shiftKey: false, metaKey: false,
      repeat: false, isComposing: false, getModifierState: () => false,
      preventDefault() { state.prevented = true; }, stopImmediatePropagation() { state.stopped = true; },
      ...overrides
    };
    return { state, event };
  };
  const press = make({});
  context.isolate(press.event);
  assert.deepEqual(press.state, { prevented: true, stopped: true });
  assert.equal(toggles, 1);
  assert.equal(forwarded, 0);
  const repeat = make({ repeat: true });
  context.isolate(repeat.event);
  assert.deepEqual(repeat.state, { prevented: true, stopped: true });
  assert.equal(toggles, 1, "held shortcut must not toggle repeatedly");
  for (const variant of [{ code: "KeyA" }, { getModifierState: key => key === "AltGraph" }, { isComposing: true }, { shiftKey: true }]) {
    const other = make(variant);
    context.isolate(other.event);
    assert.deepEqual(other.state, { prevented: false, stopped: true });
  }
  assert.equal(forwarded, 4, "ordinary panel keys, AltGraph and composition reach the panel normally");
  assert.equal(toggles, 1);
  const outside = make({ target: { id: "website-input" }, composedPath: () => [] });
  context.isolate(outside.event);
  assert.deepEqual(outside.state, { prevented: false, stopped: false });
  assert.equal(toggles, 1, "outside shortcut remains handled by the document listener");
});


test("document shortcut leaves website editable controls and their descendants alone", async () => {
  const source = await readFile(new URL("../src/content/entry.js", import.meta.url), "utf8");
  const helperStart = source.indexOf("  const isPanelShortcut =");
  const helperEnd = source.indexOf("  // Register before YouTube", helperStart);
  const listenerStart = source.indexOf('    document.addEventListener("keydown", event => {', helperEnd);
  const listenerClose = "\n    }, true);";
  const listenerEnd = source.indexOf(listenerClose, listenerStart) + listenerClose.length;
  assert.ok(listenerStart >= 0 && listenerEnd > listenerStart);
  let handler, toggles = 0;
  const context = {
    panel: { toggle() { toggles++; } },
    document: { addEventListener(type, listener) { assert.equal(type, "keydown"); handler = listener; } }
  };
  runInNewContext(source.slice(helperStart, helperEnd) + source.slice(listenerStart, listenerEnd), context);
  for (const [target, path] of [
    [{tagName:"INPUT"}, []],
    [{tagName:"TEXTAREA"}, []],
    [{tagName:"SELECT"}, []],
    [{tagName:"DIV",isContentEditable:true}, []],
    [{tagName:"SPAN"}, [{tagName:"DIV",isContentEditable:true}]],
    [{tagName:"CUSTOM-INPUT"}, [{tagName:"INPUT"}]]
  ]) {
    let canceled = false;
    handler({target, composedPath:()=>path, ctrlKey:true,altKey:true,code:"KeyY",
      preventDefault(){canceled=true},stopPropagation(){}});
    assert.equal(canceled,false);
  }
  assert.equal(toggles,0);
  let canceled=false;
  handler({target:{tagName:"BUTTON"},composedPath:()=>[],ctrlKey:true,altKey:true,code:"KeyY",
    preventDefault(){canceled=true},stopPropagation(){}});
  assert.equal(canceled,true);
  assert.equal(toggles,1);
});
