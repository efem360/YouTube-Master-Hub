import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const shaPattern = /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/;
export const isStable = version => typeof version==="string" && stable.test(version);
const numericVersion=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\.(0|[1-9]\d*))?$/;
export function compareNumericVersions(a,b) {
  if(typeof a!=="string" || typeof b!=="string" || !numericVersion.test(a) || !numericVersion.test(b)) throw Error("Invalid numeric browser version.");
  const parts=v=>v.split(".").map(x=>BigInt(x));
  const x=parts(a),y=parts(b);
  for(let i=0;i<4;i++){const l=x[i]??0n,r=y[i]??0n;if(l!==r)return l>r?1:-1;}
  return 0;
}
// This is an owner-published GitHub release, not merely a tag or a branch run.
export function assertOwnerReleaseContext(env,event,current,sha) {
  const tag=event?.release?.tag_name, owner="efem360", repo=owner+"/YouTube-Master-Hub";
  if (env.GITHUB_ACTIONS!=="true" || env.GITHUB_REPOSITORY!==repo ||
      env.GITHUB_EVENT_NAME!=="release" || env.GITHUB_RUN_ATTEMPT!=="1" ||
      env.GITHUB_REF_TYPE!=="tag" || env.GITHUB_REF_PROTECTED!=="true" ||
      env.GITHUB_REF!=="refs/tags/"+tag || env.GITHUB_SHA!==sha || !shaPattern.test(sha) ||
      env.GITHUB_ACTOR!==owner || env.GITHUB_TRIGGERING_ACTOR!==owner ||
      event?.action!=="published" || event.repository?.full_name!==repo ||
      event.repository?.owner?.login!==owner || event.sender?.login!==owner ||
      event.release?.author?.login!==owner || !Number.isSafeInteger(event.release?.id) || event.release.id<=0 ||
      event.release?.draft!==false || event.release?.prerelease!==false ||
      !/^v\d+\.\d+\.\d+$/.test(tag||"") ||
      current?.id!==event.release.id || current.tag_name!==tag ||
      current.author?.login!==owner || current.draft!==false || current.prerelease!==false)
    throw Error("Release context blocked: owner-published protected tag and identical current GitHub release required.");
}
export function assertRelease({event, tag, version, sha, approvedTag, approvedSha, attempt, existingRelease, developmentCount, checked, unchecked, acceptanceClosed, ciSuccess, ancestor, firstDelivery}) {
  if (event !== "release" || attempt !== "1" || !isStable(version) || tag !== "v"+version || compareNumericVersions(version,"0.1.2")<=0 ||
      !shaPattern.test(sha) || approvedSha !== sha || approvedTag !== tag ||
      existingRelease?.tag_name !== tag || existingRelease.draft !== false || existingRelease.prerelease !== false ||
      developmentCount < 10 || checked < 37 || unchecked !== 0 || !acceptanceClosed || !ciSuccess || !ancestor || !firstDelivery)
    throw Error("Store release blocked: stable tag, first attempt, exact owner approval, >=10 dev versions, closed 37-item live acceptance and exact main CI are required.");
}
export function validatePackages(version, chrome, firefox, license, notices, chromeLicense, firefoxLicense, chromeNotices, firefoxNotices) {
  if (!chrome || !firefox || chrome.version !== version.split("-")[0] || firefox.version !== version.split("-")[0] ||
      firefox.browser_specific_settings?.gecko?.id !== "youtube-master-hub@efem360.github.io" ||
      (isStable(version) && (chrome.version_name !== undefined || firefox.version_name !== undefined)) ||
      !license.equals(chromeLicense) || !license.equals(firefoxLicense) || !notices.equals(chromeNotices) || !notices.equals(firefoxNotices))
    throw Error("Package version, Firefox identity, or license/notice parity failed.");
}
export function countAcceptance(body) {
  return {checked:(body.match(/^\s*[-*]\s+\[[xX]\]/gm)||[]).length,unchecked:(body.match(/^\s*[-*]\s+\[ \]/gm)||[]).length};
}
const git = (...args) => execFileSync("git",args,{encoding:"utf8"}).trim();
const json = path => JSON.parse(readFileSync(path,"utf8"));
const version = () => json("package.json").version;
export function validateBuild() {
  const path = (store,file) => readFileSync(join("dist",store,file));
  validatePackages(version(),json("dist/chrome/manifest.json"),json("dist/firefox/manifest.json"),
    readFileSync("LICENSE"),readFileSync("THIRD-PARTY-NOTICES.md"),
    path("chrome","LICENSE"),path("firefox","LICENSE"),path("chrome","THIRD-PARTY-NOTICES.md"),path("firefox","THIRD-PARTY-NOTICES.md"));
}
function gh(endpoint) { return JSON.parse(execFileSync("gh",["api",endpoint],{encoding:"utf8",stdio:["ignore","pipe","pipe"]})); }
export function gate(env=process.env) {
  const e=json(env.GITHUB_EVENT_PATH), tag=e.release?.tag_name, sha=git("rev-parse","HEAD"), v=version();
  if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag) || env.GITHUB_REPOSITORY!=="efem360/YouTube-Master-Hub") throw Error("Not an approved stable release.");
  const repo=env.GITHUB_REPOSITORY;
  const release=gh("repos/"+repo+"/releases/tags/"+encodeURIComponent(tag));
  assertOwnerReleaseContext(env,e,release,sha);
  const issue=gh("repos/"+repo+"/issues/29"), checklist=countAcceptance(issue.body||"");
  const ci=gh("repos/"+repo+"/actions/workflows/ci.yml/runs?head_sha="+sha+"&branch=main&status=success&per_page=100");
  const native=gh("repos/"+repo+"/actions/workflows/native-chromium-install.yml/runs?head_sha="+sha+"&status=success&per_page=100");
  const delivery=gh("repos/"+repo+"/actions/workflows/store-publish.yml/runs?head_sha="+sha+"&event=release&per_page=100");
  const firstDelivery=delivery.total_count===1 && delivery.workflow_runs?.length===1 && String(delivery.workflow_runs[0].id)===env.GITHUB_RUN_ID;
  const ciSuccess=ci.workflow_runs?.some(r=>r.head_sha===sha&&r.conclusion==="success"&&r.head_branch==="main") &&
    native.workflow_runs?.some(r=>r.head_sha===sha&&r.conclusion==="success");
  let ancestor=false;
  try { execFileSync("git",["merge-base","--is-ancestor",sha,"origin/main"]); ancestor=git("rev-parse",tag+"^{commit}")===sha; } catch {}
  const prevVersions=new Set();
  for(const commit of git("log","--format=%H","--","package.json").split("\n")) {
    if (!commit) continue;
    try {const p=JSON.parse(git("show",commit+":package.json")).version;
      if (p.startsWith(v+"-dev.") && /^\d+$/.test(p.slice((v+"-dev.").length))) prevVersions.add(p);
    }catch{}
  }
  assertRelease({event:env.GITHUB_EVENT_NAME,attempt:env.GITHUB_RUN_ATTEMPT,tag,version:v,sha,approvedTag:env.STORE_APPROVED_TAG,approvedSha:env.STORE_APPROVED_SHA,existingRelease:release,developmentCount:prevVersions.size,...checklist,acceptanceClosed:issue.state==="closed",ciSuccess,ancestor,firstDelivery});
  if (env.STORE_RELEASE_CONFIRMATION!=="live-chrome-firefox-perf-security-verified") throw Error("Explicit release-gate attestation absent.");
  return {tag,sha,version:v};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    if(process.argv[2]==="build") {
      validateBuild();
      mkdirSync("store-artifacts",{recursive:true});
      execFileSync("git",["archive","--format=zip","--output=store-artifacts/source.zip","HEAD"]);
      for(const target of ["chrome","firefox"]) execFileSync("zip",["-qr", "../../store-artifacts/"+target+".zip","."],{cwd:"dist/"+target});
      const checks=execFileSync("sha256sum",["chrome.zip","firefox.zip","source.zip"],{cwd:"store-artifacts",encoding:"utf8"});
      writeFileSync("store-artifacts/SHA256SUMS",checks);
      console.log("Dry-run packages verified and checksummed; no store submission.");
    } else if(process.argv[2]==="gate") { validateBuild();console.log("Release gate verified",gate()); }
    else throw Error("Use build or gate.");
  } catch(error) { console.error(error.message);process.exitCode=1; }
}
