import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// Read-only compatibility probe derived from the exact public v6.2.0 source.
// This is not a documented Opera publishing API. Do not activate without
// independently confirmed permission from Opera and explicit owner approval.
const endpoint="https://addons.opera.com/api/developer/packages/311788/";
const shaPattern=/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/;
const sessionPattern=/^[A-Za-z0-9_-]{16,256}$/;
const maxBytes=256*1024;
const reject=()=>{throw Error("Opera read-only probe unavailable or not authorized.");};
export function assertOperaProbe(env,head,main) {
  if(env.GITHUB_ACTIONS!=="true" || env.GITHUB_REPOSITORY!=="efem360/YouTube-Master-Hub" ||
     env.GITHUB_EVENT_NAME!=="workflow_dispatch" || env.GITHUB_REF!=="refs/heads/main" ||
     env.GITHUB_RUN_ATTEMPT!=="1" || env.GITHUB_REF_PROTECTED!=="true" || env.OPERA_PROBE_REQUESTED!=="true" || env.OPERA_PROBE_ENABLED!=="true" ||
     env.OPERA_PROBE_SERVICE_AUTHORIZATION!=="owner-and-opera-authorized-read-only" ||
     !shaPattern.test(head||"") || head!==main || head!==env.GITHUB_SHA || head!==env.OPERA_PROBE_APPROVED_SHA) reject();
}
async function cancel(body){try{await body?.cancel();}catch{}}
async function exactPackage(response) {
  if(response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase()!=="application/json") {
    await cancel(response.body);return false;
  }
  const length=response.headers.get("content-length");
  if(length!==null && (!/^\d+$/.test(length) || Number(length)>maxBytes)){await cancel(response.body);return false;}
  const reader=response.body?.getReader();
  if(!reader)return false;
  const decoder=new TextDecoder("utf-8",{fatal:true});let count=0,raw="";
  try{
    for(;;){
      const {done,value}=await reader.read();if(done)break;
      count+=value.byteLength;if(count>maxBytes)throw Error("Response bound exceeded.");
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
    const data=JSON.parse(raw);
    return data?.id===311788 && data?.is_editable===true && data?.is_extension===true;
  }catch{try{await reader.cancel();}catch{}return false;}
  finally{reader.releaseLock();}
}
export async function verifyOperaAccess({session,fetcher=fetch}) {
  if(typeof session!=="string" || !sessionPattern.test(session))reject();
  let response;
  try{
    // Never follow redirects, alternate hosts, retries, or add CSRF/ingress
    // values. The user's separately authorized credential stays in memory.
    response=await fetcher(endpoint,{method:"GET",headers:{Accept:"application/json; version=1.0",Cookie:"sessionid="+session},redirect:"error",signal:AbortSignal.timeout(15000)});
    const status=Number.isInteger(response.status)&&response.status>=100&&response.status<=599?response.status:0;
    if(status!==200){await cancel(response.body);return {verified:false,status};}
    return {verified:await exactPackage(response),status};
  }catch{reject();}
}
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    assertOperaProbe(process.env,git("rev-parse","HEAD"),git("rev-parse","origin/main"));
    if(process.argv[2]==="gate")console.log("Opera read-only probe authorization verified: true.");
    else if(process.argv[2]==="verify"){
      const result=await verifyOperaAccess({session:process.env.OPERA_SESSION_ID});
      console.log("Opera package read-only access verified: "+String(result.verified)+"; HTTP "+String(result.status));
      if(!result.verified)process.exitCode=1;
    }else reject();
  }catch{console.error("Opera read-only probe verified: false.");process.exitCode=1;}
}
