import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const src=await readFile(new URL('../src/modules/dearrow.js',import.meta.url),'utf8');
const id='aaaaaaaaaaa';
function image(source,srcset='') {
  const attributes={src:source,...(srcset?{srcset}:{})};
  return {attributes,dataset:{ytmhDeArrowApplied:id,ytmhDeArrowOriginal:'native',ytmhDeArrowRequest:'request'},get src(){return attributes.src},getAttribute:k=>attributes[k]??null,setAttribute:(k,v)=>attributes[k]=v,removeAttribute:k=>delete attributes[k]};
}
function fixture({source='blob:decoded',currentSource=source,currentSrcset='',pending=false}={}) {
  const retired=image(source),current=image(currentSource,currentSrcset),card={id,current};
  const record={videoId:id,forcedId:'',originalImage:'native',originalImageAttribute:'native',originalSrcset:'native-responsive 2x',customImage:'https://example.invalid/?time=3',customObjectUrl:pending?'':'blob:decoded',pendingObjectUrl:pending?'blob:pending':'',thumbnailController:new AbortController(),fallbackImageUrl:'',fallbackDecoded:false};
  const item={card,record,imageElement:retired},revoked=[];
  const context={getCardVideoId:c=>c.id,findCardImage:c=>c.current,URL:{revokeObjectURL:u=>revoked.push(u)}};
  vm.runInNewContext(src.slice(src.indexOf('    function restoreOriginalThumbnail('),src.indexOf('    function thumbnailIsCurrent('))+src.slice(src.indexOf('    function reconcileCopiedCardThumbnail('),src.indexOf('    function addOriginalToggle('))+'\nthis.api={reconcileCopiedCardThumbnail,restoreOriginalThumbnail,clearThumbnailMarkers};',context);
  return {item,retired,current,record,card,revoked,api:context.api};
}
test('same-video copied decoded cover transfers ownership and keeps one decoded cache for physical toggles',()=>{
  const f=fixture(),controller=f.record.thumbnailController;
  assert.equal(f.api.reconcileCopiedCardThumbnail(f.item),true);assert.equal(f.item.imageElement,f.current);
  assert.equal(f.retired.src,'native');assert.equal(f.retired.attributes.srcset,'native-responsive 2x');assert.deepEqual(f.retired.dataset,{});
  assert.equal(f.current.src,'blob:decoded');assert.equal(f.record.customObjectUrl,'blob:decoded');assert.deepEqual(f.revoked,[]);assert.equal(controller.signal.aborted,true);
  f.api.restoreOriginalThumbnail(f.current,f.record,true);assert.equal(f.current.src,'native');assert.equal(f.current.attributes.srcset,'native-responsive 2x');assert.deepEqual(f.revoked,[]);
  f.api.restoreOriginalThumbnail(f.current,f.record);f.api.clearThumbnailMarkers(f.current);assert.deepEqual(f.revoked,['blob:decoded']);assert.deepEqual(f.current.dataset,{});
});
test('copied marker with fresh native source and responsive hydration records the current image, not retired native or blob',()=>{
  const f=fixture({currentSource:'fresh-native',currentSrcset:'fresh-responsive 2x'});
  assert.equal(f.api.reconcileCopiedCardThumbnail(f.item),true);assert.equal(f.retired.src,'native');assert.equal(f.retired.attributes.srcset,'native-responsive 2x');
  assert.equal(f.record.originalImage,'fresh-native');assert.equal(f.record.originalSrcset,'fresh-responsive 2x');assert.equal(f.current.src,'fresh-native');
  f.api.restoreOriginalThumbnail(f.current,f.record);assert.equal(f.current.src,'fresh-native');assert.equal(f.current.attributes.srcset,'fresh-responsive 2x');
});
test('copied but undecoded blob is restored before reuse and another video or unmarked image is not adopted',()=>{
  const f=fixture({source:'blob:pending',pending:true});
  assert.equal(f.api.reconcileCopiedCardThumbnail(f.item),true);assert.equal(f.current.src,'native');assert.deepEqual(f.revoked,['blob:pending']);
  const other=fixture();other.card.id='bbbbbbbbbbb';assert.equal(other.api.reconcileCopiedCardThumbnail(other.item),false);assert.equal(other.item.imageElement,other.retired);assert.deepEqual(other.revoked,[]);
  other.card.id=id;delete other.current.dataset.ytmhDeArrowApplied;assert.equal(other.api.reconcileCopiedCardThumbnail(other.item),false);
});
