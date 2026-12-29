import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/disable-picture-in-picture.js", import.meta.url), "utf8");
test("PiP style follows head hydration using the existing observer, without looping or surviving stop",()=>{
  let observer, appendCount=0, style;
  function head() { return { append(node){node.isConnected=true; appendCount++;} }; }
  class Video {
    constructor(){this.attrs=new Map();this.disablePictureInPicture=false;this.isConnected=true;}
    getAttribute(k){return this.attrs.get(k)??null;}
    setAttribute(k,v){this.attrs.set(k,v);}
    hasAttribute(k){return this.attrs.has(k);}
    removeAttribute(k){this.attrs.delete(k);}
  }
  const video=new Video();
  const document={head:head(),documentElement:head(),querySelectorAll:()=>[video],
    createElement(){style={isConnected:false,remove(){this.isConnected=false;}};return style;}}
  const context={YTMH:{},document,HTMLVideoElement:Video,MutationObserver:class {
    constructor(callback){this.callback=callback;observer=this;}
    observe(){}
    disconnect(){this.disconnected=true;}
  }};
  vm.runInNewContext(source,context);
  const mod=context.YTMH.createDisablePictureInPictureModule();
  mod.start();assert.equal(appendCount,1);assert.equal(style.isConnected,true);assert.equal(video.disablePictureInPicture,true);
  style.isConnected=false;document.head=head();observer.callback([]);
  assert.equal(style.isConnected,true);assert.equal(appendCount,2);
  observer.callback([]);assert.equal(appendCount,2,"own insertion cannot cause a mutation loop");
  mod.stop();assert.equal(style.isConnected,false);assert.equal(video.disablePictureInPicture,false);
  assert.equal(video.hasAttribute("disablepictureinpicture"),false);assert.equal(observer.disconnected,true);
  observer.callback([]);assert.equal(appendCount,2,"stopped observer must never reinstall CSS");
});
