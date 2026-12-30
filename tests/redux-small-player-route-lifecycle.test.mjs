import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const source=fs.readFileSync(new URL("../src/modules/youtube-redux.js",import.meta.url),"utf8");
const helper=fs.readFileSync(new URL("../src/vendor/youtube-redux/helpers/resize.js",import.meta.url),"utf8");
const start=source.indexOf("function recalculateVideoSize()");
const resize=source.slice(start,source.indexOf("\nfunction startObservingScrolling",start));
function fixture(){
  let route="/watch",id=0,hidden=false,zero=false;
  const timers=new Map,handlers=new Map,insertions=[],alignments=[];
  let currentWidth=640,currentHeight=360;
  const watchVideo={offsetWidth:640,offsetHeight:360}, shortsVideo={offsetWidth:315,offsetHeight:560};
  const button={addEventListener(type,cb){handlers.set("button:"+type,cb)}};
  const other={offsetWidth:640,getBoundingClientRect:()=>({x:5})};
  const player={querySelector:q=>q==="video"?watchVideo:q===".ytp-size-button"?button:null,
    getBoundingClientRect:()=>({width:zero?0:640,height:zero?0:360}),matches:()=>true};
  const doc={body:{setAttribute(k,v){if(k==="redux-player-width")currentWidth=v;if(k==="redux-player-height")currentHeight=v},
    append(el){if(el.id==="redux-recalc")insertions.push([route,currentWidth,currentHeight])}},
    addEventListener(type,cb){handlers.set("doc:"+type,cb)},createElement:()=>({}),
    querySelector(q){
      if(q==="ytd-watch-flexy:not([hidden]) #movie_player")return route==="/watch"&&!hidden?player:null;
      if(q==="video")return route==="/watch"?watchVideo:shortsVideo;
      if(q===".ytp-size-button")return button;
      if(q==="#redux-recalc")return null;
      if(q.includes(".ytp-chrome-bottom"))return null;
      if(q.includes("#player-container-outer")||q.includes("#primary-inner #info"))return route==="/watch"?other:null;
      return null;
    }};
  const loc={get pathname(){return route}};
  const env={document:doc,location:loc,window:{addEventListener(type,cb){handlers.set("win:"+type,cb)}},
    browser:{runtime:{getURL:()=>"/helpers/resize.js"}},flags:{},playerSize:{width:853,height:480},intervalsArray:[],
    isCheckingRecalc:false,alignItems(){alignments.push(route)},isTheater:()=>false,isFullscreen:()=>false,
    setInterval(cb,ms){let n=++id;timers.set(n,{cb,ms});return n},clearInterval(n){timers.delete(n)},
    setTimeout(cb,ms){let n=++id;timers.set(n,{cb,ms});return n},clearTimeout(n){timers.delete(n)},
    waitForElement(sel,ms,cb){cb()}};
  vm.runInNewContext(resize+"\nrecalculateVideoSize();",env);
  const tick=ms=>{for(const x of Array.from(timers.values()))if(x.ms===ms)x.cb()};
  return {handlers,insertions,alignments,tick,go(p){route=p},clearTimers(){for(const fn of env.intervalsArray)fn();env.intervalsArray.length=0},hide(){hidden=true},show(){hidden=false},zero(){zero=true},positive(){zero=false},watchVideo,shortsVideo};
}
test("small player CSS applies its four shared selectors only inside visible watch",()=>{
  const css=source.slice(source.indexOf("smallPlayer: `"),source.indexOf("darkPlaylist:",source.indexOf("smallPlayer: `")));
  for(const selector of ["#player-container-outer","#player-container-inner",".html5-video-container",".html5-video-container video"]){
    const escaped=selector.replaceAll(".","\\.");
    assert.match(css,new RegExp("ytd-watch-flexy:not\\(\\[hidden\\]\\) "+escaped+" \\{"));
    assert.doesNotMatch(css,new RegExp("^\\s*"+escaped+" \\{","m"));
  }
});
test("watch resize keeps the native player's previous sizing path",()=>{
  const f=fixture();f.handlers.get("win:resize")();f.tick(500);
  assert.deepEqual(f.insertions,[["/watch",640,360]]);
  f.tick(40);assert.deepEqual(f.alignments,["/watch"]);
});
test("prior watch resize listener after SPA Shorts never injects or aligns",()=>{
  const f=fixture();f.clearTimers();f.go("/shorts/abcdefghijk");
  f.handlers.get("win:resize")();f.tick(500);f.tick(40);
  assert.deepEqual(f.insertions,[]);assert.deepEqual(f.alignments,[]);
});
test("already queued resize and alignment cannot touch Shorts after route change",()=>{
  const f=fixture();f.handlers.get("win:resize")();f.go("/shorts/abcdefghijk");
  f.tick(500);f.tick(40);assert.deepEqual(f.insertions,[]);assert.deepEqual(f.alignments,[]);
});
test("old fullscreen and size button listeners do not start a Shorts recalculation",()=>{
  const f=fixture();f.clearTimers();f.go("/shorts/abcdefghijk");
  f.handlers.get("doc:fullscreenchange")();f.handlers.get("button:click")();f.tick(50);f.tick(500);f.tick(40);
  assert.deepEqual(f.insertions,[]);assert.deepEqual(f.alignments,[]);
});
test("hidden watch node and zero-sized current player do not receive injection",()=>{
  const f=fixture();f.clearTimers();f.hide();f.handlers.get("win:resize")();f.tick(500);
  assert.deepEqual(f.insertions,[]);f.show();f.zero();f.handlers.get("win:resize")();f.tick(500);
  assert.deepEqual(f.insertions,[]);
});
test("after Shorts, returning to watch retains resize behavior",()=>{
  const f=fixture();f.clearTimers();f.go("/shorts/abcdefghijk");
  f.handlers.get("win:resize")();f.tick(500);f.go("/watch");
  f.handlers.get("win:resize")();f.tick(500);assert.deepEqual(f.insertions,[["/watch",640,360]]);
});
function helperFixture(route,{hidden=false,zero=false,width="640",height="360",method=true}={}){
  const calls=[];const player={getBoundingClientRect:()=>({width:zero?0:640,height:zero?0:360}),
    ...(method?{setInternalSize:(w,h)=>calls.push([w,h])}:{})};
  const document={body:{getAttribute:key=>key.endsWith("width")?width:height},
    querySelector:q=>q==="#movie_player"?player:q==="ytd-watch-flexy:not([hidden]) #movie_player"&&!hidden?player:null};
  vm.runInNewContext(helper,{document,location:{pathname:route}});return calls;
}
test("delayed main-world resize helper is inert outside watch, hidden or zero-sized",()=>{
  assert.deepEqual(helperFixture("/shorts/abcdefghijk"),[]);
  assert.deepEqual(helperFixture("/watch",{hidden:true}),[]);
  assert.deepEqual(helperFixture("/watch",{zero:true}),[]);
});
test("resize helper preserves valid watch dimensions and refuses invalid dimensions",()=>{
  assert.deepEqual(helperFixture("/watch"),[["640","360"]]);
  for(const bad of [{width:"0"},{height:"-1"},{width:"NaN"},{height:null},{method:false}])assert.deepEqual(helperFixture("/watch",bad),[]);
});

const alignStart=source.indexOf("function alignItems()");
const align=source.slice(alignStart,source.indexOf("\nfunction changeLikesCounter",alignStart));
function alignFixture(){
 let route="/watch",hidden=false;let callbacks=[],styles=[];
 const node={getBoundingClientRect:()=>({left:40,height:360})};
 const watch={querySelector:()=>node};
 const style={appendChild(text){this.textContent=text}};
 const doc={querySelector(q){
   if(q==="ytd-watch-flexy:not([hidden])")return hidden?null:watch;
   if(q==="#redux-style-align")return styles.at(-1)??null;
   return node;
 },createElement:()=>({...style}),createTextNode:t=>t,head:{append:s=>styles.push(s)}};
 const env={location:{get pathname(){return route}},document:doc,alignRetry:{startCount:0,maxCount:3,timeout:20},
   waitForElement(){},setTimeout(fn){callbacks.push(fn)},isTheater:()=>false,isFullscreen:()=>false};
 vm.runInNewContext(align+"\nthis.runAlign=alignItems;",env);
 return {styles,run:()=>env.runAlign(),retry(){const f=callbacks.shift();f?.()},go(p){route=p},hide(){hidden=true},count:()=>env.alignRetry.startCount};
}
test("queued alignItems retry from watch does not mutate retained native watch DOM after Shorts",()=>{
 const f=alignFixture();f.run();assert.equal(f.styles.length,1);
 const previous=f.styles[0].textContent;f.go("/shorts/abcdefghijk");f.retry();
 assert.equal(f.styles[0].textContent,previous);assert.equal(f.count(),0);
});
test("alignItems targets visible Watch only including style rule, not retained hidden node",()=>{
 const f=alignFixture();f.hide();f.run();assert.equal(f.styles.length,0);
 const g=alignFixture();g.run();
 assert.match(g.styles[0].textContent,/ytd-watch-flexy:not\(\[hidden\]\) #playlist > #container/);
 assert.match(g.styles[0].textContent,/ytd-watch-flexy:not\(\[hidden\]\) #columns.ytd-watch-flexy/);
});
