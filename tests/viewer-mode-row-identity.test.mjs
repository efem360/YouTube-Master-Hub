import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

test("viewer mode respects a row's ordinary navigation identity before creator-like display text", async () => {
  const source = await readFile(new URL("../src/modules/viewer-mode.js", import.meta.url), "utf8");
  const start = source.indexOf("    const marked =");
  const end = source.indexOf("    function scan(",start);
  assert.ok(start>=0&&end>start);
  const cls = () => {
    const values=new Set();
    return {add:v=>values.add(v),remove:v=>values.delete(v),contains:v=>values.has(v)};
  };
  const makeLink = href => ({
    getAttribute:key=>key==="href"?href:null
  });
  const row = (text, hrefs=[], ownHref=null) => {
    const attrs=new Map(ownHref===null?[]:[["href",ownHref]]);
    const el = {
      textContent:text,
      isConnected:true,
      classList:cls(),
      getAttribute:key=>attrs.get(key)??null,
      hasAttribute:key=>attrs.has(key),
      setAttribute:(key,value)=>attrs.set(key,value),
      removeAttribute:key=>attrs.delete(key),
      matches:()=>true,
      closest:()=>el,
      querySelectorAll:()=>hrefs.map(makeLink)
    };
    return el;
  };
  const context = {URL, location:{href:"https://www.youtube.com/",origin:"https://www.youtube.com"}};
  runInNewContext(source.slice(start,end)+"\nglobalThis.updateRow=update;globalThis.clearOwned=clearOwned;globalThis.isCreatorLink=isCreatorLink;",context);
  const ordinaryStudio=row("Studio Ghibli",["/@studioghibli"]);
  const ordinaryCreate=row("Create With Me",["/@createwithme/videos"]);
  const directNormal=row("Studio direct",[],"/@studiochannel");
  const directCreator=row("Open editor",[],"/upload");
  const creatorLink=row("Open editor",["https://studio.youtube.com/"]);
  const creatorButton=row("Create",[]);
  const placeholder=row("YouTube Studio",["#"]);
  const history=row("History",["/feed/history"]);
  const hidden=el=>el.classList.contains("ytmh-viewer-hidden");
  for(const el of [ordinaryStudio,ordinaryCreate,directNormal,directCreator,creatorLink,creatorButton,placeholder,history])context.updateRow(el);
  assert.deepEqual([ordinaryStudio,ordinaryCreate,directNormal,directCreator,creatorLink,creatorButton,placeholder,history].map(hidden),[false,false,false,true,true,true,true,false]);
  // A SPA can reuse a creator row for a normal subscription with a similar label.
  creatorLink.querySelectorAll=()=>[makeLink("/@newstudio")];
  creatorLink.textContent="New Studio";
  context.updateRow(creatorLink);
  assert.equal(hidden(creatorLink),false);
  const clone=row("Ordinary",[ "/@newstudio" ]);
  clone.classList.add("ytmh-viewer-hidden");clone.setAttribute("data-ytmh-viewer-owned","added");
  context.updateRow(clone);
  assert.equal(hidden(clone),false);assert.equal(clone.hasAttribute("data-ytmh-viewer-owned"),false);
  const nativeClass=row("Ordinary native class",["/@ordinary"]);
  nativeClass.classList.add("ytmh-viewer-hidden");
  context.updateRow(nativeClass);assert.equal(hidden(nativeClass),true);
  const nativeCreator=row("Open editor",["/upload"]);nativeCreator.classList.add("ytmh-viewer-hidden");
  context.updateRow(nativeCreator);assert.equal(nativeCreator.getAttribute("data-ytmh-viewer-owned"),"existing");
  context.clearOwned(nativeCreator);assert.equal(hidden(nativeCreator),true);assert.equal(nativeCreator.hasAttribute("data-ytmh-viewer-owned"),false);
  assert.equal(context.isCreatorLink(makeLink("https://www.youtube.com/upload?from=fixture")),true);
  assert.equal(context.isCreatorLink(makeLink("https://www.youtube.com/create")),true);
  assert.equal(context.isCreatorLink(makeLink("https://example.invalid/upload")),false);
  assert.equal(context.isCreatorLink(makeLink("https://www.youtube.com/uploads")),false);
  assert.equal(context.isCreatorLink(makeLink("https://www.youtube.com/@studio")),false);
});
