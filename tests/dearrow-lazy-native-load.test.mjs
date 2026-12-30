import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");

test("DeArrow captures a newly loaded native image only for its own unprocessed thumbnail and detaches the listener on root replacement and stop", () => {
  function makeRoot() {
    return {
      listeners: new Set(),
      addEventListener(type, fn, capture) { assert.equal(type,"load"); assert.equal(capture,true); this.listeners.add(fn); },
      removeEventListener(type, fn, capture) { assert.equal(type,"load"); assert.equal(capture,true); this.listeners.delete(fn); },
      emit(target) { for (const listener of this.listeners) listener({ target }); }
    };
  }
  const old = makeRoot(), next = makeRoot();
  let root = old;
  const card = {};
  const native = {tagName:"IMG",isConnected:true,currentSrc:"https://fixture.invalid/native",dataset:{},closest:()=>card};
  const active = native;
  const calls = [];
  let queueClears = 0;
  const context = {
    enabled: true, replaceThumbnails: true, observer:null, observedRoot:null, boundaryObserver:null, observedAncestors:[], CARD_SELECTOR:"card",
    document:{querySelector:()=>root, removeEventListener(){}},
    MutationObserver:class { observe(){} disconnect(){} },
    findCardImage:owner=>owner===card?active:null, cleanupRemovedCards(){}, tracked:new Set(),
    scheduleNodes:nodes=>calls.push(nodes[0]),
    navigationHandler:null,activeRoute:"",clearQueuedRequests(){},pending:new Map(),sponsorSegmentPending:new Map(),frame:null,pendingRoots:new Set(),
    restoreAll(){},thumbnailRequestQueue:{clear(){queueClears++;}},removeSubmissionControls(){}
  };
  vm.runInNewContext(source.slice(source.indexOf("    function onNativeThumbnailLoad("),source.indexOf("    function restoreOwnedTitle("))+
    source.slice(source.indexOf("    function stop()"),source.indexOf("    return {\n      id: \"dearrow\""))+
    "\nthis.api={attachObserver,stop};",context);
  context.api.attachObserver();
  native.currentSrc="";old.emit(native);assert.equal(calls.length,0);
  native.currentSrc="https://fixture.invalid/native";old.emit(native);assert.deepEqual(calls,[card]);
  native.dataset.ytmhDeArrowApplied="abcdefghijk";old.emit(native);assert.equal(calls.length,1,"owned community/restored image load cannot reschedule itself");
  delete native.dataset.ytmhDeArrowApplied;
  old.emit({...native});assert.equal(calls.length,1,"foreign or blurred image ignored");
  context.replaceThumbnails=false;old.emit(native);assert.equal(calls.length,1);
  context.replaceThumbnails=true;
  root=next;context.api.attachObserver();
  assert.equal(old.listeners.size,0);
  old.emit(native);next.emit(native);assert.equal(calls.length,2);
  context.api.stop();
  assert.equal(queueClears,1);
  assert.equal(next.listeners.size,0);
  next.emit(native);assert.equal(calls.length,2);
});
