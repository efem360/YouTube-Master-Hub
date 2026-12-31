import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/modules/comment-channel-names.js', import.meta.url), 'utf8');
function fixture() {
  let callback;
  let observed = true;
  const links = [];
  const requests = [];
  const origin = 'https://www.youtube.com';
  class Link {
    constructor(handle) {
      this.href = origin + '/' + handle;
      this.id = 'author-text';
      this.isConnected = true;
      this.node = { data: handle, parentElement: this, isConnected: true };
      links.push(this);
    }
    matches() { return this.id === 'author-text' && !!this.href; }
    closest() { return this.matches() ? this : null; }
    querySelectorAll() { return []; }
    contains(node) { return node === this.node; }
  }
  const ctx = {
    YTMH: {}, URL, AbortController, NodeFilter: { SHOW_TEXT: 4 }, location: new URL(origin),
    MutationObserver: class { constructor(fn) { callback = fn; } observe() { observed = true; } disconnect() { observed = false; } },
    DOMParser: class { parseFromString(name) { return { querySelector: () => ({ content:name }) }; } },
    document: {
      querySelectorAll: () => links.filter(link=>link.isConnected && link.matches()),
      createTreeWalker(link) { let done=false; return { nextNode() { if(done)return null; done=true; return link.node; } }; }
    },
    fetch(url,opts) { requests.push({url,opts}); return Promise.resolve({ok:true, text:async()=>({ '@Alpha':'Alpha Public', '@Beta':'Beta Public', '@Gamma':'Gamma Public' })[new URL(url).pathname.slice(1)] || ''}); }
  };
  vm.runInNewContext(source,ctx);
  const module = ctx.YTMH.createCommentChannelNamesModule();
  const settle = () => new Promise(resolve=>setImmediate(resolve));
  const mutate = (...records) => { if(observed) callback(records); };
  return { Link, module, mutate, settle, requests };
}

test('recycled same anchor href never retains the previous channel name and resolves the new public name', async()=> {
  const f=fixture(), link=new f.Link('@Alpha');
  f.module.start(); await f.settle(); assert.equal(link.node.data,'Alpha Public');
  link.href='https://www.youtube.com/@Beta';
  f.mutate({ type:'attributes', target:link }); await f.settle();
  assert.equal(link.node.data,'Beta Public');
  link.node.data='@Beta'; f.mutate({type:'characterData',target:link.node}); await f.settle();
  f.module.stop(); assert.equal(link.node.data,'@Beta');
});

test('stop restores only still-owned data even when detached or no longer matching selector', async()=> {
  const f=fixture(), detached=new f.Link('@Alpha'), renamed=new f.Link('@Beta'), native=new f.Link('@Gamma');
  f.module.start(); await f.settle();
  assert.equal(detached.node.data,'Alpha Public');
  assert.equal(renamed.node.data,'Beta Public');
  assert.equal(native.node.data,'Gamma Public');
  detached.isConnected=detached.node.isConnected=false;
  renamed.id='native-other';
  native.node.data='New native value';
  // No mutation delivery yet: stop must restore owned text even in this same task.
  f.module.stop();
  assert.equal(detached.node.data,'@Alpha');
  assert.equal(renamed.node.data,'@Beta');
  assert.equal(native.node.data,'New native value');
});

test('retired ownership is pruned on mutation delivery and a native replacement is not overwritten', async()=> {
  const f=fixture(), detached=new f.Link('@Alpha'), native=new f.Link('@Beta');
  f.module.start(); await f.settle();
  detached.isConnected=detached.node.isConnected=false;
  native.node.data='Native display label';
  f.mutate({type:'childList',target:{},addedNodes:[],removedNodes:[detached]},{type:'characterData',target:native.node});
  await f.settle();
  assert.equal(detached.node.data,'@Alpha');
  assert.equal(native.node.data,'Native display label');
  f.module.stop();
  assert.equal(native.node.data,'Native display label');
});

test('lookup retired before acknowledgement cannot apply through invalid selector', async()=> {
  const f=fixture(), link=new f.Link('@Alpha');
  f.module.start();
  link.id='native-other';
  await f.settle();
  assert.equal(link.node.data,'@Alpha');
  f.module.stop();
});
