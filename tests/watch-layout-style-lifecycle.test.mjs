import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
for (const [filename,id] of [['hide-comments.js','ytmh-watch-layout-visibility-style'],['tabbed-watch-layout.js','ytmh-tabbed-watch-layout-style']]) {
  const source=await readFile(new URL('../src/modules/'+filename,import.meta.url),'utf8');
  test(filename+' retains its exact stylesheet across head replacement, clone, direct removal and teardown',()=>{
    let queries=0,callback,pending=[];
    const observations=new Map();
    function parent() {
      return {children:[],append(node){node.remove();this.children.push(node);node.parentNode=this},querySelectorAll(){queries++;return this.children.filter(node=>node.getAttribute("data-ytmh-layout-style-owner")===id)}};
    }
    function node(id){return {id,parentNode:null,attrs:new Map(),setAttribute(k,v){this.attrs.set(k,v)},getAttribute(k){return this.attrs.get(k)},remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null}}}
    const html=parent(),head=parent(),style=node(id);head.append(style);
    const context={style,STYLE_ID:id,document:{head,documentElement:html},MutationObserver:class{constructor(fn){callback=fn}observe(target,options){observations.set(target,options)}disconnect(){observations.clear()}takeRecords(){return pending.splice(0)}}};
    const helper=source.slice(source.indexOf('    const styleOwnerAttr'),source.indexOf(filename==='hide-comments.js'?'    function applyVisibility()':'    const ownedSelectors='));
    vm.runInNewContext(helper+'\nthis.guard=guardStyle;this.stop=stopStyleGuard;',context);
    context.guard();
    assert.deepEqual([...observations.keys()],[html,head]);
    assert.ok([...observations.values()].every(options=>options.childList&&!options.subtree));
    const prior=queries;callback([{addedNodes:[node('unrelated')],removedNodes:[]}]);assert.equal(queries,prior);
    const replacement=parent(),copied=node(id);copied.setAttribute("data-ytmh-layout-style-owner",id);replacement.append(copied);context.document.head=replacement;
    callback([{addedNodes:[replacement],removedNodes:[]}]);assert.equal(style.parentNode,replacement);assert.equal(copied.parentNode,null);assert.equal(head.children.length,0);assert.equal(replacement.children.length,1);assert.deepEqual([...observations.keys()],[html,replacement]);
    style.remove();callback([{addedNodes:[],removedNodes:[]}]);assert.equal(style.parentNode,replacement);assert.equal(replacement.children.length,1);
    const duplicate=node(id),foreign=node(id);duplicate.setAttribute("data-ytmh-layout-style-owner",id);replacement.append(duplicate);replacement.append(foreign);callback([{addedNodes:[duplicate,foreign],removedNodes:[]}]);assert.equal(duplicate.parentNode,null);assert.equal(foreign.parentNode,replacement);assert.equal(replacement.children.length,2);
    // Stop before native observer delivery after two synchronous clones.
    const retired=parent(),fresh=parent(),retiredCopy=node(id),freshCopy=node(id);
    retired.nodeName="HEAD";retiredCopy.setAttribute("data-ytmh-layout-style-owner",id);freshCopy.setAttribute("data-ytmh-layout-style-owner",id);retired.append(retiredCopy);fresh.append(freshCopy);context.document.head=fresh;
    pending.push({addedNodes:[fresh],removedNodes:[retired]});

    context.stop();style.remove();context.style=null;callback([{addedNodes:[],removedNodes:[]}]);assert.equal(observations.size,0);assert.equal(style.parentNode,null);assert.equal(retiredCopy.parentNode,null);assert.equal(freshCopy.parentNode,null);assert.equal(foreign.parentNode,replacement);
  });
}
