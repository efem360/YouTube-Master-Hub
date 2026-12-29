import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const id="UC"+"A".repeat(22);
for(const [module,file,parser,nextFunction] of [
  ["collector","subscriptions-settings.js","parseIdentity","async function loadRecords("],
  ["highlighter","subscribed-channel-highlighter.js","parseChannelUrl","function recordFromRenderer("],
  ["filter","subscriptions-only-feed.js","parseIdentity","async function loadSubscriptions("]
]) {
  test(module + " identifies channel IDs and handles on channel tabs without falling back to display name",async()=>{
    const source=await readFile(new URL("../src/modules/"+file,import.meta.url),"utf8");
    const start=source.indexOf("    function "+parser+"(");
    const end=source.indexOf("    "+nextFunction,start);
    assert.ok(start>=0&&end>start);
    const context={URL,location:{origin:"https://www.youtube.com"}};
    runInNewContext(source.slice(start,end)+"\nglobalThis.parse = "+parser+";",context);
    const parse=value=>JSON.parse(JSON.stringify(context.parse(value)));
    assert.deepEqual(parse("/channel/"+id),{id,handle:""});
    assert.deepEqual(parse("/channel/"+id+"/streams"),{id,handle:""});
    assert.deepEqual(parse("/@Known/videos"),{id:"",handle:"/@known"});
    assert.deepEqual(parse("/@WRONG/playlists"),{id:"",handle:"/@wrong"});
    assert.deepEqual(parse("/@%C3%87a%C4%9Fr%C4%B1/about"),{id:"",handle:"/@çağrı"});
    assert.equal(parse("/channel/"+id+"extra/videos"),null);
    assert.equal(parse("https://example.com/@Known/videos"),null);
    assert.equal(parse("/watch?v=abc"),null);
    // Channel-shaped text in arbitrary nested paths/query values is not identity.
    assert.equal(parse("/watch/@Known/videos"),null);
    assert.equal(parse("/redirect/channel/"+id+"/videos"),null);
    assert.equal(parse("/watch?v=/@Known/videos"),null);
    assert.equal(parse("https://www.youtube.com.evil.example/@Known/videos"),null);
  });
}
