import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../src/modules/dearrow.js',import.meta.url),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture({fallback='random',replaceThumbnails=true,branding=()=>({titles:[],thumbnails:[],randomTime:.5,videoDuration:null})}={}){
 const cards=[],requests=[],frames=[],errors=[],thumbnailCalls=[],segmentCalls=[],tracked=new Set(),trackedByCard=new WeakMap(),cardRequests=new WeakMap();let observerCallback;
 const root={listeners:new Set(),parentNode:null,addEventListener(_t,fn){this.listeners.add(fn);},removeEventListener(_t,fn){this.listeners.delete(fn);},closest(){return null;}};
 const body={};
 const document={body,querySelector:s=>s==='ytd-app'?root:null,querySelectorAll:s=>s==='fixture-card'?cards:[],createElement(tag){assert.equal(tag,'button');return {style:{},attrs:{},listeners:new Map(),setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.listeners.set(k,fn);},click(){this.listeners.get('click')?.({preventDefault(){},stopPropagation(){}});},remove(){this.parentElement=null;}};}};
 const context={YTMH:{},Node:{ELEMENT_NODE:1},enabled:true,replaceThumbnails,replaceTitles:true,fallback,observer:null,observedRoot:null,boundaryObserver:null,observedAncestors:[],CARD_SELECTOR:'fixture-card',document,
  location:{pathname:'/results',href:'https://www.youtube.com/results?search_query=fixture'},window:{},getVideoIdFromHref:h=>new URL(h).searchParams.get('v')||'',getCardVideoId:c=>c.id,
  fetchBranding:async id=>{requests.push(id);return branding(id);},deterministicRandomTime:()=>.5,avoidSponsorSegments:async(id,duration,candidate)=>{segmentCalls.push({id,duration,candidate});return candidate;},
  findCardImage:c=>c.image,findCardTitle:c=>c.title,makeThumbnailUrl:(id,time)=>`https://example.invalid/${id}?time=${time}`,
  rememberNativeThumbnail:()=>false,setCommunityThumbnail:(image,record)=>thumbnailCalls.push({image,record}),trackedByCard,tracked,cardRequests,pendingRoots:new Set(),frame:null,requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},
  MutationObserver:class{constructor(fn){observerCallback=fn;}observe(){}disconnect(){}},console:{debug:(...a)=>errors.push(a)},isInvalidExtensionContext:()=>false
 };
 const code=source.slice(source.indexOf('  const watchTitleLayers'),source.indexOf('  const MESSAGE'))+
 source.slice(source.indexOf('    function accepted('),source.indexOf('    function aleaRandom('))+
 source.slice(source.indexOf('    async function getTimestamp('),source.indexOf('    function makeThumbnailUrl('))+
 source.slice(source.indexOf('    function updateOriginalToggle('),source.indexOf('    function queryOwned('))+
 source.slice(source.indexOf('    async function applyToCard('),source.indexOf('    function removeSubmissionControls('))+
 source.slice(source.indexOf('    function scanPage('),source.indexOf('    function restoreOwnedTitle('))+
 '\nthis.api={scanPage};';
 vm.runInNewContext(code,context);
 function card(index,duration){
  const id=String(index).padStart(11,'a'),c={id,nodeType:1,isConnected:true,parentElement:root,buttons:[],matches:s=>s==='fixture-card',querySelectorAll:()=>[],closest:s=>s==='fixture-card'?c:null};
  const title={childNodes:[{textContent:'native '+index}],get textContent(){return this.childNodes.map(n=>n.textContent).join('');},set textContent(v){this.childNodes=[{textContent:v}];},replaceChildren(...n){this.childNodes=n;},dataset:{},isConnected:true,contains:n=>n===title,matches:s=>s==='a[href]',querySelector:()=>null,parentElement:{},insertAdjacentElement(_where,button){c.buttons.push(button);button.parentElement=this.parentElement;button.previousElementSibling=this;}};
  const image={currentSrc:`https://example.invalid/native-${id}`,src:`https://example.invalid/native-${id}`,dataset:{},getAttribute:k=>k==='src'?image.src:null};
  const durationNode={textContent:duration,nodeType:1,parentElement:c,closest:s=>s==='fixture-card'?c:s.includes('time-status')?durationNode:null};
  const unrelated={textContent:'',nodeType:1,parentElement:c,closest:s=>s==='fixture-card'?c:null};
  c.title=title;c.image=image;c.durationNode=durationNode;c.unrelated=unrelated;c.querySelector=s=>s.includes('time-status')?durationNode:null;return c;
 }
 async function drain(){await tick();while(frames.length){frames.shift()();await tick();}assert.deepEqual(errors,[]);}
 function mutate(c,text,{childList=false,unrelated=false}={}){const parent=unrelated?c.unrelated:c.durationNode;parent.textContent=text;observerCallback([{type:childList?'childList':'characterData',target:childList?parent:{nodeType:3,parentElement:parent},removedNodes:[],addedNodes:childList?[{nodeType:3,parentElement:parent}]:[]}]);}
 return {context,cards,requests,thumbnailCalls,segmentCalls,tracked,card,mutate,drain,async start(){context.api.scanPage();await drain();},count(){return cards.reduce((n,c)=>n+c.buttons.length,0);}};
}
test('12 empty-branding cards with random fallback: 10 late duration text updates receive icons without unrelated navigation',async()=>{
 const f=fixture();for(let i=0;i<12;i++)f.cards.push(f.card(i,i<2?'1:00':''));await f.start();assert.equal(f.count(),2);assert.equal(f.thumbnailCalls.length,2);
 for(let i=2;i<12;i++)f.mutate(f.cards[i],'1:00',{childList:i%2===0});await f.drain();assert.equal(f.count(),12);assert.equal(f.thumbnailCalls.length,12);assert.equal(f.segmentCalls.length,12);assert.ok(f.cards.every(c=>c.buttons.length===1));assert.ok(f.thumbnailCalls.every(c=>c.record.customImage.endsWith('time=30')));
});
test('late duration does not add icons for intentional original fallback, disabled thumbnails or invalid/unrelated text',async()=>{
 for(const settings of [{fallback:'original'},{replaceThumbnails:false}]){const f=fixture(settings);f.cards.push(f.card(1,''));await f.start();f.mutate(f.cards[0],'1:00');await f.drain();assert.equal(f.count(),0);assert.equal(f.thumbnailCalls.length,0);}
 const f=fixture();f.cards.push(f.card(2,''));await f.start();f.mutate(f.cards[0],'LIVE');f.mutate(f.cards[0],'0:01');f.mutate(f.cards[0],'4:00',{unrelated:true});await f.drain();assert.equal(f.count(),0);assert.equal(f.thumbnailCalls.length,0);assert.equal(f.requests.length,1);
 f.mutate(f.cards[0],'0:30');await f.drain();assert.equal(f.count(),1);const requestCount=f.requests.length;f.mutate(f.cards[0],'0:31');await f.drain();assert.equal(f.requests.length,requestCount,'already-owned cover must not trigger another duration scan');assert.equal(f.count(),1);
});

test('late duration adds missing cover to an existing title-only record without replacing its control or original-view choice',async()=>{
 const f=fixture({branding:()=>({titles:[{title:'community',votes:1}],thumbnails:[],randomTime:.5,videoDuration:null})});const c=f.card(1,'');f.cards.push(c);await f.start();assert.equal(f.count(),1);assert.equal(f.thumbnailCalls.length,0);assert.equal(c.title.textContent,'community');const button=c.buttons[0];button.click();assert.equal(c.title.textContent,'native 1');assert.equal(button.attrs['aria-pressed'],'true');
 f.mutate(c,'2:00');await f.drain();assert.equal(f.count(),1);assert.equal(c.buttons[0],button);assert.equal(c.title.textContent,'native 1');assert.equal(button.attrs['aria-pressed'],'true');assert.equal(f.thumbnailCalls.length,1);assert.equal(f.thumbnailCalls[0].record.originalShown,true);assert.ok(f.thumbnailCalls[0].record.customImage.endsWith('time=60'));
});

test('explicit accepted community image remains eligible without native duration even with original fallback',async()=>{
 const f=fixture({fallback:'original',branding:()=>({titles:[],thumbnails:[{timestamp:3,votes:1}],videoDuration:null})});f.cards.push(f.card(1,''));await f.start();assert.equal(f.count(),1);assert.equal(f.thumbnailCalls.length,1);assert.ok(f.thumbnailCalls[0].record.customImage.endsWith('time=3'));
});
