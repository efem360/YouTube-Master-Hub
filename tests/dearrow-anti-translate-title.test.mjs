import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const de=await readFile(new URL('../src/modules/dearrow.js',import.meta.url),'utf8');
const anti=await readFile(new URL('../src/modules/anti-translate.js',import.meta.url),'utf8');
function fixture(){
  const native={textContent:'Native translated'},attrs=new Map(), element={
    childNodes:[native],isConnected:true,get textContent(){return this.childNodes.map(x=>x.textContent).join('')},
    set textContent(value){this.childNodes=[{textContent:value}]},
    replaceChildren(...nodes){this.childNodes=nodes},setAttribute(k,v){attrs.set(k,v)},getAttribute(k){return attrs.get(k)},
    removeAttribute(k){attrs.delete(k)}
  };
  const context={YTMH:{},originalMarkup:new Map(),videoId:()=> 'aaaaaaaaaaa',applying:false};
  vm.runInNewContext(de.slice(de.indexOf('  const watchTitleLayers'),de.indexOf('  const MESSAGE'))+
    anti.slice(anti.indexOf('    function ownsTextChildren('),anti.indexOf('    function applyThumbnail('))+
    anti.slice(anti.indexOf('    function restoreText('),anti.indexOf('    function restoreChapters('))+
    '\nthis.createLayer=createWatchTitleLayer;this.apply=applyText;this.restore=restoreText;',context);
  const layer=()=>context.createLayer(element,'Community');
  return{native,element,layer,apply:()=>context.apply(element,'Original','title'),restore:()=>context.restore('title')};
}
test('Anti-Translate leaves an owned community title intact and restores its native children underneath it',()=>{
  const f=fixture();f.apply();const original=f.element.childNodes[0];const layer=f.layer();layer.show(false);
  const community=f.element.childNodes[0];f.apply();assert.equal(f.element.childNodes[0],community);
  f.restore();assert.equal(f.element.childNodes[0],community);layer.show(true);
  assert.equal(f.element.childNodes[0],f.native);assert.notEqual(f.element.childNodes[0],original);
});
test('DeArrow can release and reacquire the original title without losing native child identity in either module order',()=>{
  const f=fixture(),layer=f.layer();layer.show(false);f.apply();assert.equal(f.element.textContent,'Community');
  layer.show(true);assert.equal(f.element.childNodes[0],f.native);f.apply();
  const original=f.element.childNodes[0];layer.show(false);f.apply();layer.show(true);
  assert.equal(f.element.childNodes[0],original);f.restore();assert.equal(f.element.childNodes[0],f.native);
});
test('a hydrated title is not mistaken for the community layer even when its visible string is unchanged',()=>{
  const f=fixture();f.apply();const layer=f.layer();layer.show(false);
  const fresh={textContent:'Community'};f.element.replaceChildren(fresh);
  assert.equal(layer.owns(),false);layer.show(true);assert.equal(f.element.childNodes[0],fresh);
  f.restore();assert.equal(f.element.childNodes[0],fresh);
});

test("card title layer preserves exact native children without registering watch title ownership",()=>{
 const native={textContent:"Native"},element={childNodes:[native],get textContent(){return this.childNodes.map(x=>x.textContent).join("")},set textContent(value){this.childNodes=[{textContent:value}]},replaceChildren(...nodes){this.childNodes=nodes}};
 const context={YTMH:{}};
 vm.runInNewContext(de.slice(de.indexOf('  const watchTitleLayers'),de.indexOf('  const MESSAGE'))+'\nthis.createCardLayer=createTitleLayer;',context);
 const layer=context.createCardLayer(element,"Community");layer.show(false);assert.equal(element.textContent,"Community");assert.equal(context.YTMH.getDeArrowWatchTitleLayer(element),undefined);
 layer.show(true);assert.equal(element.childNodes[0],native);
 layer.show(false);const updated={textContent:"Community"};element.replaceChildren(updated);
 assert.equal(layer.owns(),false);layer.show(true);assert.equal(element.childNodes[0],updated);
 layer.show(false);layer.show(true);assert.equal(element.childNodes[0],updated);
});

test("same-video copied community title inherits cloned native children without stealing retired child identity",()=>{
 function node(text,kind="text"){return {textContent:text,kind,isEqualNode(other){return other?.textContent===text&&other.kind===kind},cloneNode(){return node(text,kind)}}}
 function element(children,dataset={}){return {childNodes:children,dataset,get textContent(){return this.childNodes.map(x=>x.textContent).join("")},set textContent(value){this.childNodes=[node(value)]},replaceChildren(...nodes){this.childNodes=nodes}}}
 const native=node("Native","strong"),old=element([native]),context={YTMH:{}};
 vm.runInNewContext(de.slice(de.indexOf('  const watchTitleLayers'),de.indexOf('  const MESSAGE'))+'\nthis.prepare=prepareTitleOwnership;this.createCard=createTitleLayer;',context);
 const layer=context.createCard(old,"Community");layer.show(false);const item={titleElement:old,record:{videoId:"aaaaaaaaaaa",originalShown:false,titleLayer:layer}};
 const copied=element(old.childNodes.map(x=>x.cloneNode(true)),{ytmhDeArrowApplied:"aaaaaaaaaaa"});const next=context.prepare(copied,"aaaaaaaaaaa","Community",item,"");
 layer.show(true);next.titleLayer.show(true);
 assert.equal(old.childNodes[0],native);assert.equal(copied.childNodes[0].kind,"strong");assert.equal(copied.textContent,"Native");assert.notEqual(copied.childNodes[0],native);
 const fresh=node("Community","em"),hydrated=element([fresh],{ytmhDeArrowApplied:"aaaaaaaaaaa"});layer.show(false);
 const adopted=context.prepare(hydrated,"aaaaaaaaaaa","Community",item,"");adopted.titleLayer.show(true);assert.equal(hydrated.childNodes[0],fresh);
 const activeCopy=element(old.childNodes.map(x=>x.cloneNode(true)),{ytmhDeArrowApplied:"aaaaaaaaaaa"});
 const restored=context.prepare(activeCopy,"aaaaaaaaaaa","Community",item,"",true);
 assert.equal(activeCopy.textContent,"Native");assert.equal(activeCopy.childNodes[0].kind,"strong");assert.equal(restored.titleLayer.owns(),false);
});
