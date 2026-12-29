import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const read=file=>readFile(new URL("../src/modules/"+file,import.meta.url),"utf8");
function fixture() {
  let nodes=[];const observers=[];
  const makeHead=()=>({append(node){nodes.push(node);node.isConnected=true}});
  const document=Object.assign(new EventTarget(),{querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>nodes.find(n=>n.id===id&&n.isConnected)||null,createElement:()=>({isConnected:false,remove(){this.isConnected=false}}),head:makeHead(),documentElement:{}});
  class MutationObserver{constructor(cb){this.cb=cb;this.disconnected=false;observers.push(this)}observe(target){this.target=target}disconnect(){this.disconnected=true}}
  const context=vm.createContext({YTMH:{},document,MutationObserver,Node:{ELEMENT_NODE:1},console,browser:{runtime:{getURL:path=>"/"+path}}});
  const replaceHead=()=>{for(const n of nodes)n.isConnected=false;nodes=[];const old=document.head;document.head=makeHead();return old};
  return {context,document,observers,replaceHead};
}
test("favicon remembers newer native override and rebinds after a replacement head",async()=>{
  const f=fixture();let href="/initial.ico";
  let link={getAttribute:()=>href,setAttribute:(_,value)=>href=value};
  f.document.querySelectorAll=selector=>selector.startsWith("link")?[link]:[];
  vm.runInContext(await read("youtube-logo-style.js"),f.context);
  const module=f.context.YTMH.createYouTubeLogoStyleModule({set:async()=>{}});
  module.start();await module.setSetting("favicon","1");assert.match(href,/favicon1\.ico$/);
  href="/site-new.ico";f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.match(href,/favicon1\.ico$/);
  await module.setSetting("favicon","3");assert.equal(href,"/site-new.ico");
  await module.setSetting("favicon","1");await module.setSetting("classicLogoChoice","2005");
  const oldHead=f.replaceHead();let oldHref=href;link.getAttribute=()=>oldHref;link.setAttribute=(_,value)=>oldHref=value;href="/second.ico";link={getAttribute:()=>href,setAttribute:(_,value)=>href=value};
  f.document.dispatchEvent(new Event("yt-page-data-updated"));
  assert.ok(f.document.getElementById("ytmh-youtube-logo-style"));
  assert.ok(f.observers.some(o=>o.target===oldHead&&o.disconnected));
  const active=f.observers.find(o=>o.target===f.document.head&&!o.disconnected);
  assert.ok(active);href="/third.ico";active.cb([{type:"attributes",attributeName:"href"}]);assert.match(href,/favicon1\.ico$/);
  module.stop();assert.equal(href,"/third.ico");assert.ok(f.observers.every(o=>o.disconnected));assert.equal(f.document.getElementById("ytmh-youtube-logo-style"),null);
});
test("Premium restoration uses actual native nodes and keeps latest site's recycled SVG payload",async()=>{
  const source=await read("youtube-logo-style.js");
  const start=source.indexOf("    function captureLatestNativeLogo"),end=source.indexOf("    function collectOpenShadowElements",start);
  const attrs=new Map([["width","101"],["height","20"],["viewBox","0 0 101 20"],["data-ytmh-premium-logo","true"]]);
  const old={tag:"old"},latest={tag:"latest"},own={tag:"own"};
  const svg={childNodes:[latest],getAttribute:key=>attrs.get(key)??null,setAttribute:(key,val)=>attrs.set(key,val),removeAttribute:key=>attrs.delete(key),replaceChildren(...nodes){this.childNodes=nodes}};
  attrs.set("width","92");
  const original={width:"89",height:"20",viewBox:"0 0 89 20",premiumMarker:null,children:[old],appliedChildren:[own]};
  const originals=new Map([[svg,original]]);
  const context=vm.createContext({originalLogos:originals,originalLogoFlags:new Map()});
  vm.runInContext(source.slice(start,end)+"\nglobalThis.restore=restorePremiumLogos",context);
  context.restore();assert.equal(svg.childNodes[0],latest);assert.equal(svg.getAttribute("width"),"92");assert.equal(svg.getAttribute("data-ytmh-premium-logo"),null);assert.equal(originals.size,0);
  assert.match(source,/children: \[\.\.\.svg\.childNodes\]/);
  assert.match(source,/svg\.replaceChildren\(\.\.\.original\.children\)/);
});
test("Rainbow reapplies on head replacement without duplicate stylesheet or residual observer",async()=>{
  const f=fixture();vm.runInContext(await read("rainbow-theme.js"),f.context);
  const mod=f.context.YTMH.createRainbowThemeModule();mod.start();
  assert.ok(f.document.getElementById("ytmh-rainbow-theme-style"));const first=f.document.getElementById("ytmh-rainbow-theme-style");
  f.replaceHead();f.document.dispatchEvent(new Event("yt-navigate-finish"));const second=f.document.getElementById("ytmh-rainbow-theme-style");
  assert.ok(second);assert.notEqual(first,second);f.document.dispatchEvent(new Event("yt-page-data-updated"));assert.equal(f.document.getElementById("ytmh-rainbow-theme-style"),second);
  mod.stop();assert.equal(f.document.getElementById("ytmh-rainbow-theme-style"),null);assert.ok(f.observers.every(o=>o.disconnected));
});
