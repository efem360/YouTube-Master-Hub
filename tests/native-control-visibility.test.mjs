import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

for(const [file,factory,selectors] of [
  ["hide-join-button","createHideJoinButtonModule",[
    "#sponsor-button.ytd-video-owner-renderer",
    "ytd-watch-metadata #sponsor-button",
    "ytd-c4-tabbed-header-renderer #sponsor-button",
    "yt-page-header-renderer #sponsor-button"
  ]],
  ["hide-dislike-button","createHideDislikeButtonModule",[
    "segmented-like-dislike-button-view-model dislike-button-view-model",
    "segmented-like-dislike-button-view-model #segmented-dislike-button",
    "ytd-segmented-like-dislike-button-renderer #dislike-button",
    "ytd-segmented-like-dislike-button-renderer #segmented-dislike-button"
  ]]
]) test(file+" targets native renderer variants without globally hiding unrelated controls",async()=>{
  let style=null;
  const context={YTMH:{},document:{
    createElement:()=>({isConnected:false,remove(){style=null;this.isConnected=false;}}),
    head:{append(node){style=node;node.isConnected=true;}},
    getElementById:()=>style
  }};
  const src=await readFile(new URL("../src/modules/"+file+".js",import.meta.url),"utf8");
  runInNewContext(src,context);
  const module=context.YTMH[factory]({get:async(k,d)=>d,set:async()=>{}});
  module.start();
  const actual=style.textContent.split("{")[0].trim().split(",").map(s=>s.trim());
  assert.deepEqual(actual,selectors);
  assert.match(style.textContent,/display:\s*none\s*!important/);
  module.stop();assert.equal(style,null);
});
