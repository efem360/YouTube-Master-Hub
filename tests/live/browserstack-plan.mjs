// Deliberately isolated from browser session, package upload and Percy code.
import { approval, credentials, readPlan } from './browserstack-gates.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
const result={provider:'BrowserStack Automate',mode:'plan',status:'BLOCKED',scope:'One read-only GET, no session or upload',checks:[]};
let stage='approval';
try{
  approval('plan');stage='credentials';const auth=credentials();stage='plan';
  result.plan=await readPlan(auth);result.status='READ_ONLY_OK';result.checks.push('GET plan capacity');
}catch{result.stage=stage;}
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/browserstack-result.json',JSON.stringify(result,null,2)+'\n');
console.log('BrowserStack plan:',result.status,'stage:',result.stage||'completed','checks:',result.checks.length);
if(result.status!=='READ_ONLY_OK')process.exitCode=1;
