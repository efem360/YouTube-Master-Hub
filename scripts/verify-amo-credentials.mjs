import { createHmac, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const URL="https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/authors/";
const validSha=/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/;
export function assertProbeContext(env, head, main) {
  if(env.GITHUB_ACTIONS!=="true" || env.GITHUB_EVENT_NAME!=="workflow_dispatch" ||
     env.GITHUB_REPOSITORY!=="efem360/YouTube-Master-Hub" || env.GITHUB_REF!=="refs/heads/main" ||
     env.GITHUB_RUN_ATTEMPT!=="1" || env.AMO_VERIFY_REQUESTED!=="true" ||
     !validSha.test(head||"") || head!==env.GITHUB_SHA || head!==env.AMO_PROBE_APPROVED_SHA || head!==main)
    throw Error("AMO read-only probe context rejected.");
}
export function createAmoJwt(issuer,secret,{now=Math.floor(Date.now()/1000),nonce=randomUUID()}={}) {
  if(!issuer || !secret)throw Error("AMO credentials not configured.");
  const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
  const signingInput=b64({alg:"HS256",typ:"JWT"})+"."+b64({iss:issuer,jti:nonce,iat:now,exp:now+60});
  return signingInput+"."+createHmac("sha256",secret).update(signingInput).digest("base64url");
}
export async function verifyAmoCredentials({issuer,secret,fetcher=fetch}) {
  const jwt=createAmoJwt(issuer,secret);
  let response;
  try {
    response=await fetcher(URL,{method:"GET",headers:{Authorization:"JWT "+jwt,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(15000)});
    // Authors endpoint requires authentication AND add-on authorship.
    // Do not inspect, parse, retain or log this private response body.
    await response.body?.cancel();
  } catch { throw Error("AMO read-only request failed (network, redirect, or timeout)."); }
  return {verified:response.status===200,status:response.status};
}
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    assertProbeContext(process.env,git("rev-parse","HEAD"),git("rev-parse","origin/main"));
    if(process.argv[2]==="gate") console.log("AMO read-only probe context verified: true");
    else if(process.argv[2]==="verify") {
      const result=await verifyAmoCredentials({issuer:process.env.AMO_JWT_ISSUER,secret:process.env.AMO_JWT_SECRET});
      if(!result.verified){console.error("AMO author access verified: false; HTTP "+result.status);process.exitCode=1;}
      else console.log("AMO author access verified: true; HTTP 200");
    } else throw Error("AMO read-only probe action rejected.");
  } catch { console.error("AMO read-only probe verified: false"); process.exitCode=1; }
}
