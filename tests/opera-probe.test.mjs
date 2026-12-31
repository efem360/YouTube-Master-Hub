import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assertOperaProbe, verifyOperaAccess } from "../scripts/verify-opera-access.mjs";
const sha="a".repeat(40), other="b".repeat(40);
const env={GITHUB_ACTIONS:"true",GITHUB_REPOSITORY:"efem360/YouTube-Master-Hub",
 GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REF:"refs/heads/main",GITHUB_REF_PROTECTED:"true",
 GITHUB_RUN_ATTEMPT:"1",OPERA_PROBE_REQUESTED:"true",OPERA_PROBE_ENABLED:"true",
 OPERA_PROBE_SERVICE_AUTHORIZATION:"owner-and-opera-authorized-read-only",
 GITHUB_SHA:sha,OPERA_PROBE_APPROVED_SHA:sha};
const syntheticSession="fake_fixture_session_12345";
const json=body=>new Response(JSON.stringify(body),{status:200,headers:{"content-type":"application/json"}});
test("read-only probe fails closed without actual separately approved current protected main context",()=>{
 assert.doesNotThrow(()=>assertOperaProbe(env,sha,sha));
 for(const patch of [
  {GITHUB_ACTIONS:"false"},{GITHUB_REPOSITORY:"fork/repo"},{GITHUB_EVENT_NAME:"pull_request"},
  {GITHUB_EVENT_NAME:"release"},{GITHUB_REF:"refs/heads/dev"},{GITHUB_REF_PROTECTED:"false"},
  {GITHUB_RUN_ATTEMPT:"2"},{OPERA_PROBE_REQUESTED:"false"},{OPERA_PROBE_ENABLED:"false"},
  {OPERA_PROBE_SERVICE_AUTHORIZATION:""},{OPERA_PROBE_APPROVED_SHA:other},{GITHUB_SHA:other}
 ])assert.throws(()=>assertOperaProbe({...env,...patch},sha,sha));
 assert.throws(()=>assertOperaProbe(env,sha,other));
});
test("one GET to exact first-party existing package URL, no redirect, no retry, status-only result",async()=>{
 let calls=0;
 const result=await verifyOperaAccess({session:syntheticSession,fetcher:async(url,options)=>{
   calls++;assert.equal(url,"https://addons.opera.com/api/developer/packages/311788/");
   assert.equal(options.method,"GET");assert.equal(options.redirect,"error");
   assert.equal(options.headers.Cookie,"sessionid="+syntheticSession);
   assert.equal(options.body,undefined);assert.equal(Object.keys(options.headers).length,2);
   return json({id:311788,is_editable:true,is_extension:true,privateField:"fixture only"});
 }});
 assert.equal(calls,1);assert.deepEqual(result,{verified:true,status:200});
});
test("wrong identity, non-editable, invalid response, or bounded body failures are not access proof",async()=>{
 const replies=[json({id:311789,is_editable:true,is_extension:true}),json({id:311788,is_editable:false,is_extension:true}),
  json({id:311788,is_editable:true,is_extension:false}),
  new Response("<html>Login</html>",{status:200,headers:{"content-type":"text/html"}}),
  new Response("not json",{status:200,headers:{"content-type":"application/json"}}),
  new Response("x".repeat(270*1024),{status:200,headers:{"content-type":"application/json"}})];
 for(const reply of replies){const result=await verifyOperaAccess({session:syntheticSession,fetcher:async()=>reply});
   assert.deepEqual(result,{verified:false,status:200});}
});
test("non-200 body discarded and no repeated request on denied access",async()=>{
 for(const status of [401,403,404,429,503]){
  let calls=0;
  const result=await verifyOperaAccess({session:syntheticSession,fetcher:async()=>{calls++;return new Response("private fixture body",{status})}});
  assert.equal(calls,1);assert.deepEqual(result,{verified:false,status});
 }
});
test("missing or header-injection session rejected before network, redirect/network exception sanitized",async()=>{
 let calls=0;
 const fetcher=async()=>{calls++;throw Error("fixture private response "+syntheticSession)};
 for(const session of ["",null,"x; other=secret","a\r\nb", "short"])
   await assert.rejects(verifyOperaAccess({session,fetcher}),{message:"Opera read-only probe unavailable or not authorized."});
 assert.equal(calls,0);
 await assert.rejects(verifyOperaAccess({session:syntheticSession,fetcher}),{message:"Opera read-only probe unavailable or not authorized."});
 assert.equal(calls,1);
});
test("probe workflow is independently disabled, exact protected main only, credential restricted to read-only step",()=>{
 const wf=readFileSync(new URL("../.github/workflows/store-publish.yml",import.meta.url),"utf8");
 const job=wf.split("\n  verify-opera-access:")[1].split("\n  opera-assisted-handoff:")[0];
 assert.match(wf,/verify_opera_access:\n[\s\S]*?default: false\n\s+type: boolean/);
 for(const expected of ["github.event_name == 'workflow_dispatch'","github.ref == 'refs/heads/main'","github.ref_protected == true",
 "github.run_attempt == 1","vars.OPERA_PROBE_ENABLED == 'true'","environment: opera-probe"])assert.ok(job.includes(expected),expected);
 const [pre,read]=job.split("One read-only authorized package GET");
 assert.match(pre,/node scripts\/verify-opera-access\.mjs gate/);assert.doesNotMatch(pre,/secrets\./);
 assert.match(read,/secrets\.OPERA_SESSION_ID/);assert.match(read,/node scripts\/verify-opera-access\.mjs verify/);
 assert.doesNotMatch(job,/publish-edge|web-ext sign|contents: write|publish-browser-extension/);
});
