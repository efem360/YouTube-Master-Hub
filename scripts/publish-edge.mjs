import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const base="https://api.addons.microsoftedge.microsoft.com/v1/products/";
const identifier=/^[A-Za-z0-9_-]{1,128}$/;
export async function publishEdge({product,client,key,zip,notes,fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),attempts=24,interval=10000}) {
  if (!identifier.test(product||"") || !client || !key || !zip?.length) throw Error("Edge credentials/product or package missing.");
  const root=base+product+"/submissions";
  const headers={Authorization:"ApiKey "+key,"X-ClientID":client};
  const request=async(url,method,body,contentType,expected)=>{
    const res=await fetcher(url,{method,headers:{...headers,...(contentType?{"Content-Type":contentType}:{})},...(body?{body}:{}),redirect:"error",signal:AbortSignal.timeout(30000)});
    if (res.status!==expected) throw Error("Edge "+method+" returned HTTP "+res.status+"; stop and inspect Partner Center. No mutation retry.");
    return res;
  };
  async function submit(url,body,type) {
    const res=await request(url,"POST",body,type,202);
    const location=res.headers.get("location")||"";
    // The service returns an operation ID (sometimes as a URL/path). Use only the last safe ID, never follow a returned URL with authentication.
    const id=location.split("/").filter(Boolean).at(-1);
    if(!identifier.test(id||""))throw Error("Edge did not return a valid operation ID; inspect Partner Center.");
    return id;
  }
  async function poll(url) {
    for(let i=0;i<attempts;i++){
      const result=await (await request(url,"GET",null,null,200)).json();
      if(result.status==="Succeeded")return;
      if(!["InProgress","NotStarted","Running","Queued"].includes(result.status))throw Error("Edge operation did not succeed; inspect Partner Center. No retry.");
      if(i+1<attempts)await sleep(interval);
    }
    throw Error("Edge operation still pending; inspect Partner Center. Do not rerun submission.");
  }
  const upload=await submit(root+"/draft/package",zip,"application/zip");
  console.log("Edge upload operation:",upload);
  await poll(root+"/draft/package/operations/"+upload);
  const publish=await submit(root,JSON.stringify({notes}),"application/json");
  console.log("Edge submission operation:",publish);
  await poll(root+"/operations/"+publish);
  console.log("Edge submission accepted for certification. Public store availability NOT verified.");
  return {upload,publish};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  // Only the approved stable-release job invokes this entry point; no dry-run network.
  if(process.env.STORE_GATE_PASSED!=="true" || process.env.GITHUB_EVENT_NAME!=="release" || process.env.GITHUB_RUN_ATTEMPT!=="1") {console.error("Publishing gate missing.");process.exitCode=1;}
  else try{await publishEdge({product:process.env.EDGE_PRODUCT_ID,client:process.env.EDGE_CLIENT_ID,key:process.env.EDGE_API_KEY,zip:readFileSync("store-artifacts/chrome.zip"),notes:"Verified stable YouTube Master Hub "+process.env.STORE_APPROVED_TAG+"; source "+process.env.STORE_APPROVED_SHA});}catch(error){console.error(error.message);process.exitCode=1;}
}
