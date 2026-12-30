import { copyFileSync, constants, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { compareNumericVersions, isStable } from "./store-release.mjs";

const PACKAGE_ID = "311788";
const shaPattern = /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/;
const stampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
const dashboard = "https://addons.opera.com/developer/package/311788/";
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const fail = () => { throw Error("Opera handoff blocked: exact approved stable source, completed moderation, fresh dashboard review and native Opera acceptance required."); };

export function validateCandidate({version, manifestVersion, sha, chrome, opera, checksums}) {
  if (typeof version !== "string" || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-dev\.\d+)?$/.test(version) ||
      manifestVersion !== version.split("-")[0] || !shaPattern.test(sha || "") ||
      !Buffer.isBuffer(chrome) || !chrome.length || (opera !== undefined && (!Buffer.isBuffer(opera) || !chrome.equals(opera))))
    throw Error("Opera candidate is not the exact verified Chromium build.");
  const entries = new Map();
  for (const line of checksums.trim().split("\n")) {
    const match = /^([a-f0-9]{64}) [ *]([A-Za-z0-9_.-]+)$/.exec(line);
    if (!match || entries.has(match[2])) throw Error("Invalid or duplicate artifact checksum.");
    entries.set(match[2], match[1]);
  }
  const checksum = digest(chrome);
  if (entries.get("chrome.zip") !== checksum || (opera !== undefined && entries.get("opera-candidate.zip") !== checksum))
    throw Error("Opera candidate checksum mismatch.");
  return {packageId: PACKAGE_ID, candidateVersion: version, manifestVersion, sourceSha: sha, sha256: checksum, distribution: "opera-candidate-only"};
}

export function assertOperaHandoff({env, candidate, state, now=Date.now()}) {
  if (env.GITHUB_REPOSITORY !== "efem360/YouTube-Master-Hub" || env.GITHUB_EVENT_NAME !== "release" ||
      env.GITHUB_RUN_ATTEMPT !== "1" || env.GITHUB_REF_TYPE !== "tag" || env.GITHUB_REF_PROTECTED !== "true" ||
      env.STORE_GATE_PASSED !== "true" || env.OPERA_HANDOFF_ENABLED !== "true" ||
      !candidate || candidate.packageId !== PACKAGE_ID || !isStable(candidate.candidateVersion) ||
      compareNumericVersions(candidate.candidateVersion,"0.1.2") <= 0 ||
      !shaPattern.test(candidate.sourceSha || "") || env.GITHUB_SHA !== candidate.sourceSha ||
      env.STORE_APPROVED_SHA !== candidate.sourceSha || env.STORE_APPROVED_TAG !== "v"+candidate.candidateVersion ||
      env.GITHUB_REF !== "refs/tags/"+env.STORE_APPROVED_TAG || !state || typeof state !== "object" ||
      state.packageId !== PACKAGE_ID || state.releaseTag !== env.STORE_APPROVED_TAG || state.releaseSha !== candidate.sourceSha ||
      state.listingStatus !== "approved-public" || state.draftStatus !== "none" ||
      state.nativeOperaAcceptance !== "passed" || state.policyReview !== "passed" ||
      typeof state.evidenceReference !== "string" || !state.evidenceReference.trim() ||
      typeof state.verifiedAt !== "string" || !stampPattern.test(state.verifiedAt)) fail();
  const checked = Date.parse(state.verifiedAt);
  if(!Number.isFinite(checked) || new Date(checked).toISOString() !== (state.verifiedAt.includes(".")?state.verifiedAt:state.verifiedAt.replace(/Z$/,".000Z")) ||
     !Number.isFinite(now) || checked > now || now - checked > 30*60*1000 ||
     !isStable(state.currentVersion) || compareNumericVersions(candidate.candidateVersion,state.currentVersion) <= 0) fail();
  // Human dashboard attestation only; no Opera API, login cookie, or remote mutation.
  return {
    ...candidate,
    distribution: "owner-assisted-dashboard-update-only",
    approvedTag: env.STORE_APPROVED_TAG,
    currentPublishedVersionAttested: state.currentVersion,
    dashboardReviewTime: state.verifiedAt,
    dashboard,
    status: "READY_FOR_OWNER_REVIEW_NOT_UPLOADED",
    note: "Recheck moderation, draft and exact version/hash in the official dashboard before any separately authorized manual submission. This artifact does not verify a store publication."
  };
}

function currentCandidate(requireOpera) {
  const version=JSON.parse(readFileSync("package.json","utf8")).version;
  const manifestVersion=JSON.parse(readFileSync("dist/chrome/manifest.json","utf8")).version;
  const sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
  const chrome=readFileSync("store-artifacts/chrome.zip");
  const checksums=readFileSync("store-artifacts/SHA256SUMS","utf8");
  const opera=requireOpera?readFileSync("store-artifacts/opera-candidate.zip"):undefined;
  return {version,manifestVersion,sha,chrome,checksums,opera};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    if(process.argv[2]==="prepare") {
      const input=currentCandidate(false);
      const candidate=validateCandidate(input);
      copyFileSync("store-artifacts/chrome.zip","store-artifacts/opera-candidate.zip",constants.COPYFILE_EXCL);
      writeFileSync("store-artifacts/SHA256SUMS",input.checksums.trimEnd()+"\n"+candidate.sha256+"  opera-candidate.zip\n");
      validateCandidate(currentCandidate(true));
      writeFileSync("store-artifacts/OPERA-CANDIDATE.json",JSON.stringify({...candidate,note:"Exact Chromium candidate bytes. Opera compatibility, policy acceptance and listing approval are NOT established. Not ready for submission."},null,2)+"\n",{flag:"wx"});
      console.log("Opera candidate artifact verified (no store connection or submission).");
    } else if(process.argv[2]==="handoff") {
      const candidate=validateCandidate(currentCandidate(true));
      let state;
      try{state=JSON.parse(process.env.OPERA_APPROVED_STATE||"");}catch{fail();}
      const handoff=assertOperaHandoff({env:process.env,candidate,state});
      mkdirSync("opera-handoff");
      copyFileSync("store-artifacts/opera-candidate.zip","opera-handoff/opera.zip",constants.COPYFILE_EXCL);
      writeFileSync("opera-handoff/SHA256SUMS",handoff.sha256+"  opera.zip\n",{flag:"wx"});
      writeFileSync("opera-handoff/HANDOFF.json",JSON.stringify(handoff,null,2)+"\n",{flag:"wx"});
      console.log("Owner-assisted Opera handoff artifact prepared; NOT submitted to store.");
    } else throw Error("Use prepare or handoff; no store delivery command available.");
  } catch (error) {
    console.error(error.message);
    process.exitCode=1;
  }
}
