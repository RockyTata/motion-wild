// 直接用管道跟 Chrome 说 CDP，不装任何依赖。只关自己开的那个进程。
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openBrowser() {
  if (!CHROME) throw new Error('没找到 Chrome，用环境变量 CHROME 指一下路径');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-verify-'));
  const proc = spawn(CHROME, ['--headless=new', '--no-sandbox', '--use-mock-keychain', '--mute-audio', '--no-first-run', '--hide-scrollbars', '--enable-precise-memory-info', '--js-flags=--expose-gc', `--user-data-dir=${profile}`, '--remote-debugging-pipe', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const waiting = new Map(), listeners = new Set(); let seq = 0, buf = Buffer.alloc(0);
  proc.stdio[4].on('data', (d) => {
    buf = Buffer.concat([buf, d]);
    for (let i; (i = buf.indexOf(0)) >= 0; buf = buf.subarray(i + 1)) {
      const m = JSON.parse(buf.subarray(0, i).toString());
      if (m.id) { const w = waiting.get(m.id); if (!w) continue; waiting.delete(m.id); m.error ? w.no(new Error(w.method + ' ' + m.error.message)) : w.ok(m.result); } else listeners.forEach((f) => f(m));
    }
  });
  // 浏览器偶尔会整个不回话，限时 20 秒，好让外面换一个重来，别一直干等
  const send = (method, params = {}, sessionId) => new Promise((yes, fail) => {
    const id = ++seq, t = setTimeout(() => { waiting.delete(id); fail(Object.assign(new Error(`浏览器 20 秒没回 ${method}`), { stuck: true })); }, 20000);
    const ok = (v) => { clearTimeout(t); yes(v); }, no = (e) => { clearTimeout(t); fail(e); };
    waiting.set(id, { ok, no, method }); proc.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });

  async function page({ width = 390, height = 844, before = '' } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId), errors = [], requests = [], failed = [];
    const on = (m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
      if (m.method === 'Log.entryAdded' && /error|warning/.test(m.params.entry.level)) errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
      if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url);
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failed.push(m.params.response.url);
    };
    listeners.add(on);
    for (const d of ['Page', 'Runtime', 'Log', 'Network']) await s(d + '.enable');
    await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    if (before) await s('Page.addScriptToEvaluateOnNewDocument', { source: before });
    const run = async (expression) => {
      const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: false });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const until = async (expr, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await run(expr).catch(() => false)) return true; await wait(50); } throw new Error('等不到：' + expr); };
    // 完整的按下 → 移动 → 松开。touch 走真触摸事件，mouse 走真鼠标事件
    async function gesture(points, { hold = 0, kind = 'touch', step = 16, release = true } = {}) {
      const fire = (phase, p) => (kind === 'touch'
        ? s('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[phase], touchPoints: phase === 'up' ? [] : [{ x: p[0], y: p[1] }] })
        : s('Input.dispatchMouseEvent', { type: { down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' }[phase], x: p[0], y: p[1], button: 'left', buttons: phase === 'up' ? 0 : 1, clickCount: 1 }));
      await fire('down', points[0]);
      // 按时刻表走：机器忙时发一下要几十毫秒，照样每步再等一遍，手指就越划越慢，够不到「要甩得快」的门槛
      let due = performance.now();
      for (let i = 1; i < points.length; i++) for (let k = 1; k <= 8; k++) { const [a, b] = [points[i - 1], points[i]]; await fire('move', [a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8]); due += step; await wait(Math.max(0, due - performance.now())); }
      if (hold) await wait(hold);
      if (release) await fire('up', points.at(-1));
      return () => fire('up', points.at(-1));
    }
    const shot = async (file, clip) => { const { data } = await s('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); if (file) fs.writeFileSync(file, Buffer.from(data, 'base64')); return data; };
    return { s, run, until, gesture, shot, errors, requests, failed, go: (url) => s('Page.navigate', { url }), close: async () => { listeners.delete(on); await send('Target.closeTarget', { targetId }); } };
  }
  const close = async () => {
    const gone = new Promise((r) => proc.once('exit', r));
    await Promise.race([send('Browser.close').catch(() => {}), wait(1500)]);
    if (await Promise.race([gone.then(() => false), wait(3000).then(() => true)])) { process.kill(proc.pid, 'SIGKILL'); await gone; }
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  return { page, close, pid: proc.pid };
}
