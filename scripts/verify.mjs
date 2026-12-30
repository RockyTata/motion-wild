#!/usr/bin/env node
// 390×844 真 Chrome 验收：node scripts/verify.mjs [--keep 截图目录] [--url 已经在跑的展示页地址] [--only id,id 或 site] [--jobs 5]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, wait } from './lib/browser.mjs';

const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const catalog = JSON.parse(fs.readFileSync(path.join(HOME, 'dist/catalog.json'), 'utf8'));
const TMP = path.join(HOME, '.verify-tmp'), KEEP = arg('keep') && path.resolve(arg('keep'));
const OUT = KEEP || TMP; fs.mkdirSync(OUT, { recursive: true });

// 手势坐标是舞台的比例（0~1）。done 是「真的玩成了」的判断，拿 root 看结果
// 通用的横拖或点中心对不上玩法的，才在这里单写。toy() 换算 160×116 画布里的坐标（画布在舞台里居中等比缩放）
const toy = (...pts) => (w, h) => { const k = Math.min(w / 160, h / 116); return pts.map(([x, y]) => [.5 + (x - 80) * k / w, .5 + (y - 58) * k / h]); };
const arc = (cx, cy, r, from, to, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const PLAY = {
  // 绕桌面一圈，路过每张卡片时才吸得走
  'black-hole': { path: [[.5, .5], [.2, .25], [.2, .55], [.3, .8], [.76, .8], [.84, .52], [.72, .2]], hold: 300 },
  'sulking-button': { path: [[.5, .5]] }, // 点才生气，拖是在哄
  'claude-182-rotary': { path: toy(...arc(56, 58, 37, -50, 15)) }, // 扣住「1」拨到挡片
  'claude-230-reflect': { path: toy([80, 70], [80, 25]) },
  'claude-170-top': { path: toy([30, 60], [135, 60], [25, 60], [135, 60]) }, // 抽得够快才转，慢慢划不算
  'claude-204-candle': { path: toy([5, 45], [155, 45]) }, // 从火苗上快速扫过去
  'claude-177-piggy': { path: toy([128, 84], [100, 40], [68, 40], [68, 55]) }, // 硬币要送到猪背上
  'claude-202-rps': { path: toy([80, 97]) },
  'soda-tab': { path: [[.5, .6], [.5, .2]] },
  'claude-185-unplug': { path: toy([123, 57], [70, 57]) },
  'claude-221-tissue': { path: toy([80, 50], [80, 8]) },
  'fabric-wave-strings': { path: [[.4, .5], [.62, .5]] }, // 12 根弦只占中间一段
  'astra-114-rivet': { path: toy([80, 58]), hold: 800 }, // 压头要压到底才算铆上
  'astra-140-hanoi': { path: toy([35, 60]), more: [toy([80, 60])] }, // 点一根拿起，再点一根落下
  'claude-191-sleepy': { path: [[.5, .5]], more: [[[.5, .5]], [[.5, .5]]] }, // 戳三下才醒
  'claude-207-handshadow': { path: [[.5, .5]] },
  'claude-223-jar': { path: toy([80, 60], [120, 60], [40, 60], [120, 60], [40, 60], [120, 60], [40, 60], [120, 60]) }, // 来回拧 6 次
  'claude-226-radical': { path: toy([116, 52], [70, 52]) },
  'claude-227-hook': { path: toy([80, 30], [66, 72]) },
  'claude-210-fridge': { path: toy([120, 58], [30, 58]) },
  'snow-globe': { path: [[.5, .4], [.3, .4], [.7, .4], [.3, .5], [.6, .4]] },
  'runaway-button': { path: [[.68, .72]] },
  'claude-167-duck': { path: [[.5, .45], [.5, .8]], hold: 250 },
  'claude-193-useless': { path: [[.5, .5]] },
  'elevator-floor-led': { path: [[.5, .5]], done: `root.querySelector('.wg87-num').textContent === '13' && __k.includes('confirm')` },
  'tape-rewind': { path: [[.5, .5]], done: `root.textContent.includes('0000')` },
  'solar-eclipse-drag': { path: [[.3, .5], [.7, .5]] },
  'astra-102-patch': { path: [[.3, .5], [.75, .3]], done: `__k.includes('confirm')` },
  'astra-106-cabinet': { path: [[.5, .5]], hold: 350 },
  'astra-112-geneva': { path: [[.5, .5]], done: `root.textContent.includes('2')` },
  'guitar-string': { path: [[.5, .1], [.5, .9]] },
  'pull-lamp': { path: [[.5, .5], [.5, .85]] }
};
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8' };

// 宿主页故意用很容易撞上的类名，动效样式一漏就看得出来
const HOST = `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><style>body{margin:0;font:16px Georgia;color:#123;background:#fff}.box{width:360px;height:160px;margin:12px}</style>
<div class="box" id="a"></div><div class="box" id="b"></div>
<section id="probe"><h1>t</h1><p class="on">p</p><button class="card stage">b</button><div class="cell key dot">d</div><svg width="20" height="20"><circle r="4"/><text>x</text></svg><input value="i"><span>s</span></section>`;
// 赶在页面脚本之前装上记账本：全局监听、定时器、出声、震动都数得清
const SPY = `(() => {
  const L = new Map(), key = (t, a) => (t === window ? 'window' : t === document ? 'document' : 'html') + ':' + a;
  const add = EventTarget.prototype.addEventListener, del = EventTarget.prototype.removeEventListener;
  const top = (t) => t === window || t === document || t === document.documentElement || t === document.body;
  EventTarget.prototype.addEventListener = function (type, fn, o) { const t = this ?? window; if (top(t) && fn && !(o && o.once)) { const s = L.get(key(t, type)) || L.set(key(t, type), new Set()).get(key(t, type)); s.add(fn); } return add.call(t, type, fn, o); };
  EventTarget.prototype.removeEventListener = function (type, fn, o) { const t = this ?? window; if (top(t)) L.get(key(t, type))?.delete(fn); return del.call(t, type, fn, o); };
  const T = new Set(), raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame, st = setTimeout, ct = clearTimeout, si = setInterval, ci = clearInterval;
  window.requestAnimationFrame = (f) => { const id = raf((t) => { T.delete('r' + id); f(t); }); T.add('r' + id); return id; };
  window.cancelAnimationFrame = (id) => { T.delete('r' + id); caf(id); };
  window.setTimeout = (f, ...a) => { const id = st((...x) => { T.delete('t' + id); f(...x); }, ...a); T.add('t' + id); return id; };
  window.clearTimeout = (id) => { T.delete('t' + id); ct(id); };
  window.setInterval = (...a) => { const id = si(...a); T.add('i' + id); return id; };
  window.clearInterval = (id) => { T.delete('i' + id); ci(id); };
  const O = new Set();
  for (const n of ['ResizeObserver', 'MutationObserver', 'IntersectionObserver']) { const B = window[n]; window[n] = class extends B { observe(...a) { O.add(this); return super.observe(...a); } disconnect() { O.delete(this); return super.disconnect(); } }; }
  window.__noise = [];
  const AC = window.AudioContext; if (AC) window.AudioContext = class extends AC { constructor(...a) { super(...a); __noise.push('audio'); } };
  if (navigator.vibrate) Navigator.prototype.vibrate = function () { __noise.push('vibrate'); return true; };
  window.__spy = () => ({ listeners: [...L].reduce((n, [, s]) => n + s.size, 0), timers: T.size, observers: O.size });
  window.__later = (ms) => new Promise((r) => st(r, ms));
})();`;

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/host.html') return res.writeHead(200, { 'content-type': MIME['.html'] }).end(HOST);
  let f = path.join(HOME, p); if (p.endsWith('/')) f += 'index.html';
  if (!f.startsWith(HOME + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ROOT = `http://127.0.0.1:${server.address().port}/`;

const HOSTSTATE = `(() => { const css = [...document.querySelectorAll('html, body, #probe, #probe *')].map((e) => [...getComputedStyle(e)].map((k) => k + getComputedStyle(e).getPropertyValue(k)).join(';')).join('|');
  return { css, attrs: [...document.documentElement.attributes, ...document.body.attributes].map((a) => a.name + a.value).join(), body: document.body.children.length, styles: document.querySelectorAll('style').length, globals: Object.keys(window).length, sheets: document.adoptedStyleSheets.length }; })()`;
const same = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);

const spots = ({ path, more = [] }, [x, y, w, h]) => [path, ...more].map((p) => (p.call ? p(w, h) : p).map(([a, b]) => [x + a * w, y + b * h]));
// 报出来的值要和 catalog 里写的 TypeScript 类型对得上
function fits(type, v) {
  const or = type.split(' | '); if (or.length > 1) return or.some((t) => fits(t, v));
  if (type.endsWith('[]')) return Array.isArray(v) && v.every((x) => fits(type.slice(0, -2), x));
  if (type[0] === '{') { const f = type.slice(2, -2).split('; ').map((x) => x.split(': ')); return !!v && f.length === Object.keys(v).length && f.every(([k, t]) => fits(t, v[k])); }
  return /^(number|boolean|string)$/.test(type) ? typeof v === type : type === 'null' ? v === null : v === (type[0] === "'" ? type.slice(1, -1) : Number(type));
}

let bad = 0;
const report = (name, problems, note = '') => { if (problems.length) bad++; console.log(`${problems.length ? '✗' : '✓'} ${name.padEnd(22)} ${problems.length ? problems.join('；') : note}`); };
async function checkItem(browser, x, last) {
  const p = [], plan = PLAY[x.id] || { path: x.gestures.includes('drag') ? [[.35, .5], [.65, .5], [.5, .8]] : [[.5, .5]], hold: x.gestures.includes('hold') ? 400 : 0 };
  const page = await browser.page({ before: SPY });
  let kinds = [], ran = 0, said = '';
  try {
    await page.go(ROOT + 'host.html'); await page.until('document.readyState === "complete" && window.__spy && document.querySelector("#probe")');
    const host = await page.run(HOSTSTATE), idle = await page.run('__spy()');
    await page.run(`(async () => { window.__k = []; window.__v = []; window.__t = Object.assign({}, await import('/dist/${x.file}')); window.__off = __t.mount(document.querySelector('#a'), { onFeedback: (k) => __k.push(k), onChange: (v) => __v.push(v) }); })()`);
    await page.run('__later(350)');
    const extra = await page.run(`['__k','__v','__t','__off'].filter((k) => k in window).length`);
    if (await page.run('__v.length')) p.push('还没人碰就报值了');
    const dirt = same(host, await page.run(HOSTSTATE)).filter((k) => k !== 'styles' && k !== 'globals'); if (dirt.length) p.push('宿主被改了：' + dirt);
    const box = await page.run(`(() => { const r = document.querySelector('#a').getBoundingClientRect(), m = document.querySelector('#a > .mw-root'); return { x: r.x, y: r.y, width: r.width, height: r.height, full: m && m.children.length > 0 && m.offsetHeight === 160 }; })()`);
    if (!box.full) p.push('容器是空的或没撑满');
    const clip = { x: box.x, y: box.y, width: box.width, height: box.height };
    const [pts, ...more] = spots(plan, [box.x, box.y, box.width, box.height]);
    // 触摸和鼠标各来一遍，都得有反应
    for (const kind of ['touch', 'mouse']) {
      if (kind === 'mouse') { await page.run(`__off(); window.__off = __t.mount(document.querySelector('#a'), { onFeedback: (k) => __k.push(k), onChange: (v) => __v.push(v) }); __later(350)`); }
      const html0 = await page.run(`document.querySelector('#a').innerHTML`), pic0 = await page.shot(kind === 'touch' && path.join(OUT, x.id + '-1.png'), clip);
      await page.run('__k.length = __v.length = 0');
      await page.gesture(pts, { hold: plan.hold, kind });
      for (const m of more) { await wait(160); await page.gesture(m, { hold: plan.hold, kind }); }
      const pic1 = await page.shot(kind === 'touch' && path.join(OUT, x.id + '-2.png'), clip), html1 = await page.run(`document.querySelector('#a').innerHTML`);
      await page.run('__later(900)');
      const k = await page.run('__k.slice()'); kinds.push(...k);
      const v = await page.run('__v.slice()'), odd = x.onChange ? v.filter((y) => !fits(x.onChange.type, y)) : [];
      if (x.onChange ? !v.length : v.length) p.push(kind + (v.length ? ' 没写类型却报了值' : ' 没有触发 onChange'));
      if (odd.length) p.push(`onChange 类型不对：写的 ${x.onChange.type}，来的 ${JSON.stringify(odd[0])}`);
      if (v.length) said = `onChange ×${v.length}，最后 ${JSON.stringify(v.at(-1)).slice(0, 60)}`;
      if (pic0 === pic1 && html0 === html1 && pic0 === await page.shot(null, clip)) p.push(kind + ' 操作后画面没变');
      if (!k.length) p.push(kind + ' 没有触发 onFeedback');
      if (kind === 'touch') { await page.shot(path.join(OUT, x.id + '-3.png'), clip); if (plan.done && !await page.run(`(() => { const root = document.querySelector('#a'); return ${plan.done}; })()`)) p.push('没玩出该有的结果'); }
    }
    // 动到一半就拆，两种时机都试：刚松手动画正跑着、手指还按着
    for (const release of [true, false]) {
      await page.run(`__off(); window.__off = __t.mount(document.querySelector('#a')); __later(350)`);
      const lift = await page.gesture(pts, { release, step: 8 });
      const busy = await page.run('(() => { const n = __spy().timers; __off(); __off(); return n; })()'); if (!release) await lift();
      const after = await page.run('__later(80).then(__spy)'), left = same(idle, after);
      if (left.length) p.push(`${release ? '松手后' : '按着时'}卸载还剩：${left.map((k) => `${k} ${idle[k]}→${after[k]}`)}`);
      ran = Math.max(ran, busy);
    }
    await page.run('delete window.__off');
    const end = await page.run(HOSTSTATE); end.globals -= extra - 1;
    const gone = same(host, end); if (gone.length) p.push('卸载后宿主没还原：' + gone);
    if (await page.run(`document.querySelector('#a').childNodes.length`)) p.push('节点没清掉');
    // 同页两份：拆掉一份，另一份样式还得在
    const twin = await page.run(`(() => { const [a, b] = ['#a', '#b'].map((s) => __t.mount(document.querySelector(s))); const n = document.querySelectorAll('style[data-mw]').length; a(); const m = document.querySelectorAll('style[data-mw]').length; const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); b(); return [n, m, document.querySelectorAll('style[data-mw]').length, ids.length - new Set(ids).size].join(); })()`);
    if (twin !== '1,1,0,0') p.push('两份同挂不对：' + twin);
    // 反复装拆 60 次，节点和监听不能越积越多
    const heap = async () => { await page.s('HeapProfiler.collectGarbage'); await page.s('HeapProfiler.collectGarbage'); return page.s('Memory.getDOMCounters'); };
    const loop = (n) => page.run(`(async () => { for (let i = 0; i < ${n}; i++) { const off = __t.mount(document.querySelector('#a')); await __later(4); off(); } await __later(60); })()`);
    await loop(10); let h0 = await heap(); await loop(60); let h1 = await heap();
    // 浏览器偶尔留着最后一份没回收，再来一轮：真漏会接着涨
    if (h1.nodes - h0.nodes > 60 || h1.jsEventListeners - h0.jsEventListeners > 30) { h0 = h1; await loop(60); h1 = await heap(); }
    if (h1.nodes - h0.nodes > 60 || h1.jsEventListeners - h0.jsEventListeners > 30) p.push(`反复装拆在漏：节点 ${h0.nodes}→${h1.nodes}，监听 ${h0.jsEventListeners}→${h1.jsEventListeners}`);
    const noise = await page.run('__noise'); if (noise.length) p.push('没让它响却响了：' + noise);
    const ext = page.requests.filter((u) => !u.startsWith(ROOT) && !/^(data|about|blob):/.test(u)); if (ext.length) p.push('有外部请求：' + ext);
  } catch (e) { if (e.stuck && !last) throw e; p.push(e.message); }
  if (page.errors.length) p.push('控制台：' + page.errors.slice(0, 2));
  report(x.id, p, [...new Set(kinds)].join(' ') + ` ${said}（拆的时候还有 ${ran} 个定时器或动画帧在跑）`);
  await page.close();
}

const crew = [];
const open = async () => { const b = await openBrowser(); crew.push(b); return b; };
try {
  // 每个工人单开一个浏览器：同一个浏览器里只有最前面那页会走动画帧
  const only = arg('only')?.split(','), queue = catalog.items.filter((x) => x.id !== 'motion-chrome' && (!only || only.includes(x.id)));
  await Promise.all(Array.from({ length: Math.min(+(arg('jobs') || 5), queue.length) }, async () => {
    let browser = await open();
    for (let x; (x = queue.shift());) {
      try { await checkItem(browser, x); } catch (e) {
        console.log(`  ${x.id}：${e.message}，换个浏览器重来`);
        browser = await open(); await checkItem(browser, x, true);
      }
    }
  }));

  /* ---------- 展示页 ---------- */
  if (!arg('only') || arg('only') === 'site') {
    const browser = await open(), url = arg('url') || ROOT + 'site/', p = [], page = await browser.page({ before: SPY });
    const check = (ok, msg) => { if (!ok) p.push(msg); };
    try {
      await page.go(url); await page.until(`document.querySelector('.mc-sky') && document.querySelector('.card h2')?.textContent`);
      await page.run(`navigator.clipboard ? (navigator.clipboard.writeText = async (t) => { window.__copied = t; }) && 0 : (document.execCommand = () => { window.__copied = document.activeElement.value; return true; }) && 0`);
      const n = catalog.items.length - 1, tap = async (sel) => { const r = await page.run(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); await page.gesture([r]); await wait(120); };
      for (const lang of ['zh', 'en', 'ja']) { await tap(`[data-lang=${lang}]`); await wait(500); check(await page.run('document.documentElement.scrollWidth') <= 390, lang + ' 横向溢出'); check((await page.run('document.documentElement.lang')).startsWith(lang), lang + ' 没切过去'); await page.run('scrollTo(0, 0)'); await wait(700); await page.shot(path.join(OUT, `site-${lang}.png`)); }
      await tap('[data-lang=zh]');
      // 拖月亮盖过太阳，来回各一次
      const day = () => page.run('document.documentElement.dataset.theme');
      for (const name of ['1', '2']) {
        const t0 = await day(); await page.run('scrollTo(0, 0)');
        const r = await page.run(`(() => { const r = document.querySelector('.mc-sky').getBoundingClientRect(); return [r.x, r.y + r.height / 2]; })()`);
        await page.gesture([[r[0] + 65, r[1]], [r[0] + 20, r[1]]], { step: 24 }); await wait(1300);
        check(await day() !== t0, '拖日月没换主题'); await page.shot(path.join(OUT, `site-${await day()}.png`));
      }
      for (const x of catalog.items.slice(0, n)) {
        await page.run(`document.querySelector('[data-id="${x.id}"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await page.until(`'ready' in document.querySelector('[data-id="${x.id}"] .stage').dataset`); await wait(150);
        const b = await page.run(`(() => { const r = document.querySelector('[data-id="${x.id}"] .stage').getBoundingClientRect(); return [r.x, r.y, r.width, r.height, r.y + scrollY]; })()`), clip = { x: b[0], y: b[4], width: b[2], height: b[3] };
        const y0 = await page.run('scrollY'), plan = PLAY[x.id], a = plan && await page.shot(null, clip); let moved = false;
        if (plan) { for (const g of spots(plan, b)) { await page.gesture(g, { hold: plan.hold }); if (!moved) moved = a !== await page.shot(null, clip); await wait(160); } await wait(200); check(moved || a !== await page.shot(null, clip), x.id + ' 在页面里没反应'); } // 松手当下就先看一眼，有的动一下很快就停稳了
        check(await page.run('scrollY') === y0, x.id + ' 拖的时候页面跟着滚了');
        await tap(`[data-copy="${x.id}"]`);
        const text = await page.run('window.__copied || ""'), link = text.match(/https?:\/\/\S+/)?.[0];
        check(link?.includes(`${x.id}.js?v=${catalog.version}`) && /cleanup\(\)/.test(text) && /390px/.test(text), x.id + ' 复制内容不全');
        check(link === x.url && link.startsWith(catalog.homepage) && fs.existsSync(path.join(HOME, new URL(link).pathname.replace(new URL(catalog.homepage).pathname, ''))), x.id + ' 直链对不上正式地址或本地没有这个文件');
        check(!x.onChange || text.includes(x.onChange.type) && /onChange \}/.test(text), x.id + ' 复制内容没写 onChange');
        if (x.id === 'runaway-button') fs.writeFileSync(path.join(OUT, 'prompt.txt'), text);
      }
      const running = await page.run(`document.querySelectorAll('.stage[data-ready]').length`); check(running < 60, `滚完一遍还挂着 ${running} 个，没收`);
      await tap('footer [data-copy]'); check(/motion-chrome/.test(await page.run('window.__copied')), '顶栏复制不对');
      check(await page.run(`(() => { scrollTo(0, 600); return Math.abs(document.querySelector('.mc-bar').getBoundingClientRect().top) < 1; })()`), '筛选栏没吸顶');
      await wait(200); await page.shot(path.join(OUT, 'site-sticky.png'));
      const shown = () => page.run(`document.querySelectorAll('.card:not([hidden])').length`);
      await tap('[data-filter=Gemini]'); await wait(300); check(await shown() === catalog.items.filter((x) => x.author === 'Gemini').length, '作者筛选不对');
      await tap('[data-filter=ALL]'); await tap('[data-cat=light]'); check(await shown() === catalog.items.filter((x) => x.category === 'light').length, '分类筛选不对'); await tap('[data-cat=ALL]');
      await tap('[data-mc=lens]'); await wait(400); await page.s('Input.insertText', { text: '磁带' }); await wait(200); check(await shown() === catalog.items.filter((x) => x.rank && JSON.stringify([x.name, x.use]).includes('磁带')).length, '搜索不对'); await tap('[data-mc=lens]'); await wait(300); check(await shown() === n, '关搜索没还原');
      await tap('[data-mc=layout]'); await wait(700); check(await page.run(`document.querySelector('#grid').classList.contains('single')`), '换列没生效'); await page.run('scrollTo(0, 0)'); await wait(200); await page.shot(path.join(OUT, 'site-single.png')); await tap('[data-mc=layout]');
      check(!(await page.run('__noise')).length, '没开声音却响了');
      await tap('[data-mc=sfx]'); check((await page.run('__noise')).includes('audio'), '开了声音却没响');
      // 顶栏单独装拆
      const bar = await browser.page({ before: SPY });
      await bar.go(ROOT + 'host.html'); await bar.until('window.__spy && document.querySelector("#probe")');
      await bar.run('localStorage.clear()'); // 记住的主题写在 html 上，本来就该留着，这里只查别的残留
      const h0 = await bar.run(HOSTSTATE), s0 = await bar.run('__spy()');
      await bar.run(`import('/dist/items/motion-chrome.js').then(async ({ mount }) => { const off = mount(document.querySelector('#a'), { title: 'T' }); await __later(300); off(); await __later(100); })`);
      const left = [...same(h0, await bar.run(HOSTSTATE)), ...same(s0, await bar.run('__spy()'))]; check(!left.length, '顶栏卸载有残留：' + left); check(!bar.errors.length, '顶栏报错：' + bar.errors);
      await bar.close();
      const origin = new URL(url).origin, ext = page.requests.filter((u) => !u.startsWith(origin) && !/^(data|about|blob):/.test(u)); check(!ext.length, '有外部请求：' + ext); check(!page.failed.length, '有 404：' + page.failed);
    } catch (e) { p.push(e.message); }
    if (page.errors.length) p.push('控制台：' + page.errors.slice(0, 3));
    report('展示页 + 顶栏', p, url);
  }
} finally {
  await Promise.all(crew.map((b) => b.close())); server.close();
  if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true });
}
console.log(bad ? `${bad} 项没过` : '全部通过');
process.exit(bad ? 1 : 0);
