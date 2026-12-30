import test from "node:test";
import assert from "node:assert/strict";
import {assertRelease,validatePackages,countAcceptance} from "../scripts/store-release.mjs";
import {publishEdge} from "../scripts/publish-edge.mjs";
const sha="a".repeat(40), release={event:"release",tag:"v0.1.3",version:"0.1.3",sha,approvedTag:"v0.1.3",approvedSha:sha,attempt:"1",existingRelease:{tag_name:"v0.1.3",draft:false,prerelease:false},developmentCount:10,checked:35,unchecked:0,acceptanceClosed:true,ciSuccess:true,ancestor:true,firstDelivery:true};
test("only an exactly approved stable release can reach stores",()=>assert.doesNotThrow(()=>assertRelease(release)));
for(const patch of [{event:"pull_request"},{event:"workflow_dispatch"},{version:"0.1.3-dev.10"},{tag:"v0.1.2"},{approvedSha:"b".repeat(40)},{attempt:"2"},{developmentCount:9},{unchecked:1},{checked:34},{acceptanceClosed:false},{ciSuccess:false},{ancestor:false},{firstDelivery:false},{existingRelease:{tag_name:"v0.1.3",draft:false,prerelease:true}}]){
  test("blocks "+JSON.stringify(patch),()=>assert.throws(()=>assertRelease({...release,...patch})));
}
test("checklist counts actual Markdown list items",()=>assert.deepEqual(countAcceptance("- [x] done\n  - [ ] pending\ntext [x]"),{checked:1,unchecked:1}));
test("manifest identity, version and license parity",()=>{
 const l=Buffer.from("GPL"),n=Buffer.from("NOTICE"),c={version:"0.1.3"},f={version:"0.1.3",browser_specific_settings:{gecko:{id:"youtube-master-hub@efem360.github.io"}}};
 assert.doesNotThrow(()=>validatePackages("0.1.3",c,f,l,n,l,l,n,n));
 assert.throws(()=>validatePackages("0.1.3",{...c,version_name:"dev"},f,l,n,l,l,n,n));
 assert.throws(()=>validatePackages("0.1.3",c,f,l,n,l,Buffer.from("wrong"),n,n));
});
const mock=(statuses)=>{const calls=[];const f=async(url,options)=>{calls.push({url,options});const [status,value]=statuses.shift();return status===202?new Response("",{status,headers:{location:value}}):new Response(JSON.stringify({status:value}),{status});};return {calls,f};};
const params={product:"abcd",client:"mock-id",key:"mock-key",zip:Buffer.from("fake"),notes:"test",sleep:async()=>{},interval:0,attempts:2};
test("Edge uses official v1.1 headers and only publishes after upload success",async()=>{
 const {calls,f}=mock([[202,"upload-id"],[200,"InProgress"],[200,"Succeeded"],[202,"publish-id"],[200,"Succeeded"]]);
 assert.deepEqual(await publishEdge({...params,fetcher:f}),{upload:"upload-id",publish:"publish-id"});
 assert.deepEqual(calls.map(c=>c.options.method),["POST","GET","GET","POST","GET"]);
 assert.ok(calls.every(c=>c.url.startsWith("https://api.addons.microsoftedge.microsoft.com/v1/products/abcd/")&&c.options.headers.Authorization==="ApiKey mock-key"&&c.options.headers["X-ClientID"]==="mock-id"&&c.options.redirect==="error"));
 assert.equal(calls[0].options.headers["Content-Type"],"application/zip");
});
test("Edge failed or pending upload cannot publish",async()=>{
 for(const seq of [[[202,"id"],[200,"Failed"]],[[202,"id"],[200,"InProgress"],[200,"InProgress"]],[[503,""]],[[202,"bad?location"]]]){
   const {calls,f}=mock(seq);await assert.rejects(publishEdge({...params,fetcher:f}));assert.equal(calls.filter(c=>c.options.method==="POST").length,1);
 }
});

import {verifyAmoUpdate} from "../scripts/check-amo-update.mjs";
test("AMO existing listing identity and monotonic stable version are mandatory",()=>{
 const d={guid:"youtube-master-hub@efem360.github.io",current_version:{version:"0.1.2"}};
 assert.doesNotThrow(()=>verifyAmoUpdate(d,"0.1.3"));
 for(const v of ["0.1.2","0.1.1","0.1.3-dev.10"]) assert.throws(()=>verifyAmoUpdate(d,v));
 assert.throws(()=>verifyAmoUpdate({...d,guid:"other"},"0.1.3"));
});
