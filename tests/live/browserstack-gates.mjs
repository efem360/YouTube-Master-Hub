import { Buffer } from 'node:buffer';
export const PLAN_URL = 'https://api.browserstack.com/automate/plan.json';
export const SPONSOR_END = Date.parse('2027-12-31T23:59:59Z');
export function approval(mode, env = process.env, now = Date.now()) {
  if (!['plan','chrome','percy'].includes(mode)) throw Error('operation');
  if (env.GITHUB_REPOSITORY !== 'efem360/YouTube-Master-Hub' || env.GITHUB_REF !== 'refs/heads/main' || env.GITHUB_EVENT_NAME !== 'workflow_dispatch' || env.GITHUB_RUN_ATTEMPT !== '1') throw Error('original manual main dispatch required');
  if (mode === 'plan') return;
  if (env.GITHUB_REF_PROTECTED !== 'true') throw Error('protected main required for remote session');
  if (env.BROWSERSTACK_SMOKE_ENABLED !== 'true') throw Error('remote smoke disabled');
  if (!/^[a-f0-9]{64}$/.test(env.SOURCE_SHA || '') || env.SOURCE_SHA !== env.BROWSERSTACK_APPROVED_SHA) throw Error('exact approved source SHA required');
  const verify = (value) => {
    const until = Date.parse(value || '');
    if (!Number.isFinite(until) || until <= now || until > now + 86400000 || until > SPONSOR_END) throw Error('fresh verified quota/no-overage window required');
  };
  verify(env.BROWSERSTACK_QUOTA_VERIFIED_UNTIL);
  if (mode === 'percy') {
    if (env.PERCY_VISUAL_ENABLED !== 'true' || !env.PERCY_TOKEN) throw Error('Percy visual disabled or token missing');
    verify(env.PERCY_QUOTA_VERIFIED_UNTIL);
  }
}
export function credentials(env = process.env) {
  if (!env.BROWSERSTACK_USERNAME || !env.BROWSERSTACK_ACCESS_KEY || /[:\r\n]/.test(env.BROWSERSTACK_USERNAME)) throw Error('BrowserStack credentials missing or invalid');
  return { username:env.BROWSERSTACK_USERNAME, accessKey:env.BROWSERSTACK_ACCESS_KEY,
    authorization:'Basic '+Buffer.from(`${env.BROWSERSTACK_USERNAME}:${env.BROWSERSTACK_ACCESS_KEY}`).toString('base64') };
}
export function parsePlan(data) {
  const fields=['parallel_sessions_running','parallel_sessions_max_allowed','queued_sessions'];
  if (typeof data?.automate_plan !== 'string' || !data.automate_plan.trim() || !fields.every(k=>Number.isInteger(data[k])&&data[k]>=0)) throw Error('unexpected plan response');
  const running=data.parallel_sessions_running, max=data.parallel_sessions_max_allowed, queued=data.queued_sessions;
  const eligible=!/(trial|free|expired|inactive)/i.test(data.automate_plan)&&max>running&&queued===0;
  return { running,max,queued,eligible, limitation:'Parallel capacity only; does not establish plan minutes, overage settings, or sponsorship.' };
}
export async function readPlan(auth, request=fetch) {
  const response=await request(PLAN_URL,{method:'GET',headers:{Authorization:auth.authorization,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw Error('plan API status '+response.status);
  return parsePlan(await response.json());
}
