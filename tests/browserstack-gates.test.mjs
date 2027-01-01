import test from 'node:test';import assert from 'node:assert/strict';
import {approval,credentials,parsePlan,readPlan,PLAN_URL} from './live/browserstack-gates.mjs';
const now=Date.parse('2026-12-31T08:00:00Z'),sha='a'.repeat(64),env={GITHUB_REPOSITORY:'efem360/YouTube-Master-Hub',GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_RUN_ATTEMPT:'1',BROWSERSTACK_SMOKE_ENABLED:'true',SOURCE_SHA:sha,BROWSERSTACK_APPROVED_SHA:sha,BROWSERSTACK_QUOTA_VERIFIED_UNTIL:'2026-12-31T09:00:00Z'};
test('read-only plan allows original manual main with reviewer environment only',()=>{assert.doesNotThrow(()=>approval('plan',env,now));assert.doesNotThrow(()=>approval('plan',{...env,GITHUB_REF_PROTECTED:'false'},now));for(const bad of [{GITHUB_REPOSITORY:'fork/repo'},{GITHUB_REF:'refs/pull/1/merge'},{GITHUB_EVENT_NAME:'pull_request'},{GITHUB_RUN_ATTEMPT:'2'}])assert.throws(()=>approval('plan',{...env,...bad},now));});
test('remote mode requires explicit enable, exact approved hash, fresh verified quota',()=>{assert.doesNotThrow(()=>approval('chrome',env,now));for(const bad of [{GITHUB_REF_PROTECTED:'false'},{BROWSERSTACK_SMOKE_ENABLED:'false'},{SOURCE_SHA:'b'.repeat(64)},{SOURCE_SHA:'abc'},{BROWSERSTACK_QUOTA_VERIFIED_UNTIL:''},{BROWSERSTACK_QUOTA_VERIFIED_UNTIL:'2026-12-31T07:00:00Z'},{BROWSERSTACK_QUOTA_VERIFIED_UNTIL:'2027-01-02T09:00:00Z'}])assert.throws(()=>approval('chrome',{...env,...bad},now));});
test('Percy is separate opt-in, token and quota',()=>{assert.throws(()=>approval('percy',env,now));assert.doesNotThrow(()=>approval('percy',{...env,PERCY_VISUAL_ENABLED:'true',PERCY_TOKEN:'synthetic',PERCY_QUOTA_VERIFIED_UNTIL:'2026-12-31T09:00:00Z'},now));});
test('plan capacity unknown, free, trial, full or queued fail closed',()=>{const p={automate_plan:'Automate OSS',parallel_sessions_running:0,parallel_sessions_max_allowed:1,queued_sessions:0};assert.equal(parsePlan(p).eligible,true);for(const bad of [{automate_plan:'Free trial'},{parallel_sessions_running:1},{queued_sessions:1},{parallel_sessions_max_allowed:0}])assert.equal(parsePlan({...p,...bad}).eligible,false);assert.throws(()=>parsePlan({}));});
test('Plan is one authenticated GET, rejects non-200, output has no credential',async()=>{const auth=credentials({BROWSERSTACK_USERNAME:'synthetic',BROWSERSTACK_ACCESS_KEY:'secret'});let calls=0;const p=await readPlan(auth,async(url,opts)=>{calls++;assert.equal(url,PLAN_URL);assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Basic c3ludGhldGljOnNlY3JldA==');return new Response(JSON.stringify({automate_plan:'OSS',parallel_sessions_running:0,parallel_sessions_max_allowed:1,queued_sessions:0}));});assert.equal(calls,1);assert.equal(p.eligible,true);assert.doesNotMatch(JSON.stringify(p),/secret|synthetic/);await assert.rejects(readPlan(auth,async()=>new Response('',{status:403})),/403/);});


test('workflow is manual, read-only, uses protected environment and Percy gate before CLI',async()=>{
 const {readFile}=await import('node:fs/promises');const wf=await readFile(new URL('../.github/workflows/browserstack-oss-smoke.yml',import.meta.url),'utf8');
 assert.match(wf,/workflow_dispatch:/);assert.doesNotMatch(wf,/^\s+(?:schedule|pull_request):/m);assert.match(wf,/permissions:\s*\n\s+contents: read/);assert.match(wf,/environment: browserstack-oss/);assert.ok(wf.indexOf('approval(\"percy\")')<wf.indexOf('percy exec -- node'));assert.match(wf,/if any\(rows\[k\] not in/);
});

test('plan job has only two credentials and read-only script, remote stays protected',async()=>{
 const {readFile}=await import('node:fs/promises');
 const wf=await readFile(new URL('../.github/workflows/browserstack-oss-smoke.yml',import.meta.url),'utf8');
 const plan=wf.split('  plan:\n')[1].split('  remote:\n')[0],remote=wf.split('  remote:\n')[1].split('  summary:\n')[0];
 assert.match(plan,/github.ref == 'refs\/heads\/main'/);assert.match(plan,/github.run_attempt == 1/);assert.match(plan,/inputs.operation == 'plan'/);assert.match(plan,/environment: browserstack-oss/);
 assert.doesNotMatch(plan,/ref_protected|PERCY_TOKEN|source_sha|download-artifact|npm install|browserstack-chrome-smoke/);
 assert.deepEqual([...plan.matchAll(/secrets\.([A-Z_]+)/g)].map(x=>x[1]),['BROWSERSTACK_USERNAME','BROWSERSTACK_ACCESS_KEY']);
 assert.match(remote,/github.ref_protected == true/);assert.match(remote,/needs.package.result == 'success'/);assert.match(remote,/inputs.operation == 'chrome' \|\| inputs.operation == 'percy'/);assert.doesNotMatch(remote,/inputs.operation == 'plan'/);
 const entry=await readFile(new URL('./live/browserstack-plan.mjs',import.meta.url),'utf8');assert.match(entry,/approval\('plan'\)/);assert.match(entry,/await readPlan\(auth\)/);assert.doesNotMatch(entry,/playwright|PERCY_TOKEN|upload-media|POST|connectOverCDP/);
});

// The provider selects a compatible server version from the installed Playwright client.
// This contract test deliberately does not connect to BrowserStack or consume quota.
test('Chrome smoke lets BrowserStack detect the Playwright client version without widening scope',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('./live/browserstack-chrome-smoke.mjs',import.meta.url),'utf8');
 const caps=source.match(/const caps=\{([^}]+)\}/)?.[1];assert.ok(caps);
 assert.doesNotMatch(source,/browserstack\.playwrightVersion/);
 for(const field of ["browser:'chromefortesting'","os:'Windows'","osVersion:'11'","'browserstack.username':auth.username","'browserstack.accessKey':auth.accessKey","'browserstack.uploadMedia':[upload.media_url]","'browserstack.networkLogs':false","'browserstack.debug':false","'browserstack.video':false"])assert.ok(caps.includes(field),field);
 assert.equal([...source.matchAll(/chromium\.connectOverCDP\(/g)].length,1);
 assert.match(source,/wss:\/\/cdp\.browserstack\.com\/playwright\?caps=/);
 assert.ok(source.indexOf('approval(mode)')<source.indexOf('chromium.connectOverCDP('));
});
