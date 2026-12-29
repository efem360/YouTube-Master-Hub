import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/tabbed-watch-layout.js", import.meta.url), "utf8");

test("tabbed layout retains a moved nested description when the original wrapper holds its placeholder", () => {
  const placeholder = {}, wrapper = { contains: node => node === placeholder };
  const current = { contains: () => false };
  const secondary = { contains: () => false };
  const scope = { container: current };
  const helper = source.slice(source.indexOf("    function isExternalCandidate("), source.indexOf("    function sync()"));
  vm.runInNewContext(helper + "\nthis.candidate=isExternalCandidate;", scope);
  assert.equal(scope.candidate(wrapper, { placeholder }, "description", secondary), false);
  const replacement = { contains: () => false };
  assert.equal(scope.candidate(replacement, { placeholder }, "description", secondary), true);
  assert.equal(scope.candidate(replacement, { placeholder }, "related", secondary), false);
});

test("tabbed layout repositions its container and restores recommendations to the old column", () => {
  const oldParent = {};
  const container = { parentNode: oldParent };
  const steps = [];
  const nextParent = { firstChild: {}, insertBefore(node) { steps.push("move"); node.parentNode = this; } };
  const scope = { container, restore(name) { steps.push("restore " + name); } };
  const helper = source.slice(source.indexOf("    function build("), source.indexOf("    function move("));
  vm.runInNewContext(helper + "\nthis.reparent=build;", scope);
  scope.reparent(nextParent);
  scope.reparent(nextParent);
  assert.deepEqual(steps, ["restore related", "move"]);
  assert.equal(container.parentNode, nextParent);
});

test("tabbed active preference updates the current UI on an external load, without writing it back", async () => {
  const switched = [];
  const scope = { order: "", DEFAULT_ORDER: "description-comments-related", storage: { get: async () => "related" },
    activeTab: "comments", info: { comments: {}, related: {} }, enabled: true,
    switchTab: (name, persist) => switched.push([name, persist]) };
  const helper = source.slice(source.indexOf("    async function loadSettings("), source.indexOf("    async function setSetting("));
  vm.runInNewContext(helper + "\nthis.load=loadSettings;", scope);
  await scope.load();
  assert.deepEqual(switched, [["related", false]]);
});

test("tabbed stop restores current native replacement rather than resurrecting a retired moved node",()=>{
  const retired={id:"retired"},latest={id:"related",matches:s=>s.includes("#related")};
  const panel={children:[latest],contains:()=>false};
  const container={querySelector:()=>panel};
  const inserted=[];let removed=false;
  const placeholder={parentNode:{insertBefore(n,p){inserted.push([n,p])}},remove(){removed=true}};
  const moved=new Map([["related",{element:retired,placeholder}]]);
  const scope={container,moved};
  const code=source.slice(source.indexOf("    const ownedSelectors="),source.indexOf("    function restoreAll()"));
  vm.runInNewContext(code+"\nthis.restore=restore;",scope);
  scope.restore("related");assert.equal(inserted[0][0],latest);assert.equal(removed,true);assert.equal(moved.size,0);
  // Removal with no replacement must not bring back the stale renderer.
  panel.children=[];removed=false;moved.set("related",{element:retired,placeholder});
  scope.restore("related");assert.equal(inserted.length,1);assert.equal(removed,true);
});
