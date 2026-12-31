import test from "node:test";
import assert from "node:assert/strict";
import {assertRelease,validatePackages,countAcceptance,compareNumericVersions} from "../scripts/store-release.mjs";
import {publishEdge,assertEdgeUpdate} from "../scripts/publish-edge.mjs";
const sha="a".repeat(40), release={event:"release",tag:"v0.1.3",version:"0.1.3",sha,approvedTag:"v0.1.3",approvedSha:sha,attempt:"1",existingRelease:{tag_name:"v0.1.3",draft:false,prerelease:false},developmentCount:10,checked:37,unchecked:0,acceptanceClosed:true,ciSuccess:true,ancestor:true,firstDelivery:true};
test("only an exactly approved stable release can reach stores",()=>assert.doesNotThrow(()=>assertRelease(release)));
for(const patch of [{event:"pull_request"},{event:"workflow_dispatch"},{version:"0.1.3-dev.10"},{tag:"v0.1.2"},{approvedSha:"b".repeat(40)},{attempt:"2"},{developmentCount:9},{unchecked:1},{checked:36},{checked:35},{acceptanceClosed:false},{ciSuccess:false},{ancestor:false},{firstDelivery:false},{existingRelease:{tag_name:"v0.1.3",draft:false,prerelease:true}}]){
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
const edgeProduct="12345678-abcd-1234-abcd-123456789abc",edgeNow=Date.parse("2027-01-01T00:00:00Z"),edgeState={productId:edgeProduct,currentVersion:"0.1.2.0",draftStatus:"none",releaseTag:"v0.1.3",releaseSha:sha,verifiedAt:"2027-01-01T00:00:00Z"};
const params={product:edgeProduct,candidateVersion:"0.1.3",releaseTag:"v0.1.3",releaseSha:sha,state:edgeState,now:edgeNow,client:"mock-id",key:"mock-key",zip:Buffer.from("fake"),notes:"test",sleep:async()=>{},interval:0,attempts:2};
test("Edge uses official v1.1 headers and only publishes after upload success",async()=>{
 const {calls,f}=mock([[202,"upload-id"],[200,"InProgress"],[200,"Succeeded"],[202,"publish-id"],[200,"Succeeded"]]);
 assert.deepEqual(await publishEdge({...params,fetcher:f}),{upload:"upload-id",publish:"publish-id"});
 assert.deepEqual(calls.map(c=>c.options.method),["POST","GET","GET","POST","GET"]);
 assert.ok(calls.every(c=>c.url.startsWith("https://api.addons.microsoftedge.microsoft.com/v1/products/"+edgeProduct+"/")&&c.options.headers.Authorization==="ApiKey mock-key"&&c.options.headers["X-ClientID"]==="mock-id"&&c.options.redirect==="error"));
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

import { createHmac } from "node:crypto";
import { assertProbeContext,createAmoJwt,verifyAmoCredentials } from "../scripts/verify-amo-credentials.mjs";
const probeEnv={GITHUB_ACTIONS:"true",GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REPOSITORY:"efem360/YouTube-Master-Hub",GITHUB_REF:"refs/heads/main",GITHUB_RUN_ATTEMPT:"1",AMO_VERIFY_REQUESTED:"true",GITHUB_SHA:sha,AMO_PROBE_APPROVED_SHA:sha};
test("AMO probe allows only explicitly requested first manual trusted main SHA",()=>{
 assert.doesNotThrow(()=>assertProbeContext(probeEnv,sha,sha));
 for(const p of [{GITHUB_EVENT_NAME:"pull_request"},{GITHUB_EVENT_NAME:"release"},{GITHUB_EVENT_NAME:"push"},{GITHUB_REF:"refs/heads/ci/store-delivery-guarded"},{GITHUB_REF:"refs/tags/v0.1.3"},{GITHUB_REPOSITORY:"fork/YouTube-Master-Hub"},{AMO_VERIFY_REQUESTED:"false"},{AMO_VERIFY_REQUESTED:""},{GITHUB_RUN_ATTEMPT:"2"},{AMO_PROBE_APPROVED_SHA:"b".repeat(40)},{GITHUB_SHA:"b".repeat(40)}])
  assert.throws(()=>assertProbeContext({...probeEnv,...p},sha,sha));
 assert.throws(()=>assertProbeContext(probeEnv,sha,"b".repeat(40)));
});
test("AMO JWT is HS256 exactly, short-lived and randomly unique",()=>{
 const [h,p,s]=createAmoJwt("fake-issuer","fake-secret",{now:1000,nonce:"fake-nonce"}).split(".");
 assert.deepEqual(JSON.parse(Buffer.from(h,"base64url").toString()),{alg:"HS256",typ:"JWT"});
 assert.deepEqual(JSON.parse(Buffer.from(p,"base64url").toString()),{iss:"fake-issuer",jti:"fake-nonce",iat:1000,exp:1060});
 assert.equal(s,createHmac("sha256","fake-secret").update(h+"."+p).digest("base64url"));
 assert.notEqual(createAmoJwt("fake","key"),createAmoJwt("fake","key"));
});
test("AMO credential proof reads only protected author HTTP status, never body",async()=>{
 let calls=0,cancelled=0;
 const fetcher=async(url,opts)=>{
  calls++;assert.equal(url,"https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/authors/");assert.equal(opts.method,"GET");assert.equal(opts.redirect,"error");assert.ok(opts.signal instanceof AbortSignal);assert.match(opts.headers.Authorization,/^JWT /);
  return{status:200,body:{cancel:async()=>{cancelled++}},json:()=>{throw new Error("must not parse private body")},text:()=>{throw new Error("must not read private body")}};
 };
 assert.deepEqual(await verifyAmoCredentials({issuer:"fake",secret:"fake",fetcher}),{verified:true,status:200});
 assert.equal(calls,1);assert.equal(cancelled,1);
});
test("AMO denied or failed probe stops, no retries or secret/network error output",async()=>{
 for(const status of [301,401,403,404,429,500]) {
  let calls=0;
  assert.deepEqual(await verifyAmoCredentials({issuer:"fake",secret:"fake",fetcher:async()=>{calls++;return{status,body:null}}}),{verified:false,status});
  assert.equal(calls,1);
 }
 let calls=0;
 await assert.rejects(verifyAmoCredentials({issuer:"fake",secret:"fake",fetcher:async()=>{calls++;throw new Error("private detail")}}),{message:"AMO read-only request failed (network, redirect, or timeout)."});
 assert.equal(calls,1);
 await assert.rejects(verifyAmoCredentials({issuer:"",secret:"fake",fetcher:async()=>{throw Error("not called")}}));
});

import {readFileSync} from "node:fs";
test("manual credential probe defaults off, no pull-request/release access to probe secrets",()=>{
 const y=readFileSync(new URL("../.github/workflows/store-publish.yml",import.meta.url),"utf8");
 assert.match(y,/verify_amo_credentials:\n[\s\S]*?default: false\n\s+type: boolean/);
 const job=y.split("\n  verify-amo-credentials:")[1];
 assert.ok(job);
 for(const expected of ["github.event_name == 'workflow_dispatch'","inputs.verify_amo_credentials == true","github.ref == 'refs/heads/main'","github.repository == 'efem360/YouTube-Master-Hub'","github.run_attempt == 1","environment: firefox-store","needs: packages"])assert.ok(job.includes(expected),expected);
 const [pre,secretStep]=job.split("One read-only authenticated author status");
 assert.doesNotMatch(pre,/secrets\.AMO_JWT/);assert.match(secretStep,/secrets\.AMO_JWT_ISSUER/);assert.match(secretStep,/secrets\.AMO_JWT_SECRET/);
 assert.match(pre,/node scripts\/verify-amo-credentials\.mjs gate/);assert.match(secretStep,/node scripts\/verify-amo-credentials\.mjs verify/);
 assert.doesNotMatch(job,/web-ext sign|publish-edge\.mjs/);
});

test("global release floor excludes every historical stable version, not just one tag",()=>{
 for(const v of ["0.0.0","0.1.0","0.1.1","0.1.2"]) {
  const tag="v"+v;assert.throws(()=>assertRelease({...release,tag,version:v,approvedTag:tag,existingRelease:{tag_name:tag,draft:false,prerelease:false}}));
 }
 assert.equal(compareNumericVersions("0.1.3","0.1.3.0"),0);
 assert.equal(compareNumericVersions("0.1.3","0.1.3.1"),-1);
 assert.equal(compareNumericVersions("0.1.10","0.1.9.65535"),1);
 assert.throws(()=>compareNumericVersions("0.1.3","0.1.03"));
});
test("Edge no mutation on unverified draft, downgrade, equality, stale/mismatched approval",async()=>{
 const tests=[
  {...params,state:null},
  {...params,state:{...edgeState,currentVersion:"0.1.3"}},
  {...params,state:{...edgeState,currentVersion:"0.1.3.0"}},
  {...params,state:{...edgeState,currentVersion:"0.1.3.1"}},
  {...params,state:{...edgeState,currentVersion:"0.2.0"}},
  {...params,state:{...edgeState,currentVersion:"not-a-version"}},
  {...params,state:{...edgeState,draftStatus:"pending"}},
  {...params,state:{...edgeState,draftStatus:"in-review"}},
  {...params,state:{...edgeState,draftStatus:"dirty-draft"}},
  {...params,state:{...edgeState,draftStatus:"approved-recovery"}},
  {...params,state:{...edgeState,draftStatus:"unknown"}},
  {...params,state:{...edgeState,productId:"another"}},
  {...params,state:{...edgeState,releaseTag:"v0.1.4"}},
  {...params,state:{...edgeState,releaseSha:"b".repeat(40)}},
  {...params,state:{...edgeState,verifiedAt:"2026-12-31T23:29:59Z"}},
  {...params,state:{...edgeState,verifiedAt:"2027-01-01T00:00:01Z"}},
  {...params,state:{...edgeState,verifiedAt:"nonsense"}},
  {...params,state:{...edgeState,verifiedAt:"2026-02-31T00:00:00Z"},now:Date.parse("2026-03-03T00:01:00Z")},
  {...params,product:"arbitrary"},
  {...params,candidateVersion:"0.1.2",releaseTag:"v0.1.2",state:{...edgeState,currentVersion:"0.1.1",releaseTag:"v0.1.2"}},
 ];
 for(const options of tests){let requests=0;await assert.rejects(publishEdge({...options,fetcher:async()=>{requests++;throw Error("Unexpected network");}}));assert.equal(requests,0);}
 assert.doesNotThrow(()=>assertEdgeUpdate(params));
 assert.doesNotThrow(()=>assertEdgeUpdate({...params,state:{...edgeState,currentVersion:"0.1.2.65535"}}));
 assert.doesNotThrow(()=>assertEdgeUpdate({...params,state:{...edgeState,verifiedAt:"2027-01-01T00:00:00.000Z"}}));
});
test("Edge dashboard preflight is read-only and precedes scoped store credentials",()=>{
 const y=readFileSync(new URL("../.github/workflows/store-publish.yml",import.meta.url),"utf8"),edge=y.split("\n  edge:")[1].split("\n  verify-amo-credentials:")[0];
 const [pre,secretStep]=edge.split("Submit Edge update for certification");
 assert.match(pre,/EDGE_APPROVED_STATE:/);assert.match(pre,/node scripts\/publish-edge\.mjs preflight/);
 assert.doesNotMatch(pre,/secrets\.EDGE_/);assert.match(secretStep,/EDGE_APPROVED_STATE:/);assert.match(secretStep,/node scripts\/publish-edge\.mjs publish/);
});

import {assertOwnerReleaseContext} from "../scripts/store-release.mjs";
const ownerContext={GITHUB_ACTIONS:"true",GITHUB_REPOSITORY:"efem360/YouTube-Master-Hub",GITHUB_EVENT_NAME:"release",GITHUB_RUN_ATTEMPT:"1",GITHUB_REF_TYPE:"tag",GITHUB_REF_PROTECTED:"true",GITHUB_REF:"refs/tags/v0.1.3",GITHUB_SHA:sha,GITHUB_ACTOR:"efem360",GITHUB_TRIGGERING_ACTOR:"efem360"};
const ownerRelease={id:123,tag_name:"v0.1.3",author:{login:"efem360"},draft:false,prerelease:false};
const ownerEvent={action:"published",repository:{full_name:"efem360/YouTube-Master-Hub",owner:{login:"efem360"}},sender:{login:"efem360"},release:ownerRelease};
test("only the owner-published protected stable tag reaches store validation",()=>{
  assert.doesNotThrow(()=>assertOwnerReleaseContext(ownerContext,ownerEvent,ownerRelease,sha));
  for(const p of [{GITHUB_ACTIONS:"false"},{GITHUB_REPOSITORY:"other/YouTube-Master-Hub"},{GITHUB_EVENT_NAME:"push"},{GITHUB_EVENT_NAME:"workflow_dispatch"},{GITHUB_RUN_ATTEMPT:"2"},{GITHUB_REF_TYPE:"branch"},{GITHUB_REF_PROTECTED:"false"},{GITHUB_REF_PROTECTED:undefined},{GITHUB_REF:"refs/tags/v0.1.4"},{GITHUB_SHA:"b".repeat(40)},{GITHUB_ACTOR:"other"},{GITHUB_TRIGGERING_ACTOR:"other"}])
    assert.throws(()=>assertOwnerReleaseContext({...ownerContext,...p},ownerEvent,ownerRelease,sha));
  for(const p of [{action:"edited"},{sender:{login:"other"}},{repository:{...ownerEvent.repository,owner:{login:"other"}}},{release:{...ownerRelease,id:0}},{release:{...ownerRelease,author:{login:"other"}}},{release:{...ownerRelease,prerelease:true}},{release:{...ownerRelease,draft:true}}])
    assert.throws(()=>assertOwnerReleaseContext(ownerContext,{...ownerEvent,...p},ownerRelease,sha));
  for(const p of [{id:124},{tag_name:"v0.1.4"},{author:{login:"other"}},{draft:true},{prerelease:true}])
    assert.throws(()=>assertOwnerReleaseContext(ownerContext,ownerEvent,{...ownerRelease,...p},sha));
});
test("protected owner release job admission and separate Edge enablement",()=>{
  const y=readFileSync(new URL("../.github/workflows/store-publish.yml",import.meta.url),"utf8");
  assert.match(y,/release:\n\s+types: \[published\]/);
  for(const [name,next] of [["firefox","edge"],["edge","verify-amo-credentials"]]){
    const job=y.split("\n  "+name+":")[1].split("\n  "+next+":")[0];
    for(const required of ["github.repository == 'efem360/YouTube-Master-Hub'","github.event_name == 'release'","github.event.action == 'published'","github.event.sender.login == 'efem360'","github.event.release.author.login == 'efem360'","github.actor == 'efem360'","github.event.release.prerelease == false","github.event.release.draft == false","github.ref_type == 'tag'","github.ref_protected == true","github.run_attempt == 1","vars.STORE_AUTO_PUBLISH == 'true'","needs: packages","environment: "+name+"-store"])
      assert.ok(job.includes(required),required);
    assert.equal(job.includes("vars.EDGE_AUTO_PUBLISH == 'true'"),name==="edge");
    assert.match(job,/node scripts\/store-release\.mjs gate/);
  }
});

test("Edge publisher must not fall back to Chrome package or manifest",()=>{
 const y=readFileSync(new URL("../.github/workflows/store-publish.yml",import.meta.url),"utf8");
 const edge=y.split("\n  edge:")[1].split("\n  verify-amo-credentials:")[0], beforeSecret=edge.split("Submit Edge update for certification")[0];
 for(const expected of ["test -f store-artifacts/edge.zip","npm run build:edge","diff -qr dist/edge","sha256sum -c SHA256SUMS"])
   assert.ok(beforeSecret.includes(expected),expected);
 const publisher=readFileSync(new URL("../scripts/publish-edge.mjs",import.meta.url),"utf8");
 assert.match(publisher,/readFileSync\("dist\/edge\/manifest\.json"/);
 assert.match(publisher,/readFileSync\("store-artifacts\/edge\.zip"/);
 assert.doesNotMatch(publisher,/readFileSync\("dist\/chrome\/manifest\.json"|readFileSync\("store-artifacts\/chrome\.zip"/);
});
