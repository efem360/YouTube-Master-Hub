import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../src/modules/dearrow.js",import.meta.url),"utf8");
const toggleHelpers=source.slice(source.indexOf("    function placeOriginalToggle("),source.indexOf("    function queryOwned("));
const restoreHelper=source.slice(source.indexOf("    function restoreOwnedTitle("),source.indexOf("    function restoreCard("));

test("DeArrow relocates the existing title control to the replacement link without duplicate creation or repeated moves",()=>{
  const oldParent={id:"old"},newParent={id:"new"},button={isConnected:true,parentElement:oldParent,previousElementSibling:null};
  let moves=0;
  const link={isConnected:true,parentElement:newParent,insertAdjacentElement(position,node){
    assert.equal(position,"afterend");assert.equal(node,button);moves++;node.parentElement=newParent;node.previousElementSibling=link;node.isConnected=true;
  }};
  const item={record:{button,originalShown:true}};
  const context={document:{createElement(){throw Error("existing native control must be reused");}}};
  vm.runInNewContext(toggleHelpers+"\nthis.add=addOriginalToggle;",context);
  context.add(newParent,item,link);
  assert.equal(item.record.button,button);assert.equal(button.parentElement,newParent);assert.equal(button.previousElementSibling,link);assert.equal(moves,1);
  context.add(newParent,item,link);assert.equal(moves,1,"already adjacent control must not trigger another DOM mutation");
  button.isConnected=false;button.parentElement=null;context.add(newParent,item,link);
  assert.equal(moves,2);assert.equal(item.record.originalShown,true);
});

test("DeArrow restores a replaced title node without overwriting an independent native update",()=>{
  const context={};vm.runInNewContext(restoreHelper+"\nthis.restore=restoreOwnedTitle;",context);
  const record={originalTitle:"native first",customTitle:"community"};
  const detached={isConnected:false,textContent:"community",dataset:{ytmhDeArrowApplied:"aaaaaaaaaaa",ytmhDeArrowOriginal:"native first"}};
  context.restore(detached,record);assert.equal(detached.textContent,"native first");assert.deepEqual(detached.dataset,{});
  const changed={isConnected:true,textContent:"new native",dataset:{ytmhDeArrowApplied:"aaaaaaaaaaa",ytmhDeArrowOriginal:"native first"}};
  context.restore(changed,record);assert.equal(changed.textContent,"new native");assert.deepEqual(changed.dataset,{});
});
