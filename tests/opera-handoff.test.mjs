import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { validateCandidate, assertOperaHandoff } from "../scripts/prepare-opera-handoff.mjs";

const chrome=Buffer.from("synthetic package bytes");
const sha="a".repeat(40), checksum=createHash("sha256").update(chrome).digest("hex");
const input={version:"0.1.2-dev.30",manifestVersion:"0.1.2",sha,chrome,checksums:checksum+"  chrome.zip\n"};
test("development artifact is candidate-only, not ready for an Opera submission",()=>{
  const c=validateCandidate(input);
  assert.equal(c.packageId,"311788");
  assert.equal(c.candidateVersion,"0.1.2-dev.30");
  assert.equal(c.sha256,checksum);
  assert.equal(c.distribution,"opera-candidate-only");
});
test("candidate byte parity and checksums fail closed",()=>{
  assert.doesNotThrow(()=>validateCandidate({...input,opera:chrome,checksums:input.checksums+checksum+"  opera-candidate.zip\n"}));
  for(const patch of [
    {sha:"bad"},{manifestVersion:"0.1.3"},{version:"0.1.2-beta"},{chrome:Buffer.alloc(0)},
    {checksums:"0".repeat(64)+"  chrome.zip\n"},
    {checksums:input.checksums+input.checksums},
    {opera:Buffer.from("different"),checksums:input.checksums+checksum+"  opera-candidate.zip\n"},
    {opera:chrome}
  ])assert.throws(()=>validateCandidate({...input,...patch}));
});
const stableCandidate=validateCandidate({...input,version:"0.1.3",manifestVersion:"0.1.3"});
const now=Date.parse("2027-01-01T00:00:00Z");
const env={GITHUB_REPOSITORY:"efem360/YouTube-Master-Hub",GITHUB_EVENT_NAME:"release",GITHUB_RUN_ATTEMPT:"1",
 GITHUB_REF_TYPE:"tag",GITHUB_REF_PROTECTED:"true",GITHUB_REF:"refs/tags/v0.1.3",GITHUB_SHA:sha,
 STORE_GATE_PASSED:"true",OPERA_HANDOFF_ENABLED:"true",STORE_APPROVED_TAG:"v0.1.3",STORE_APPROVED_SHA:sha};
const state={packageId:"311788",releaseTag:"v0.1.3",releaseSha:sha,currentVersion:"0.1.2",
 listingStatus:"approved-public",draftStatus:"none",nativeOperaAcceptance:"passed",policyReview:"passed",
 evidenceReference:"synthetic human approval fixture only",verifiedAt:"2027-01-01T00:00:00Z"};
const base={env,candidate:stableCandidate,state,now};
test("approved stable handoff remains explicitly not uploaded",()=>{
  const handoff=assertOperaHandoff(base);
  assert.equal(handoff.distribution,"owner-assisted-dashboard-update-only");
  assert.equal(handoff.status,"READY_FOR_OWNER_REVIEW_NOT_UPLOADED");
  assert.equal(handoff.dashboard,"https://addons.opera.com/developer/package/311788/");
  assert.equal(handoff.sha256,checksum);
  assert.equal(handoff.evidenceReference,undefined);
});
test("wrong source, replay, manual/PR and any historical/prerelease cannot generate approved handoff",()=>{
  for(const p of [
    {GITHUB_REPOSITORY:"fork/YouTube-Master-Hub"}, {GITHUB_EVENT_NAME:"pull_request"},{GITHUB_EVENT_NAME:"workflow_dispatch"},
    {GITHUB_RUN_ATTEMPT:"2"}, {GITHUB_REF_TYPE:"branch"}, {GITHUB_REF_PROTECTED:"false"},
    {GITHUB_REF:"refs/tags/v0.1.4"}, {OPERA_HANDOFF_ENABLED:"false"}, {STORE_GATE_PASSED:"false"},
    {GITHUB_SHA:"b".repeat(40)}, {STORE_APPROVED_SHA:"b".repeat(40)}, {STORE_APPROVED_TAG:"v0.1.4"}
  ])assert.throws(()=>assertOperaHandoff({...base,env:{...env,...p}}));
  for(const version of ["0.1.0","0.1.1","0.1.2","0.1.2-dev.30"]){
    const tag="v"+version;
    assert.throws(()=>assertOperaHandoff({...base,candidate:{...stableCandidate,candidateVersion:version},
      env:{...env,STORE_APPROVED_TAG:tag,GITHUB_REF:"refs/tags/"+tag},
      state:{...state,releaseTag:tag,currentVersion:"0.0.1"}}));
  }
});
test("moderation, drafts, native/policy acceptance and stale/mismatched state block",()=>{
  for(const p of [
    null,{packageId:"wrong"},{releaseTag:"v0.1.4"},{releaseSha:"b".repeat(40)},
    {listingStatus:"moderation"},{listingStatus:"rejected"},{listingStatus:"unknown"},
    {draftStatus:"pending"},{draftStatus:"dirty-draft"},{draftStatus:"unknown"},
    {nativeOperaAcceptance:"blocked"},{policyReview:"unknown"},{evidenceReference:" "},
    {currentVersion:"0.1.3"},{currentVersion:"0.1.4"},{currentVersion:"unknown"},
    {verifiedAt:"2026-12-31T23:29:59Z"},{verifiedAt:"2027-01-01T00:00:01Z"},{verifiedAt:"invalid"}
  ])assert.throws(()=>assertOperaHandoff({...base,state:p===null?null:{...state,...p}}));
  assert.doesNotThrow(()=>assertOperaHandoff({...base,state:{...state,verifiedAt:"2026-12-31T23:30:00Z"}}));
});
test("workflow adds only candidate packaging and guarded credential-free handoff, never a vendor call",()=>{
  const wf=readFileSync(new URL("../.github/workflows/store-publish.yml",import.meta.url),"utf8");
  const job=wf.split("\n  opera-assisted-handoff:")[1];
  assert.ok(job);
  assert.match(wf,/node scripts\/prepare-opera-handoff\.mjs prepare/);
  assert.match(job,/github.event_name == 'release'/);
  assert.match(job,/github.run_attempt == 1/);
  assert.match(job,/github.ref_protected == true/);
  assert.match(job,/environment: opera-store/);
  assert.match(job,/node scripts\/store-release\.mjs gate/);
  assert.match(job,/node scripts\/prepare-opera-handoff\.mjs handoff/);
  assert.doesNotMatch(job,/secrets\.|sessionid|publish-browser-extension|curl\s|contents: write/i);
  const source=readFileSync(new URL("../scripts/prepare-opera-handoff.mjs",import.meta.url),"utf8");
  assert.doesNotMatch(source,/\bfetch\s*\(|\bhttps\.request\s*\(|sessionid|OPERA_SESSION_ID|publish-browser-extension/i);
});
