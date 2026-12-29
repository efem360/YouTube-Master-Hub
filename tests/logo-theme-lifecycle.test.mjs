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

test("logo observation is Premium-only, registers only actual roots and releases removed shadow targets", async()=>{
  const source=await read("youtube-logo-style.js");
  const start=source.indexOf("    function observe() {"),end=source.indexOf("    function refresh()",start);
  const registrations=[],applied=[],observers=[];
  class MutationObserver {
    constructor(cb){this.cb=cb;this.targets=new Set();observers.push(this)}
    observe(target){this.targets.add(target);registrations.push(target)}
    disconnect(){this.targets.clear()}
  }
  const element=(name,children=[])=>({nodeType:1,name,isConnected:true,children,
    querySelectorAll(){return this.children},contains(node){return this===node||this.children.includes(node)}});
  const root=element("masthead");
  const document={head:{},querySelector:()=>root,documentElement:{}};
  const context=vm.createContext({document,MutationObserver,Node:{ELEMENT_NODE:1},
    settings:[{value:"2017"}],applyPremiumRoot:node=>applied.push(node),applyFavicons(){}});
  vm.runInContext("let observer=null,observedRoot=null,faviconObserver=null,observedHead=null;"+source.slice(start,end)+"\nglobalThis.observeLogo=observe;",context);
  context.observeLogo();
  assert.deepEqual(registrations,[document.head],"favicon-only state needs no masthead observer");
  context.settings[0].value="premium";context.observeLogo();
  const logoObserver=observers.find(o=>o.targets.has(root));
  assert.ok(logoObserver);
  const ordinary=element("ordinary");root.children.push(ordinary);
  const previous=registrations.length;
  logoObserver.cb([{addedNodes:[ordinary],removedNodes:[]}]);
  assert.equal(registrations.length,previous,"light DOM is already covered by the root");
  assert.equal(applied.at(-1),ordinary);

  const host=element("shadow host");host.shadowRoot={nodeType:11,querySelectorAll:()=>[]};root.children.push(host);
  logoObserver.cb([{addedNodes:[host],removedNodes:[]}]);
  assert.ok(logoObserver.targets.has(host.shadowRoot));
  assert.ok(!logoObserver.targets.has(host));
  root.children=root.children.filter(node=>node!==host);host.isConnected=false;
  logoObserver.cb([{addedNodes:[],removedNodes:[host]}]);
  assert.deepEqual([...logoObserver.targets],[root],"departed open shadow target must be disconnected");

  context.settings[0].value="2017";context.observeLogo();
  assert.equal(logoObserver.targets.size,0);
  assert.ok(observers.some(o=>o.targets.has(document.head)),"favicon observer remains active");
});
