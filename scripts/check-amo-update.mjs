import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { isStable, compareNumericVersions } from "./store-release.mjs";
export function verifyAmoUpdate(data,version) {
  if(data?.guid!=="youtube-master-hub@efem360.github.io" || !isStable(version) || !isStable(data.current_version?.version||"")) throw Error("Existing AMO listing/versions not verified.");
  if(compareNumericVersions(version,data.current_version.version)<=0) throw Error("AMO version is not newer than current public version; stop.");
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const response=await fetch("https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/",{redirect:"error",signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw Error("AMO existing public listing unavailable; stop.");
    verifyAmoUpdate(await response.json(),JSON.parse(readFileSync("package.json","utf8")).version);
    console.log("AMO existing public listing identity and increasing version verified. Existing unpublished drafts require owner review.");
  }catch(e){console.error(e.message);process.exitCode=1;}
}
