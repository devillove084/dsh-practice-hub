import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { Luogu, loadAccount, sessionFile } from './luogu.js';

// The account is shared by one private DSH installation. Do not trust forwarded headers.
export function secureLoginOrigin(req) {
  return req.socket.encrypted === true && req.headers.origin === `https://${req.headers.host}`;
}

const site = 'https://www.luogu.com.cn';
let pending;
let busy = false;

async function request(flow, path, body) {
  const headers = { 'User-Agent': 'dsh-practice-hub/0.1', Referer: site + '/auth/login' };
  if (flow.client) headers.Cookie = `_uid=${flow.uid || 0}; __client_id=${flow.client}`;
  if (body) Object.assign(headers, { 'Content-Type': 'application/json', Origin: site, 'X-CSRF-Token': flow.csrf });
  const response = await fetch(site + path, {
    method: body ? 'POST' : 'GET', headers, redirect: 'manual', signal: AbortSignal.timeout(15000),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    if (response.status === 429) throw new Error('洛谷要求稍后再试。');
    if (body) throw new Error(`洛谷未接受验证（HTTP ${response.status}），请检查输入或刷新验证码。`);
    throw new Error(`无法加载洛谷验证页面（HTTP ${response.status}）。`);
  }
  for (const line of response.headers.getSetCookie()) {
    const [key, value] = line.split(';', 1)[0].split('=');
    if (key === '__client_id' && /^[a-zA-Z0-9._~-]{16,256}$/.test(value)) flow.client = value;
    if (key === '_uid' && /^[1-9]\d*$/.test(value)) flow.uid = value;
  }
  return response;
}

async function csrf(flow) {
  const html = await (await request(flow, '/auth/login')).text();
  flow.csrf = html.match(/<meta name="csrf-token" content="([^"]+)"/)?.[1];
  if (!flow.csrf || !flow.client) throw new Error('无法初始化洛谷登录，请稍后重试。');
}

async function challenge(flow) {
  const response = await request(flow, flow.locked ? '/api/verify/captcha' : '/lg4/captcha');
  const type = response.headers.get('content-type')?.split(';')[0];
  if (!['image/jpeg', 'image/png', 'image/gif'].includes(type)) throw new Error('验证码加载失败。');
  return { id: flow.id, step: flow.locked ? 'verify' : 'password', image: `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}` };
}

async function confirmAccount(flow) {
  const { uid, client } = flow;
  const account = new Luogu(uid, client);
  await account.prepare('P1001');
  await mkdir(dirname(sessionFile), { recursive: true, mode: 0o700 });
  const temp = `${sessionFile}.${randomUUID()}`;
  try {
    await writeFile(temp, JSON.stringify({ uid, client }), { mode: 0o600, flag: 'wx' });
    await rename(temp, sessionFile);
  } finally {
    await rm(temp, { force: true });
  }
  pending = undefined;
  return { uid, step: 'connected' };
}

function required(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('请填写完整的登录信息。');
  return value;
}

async function transition(input) {
  if (input.action === 'logout') {
    pending = undefined;
    await rm(sessionFile, { force: true });
    return { step: 'signedOut' };
  }
  if (input.action === 'start') {
    const flow = { id: randomUUID() };
    await csrf(flow);
    const result = await challenge(flow);
    pending = flow;
    setTimeout(() => { if (pending === flow) pending = undefined; }, 300000).unref();
    return result;
  }
  const flow = pending;
  if (!flow || flow.id !== input.id) throw new Error('登录已过期，请重新开始。');
  if (input.action === 'refresh') return challenge(flow);
  if (input.action === 'password' && !flow.locked) {
    const username = required(input.username).trim();
    const response = await request(flow, '/do-auth/password', {
      username: /^1\d{10}$/.test(username) ? '+86' + username : username,
      password: required(input.password), captcha: required(input.captcha).trim(),
    });
    const result = await response.json();
    if (!flow.uid || result.errorMessage) throw new Error('登录失败，请检查账号、密码和验证码。');
    if (!result.locked) return confirmAccount(flow);
    flow.locked = true;
    return { id: flow.id, step: 'verify' };
  }
  if (!flow.locked) throw new Error('请先验证洛谷账号。');
  await csrf(flow);
  if (input.action === 'sendMail') {
    await request(flow, '/auth/motp/request?endpoint=1', { captcha: required(input.captcha).trim() });
    return { id: flow.id, step: 'mail' };
  }
  if (!['totp', 'mail'].includes(input.action)) throw new Error('未知的验证方式');
  const response = await request(flow, input.action === 'mail' ? '/do-auth/motp' : '/do-auth/totp', { code: required(input.code).trim() });
  const result = await response.json();
  if (result.locked || result.errorMessage) throw new Error('二次验证失败，请核对验证码。');
  return confirmAccount(flow);
}

export async function accountAction(input, secure) {
  if (input.action === 'status' || input.action === 'check') {
    const account = await loadAccount().catch(() => null);
    if (account && input.action === 'check') await account.prepare('P1001');
    return { secure, uid: account?.uid || null };
  }
  if (!secure) throw new Error('请通过 HTTPS 访问学习中心。');
  if (busy) throw new Error('正在处理上一次验证，请稍候。');
  busy = true;
  try {
    return await transition(input);
  } catch (error) {
    if (error.constructor === Error && !error.code) throw error;
    throw new Error('洛谷连接或响应异常，未完成登录操作。');
  } finally {
    busy = false;
  }
}
