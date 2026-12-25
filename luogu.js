import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export const sessionFile = path.join(homedir(), '.dsh', 'practice-luogu.json');
const origin = 'https://www.luogu.com.cn';
const verdicts = { 2: 'CE', 3: 'OLE', 4: 'MLE', 5: 'TLE', 6: 'WA', 7: 'RE', 11: 'SE', 12: 'AC', 14: 'UAC' };
const authorize = '请点击学习中心右上角的「登录洛谷」。';

export async function loadAccount() {
  try {
    const { uid, client } = JSON.parse(await readFile(sessionFile, 'utf8'));
    return new Luogu(uid, client);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(authorize);
    throw new Error('无法读取洛谷授权。' + authorize);
  }
}

export function parseRecord(payload, rid, pid, uid) {
  const data = payload.data ?? payload.currentData;
  const record = data?.record;
  if (!record || String(record.id) !== rid || record.problem?.pid !== pid || String(record.user?.uid) !== uid)
    throw new Error('记录的题号、账号或编号不匹配，未更新学习档案。');
  if (data.showStatus === false || record.status === -1) throw new Error('洛谷暂未公开评测结果。');
  if (record.status === 0 || record.status === 1) return null;
  const verdict = verdicts[record.status];
  if (!verdict) throw new Error('当前评测状态无法识别，请查看洛谷记录。');
  const cases = [];
  for (const sub of Object.values(record.detail?.judgeResult?.subtasks ?? {})) {
    for (const test of Object.values(sub.testCases ?? {})) {
      if (cases.length >= 50) break;
      cases.push([`#${cases.length + 1}`, verdicts[test.status] || '—',
        `${test.time ?? '—'} ms / ${test.memory ?? '—'} KB`].join('\n'));
    }
  }
  return { state: 'done', rid, verdict, score: String(record.score ?? ''), cases };
}

export class Luogu {
  constructor(uid, client) {
    if (!/^[1-9]\d{0,14}$/.test(uid) || typeof client !== 'string' || !/^[a-zA-Z0-9._~-]{16,256}$/.test(client))
      throw new Error('请核对 UID 和会话值。');
    this.uid = String(uid);
    this.client = client;
  }

  async request(route, { headers, ...options } = {}) {
    return fetch(origin + route, {
      ...options, redirect: 'manual', signal: AbortSignal.timeout(15000),
      headers: { 'User-Agent': 'dsh-practice-hub/0.1', Referer: origin + '/',
        Cookie: `_uid=${this.uid}; __client_id=${this.client}`, ...headers },
    });
  }

  async prepare(pid) {
    if (!/^[A-Za-z][A-Za-z0-9_]{1,63}$/.test(pid)) throw new Error('无效的洛谷题号');
    const response = await this.request(`/problem/${pid}`);
    if (!response.ok) throw new Error(`洛谷题目读取失败（HTTP ${response.status}）。`);
    const html = await response.text();
    const context = html.match(/<script[^>]+id="lentille-context"[^>]*>(.*?)<\/script>/s)?.[1];
    const token = html.match(/<meta name="csrf-token" content="([^"]+)"/)?.[1];
    if (!context || !token) throw new Error('洛谷未返回预期的题目页面。');
    const { user, data } = JSON.parse(context);
    if (String(user?.uid) !== this.uid) throw new Error('洛谷登录失效或账号不匹配。' + authorize);
    if (data?.problem?.pid !== pid || !data.problem.acceptLanguages?.includes(12))
      throw new Error('题目不匹配或不支持 C++17。');
    return token;
  }

  async captcha() {
    const response = await this.request('/api/verify/captcha');
    const type = response.headers.get('content-type')?.split(';')[0];
    if (!response.ok || !['image/jpeg', 'image/png', 'image/gif'].includes(type)) throw new Error('验证码加载失败，请稍后重新操作。');
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
  }

  async submit(pid, code, token, captcha) {
    // Never replay a POST on timeout: the judge might already have accepted it.
    const response = await this.request(`/fe/api/problem/submit/${pid}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token,
        Origin: origin, Referer: `${origin}/problem/${pid}` },
      body: JSON.stringify({ code, lang: 12, enableO2: 1, captcha }),
    });
    const body = await response.json();
    if (response.ok && /^[1-9]\d*$/.test(body.rid))
      return { state: 'pending', message: '已提交，等待洛谷评测…', rid: String(body.rid) };
    if (response.status === 401) throw new Error('洛谷登录失效。' + authorize);
    if (response.status === 429) throw new Error('洛谷限制了提交频率，请稍后查看记录。');
    const type = (body.errorType || body.data?.errorType)?.split('\\').pop();
    const errorData = body.errorData || body.data?.errorData || {};
    const interactive = errorData.interactive;
    if (interactive?.type === 'YIDUN' && interactive.state) {
      // Match Luogu's own submit form: sign `code` with the state key, then
      // let NCE YIDUN receive the base64url signature and optional scene.
      const scene = interactive.scene || '';
      const signature = createHmac('sha256', Buffer.from(interactive.state, 'base64url'))
        .update(String(code)).digest('base64url');
      return { state: 'interactive', interactive: {
        type: 'YIDUN',
        captchaId: '54b8e9e1557a423b8c73e7f80294dbe3',
        extraData: scene ? `${signature},${scene}` : signature,
      }, message: '洛谷要求完成人机验证。请在下方完成验证，成功后会自动重新提交。' };
    }
    if (type === 'CaptchaChallengeException')
      return { state: 'attention', openProblem: true, message: '洛谷要求网页交互验证，请前往洛谷题目页完成。' };
    if (interactive && interactive.type !== 'IMAGE')
      return { state: 'attention', openProblem: true,
        message: `洛谷要求交互式验证（${interactive.type}），暂未支持内嵌该类型，请前往洛谷题目页完成。` };
    if (interactive && interactive.type === 'IMAGE')
      return { state: 'captcha', typedImage: true,
        message: '洛谷要求图片验证。输入后按回车或点击「确认提交」。', image: await this.captcha() };
    if (type === 'CaptchaNotMatchException' || type === 'InvalidCaptchaException') {
      if (captcha) return { state: 'attention',
        message: '洛谷未通过本次验证码，已停止重试。请重新提交。' };
      return { state: 'captcha', typedImage: interactive?.type === 'IMAGE',
        message: '洛谷要求图片验证。输入后按回车或点击「确认提交」。', image: await this.captcha() };
    }
    if ((body.errorMessage || body.data?.errorMessage || '').includes('验证码'))
      return { state: 'attention', openProblem: true, message: '无法识别洛谷要求的验证方式，请到洛谷题目页核对提交记录。' };
    throw new Error(`洛谷未返回记录编号（HTTP ${response.status}），请先核对提交记录。`);
  }

  async track(pid, rid) {
    const deadline = Date.now() + 180000;
    let interval = 1200;
    while (Date.now() < deadline) {
      await delay(interval);
      const response = await this.request(`/record/${rid}?_contentOnly=1`, { headers: { 'X-Lentille-Request': 'content-only' } });
      if (!response.ok) throw new Error(`查分失败（HTTP ${response.status}），请查看原记录。`);
      const result = parseRecord(await response.json(), rid, pid, this.uid);
      if (result) return result;
      interval = Math.min(6000, interval * 1.5);
    }
    throw new Error('评测仍未结束，请查看原记录。');
  }
}
