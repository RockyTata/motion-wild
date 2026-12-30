/* 野生动效 #167–#233（Claude 第二批，67 个）
   画面一律画在 160×116 的坐标里再整体缩放，换大图、换窄屏都不会溢出。
   所有循环走 loop()，动作停了自己结束，不留常驻 rAF。颜色直接用 CSS 变量，切深浅色不用重画。 */
window.WILD_DEMOS = window.WILD_DEMOS || [];
(() => {
  const css = document.createElement('style');
  css.textContent = `
  .wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
  .wcm-s text{pointer-events:none}
  .wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
  .wcm-f{font-family:"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
  .wcm-m{font-family:ui-monospace,Menlo,monospace}
  .wcm-p{font-weight:400;transition:opacity .25s}
  .wcm-e{transition:transform .22s cubic-bezier(.3,1.4,.5,1),opacity .22s}
  .wcm-l{transition:transform .5s cubic-bezier(.3,1.2,.4,1),opacity .4s}
  .wcm-o{transition:opacity .4s}
  `;
  document.head.appendChild(css);

  /* ---------- 小工具 ---------- */
  const H = (k) => window.WILD_HAPTIC?.play(k);
  // 只报状态变成了什么，没人接就什么都不做
  const emit = (v) => window.WILD_HAPTIC?.change?.(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.random() * a.length | 0];
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIn = (t) => t * t;
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
  const lin = (t) => t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // 实物该有的颜色固定写死，深浅色下都认得出是什么东西
  const WOOD = '#B98554', WOODD = '#8A5A34', CREAM = '#F7E9D2', INK = '#2B1D15', YEL = '#F0BE4F', GRN = '#7DA870', PINK = '#EFA79A', SKIN = '#F2C9A5';
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;

  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
  const tip = (str, y = 108) => tx(80, y, 10, str, 'k="tip" class="wcm-p" fill="var(--dim)"');
  const ACC = 'fill="var(--acc)"', DIM = 'fill="var(--dim)"', BG = 'fill="var(--bg)"', F = 'class="wcm-f"', M_ = 'class="wcm-m"';
  const ln = (d, c = 'var(--fg)', w = 2, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;

  // 建舞台；坐标统一换算成 160×116
  const sc = (st, html, touch = 'manipulation') => {
    if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
    st.innerHTML = `<svg class="wcm-s" viewBox="0 0 160 116" fill="var(--fg)" style="touch-action:${touch}"><rect x="-160" width="480" height="116" fill="transparent"/>${html}</svg>`;
    const s = st.firstElementChild;
    const at = (e) => {
      const r = s.getBoundingClientRect(), k = Math.min(r.width / 160, r.height / 116) || 1;
      return [(e.clientX - r.left - (r.width - 160 * k) / 2) / k, (e.clientY - r.top - (r.height - 116 * k) / 2) / k];
    };
    const q = (k) => s.querySelector(`[k="${k}"]`);
    return {
      s, q, qa: (k) => [...s.querySelectorAll(`[k="${k}"]`)],
      say: (str) => { const t = q('tip'); if (t) { t.textContent = str; t.style.opacity = str ? 1 : 0; } },
      tap: (fn) => s.addEventListener('click', (e) => { const [x, y] = at(e); fn(x, y); }),
      drag: ({ down, move, up }) => {
        let on = false, p;
        s.addEventListener('pointerdown', (e) => {
          if (on) return;
          const [x, y] = at(e);
          p = { x, y, sx: x, sy: y, dx: 0, dy: 0, tx: 0, ty: 0, vx: 0, vy: 0, t: e.timeStamp, far: 0 };
          if (down && down(p) === false) return;
          on = true; try { s.setPointerCapture(e.pointerId); } catch {}
        });
        s.addEventListener('pointermove', (e) => {
          if (!on) return;
          const [x, y] = at(e), dt = Math.max(4, e.timeStamp - p.t);
          p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y; p.tx = x - p.sx; p.ty = y - p.sy; p.t = e.timeStamp;
          p.vx = lerp(p.vx, p.dx / dt * 16, .6); p.vy = lerp(p.vy, p.dy / dt * 16, .6); p.far = Math.max(p.far, Math.hypot(p.tx, p.ty));
          move && move(p);
        });
        const end = () => { if (on) { on = false; up && up(p); } };
        s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
      },
    };
  };
  const loop = (el, step) => {
    let id = 0, last = 0;
    const f = (t) => { const k = clamp((t - last) / 16.67, .3, 2.5); last = t; id = 0; if (el.isConnected && step(k, t) !== false && !id) id = requestAnimationFrame(f); };
    return { go() { if (!id) { last = performance.now(); id = requestAnimationFrame(f); } }, stop() { cancelAnimationFrame(id); id = 0; }, on: () => !!id };
  };
  // 补间，返回 Promise，方便把一串动作顺着写下来
  const tw = (el, ms, fn, ease = eOut) => new Promise((ok) => {
    const t0 = performance.now();
    loop(el, () => { const t = Math.min(1, (performance.now() - t0) / ms); fn(ease(t), t); if (t >= 1) { ok(); return false; } }).go();
  });
  // 弹簧：to 换目标，kick 给一脚，set 直接摆过去
  const spr = (el, fn, k = .14, d = .78, x0 = 0) => {
    const o = { x: x0, v: 0, t: x0 };
    const L = loop(el, (dt) => {
      const n = dt > 1.2 ? 2 : 1, h = dt / n;
      for (let i = 0; i < n; i++) { o.v = (o.v + (o.t - o.x) * k * h) * Math.pow(d, h); o.x += o.v * h; }
      const done = Math.abs(o.v) < .003 && Math.abs(o.t - o.x) < .003;
      if (done) { o.x = o.t; o.v = 0; }
      fn(o.x, o.v); if (done) return false;
    });
    o.to = (t) => { o.t = t; L.go(); }; o.kick = (v) => { o.v += v; L.go(); };
    o.set = (x) => { L.stop(); o.x = o.t = x; o.v = 0; fn(x, 0); };
    fn(x0, 0); return o;
  };
  const T = (el, x = 0, y = 0, r = 0, sx = 1, sy = sx) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const C = (el, x = 0, y = 0, r = 0, sx = 1, sy = sx) => { el.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`; };
  const A = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const add = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.appendChild(g); return g; };
  // 碎屑/水滴/星点，飞完自己删
  const burst = (s, x, y, n, { c = 'var(--acc)', v = 2.4, g = .12, r = 2, up = 0, life = 38, html } = {}) => {
    const box = add(s, ''), ps = Array.from({ length: n }, (_, i) => {
      const a = rnd(0, 6.28), q = rnd(.35, 1) * v;
      return { el: add(box, html ? (typeof html === 'function' ? html(i) : html) : `<circle r="${rnd(.5, 1) * r}" fill="${Array.isArray(c) ? pick(c) : c}"/>`), x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, r: rnd(0, 360), w: rnd(-9, 9) };
    });
    box.style.pointerEvents = 'none'; let t = 0;
    loop(s, (k) => { t += k; for (const p of ps) { p.vy += g * k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.w * k; T(p.el, p.x, p.y, p.r); } box.style.opacity = clamp((life - t) / 14, 0, 1); if (t > life) { box.remove(); return false; } }).go();
  };
  // 一堆东西散架掉地上
  const tumble = (s, it, floor, ms = 1100) => new Promise((ok) => {
    let t = 0, hit = 0;
    loop(s, (k) => {
      t += k * 16.67;
      for (const p of it) {
        p.vy += .32 * k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.w * k;
        if (p.y > floor) { p.y = floor; if (p.vy > 1.6 && t - hit > 90) { hit = t; H('tick'); } p.vy *= -.34; p.vx *= .7; p.w *= .5; }
        T(p.el, p.x, p.y, p.r);
      }
      if (t > ms) { ok(); return false; }
    }).go();
  });
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  const every = (px, kind = 'tick') => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); return true; } }; };
  const D = (rank, id, name, cat, vibe, use, note, mount) => window.WILD_DEMOS.push({ rank, id: `claude-${rank}-${id}`, name, maker: 'Claude', cat, vibe, use, note, mount });

  /* ==================== 物理玩具 ==================== */

  D(167, 'duck', '按不沉的鸭子', '物理玩具', '浴缸童趣', '下拉刷新、失败后重新打气的提示', '把鸭子往水里按，松手它会蹦出水面，按得越深蹦得越高', (st) => {
    const { s, q, drag, say } = sc(st, `<g k="d"><path d="M-25-8q-3-7-4-11q9 3 14 8z" fill="${YEL}"/><ellipse rx="23" ry="14" fill="${YEL}"/><circle cx="13" cy="-18" r="11.5" fill="${YEL}"/><path d="M22-20q10 0 11 4q-5 4-12 2z" fill="#DD7434"/><circle k="e" cx="16" cy="-21" r="2" fill="${INK}"/><path d="M-12-4q8 9 17 1" fill="none" stroke="#C48F28" stroke-width="2.2" stroke-linecap="round"/></g>
      <path k="w" fill="#5FA6BE" opacity=".5"/><path k="l" fill="none" stroke="#7DBCD0" stroke-width="2"/>${tip('按住鸭子往下压', 106).replace(DIM, 'fill="var(--fg)"')}`, 'none');
    const d = q('d'), w = q('w'), l = q('l'), e = q('e'); let was = 0;
    const y = spr(s, (v, vel) => {
      T(d, 80, 58 + v, clamp(-vel * 2.4, -22, 22));
      let p = ''; const a = clamp(v * .22 + vel * .7, -9, 9);
      for (let x = -80; x <= 240; x += 8) p += `${p ? 'L' : 'M'}${x} ${(66 + a * Math.cos((x - 80) / 13) * Math.exp(-Math.abs(x - 80) / 46)).toFixed(1)}`;
      A(l, { d: p }); A(w, { d: p + 'V116H-80z' });
      if (was > 4 && v <= 4 && vel < -2) { burst(s, 80, 64, Math.min(16, -vel * 2 | 0), { v: 2.6, up: 2, r: 2.4 }); H('bubble'); }
      was = v;
    }, .05, .93);
    const tk = every(9);
    drag({ down() { say(''); H('tap'); }, move(p) { y.set(clamp(p.ty, -6, 60) * .72); tk(p.dy); A(e, { r: p.ty > 40 ? 3 : 2 }); }, up() { A(e, { r: 2 }); H('spring'); y.to(0); if (y.x > 8) y.kick(-y.x * .16); } });
  });

  D(168, 'tumbler', '不倒翁认怂', '物理玩具', '嘴硬哲学', '重试按钮、挫折后的鼓励弹窗', '怎么推都会弹回来，推到第 5 次它会躺平一会儿再起来', (st) => {
    const { s, q, drag, say } = sc(st, `<path d="M-80 101H240" stroke="var(--line)" stroke-width="2"/><g k="b"><path d="M-28 0A28 28 0 0 0 28 0C28-26 18-52 0-52S-28-26-28 0z" fill="var(--red)"/><path d="M-27-8Q0 6 27-8L28 0A28 28 0 0 1-28 0z" fill="var(--acc)"/><ellipse cy="-31" rx="15" ry="13.5" fill="${CREAM}"/><g stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"><path k="e" d="M-7-33h3M4-33h3"/><path k="m" d="M-3-26q3 3 6 0"/></g>${tx(0, 8, 13, '稳', `class="wcm-f" fill="${CREAM}"`)}</g>${tx(80, 13, 12, '推我试试', 'k="t"')}`, 'none');
    const b = q('b'), t = q('t'), m = q('m'), e = q('e'); let n = 0, lie = false, was = 0;
    const a = spr(s, (v, vel) => { T(b, 80 + v * .49, 73, v); if (!lie && was * v < 0 && Math.abs(vel) > 2) H('tick'); was = v; }, .035, .955);
    const face = (x) => { A(m, { d: ['M-3-26q3 3 6 0', 'M-3-25h6', 'M-3-24q3-3 6 0'][x] }); A(e, { d: x === 2 ? 'M-8-34l4 2M8-34l-4 2' : 'M-7-33h3M4-33h3' }); };
    drag({
      down() { if (lie) return false; H('tap'); face(1); },
      move(p) { a.set(clamp(p.tx * 1.1, -78, 78)); },
      up() {
        if (Math.abs(a.x) < 12) { face(0); a.to(0); return; }
        n++; H('spring');
        if (n % 5 === 0) {
          lie = true; const side = Math.sign(a.x) * 84; face(2); t.textContent = '行吧，我躺会儿'; H('thud');
          a.to(side); setTimeout(() => { lie = false; face(0); t.textContent = '好了，再来'; H('confirm'); a.to(0); a.kick(-side * .05); }, 2100);
        } else { a.to(0); t.textContent = ['就这？', '还行', '没吃饭吗', '有点晕'][(n % 5) - 1]; setTimeout(() => !lie && face(0), 500); }
      },
    });
  });

  D(169, 'yoyo', '溜溜球接住', '物理玩具', '课间操场', '连击签到、手速小游戏的计分', '点一下甩下去，趁它还在转再点一下收回来，晚了就没劲了', (st) => {
    const { s, q, tap } = sc(st, `<path k="l" stroke="var(--dim)" stroke-width="1.4" fill="none"/><path d="M66 0h28v9q0 5-5 5H71q-5 0-5-5z" fill="${SKIN}"/><path d="M73 14V6M80 14V6M87 14V6" stroke="#C08F68" stroke-width="1.4"/><g k="y"><circle r="16" fill="var(--red)"/><circle r="11.5" fill="var(--acc)"/><path d="M0-11.5A11.5 11.5 0 0 1 0 11.5z" fill="${CREAM}"/><circle r="3" fill="${INK}"/></g>${tx(26, 58, 26, '0', 'k="n" class="wcm-m"')}${tx(26, 78, 9, '连接', DIM)}${tx(133, 64, 10, '点一下甩', 'k="t" ' + DIM)}`);
    const y = q('y'), l = q('l'), t = q('t'), nn = q('n'); let L = 0, a = 0, sp = 0, m = 'hand', c = 0;
    const put = () => { T(y, 80, 30 + L, a); A(l, { d: `M80 12V${14 + L}` }); };
    const lp = loop(s, (k) => {
      a += sp * k;
      if (m === 'down') { L += 5.4 * k; if (L >= 66) { L = 66; m = 'spin'; H('thud'); t.textContent = '收！'; } }
      else if (m === 'spin') { sp -= .27 * k; if (sp <= 3) { m = 'dead'; sp = 3; c = 0; nn.textContent = 0; t.textContent = '没劲了'; H('reject'); } }
      else if (m === 'dead') { sp *= Math.pow(.93, k); if (sp < .05) { put(); return false; } }
      else if (m === 'up') { L -= 6 * k; if (L <= 0) { L = 0; m = 'hand'; put(); nn.textContent = ++c; t.textContent = c > 4 ? '高手' : '接住'; H('confirm'); return false; } }
      else if (m === 'wind') { L -= 1.7 * k; sp = 9; if (L <= 0) { L = 0; m = 'hand'; put(); t.textContent = '再甩'; H('tap'); return false; } }
      put();
    });
    put();
    tap(() => { if (m === 'hand') { m = 'down'; sp = 30; t.textContent = ''; H('zip'); } else if (m === 'spin') { m = 'up'; H('pluck'); } else if (m === 'dead') { m = 'wind'; t.textContent = '慢慢卷'; H('tick'); } lp.go(); });
  });

  D(170, 'top', '抽打小陀螺', '物理玩具', '胡同冬天', '专注计时保温、活动助力加速', '左右来回抽它，抽得勤就站得稳，一偷懒它就开始晃，最后倒下', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><path d="M-24-34h48L3 2h-6z"/></clipPath><ellipse k="sh" cx="80" cy="95" rx="20" ry="4" opacity=".16"/><g k="t"><g clip-path="url(#${id})"><rect x="-26" y="-36" width="52" height="40" fill="${WOOD}"/><g k="b"></g><path d="M-24-34h48L3 2h-6z" fill="none" stroke="${WOODD}" stroke-width="1.5"/></g><ellipse cy="-34" rx="24" ry="6" fill="#D6A472"/><ellipse k="r" cy="-34" rx="15" ry="3.4" fill="none" stroke="var(--red)" stroke-width="2.4"/><circle cy="4" r="3.4" fill="#8D8D92"/></g><path k="w" fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linecap="round"/>${tip('左右抽它')}`, 'none');
    const t = q('t'), b = q('b'), w = q('w'); b.innerHTML = [0, 1, 2, 3].map((i) => `<rect x="${i * 18}" y="-36" width="7" height="40" fill="var(--red)"/>`).join('');
    let v = 0, a = 0, ph = 0, fall = 68, dir = 1;
    const put = () => { const wob = v > .4 ? Math.max(0, 6 - v) * 3.6 : 0; T(b, -36 + ((a % 18) + 18) % 18); T(t, 80 + Math.sin(ph * .7) * wob * .3, 91 - fall * .12, v > .4 ? Math.sin(ph) * wob + fall : fall); };
    const lp = loop(s, (k) => {
      a += v * dir * k * 1.5; ph += .16 * k; v *= Math.pow(.9925, k);
      if (v > .8) fall *= Math.pow(.8, k); else { if (fall < 1) { H('thud'); say('倒了，再抽'); fall = 1; } fall = Math.min(68, fall * Math.pow(1.13, k)); }
      put(); if (v <= .8 && fall >= 68) { v = 0; return false; }
    }); put();
    const whip = (p) => A(w, { d: `M${p.x} ${p.y}Q${(p.x + 80) / 2} ${p.y - 22} 80 72` });
    let hit = 0;
    drag({ down(p) { whip(p); w.style.opacity = 1; }, move(p) { whip(p); const n = performance.now(); if (Math.abs(p.vx) > 3 && n - hit > 170) { hit = n; dir = Math.sign(p.vx); v = Math.min(11, v + 2.4); H(v > 8 ? 'pluck' : 'tap'); say(v > 9 ? '稳如老狗' : ''); lp.go(); } }, up() { w.style.opacity = 0; } });
  });

  D(171, 'slinky', '弹簧圈下楼', '物理玩具', '九十年代玩具', '新手分步引导、流程进度展示', '点一下，彩色弹簧圈就自己翻着跟头一级一级走下楼', (st) => {
    const N = 15, P = [[26, 38], [60, 58], [94, 78], [128, 98]];
    const { s, q, tap, say } = sc(st, `<path d="M-80 38H43V58H77V78H111V98H240V116H-80z" fill="var(--card)" stroke="var(--line)"/><g k="g">${Array.from({ length: N }, (_, i) => `<ellipse rx="11.5" ry="3.8" fill="none" stroke="color-mix(in srgb,var(--red) ${100 - i * 7}%,var(--acc))" stroke-width="2.1"/>`).join('')}</g>${P.map((p, i) => tx(p[0], p[1] + 9, 9, i + 1, DIM)).join('')}${tx(112, 24, 11, '点它下楼', 'k="tip" ' + DIM)}`);
    const rs = [...q('g').children]; let at = 0, busy = false;
    const draw = (a, b, h) => rs.forEach((r, i) => { const t = i / (N - 1), u = 1 - t, mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - h; const x = u * u * a[0] + 2 * u * t * mx + t * t * b[0], y = u * u * a[1] + 2 * u * t * my + t * t * b[1]; const dx = 2 * u * (mx - a[0]) + 2 * t * (b[0] - mx), dy = 2 * u * (my - a[1]) + 2 * t * (b[1] - my); T(r, x, y, h > 1 ? clamp(Math.atan2(dx, -dy) * 57.3, -180, 180) : 0); });
    const top = (p) => [p[0], p[1] - 22], foot = (p) => [p[0], p[1] - 3];
    draw(foot(P[0]), top(P[0]), 0);
    tap(async () => {
      if (busy) return; busy = true; say('');
      if (at === 3) { await tw(s, 200, (v) => { q('g').style.opacity = 1 - v; }); at = 0; emit(0); draw(foot(P[0]), top(P[0]), 0); await tw(s, 200, (v) => { q('g').style.opacity = v; }); }
      while (at < 3) {
        const a = foot(P[at]), a2 = top(P[at]), b = foot(P[at + 1]), b2 = top(P[at + 1]);
        H('tick');
        await tw(s, 300, (v) => draw(a, [lerp(a2[0], b[0], v), lerp(a2[1], b[1], v * v)], Math.sin(v * Math.PI * .62) * 30), eIO);
        H('tap');
        // 后脚跟上来，翻过去变成新的顶
        await tw(s, 290, (v) => draw([lerp(a[0], b2[0], v), lerp(a[1], b2[1], v) - Math.sin(v * Math.PI) * 6], b, 28 * (1 - v)), eIO);
        rs.reverse(); at++; emit(at); draw(b, b2, 0);
      }
      H('confirm'); say('到了，再点回楼上'); busy = false;
    });
  });

  D(172, 'jenga', '抽积木高塔', '物理玩具', '手抖实验', '删减功能演示、风险提示小游戏', '一块一块往外抽，哪层只剩边上一块，整座塔就垮给你看', (st) => {
    const { s, q, tap } = sc(st, `<path d="M-80 104H240" stroke="var(--line)" stroke-width="2"/><g k="g"></g>${tx(24, 48, 24, '0', 'k="n" class="wcm-m"')}${tx(24, 67, 9, '抽走', DIM)}${tx(136, 58, 10, '点一块', 'k="t" ' + DIM)}`);
    const g = q('g'), nn = q('n'), t = q('t'); let R, n, busy;
    const reset = () => {
      n = 0; busy = false; emit(0); nn.textContent = 0; g.innerHTML = '';
      R = Array.from({ length: 7 }, (_, r) => [0, 1, 2].map((c) => { const el = add(g, `<rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="${[WOOD, '#C99763', '#AD7A4B'][(r + c * 2) % 3]}" stroke="${WOODD}" stroke-width=".8"/><path d="M-5-1.5h9M-4 2h6" stroke="${WOODD}" stroke-width=".8" opacity=".5"/>`); const o = { el, x: 61 + c * 19, y: 97 - r * 12.6 }; T(el, o.x, o.y); return o; }));
    };
    reset();
    tap(async (x, y) => {
      if (busy) return;
      const r = clamp(Math.round((97 - y) / 12.6), 0, 6), c = clamp(Math.round((x - 61) / 19), 0, 2), o = R[r][c];
      if (!o || o.out || Math.abs(x - 80) > 36) return;
      if (r === 6) { t.textContent = '顶层不行'; H('reject'); return; }
      busy = true; o.out = true; H('zip'); nn.textContent = ++n; emit(n);
      const dir = c === 0 ? -1 : c === 2 ? 1 : pick([-1, 1]);
      await tw(s, 260, (v) => { T(o.el, o.x + dir * v * 56, o.y); o.el.style.opacity = 1 - v; });
      const left = R[r].map((b, i) => !b.out && i).filter((i) => i !== false);
      const bad = !left.length || (left.length === 1 && left[0] !== 1);
      const lean = bad ? (left[0] === 0 ? 1 : -1) : 0;
      const ups = R.slice(r + 1).flat().filter((b) => !b.out);
      await tw(s, 320, (v, k) => ups.forEach((b) => T(b.el, b.x + Math.sin(k * 15) * (1 - k) * 2 + lean * v * (97 - b.y - r * 12.6) * .12, b.y, lean * v * 5)), lin);
      if (bad) {
        H('shatter'); t.textContent = n > 5 ? '厉害了' : '垮了';
        await tumble(s, ups.map((b) => ({ ...b, vx: lean * rnd(.4, 2.6), vy: rnd(-1.5, .5), r: lean * 5, w: rnd(-9, 9) })), 97);
        await wait(500); reset(); t.textContent = '再来';
      } else { t.textContent = ['稳', '呼', '别抖', '小心'][n % 4]; H('tick'); busy = false; }
    });
  });

  D(173, 'stack', '加购叠叠高', '物理玩具', '剁手警告', '购物车加购动画、凑单上限提醒', '点一下加一件货，越堆越晃，堆到第 8 件直接翻车', (st) => {
    const CS = ['var(--acc)', 'var(--red)', GRN, CREAM, WOOD, YEL];
    const { s, q, tap } = sc(st, `<path d="M-80 108H240" stroke="var(--line)" stroke-width="2"/><g k="g"></g><g k="c">${ln('M34 78h9l7 18h58l6-14H45', 'var(--fg)', 3)}<circle cx="59" cy="103" r="4.5"/><circle cx="99" cy="103" r="4.5"/></g>${tx(141, 40, 22, '0', 'k="n" class="wcm-m"')}${tx(141, 57, 9, '件', DIM)}${tx(20, 40, 10, '点我', 'k="t" ' + DIM)}`);
    const g = q('g'), n = q('n'), t = q('t'); let B = [], busy = false;
    const pos = (b, i, a) => [b.x + a * i * i * .34, 82 - i * 10, a * i * .8];
    const sway = spr(s, (a) => B.forEach((b, i) => { if (!b.drop) T(b.el, ...pos(b, i, a)); }), .05, .94);
    tap(async () => {
      if (busy) return; busy = true;
      const i = B.length, wd = [34, 28, 38, 26, 32, 24, 30, 26][i], b = { x: 80 + rnd(-4, 4), drop: true };
      b.el = add(g, `<rect x="${-wd / 2}" y="-5" width="${wd}" height="10" rx="1.5" fill="${CS[i % 6]}"/><path d="M-3-5h6v10h-6z" fill="${INK}" opacity=".22"/>`); B.push(b);
      const [x, y] = pos(b, i, sway.x);
      await tw(s, 170, (v) => T(b.el, x, lerp(-10, y, v)), eIn);
      b.drop = false; H(i > 4 ? 'thud' : 'tap'); n.textContent = i + 1; emit(i + 1); t.textContent = ['', '再来', '不多', '还行', '悬了', '别了', '真别', '啊'][i]; sway.kick((i % 2 ? -1 : 1) * i * .28);
      if (i === 7) {
        await wait(260); H('shatter'); t.textContent = '翻车';
        await tumble(s, B.map((b, i) => { const p = pos(b, i, sway.x); b.drop = true; return { el: b.el, x: p[0], y: p[1], r: p[2], vx: rnd(.6, 3) * (i / 4), vy: -rnd(0, 2), w: rnd(-8, 8) }; }), 101);
        await tw(s, 300, (v) => { g.style.opacity = 1 - v; }); g.innerHTML = ''; g.style.opacity = 1; B = []; sway.set(0); n.textContent = 0; emit(0); t.textContent = '重来';
      }
      busy = false;
    });
  });

  D(174, 'tiltvol', '跷跷板调音量', '物理玩具', '反人类设计', '愚人节彩蛋、趣味音量设置', '按住左边或右边把轨道压斜，让小球自己滚到你要的音量', (st) => {
    const { s, q, drag, say } = sc(st, `<path d="M80 62l11 24H69z" fill="var(--dim)"/><g k="b"><rect x="-62" y="-3.5" width="124" height="7" rx="3.5" fill="var(--card)" stroke="var(--line)"/><rect k="f" x="-62" y="-3.5" height="7" rx="3.5" fill="var(--acc)"/><circle k="o" r="9" cy="-12"/></g>${tx(80, 22, 24, '50', 'k="n" class="wcm-m"')}${tip('按住一头压下去')}`, 'none');
    const b = q('b'), o = q('o'), f = q('f'), n = q('n'); let x = 0, v = 0, a = 0, to = 0, last = 50; const tk = gate(34);
    const put = () => { T(b, 80, 60, a); A(o, { cx: x }); A(f, { width: x + 62 }); const p = Math.round((x + 53) / 1.06); if (p !== last) { last = p; n.textContent = p; emit(p); tk('tick'); } };
    const lp = loop(s, (k) => {
      a += (to - a) * .14 * k; v = (v + Math.sin(a / 57.3) * .42 * k) * Math.pow(.985, k); if (!to) v *= Math.pow(.9, k);
      x += v * k; if (Math.abs(x) > 53) { x = Math.sign(x) * 53; if (Math.abs(v) > 1.2) H('thud'); v *= -.35; }
      put(); if (!to && Math.abs(a) < .05 && Math.abs(v) < .02) { a = 0; put(); return false; }
    }); put();
    const set = (p) => { to = clamp((p.x - 80) * .34, -20, 20) || .1; lp.go(); };
    drag({ down(p) { H('tap'); say(''); set(p); }, move: set, up() { to = 0; lp.go(); say(last > 90 ? '邻居来敲门了' : last < 8 ? '你在说什么？' : '差不多得了'); } });
  });

  D(175, 'coin', '抛硬币立住', '物理玩具', '选择困难', '帮用户做二选一的小工具', '点一下抛硬币替你决定，可每到第 4 次它会立在桌上不表态', (st) => {
    const { s, q, tap } = sc(st, `<path d="M-80 98H240" stroke="var(--line)" stroke-width="2"/><ellipse k="h" cx="80" cy="98" rx="20" ry="3" opacity=".18"/><g k="c"><circle r="22" fill="${YEL}" stroke="#B98A2C" stroke-width="2.5"/><circle r="16.5" fill="none" stroke="#B98A2C" stroke-dasharray="1.5 2.5"/>${tx(0, 1, 17, '去', `k="f" class="wcm-f" fill="#5D410E"`)}</g>${tx(80, 14, 11, '去还是不去？点它', 'k="t" ' + DIM)}`);
    const c = q('c'), f = q('f'), h = q('h'), t = q('t'); let n = 0, busy = false; T(c, 80, 74);
    tap(async () => {
      if (busy) return; busy = true; n++; emit(null); H('pluck'); t.textContent = '';
      const edge = n % 4 === 0, yes = Math.random() < .5, tn = 6; let side = 0;
      await tw(s, 900, (v) => {
        const y = 74 - Math.sin(v * Math.PI) * 50, a = v * tn * Math.PI, cs = Math.cos(a), k = Math.floor((a + Math.PI / 2) / Math.PI);
        if (k !== side) { side = k; f.textContent = (k % 2 ? !yes : yes) ? '去' : '不去'; A(f, { 'font-size': f.textContent === '去' ? 17 : 13 }); H('tick'); }
        T(c, 80, y, 0, 1, Math.max(.06, Math.abs(cs))); A(h, { rx: 20 - Math.sin(v * Math.PI) * 11 });
      }, lin);
      H('thud'); emit(edge ? 'edge' : yes ? 'yes' : 'no');
      if (edge) { await tw(s, 900, (v, k) => { T(c, 80, 75, Math.sin(k * 22) * (1 - k) * 12, .13 + (1 - v) * .3, 1); A(h, { rx: 4 }); }); t.textContent = '它也不想替你选'; H('reject'); }
      else { await tw(s, 260, (v, k) => T(c, 80, 74 - Math.abs(Math.sin(k * 6.3)) * 6 * (1 - k)), lin); A(h, { rx: 20 }); t.textContent = yes ? '去，别磨蹭' : '不去，躺着'; H('confirm'); }
      busy = false;
    });
  });

  D(176, 'egg', '颠锅煎蛋', '物理玩具', '早餐手艺', '卡片翻面、换一批内容的手势', '手指往上一甩，煎蛋就飞起来翻个面，甩得猛能多翻几圈', (st) => {
    const { s, q, drag, say } = sc(st, `<g k="p"><rect x="26" y="1" width="52" height="6" rx="3" fill="${WOODD}"/><path d="M-36-4h72l-5 13q-1 3-5 3h-52q-4 0-5-3z" fill="#55525C"/><path d="M-36-4h72" stroke="#8D8A95" stroke-width="2.5" stroke-linecap="round"/></g><g k="e"><path d="M-24 3q-3-6 5-6h38q8 0 5 6q-24 3-48 0z" fill="${CREAM}"/><path d="M-24 3q24 4 48 0" stroke="#C98B3C" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-10-3a10 7.5 0 0 1 20 0z" fill="#F2A63B"/><path d="M-5-6q2-2 5-2" stroke="#FFE1A8" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>${tx(80, 107, 10, '往上甩一下', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const pan = q('p'), e = q('e'); let y = 0, v = 0, r = 0, w = 0, air = false, n = 0;
    const py = spr(s, (d) => { T(pan, 70, 82 + d, -d * .3); if (!air) T(e, 70, 73 + d, r - d * .3); }, .16, .74);
    const lp = loop(s, (k) => {
      v += .27 * k; y += v * k; r += w * k; T(e, 70, 73 + y, r);
      if (v > 0 && y >= 0) {
        air = false; y = 0; const half = Math.round(r / 180), turns = Math.abs(half); r = (half % 2) * 180; n += turns; H('thud'); burst(s, 70, 74, 6, { c: YEL, v: 1.8, up: 1, r: 1.5, life: 22 });
        py.kick(3); say(turns ? `${turns % 2 ? (r ? '翻面了' : '又翻回来') : '转了整圈'} · 共 ${n} 次` : '没翻过去'); return false;
      }
    });
    drag({ down() { H('tick'); }, move(p) { if (air) return; py.set(clamp(p.ty, -26, 14) * .6);
      if (p.vy < -2.4 || (p.ty < -30 && p.dy < 0)) { air = true; const q = clamp(-p.vy, 3, 13); v = -(3.6 + q * .19); y = 0; const T0 = -2 * v / .27, tn = q > 10 ? 3 : q > 7 ? 2 : 1; w = tn * 180 / T0; H('zip'); lp.go(); py.to(0); } }, up() { py.to(0); } });
  });

  D(177, 'piggy', '喂胖存钱猪', '物理玩具', '养成储蓄', '记账入账、攒钱目标打卡', '把硬币拖到猪背上投进去，喂一枚胖一圈，撑了会打嗝吐币', (st) => {
    const { s, q, drag, say } = sc(st, `<path d="M-80 99H240" stroke="var(--line)" stroke-width="2"/><g k="p"><path d="M-17 14v9M15 14v9" stroke="#D98476" stroke-width="7" stroke-linecap="round"/><path d="M26-3q9-4 5-9" stroke="#D98476" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse rx="28" ry="20" fill="${PINK}"/><path d="M-19-14l-3-11 11 5z" fill="#D98476"/><ellipse cx="-27" cy="2" rx="6" ry="7" fill="#D98476"/><circle cx="-28.5" cy="0" r="1.1" fill="${INK}"/><circle cx="-28.5" cy="4" r="1.1" fill="${INK}"/><circle k="e" cx="-17" cy="-5" r="2" fill="${INK}"/><path d="M-5-18.4h14" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g><g k="c"><circle r="9" fill="${YEL}" stroke="#B98A2C" stroke-width="1.8"/>${tx(0, .5, 10, '1', `class="wcm-m" fill="#7A5716"`)}</g>${tx(124, 28, 17, '¥0', 'k="n" class="wcm-m"')}${tip('把硬币拖到猪背上', 109)}`, 'none');
    const p = q('p'), c = q('c'), nn = q('n'); let n = 0, hold = false, busy = false; const HX = 128, HY = 84;
    const fat = spr(s, (v) => T(p, 66, 78 - 20 * (v - 1) * .9, 0, v, v), .18, .74, .82);
    let cx = null, cy = null; const put = () => cx && cy && T(c, cx.x, cy.x); cx = spr(s, put, .14, .76, HX); cy = spr(s, put, .14, .76, HY);
    T(c, HX, HY);
    drag({
      down(e) { if (busy || Math.hypot(e.x - cx.x, e.y - cy.x) > 34) return false; hold = true; H('tick'); say(''); cx.set(e.x); cy.set(e.y); },
      move(e) { cx.set(e.x); cy.set(e.y); },
      async up(e) {
        hold = false; const top = 78 - 38 * fat.x;
        if (Math.abs(e.x - 68) < 26 && e.y < top + 26) {
          busy = true; await tw(s, 200, (v) => T(c, lerp(e.x, 68, v), lerp(e.y, top - 6, v), 0, 1 - v * .75, 1)); await tw(s, 130, (v) => { T(c, 68, top - 6 + v * 14, 0, .25, 1); c.style.opacity = 1 - v; });
          n++; nn.textContent = '¥' + n; emit(n); H('confirm'); fat.to(.82 + n * .095); fat.kick(.05);
          if (n === 6) { say('嗝——'); await wait(550); H('shatter'); burst(s, 68, 30, 10, { v: 3, up: 3, g: .17, life: 60, html: `<circle r="5" fill="${YEL}" stroke="#B98A2C"/>` }); n = 0; nn.textContent = '¥0'; emit(0); fat.to(.82); await wait(500); say('又饿了'); }
          cx.set(HX + 40); cy.set(HY); c.style.opacity = 1; cx.to(HX); busy = false;
        } else { H('spring'); cx.to(HX); cy.to(HY); }
      },
    });
  });

  D(178, 'claw', '抓娃娃差一点', '物理玩具', '商场执念', '抽奖活动、领券失败的安慰', '左右拖爪子，松手就抓，前两次总在出口前掉，第三次才给你', (st) => {
    const toy = (c, i) => `<g><circle cx="-6" cy="-8" r="4" fill="${c}"/><circle cx="6" cy="-8" r="4" fill="${c}"/><circle r="10" fill="${c}"/><circle cx="-3.5" cy="-1" r="1.4" fill="${INK}"/><circle cx="3.5" cy="-1" r="1.4" fill="${INK}"/><path d="M-2.5 3.5q2.5 ${i === 1 ? -2 : 2} 5 0" stroke="${INK}" stroke-width="1.2" fill="none"/></g>`;
    const { s, q, drag, say } = sc(st, `<rect x="10" y="9" width="140" height="88" rx="7" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/><path d="M14 16H146" stroke="var(--dim)" stroke-width="2.5"/><path d="M118 97V74h28v23z" fill="${INK}" opacity=".35"/>${tx(132, 86, 9, '出口', `fill="${CREAM}"`)}<g k="t">${toy(PINK, 0)}${toy(YEL, 1)}${toy(GRN, 2)}</g><path k="l" stroke="var(--dim)" stroke-width="2"/><g k="c"><rect x="-8" y="-4" width="16" height="8" rx="3" fill="var(--red)"/><path k="a" stroke="var(--fg)" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${tx(80, 107, 10, '拖到娃娃上面再松手', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const c = q('c'), l = q('l'), a = q('a'), ts = [...q('t').children], H0 = [32, 62, 92]; let x = 47, y = 26, op = 1, n = 0, busy = false;
    const put = () => { T(c, x, y); A(l, { d: `M${x} 16V${y - 4}` }); const o = 5 + op * 6; A(a, { d: `M-5 4L${-o} 12L${-o + 5} 20M5 4L${o} 12L${o - 5} 20` }); };
    const home = () => ts.forEach((t, i) => { T(t, H0[i], 86); t.style.opacity = 1; }); home(); put(); const tk = every(10);
    drag({
      down(p) { if (busy) return false; H('tap'); },
      move(p) { x = clamp(x + p.dx, 24, 104); tk(p.dx); put(); },
      async up() {
        busy = true; say(''); let i = 0; H0.forEach((h, k) => { if (Math.abs(h - x) < Math.abs(H0[i] - x)) i = k; }); const hit = Math.abs(H0[i] - x) < 12;
        await tw(s, 520, (v) => { y = 26 + v * 44; put(); }, eIO); await tw(s, 160, (v) => { op = 1 - v; put(); }); H('thud');
        const car = (v) => { if (hit) T(ts[i], x, y + 16, v); };
        await tw(s, 560, (v) => { y = 70 - v * 42; put(); car(Math.sin(v * 9) * 5); }, eIO);
        if (!hit) { say('抓了个寂寞'); H('reject'); }
        else {
          n++; const win = n % 3 === 0, x0 = x, to = win ? 132 : 108;
          await tw(s, 620, (v) => { x = lerp(x0, to, v); put(); car(Math.sin(v * 12) * 6); }, eIO);
          if (win) { op = 1; put(); H('confirm'); await tw(s, 380, (v) => { T(ts[i], 132, lerp(y + 16, 92, v), v * 40); ts[i].style.opacity = v > .8 ? 0 : 1; }, eIn); say('到手！'); burst(s, 132, 74, 12, { c: [YEL, 'var(--acc)', GRN], up: 1.5 }); }
          else { op = .5; put(); H('shatter'); const yy = y + 16; await tw(s, 420, (v) => T(ts[i], lerp(x, H0[i], v * .9), lerp(yy, 86, v * v), v * 200), lin); say(n % 3 === 1 ? '就差一点' : '老板调过爪子'); }
        }
        await wait(500); const x1 = x, y1 = y; await tw(s, 360, (v) => { x = lerp(x1, 47, v); y = lerp(y1, 26, v); op = Math.max(op, v); put(); }); home(); busy = false;
      },
    });
  });

  /* ==================== 机械拟物 ==================== */

  D(179, 'toaster', '吐司机弹通知', '机械拟物', '热乎早餐', '消息提醒、任务完成的弹出通知', '把右边拉杆按到底，烤一会儿，面包片带着消息弹出来', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><rect x="-80" y="-60" width="320" height="120"/></clipPath><g clip-path="url(#${id})"><g k="t"><path d="M-27 34V-6q-8-3-6-11q2-8 13-8h40q11 0 13 8q2 8-6 11v40z" fill="#E3B06D" stroke="#A86F33" stroke-width="3"/>${tx(0, 0, 13, '饭好了', `k="m" class="wcm-f" fill="#6B3F16"`)}</g></g><rect x="30" y="54" width="90" height="46" rx="12" fill="var(--red)"/><rect x="38" y="54" width="74" height="4" rx="2" fill="${INK}" opacity=".55"/><rect x="38" y="66" width="50" height="4" rx="2" fill="#fff" opacity=".28"/><path d="M42 100v4M108 100v4" stroke="var(--fg)" stroke-width="5"/><path d="M127 60V92" stroke="var(--dim)" stroke-width="3" stroke-linecap="round"/><rect k="l" x="117" y="-4" width="20" height="9" rx="4"/><circle k="g" cx="104" cy="84" r="4" fill="${YEL}" opacity=".25"/>${tx(80, 109.5, 9, '按下拉杆', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const t = q('t'), l = q('l'), g = q('g'), m = q('m'), MS = ['饭好了', '到点了', '发工资', '有人赞']; let n = 0, busy = false, d = 0; const tk = every(7);
    const ty = spr(s, (v) => T(t, 75, v, (v - 46) * .05), .1, .84, 46);
    const lv = spr(s, (v) => T(l, 0, 63 + v), .3, .6);
    drag({
      down() { if (busy) return false; H('tick'); },
      move(p) { d = clamp(p.ty, 0, 26); lv.set(d); ty.set(46 + d * 1.5); tk(p.dy); },
      async up() {
        if (busy) return; if (d < 20) { lv.to(0); ty.to(46); d = 0; H('spring'); return; }
        busy = true; d = 0; H('thud'); lv.set(26); ty.set(86); say('烤着呢'); m.textContent = MS[++n % 4];
        for (let i = 0; i < 4; i++) { A(g, { opacity: 1 }); H('tick'); await wait(170); A(g, { opacity: .3 }); await wait(170); }
        H('confirm'); say('叮！'); lv.to(0); ty.to(38); ty.kick(-7); burst(s, 75, 50, 9, { c: '#A86F33', up: 2, v: 2, r: 1.4 }); await wait(700); busy = false;
      },
    });
  });

  D(180, 'shredder', '碎纸机吞稿', '机械拟物', '办公室解恨', '彻底删除文件、清空草稿箱', '把稿子往下塞，机器一口咬住，从下面吐出一把纸条', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><rect x="-80" y="-60" width="320" height="112"/></clipPath><clipPath id="${id}b"><rect x="-80" y="66" width="320" height="60"/></clipPath><g clip-path="url(#${id})"><g k="p"><rect x="-27" y="-60" width="54" height="60" fill="${CREAM}"/>${tx(0, -39, 10, '第 1 稿', `k="t" class="wcm-f" fill="${INK}"`)}<path d="M-20-29H20M-20-22H14M-20-15H20M-20-8H8" stroke="${INK}" stroke-width="2" opacity=".45"/></g></g><g clip-path="url(#${id}b)"><g k="o"></g></g><rect x="36" y="50" width="88" height="19" rx="5" fill="var(--fg)"/><path d="M48 53.5H112" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/><circle cx="116" cy="62" r="2.4" fill="var(--ok)"/>${tx(144, 40, 10, '往下塞', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const p = q('p'), o = q('o'), t = q('t'); let n = 1, y = 48, busy = false; const tk = every(5);
    const strips = Array.from({ length: 9 }, (_, i) => { const g = add(o, `<rect x="-2.3" y="-60" width="4.6" height="60" fill="${i % 3 === 1 ? '#E6D3B4' : CREAM}"/>`); return { el: g, x: 56 + i * 6, k: rnd(.86, 1), b: rnd(-5, 5) }; });
    const put = (sh = 0) => { T(p, 80 + sh, y); const d = clamp(y - 50, 0, 60); strips.forEach((e) => T(e.el, e.x + sh, 66 + d * e.k, e.b * d / 60)); }; put();
    const eat = async () => {
      busy = true; say(''); const y0 = y; const g = gate(60);
      await tw(s, 900 * (112 - y0) / 62, (v) => { y = lerp(y0, 112, v); put(rnd(-.8, .8)); g('tick'); }, lin);
      H('thud'); await tw(s, 450, (v) => strips.forEach((e, i) => T(e.el, e.x + (i - 4) * v * 5, 66 + 60 * e.k + v * 70, e.b * (1 + v * 5))), eIn);
      n++; t.textContent = n > 6 ? '用第 1 稿' : `第 ${n} 稿`; y = -4; put(); await tw(s, 300, (v) => { y = lerp(-4, 48, v); put(); }, eBack); H('confirm'); busy = false;
    };
    drag({ down() { if (busy) return false; H('tick'); }, move(e) { if (busy) return; y = clamp(48 + e.ty * .6, 44, 90); put(); if (y > 50) tk(e.dy); if (y > 60) { H('zip'); eat(); } }, up() { if (busy) return; const y0 = y; tw(s, 200, (v) => { if (!busy) { y = lerp(y0, 48, v); put(); } }); } });
  });

  D(181, 'stapler', '订书机合并', '机械拟物', '文具脆响', '合并文件、多条消息打包转发', '桌上几张散纸，咔嚓按一下就对齐订成一份', (st) => {
    const { s, q, qa, tap, say } = sc(st, `${[0, 1, 2].map((i) => `<g k="p"><rect x="-26" y="-32" width="52" height="64" rx="2" fill="${['#E9D6B8', '#F1E2C8', CREAM][i]}" stroke="#C9B490" stroke-width=".8"/><path d="M-18-8h36M-18 1h30M-18 10h34M-18 19h20" stroke="${INK}" stroke-width="2" opacity=".3"/></g>`).join('')}<path k="s" d="M-6 0h12" stroke="#77747E" stroke-width="2.6" stroke-linecap="round" opacity="0"/><g k="m"><path d="M-4 14H56" stroke="var(--dim)" stroke-width="6" stroke-linecap="round"/><g k="a"><path d="M-62-5q0-6 7-6H-4q6 0 6 6v5H-62z" fill="var(--red)"/><rect x="-60" y="0" width="58" height="4" fill="var(--fg)"/></g><circle cx="50" cy="8" r="5"/></g>${tx(80, 110, 10, '点一下订起来', 'k="tip" class="wcm-p" ' + DIM)}`);
    const ps = qa('p'), a = q('a'), m = q('m'), sp = q('s'); let on = false, busy = false, n = 0, R; ps.forEach((p) => p.classList.add('wcm-l')); T(m, 84, 34); T(sp, 58, 34, -30);
    const mess = () => { R = [[46, 66, -14], [72, 58, 10], [58, 62, -3]]; ps.forEach((p, i) => C(p, ...R[i])); };
    const arm = (v) => T(a, 48, 8, lerp(16, 1, v)); mess(); arm(0);
    tap(async () => {
      if (busy) return; busy = true;
      if (on) { ps.forEach((p) => { C(p, -90, 62, -20); }); A(sp, { opacity: 0 }); H('zip'); await wait(420); ps.forEach((p) => { p.style.transition = 'none'; C(p, 58, 170, 0); }); s.getBoundingClientRect(); ps.forEach((p) => { p.style.transition = ''; }); mess(); say('又来三张'); H('tick'); on = false; }
      else {
        ps.forEach((p, i) => C(p, 58 + i, 62 - i, 0)); await wait(300);
        await tw(s, 90, arm, eIn); H('thud'); A(sp, { opacity: 1 }); await tw(s, 260, (v) => { arm(1 - v); T(m, 84, 34 + Math.sin(v * 9) * (1 - v) * 3); }); H('tick'); on = true; say(`3 张变 1 份 · 第 ${++n} 份`);
      }
      busy = false;
    });
  });

  D(182, 'rotary', '转盘拨号', '机械拟物', '老式座机', '验证码输入、复古客服入口', '手指扣住数字转到底再松开，拨盘哒哒哒地转回去', (st) => {
    const ang = (i) => -50 - 30 * i, X = 56, Y = 58;
    const pt = (a, r) => [Math.cos(a / 57.296) * r, Math.sin(a / 57.296) * r];
    const { s, q, drag } = sc(st, `<circle cx="${X}" cy="${Y}" r="52" fill="var(--red)"/><circle cx="${X}" cy="${Y}" r="48" fill="${CREAM}"/>${Array.from({ length: 10 }, (_, i) => { const [x, y] = pt(ang(i), 37); return tx(X + x, Y + y, 11, (i + 1) % 10, `class="wcm-m" fill="${INK}"`); }).join('')}<g k="d"><path fill-rule="evenodd" d="M-48 0a48 48 0 1 0 96 0a48 48 0 1 0-96 0z${Array.from({ length: 10 }, (_, i) => { const [x, y] = pt(ang(i), 37); return `M${x - 8.6} ${y}a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0-17.2 0z`; }).join('')}" fill="${INK}" opacity=".82"/><circle r="19" fill="${CREAM}"/>${tx(0, 0, 9, '拨我', `class="wcm-f" fill="${INK}"`)}</g><path d="M${X + 29} ${Y + 5}L${X + 52} ${Y + 9}" stroke="#A9A5B0" stroke-width="4" stroke-linecap="round"/>${tx(133, 30, 10, '拨 3 位', 'k="t" ' + DIM)}${tx(133, 58, 22, '___', 'k="n" class="wcm-m"')}`, 'none');
    const d = q('d'), n = q('n'), t = q('t'); let r = 0, i = -1, max = 0, pa = 0, num = '', busy = false; const tk = every(15);
    const A0 = (p) => Math.atan2(p.y - Y, p.x - X) * 57.296; T(d, X, Y);
    drag({
      down(p) { if (busy) return false; const a = A0(p), rr = Math.hypot(p.x - X, p.y - Y); if (rr < 20 || rr > 56) return false; let b = 99; for (let k = 0; k < 10; k++) { const g = Math.abs(((a - ang(k)) % 360 + 540) % 360 - 180); if (g < b) { b = g; i = k; } } if (b > 16) return false; max = 60 + 30 * i; pa = a; r = 0; H('tap'); },
      move(p) { const a = A0(p), g = ((a - pa) % 360 + 540) % 360 - 180; pa = a; const o = r; r = clamp(r + g, 0, max); tk(r - o); if (r === max && o < max) H('thud'); T(d, X, Y, r); },
      async up() {
        busy = true; const r0 = r, ok = r0 > max - 14; const g = every(15);
        await tw(s, 120 + r0 * 2.6, (v) => { const x = r0 * (1 - v); g(r - x); r = x; T(d, X, Y, r); }, lin);
        if (ok) { num += (i + 1) % 10; n.textContent = num.padEnd(3, '_'); emit(num); H('confirm'); t.textContent = '嘟'; if (num.length === 3) { t.textContent = num === '520' ? '我也是' : '接通中'; await wait(1100); t.textContent = num === '520' ? '在呢' : '对方已挂'; H(num === '520' ? 'heartbeat' : 'reject'); await wait(900); num = ''; n.textContent = '___'; emit(num); t.textContent = '再拨'; } } else if (r0 > 8) t.textContent = '要转到底';
        busy = false;
      },
    });
  });

  D(183, 'abacus', '算盘拨数', '机械拟物', '账房先生', '数量选择、金额输入的彩蛋', '点一颗珠子，它和同伴一起靠过去，上面立刻报数，点数字归零', (st) => {
    const X = [30, 55, 80, 105, 130];
    const bead = (r, i, up) => `<g k="b" data-r="${r}" data-i="${i}" class="wcm-e"><path d="M-10 0L-5-5H5L10 0L5 5H-5z" fill="${up ? 'var(--red)' : WOOD}" stroke="${INK}" stroke-opacity=".35"/></g>`;
    const { s, q, qa, tap } = sc(st, `${tx(80, 11, 17, '0', 'k="n" class="wcm-m"')}<rect x="12" y="23" width="136" height="87" rx="5" fill="none" stroke="${WOODD}" stroke-width="5"/>${X.map((x) => `<path d="M${x} 25V108" stroke="var(--dim)" stroke-width="1.6"/>`).join('')}<rect x="12" y="44" width="136" height="4" fill="${WOODD}"/>${X.map((_, r) => bead(r, 0, 1) + [0, 1, 2, 3].map((i) => bead(r, i, 0)).join('')).join('')}`);
    const st0 = X.map(() => [0, 0]), bs = qa('b');
    const put = () => { emit(Number(st0.map(([u, l]) => u * 5 + l).join(''))); bs.forEach((b, k) => { const r = +b.dataset.r, up = k % 5 === 0, i = +b.dataset.i; C(b, X[r], up ? (st0[r][0] ? 38 : 31) : 54 + i * 10.6 + (i < st0[r][1] ? 0 : 11)); }); q('n').textContent = Number(st0.map(([u, l]) => u * 5 + l).join('')).toLocaleString('en'); }; put();
    tap((x, y) => {
      if (y < 21) { st0.forEach((v) => { v[0] = v[1] = 0; }); put(); H('zip'); return; }
      const r = clamp(Math.round((x - 30) / 25), 0, 4), v = st0[r];
      if (y < 46) v[0] ^= 1; else { const e = y < 54 + v[1] * 10.6 - 5 ? Math.floor((y - 48.7) / 10.6) : Math.floor((y - 59.7) / 10.6), i = clamp(e, 0, 3); v[1] = i < v[1] ? i : i + 1; }
      put(); H('tap'); setTimeout(() => H('tick'), 90);
    });
  });

  D(184, 'tape', '卷尺弹回', '机械拟物', '装修现场', '下拉加载、时间跨度选择', '捏住尺头往右拉，松手唰一下缩回去，壳子还会被撞得跳起来', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><rect x="48" y="0" width="200" height="116"/></clipPath><path d="M-80 88H240" stroke="var(--line)" stroke-width="2"/><g clip-path="url(#${id})"><g k="t"><rect x="-130" y="72" width="130" height="12" fill="${YEL}"/>${Array.from({ length: 27 }, (_, i) => `<path d="M${-i * 5} 72v${i % 5 ? 4 : 7}" stroke="${INK}" stroke-width="1"/>`).join('')}<path d="M0 69V90" stroke="var(--dim)" stroke-width="4" stroke-linecap="round"/></g></g><g k="c"><path d="M-24 25V-6q0-19 21-19H7q17 0 17 17v33z" fill="var(--red)"/><circle cx="-1" cy="1" r="13" fill="${CREAM}"/>${tx(-1, 1.5, 9, '5 米', `fill="${INK}"`)}</g>${tx(98, 34, 28, '0', 'k="n" class="wcm-m"')}${tx(98, 56, 10, '厘米', DIM)}${tip('拉住尺头往右', 105)}`, 'none');
    const t = q('t'), c = q('c'), n = q('n'); let L = 0, busy = false; const tk = every(5);
    const jy = spr(s, (v) => T(c, 28, 63 + v, v * .8), .2, .72);
    const put = () => { T(t, 54 + L); emit(Math.round(L * 2)); n.textContent = Math.round(L * 2); }; put();
    drag({ down(p) { if (busy) return false; H('tick'); say(''); }, move(p) { const o = L; L = clamp(p.tx, 0, 98); tk(L - o); if (L === 98 && o < 98) { H('thud'); say('到头了'); } put(); },
      async up() { if (L < 2) return; busy = true; const a = L; H('zip'); await tw(s, 90 + a * 2.2, (v) => { L = a * (1 - v); put(); }, (x) => x * x * x); H('thud'); jy.kick(-a * .055); say(a > 70 ? '小心夹手' : ''); busy = false; } });
  });

  D(185, 'unplug', '拔插头下班', '机械拟物', '断电式下班', '退出登录、结束工作状态', '拽住插头往外拔，拔出来那一下屏幕全黑，插回去接着加班', (st) => {
    const { s, q, drag, say } = sc(st, `<rect x="10" y="18" width="66" height="46" rx="5" fill="var(--fg)"/><rect k="sc" x="14" y="22" width="58" height="38" rx="2" fill="var(--acc)" class="wcm-o"/>${tx(43, 41, 14, '加班中', 'k="w" class="wcm-f" fill="var(--bg)"')}<path d="M43 64v11M29 77h28" stroke="var(--fg)" stroke-width="4" stroke-linecap="round"/><path k="l" fill="none" stroke="var(--dim)" stroke-width="3.4" stroke-linecap="round"/><rect x="133" y="38" width="20" height="38" rx="4" fill="var(--card)" stroke="var(--dim)" stroke-width="1.6"/><path d="M139 51v5M139 60v5" stroke="var(--dim)" stroke-width="3"/><g k="p"><path d="M9-5h9M9 5h9" stroke="#A9A5B0" stroke-width="3"/><rect x="-12" y="-10" width="21" height="20" rx="5" fill="var(--red)"/><path d="M-6-4v8M-1-4v8" stroke="#fff" stroke-width="1.6" opacity=".5"/></g>${tip('拽住插头往左拔', 106)}`, 'none');
    const p = q('p'), l = q('l'), w = q('w'), scn = q('sc'); let on = true, x = 123, y = 57;
    const put = () => { T(p, x, y, on ? 0 : clamp((y - 57) * .5, -30, 30)); A(l, { d: `M43 77C50 ${108 - (123 - x) * .05} ${x - 40} ${y + 34} ${x - 12} ${y}` }); }; put();
    const flip = (v) => { on = v; emit(v); A(scn, { fill: v ? 'var(--acc)' : '#141216' }); w.textContent = v ? '加班中' : '下班了'; A(w, { fill: v ? 'var(--bg)' : CREAM }); say(v ? '唉，又开机了' : '谁也别找我'); H(v ? 'reject' : 'confirm'); burst(s, 131, 57, 8, { c: YEL, v: 2.6, r: 1.6, g: .05, life: 18 }); };
    drag({ down(e) { if (Math.hypot(e.x - x, e.y - y) > 32) return false; H('tick'); }, move(e) {
      if (on) { x = 123 + clamp(e.tx, -60, 0) * .16; y = 57; if (e.tx < -34) { flip(false); e.sx = e.x - (x - 123); e.sy = e.y; } }
      else { x = clamp(e.x, 58, 123); y = clamp(e.y, 24, 92); if (x > 112 && Math.abs(y - 57) < 11) { x = 123; y = 57; e.sx = e.x; flip(true); } }
      put(); }, up() { if (on) { const a = x; tw(s, 160, (v) => { if (on) { x = lerp(a, 123, v); put(); } }); } else { const a = y; tw(s, 420, (v) => { if (!on) { y = lerp(a, 88, v); put(); } }, eBack); } } });
  });

  D(186, 'peephole', '门铃猫眼', '机械拟物', '社恐日常', '好友申请、访客留言通知', '按一下门铃，猫眼里有人慢慢凑近，每次来的都不一样', (st) => {
    const id = 'wcm' + ++uid;
    const face = (k) => ({
      cat: `<path d="M-19-14l3-17 13 9h6l13-9 3 17z" fill="${WOOD}"/><circle r="21" fill="${WOOD}"/><ellipse cx="-8" cy="-3" rx="4.5" ry="5.5" fill="#fff"/><ellipse cx="8" cy="-3" rx="4.5" ry="5.5" fill="#fff"/><circle cx="-7" cy="-3" r="2.6" fill="${INK}"/><circle cx="7" cy="-3" r="2.6" fill="${INK}"/><path d="M-4 8q2 3 4 0q2 3 4 0M-12 6l-14-2M12 6l14-2" stroke="${INK}" stroke-width="1.6" fill="none"/>`,
      food: `<path d="M-22 40q0-20 22-20t22 20z" fill="${YEL}"/><circle r="19" fill="${SKIN}"/><path d="M-20-4a20 20 0 0 1 40 0z" fill="${YEL}"/><path d="M-21-4H21" stroke="#B98A2C" stroke-width="4"/><circle cx="-7" cy="4" r="2" fill="${INK}"/><circle cx="7" cy="4" r="2" fill="${INK}"/><path d="M-5 10q5 4 10 0" stroke="${INK}" stroke-width="1.8" fill="none"/>`,
      mom: `<circle cy="-16" r="10" fill="${INK}"/><circle r="22" fill="${INK}"/><ellipse cy="3" rx="17" ry="18" fill="${SKIN}"/><path d="M-11-4l7 2M11-4l-7 2" stroke="${INK}" stroke-width="2"/><circle cx="-6" cy="2" r="2" fill="${INK}"/><circle cx="6" cy="2" r="2" fill="${INK}"/><path d="M-5 12q5-4 10 0" stroke="${INK}" stroke-width="2" fill="none"/>`, none: '',
    })[k];
    const { s, q, tap } = sc(st, `<clipPath id="${id}"><circle cx="58" cy="58" r="37"/></clipPath><circle cx="58" cy="58" r="45" fill="#8E8A95"/><circle cx="58" cy="58" r="40" fill="#5E5A66"/><g clip-path="url(#${id})"><rect x="18" y="18" width="80" height="80" fill="#E9D3AE"/><path d="M18 98L44 62H72L98 98M44 62V18M72 62V18" stroke="#BFA47A" stroke-width="2" fill="#D9BE94"/><g k="v"></g></g><path d="M34 38q9-11 22-11" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".6"/><rect x="116" y="36" width="32" height="44" rx="8" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/><circle k="b" cx="132" cy="58" r="10" fill="var(--red)"/>${tx(132, 92, 10, '叮咚', 'k="t" ' + DIM)}`);
    const v = q('v'), b = q('b'), t = q('t'), Q = [['food', '外卖到了'], ['cat', '喵？'], ['none', '没人…'], ['mom', '开门！']]; let n = 0, busy = false;
    tap(async () => {
      if (busy) return; busy = true; const [k, w] = Q[n++ % 4]; A(b, { r: 8 }); H('confirm'); t.textContent = '叮咚'; await wait(130); A(b, { r: 10 });
      if (v.innerHTML) await tw(s, 220, (x) => T(v, 58 - x * 60, 66)); v.innerHTML = face(k); T(v, 58, 58, 0, .01);
      for (const [a, c] of [[.2, .42], [.42, .72], [.72, 1.25]]) { await tw(s, 300, (x) => T(v, 58, 58 + (1 - Math.abs(x - .5) * 2) * -3 + c * 7, 0, lerp(a, c, x)), eIO); if (k !== 'none') H('tap'); await wait(110); }
      t.textContent = w; H(k === 'mom' ? 'thud' : k === 'none' ? 'reject' : 'spring'); busy = false;
    });
  });

  D(187, 'drawer', '拉抽屉翻旧物', '机械拟物', '怀旧杂物', '历史记录、收藏夹的展开方式', '把抽屉往下拉开，里面躺着旧东西，每次拉开都换一批', (st) => {
    const id = 'wcm' + ++uid;
    const key = ln('M-9 0H9M4 0v5M8 0v4', YEL, 2.4) + `<circle cx="-11" r="4.5" fill="none" stroke="${YEL}" stroke-width="2.4"/>`;
    const pho = `<rect x="-12" y="-10" width="24" height="21" fill="${CREAM}"/><rect x="-10" y="-8" width="20" height="13" fill="${GRN}"/><circle cx="4" cy="-4" r="2.4" fill="${YEL}"/>`;
    const tap3 = `<rect x="-14" y="-9" width="28" height="18" rx="2" fill="var(--red)"/><rect x="-10" y="-6" width="20" height="8" fill="${CREAM}"/><circle cx="-5" cy="-2" r="2.4" fill="${INK}"/><circle cx="5" cy="-2" r="2.4" fill="${INK}"/>`;
    const btn = `<circle r="7" fill="var(--acc)"/><circle cx="-2" cy="-2" r="1.2" fill="${INK}"/><circle cx="2" cy="-2" r="1.2" fill="${INK}"/><circle cx="-2" cy="2" r="1.2" fill="${INK}"/><circle cx="2" cy="2" r="1.2" fill="${INK}"/>`;
    const let_ = `<rect x="-14" y="-9" width="28" height="18" fill="${CREAM}" stroke="#C9B490"/><path d="M-14-9L0 2L14-9" fill="none" stroke="#C9B490"/><circle cy="2" r="3" fill="var(--red)"/>`;
    const SET = [[key, pho, btn], [tap3, let_, key], [pho, let_, tap3]], WD = ['老家钥匙和一张合照', '没寄出去的信', '那年夏天录的歌'];
    const { s, q, drag } = sc(st, `<clipPath id="${id}"><rect k="cl" x="24" y="24" width="112" height="0"/></clipPath><rect x="16" y="6" width="128" height="104" rx="4" fill="${WOODD}"/><rect x="22" y="22" width="116" height="82" fill="#3A2414"/><g clip-path="url(#${id})"><rect x="26" y="24" width="108" height="80" fill="#6B4527"/><g k="i"></g></g><g k="f"><rect x="21" y="0" width="118" height="34" rx="3" fill="${WOOD}" stroke="#6B4527" stroke-width="1.5"/><path d="M30 8h70M36 27h84" stroke="${WOODD}" stroke-width="1" opacity=".5"/><rect x="66" y="13" width="28" height="8" rx="4" fill="${YEL}"/></g>${tx(80, 14, 9.5, '拉开看看', `k="t" fill="${CREAM}"`)}`, 'none');
    const f = q('f'), cl = q('cl'), it = q('i'), t = q('t'); let o = 0, n = 0, full = false; const tk = every(8);
    const fill = () => { it.innerHTML = SET[n % 3].map((h) => `<g>${h}</g>`).join(''); }; fill();
    const put = () => { T(f, 0, 24 + o); emit(o / 46); A(cl, { height: o }); [...it.children].forEach((g, i) => T(g, 47 + i * 33, 10 + o * .72 - (i % 2) * 4, [-14, 8, 20][i] + o * .15)); }; put();
    drag({ down() { H('tap'); p0 = o; }, move(p) { o = clamp(p0 + p.ty, 0, 46); tk(p.dy); if (o > 43 && !full) { full = true; H('thud'); t.textContent = WD[n % 3]; } put(); }, up() { const a = o, b = o > 22 ? 46 : 0; tw(s, 220, (v) => { o = lerp(a, b, v); put(); }).then(() => { if (b) { if (!full) { full = true; H('thud'); t.textContent = WD[n % 3]; } } else { if (full) { n++; fill(); put(); } full = false; H('tap'); t.textContent = '拉开看看'; } }); } });
    let p0 = 0;
  });

  D(188, 'scale', '天平称心事', '机械拟物', '理性与感性', '优缺点对比、投票与决策工具', '左边放想去，右边放不想去，看心里哪头沉，点中间清空', (st) => {
    const pan = (c) => `<path d="M0 0L-19 30H19z" fill="none" stroke="var(--dim)" stroke-width="1.4"/><path d="M-22 30H22q-3 9-12 9H-10q-9 0-12-9z" fill="${c}"/><g></g>`;
    const { s, q, tap, say } = sc(st, `<path d="M80 26V92M62 94H98" stroke="var(--fg)" stroke-width="5" stroke-linecap="round"/><g k="b"><path d="M-48 0H48" stroke="var(--fg)" stroke-width="4" stroke-linecap="round"/><path d="M0 0v13" stroke="var(--red)" stroke-width="2.6"/></g><circle cx="80" cy="26" r="5" fill="var(--acc)"/><g k="l">${pan('var(--acc)')}</g><g k="r">${pan('var(--dim)')}</g>${tx(32, 98, 11, '想去')}${tx(128, 98, 11, '不想去')}${tx(80, 109, 10, '点两边加砝码', 'k="tip" class="wcm-p" ' + DIM)}`);
    const b = q('b'), G = [q('l'), q('r')], n = [0, 0];
    const a = spr(s, (v) => { T(b, 80, 26, v); const r = v / 57.3; T(G[0], 80 - Math.cos(r) * 48, 26 - Math.sin(r) * 48); T(G[1], 80 + Math.cos(r) * 48, 26 + Math.sin(r) * 48); }, .045, .93);
    const say2 = () => { const d = n[0] - n[1]; say(!d ? (n[0] ? '一样重，更烦了' : '点两边加砝码') : d > 2 ? '那还等什么' : d > 0 ? '有点想去' : d < -2 ? '别勉强自己' : '不太想去'); };
    tap((x) => {
      if (Math.abs(x - 80) < 16) { n[0] = n[1] = 0; emit(n); G.forEach((g) => { g.lastChild.innerHTML = ''; }); H('zip'); a.to(0); say2(); return; }
      const i = x > 80 ? 1 : 0; if (n[i] >= 5) { H('reject'); return; }
      const k = n[i]++; emit(n); const g = add(G[i].lastChild, `<path d="M-5 0h10l-2-8h-6z" fill="${YEL}" stroke="#8C6A20" stroke-width=".8"/>`);
      const px = [-11, 0, 11, -5.5, 5.5][k], py = k < 3 ? 30 : 22; tw(s, 200, (v) => T(g, px, lerp(py - 34, py, v)), eIn).then(() => { H('thud'); a.to(clamp((n[1] - n[0]) * 5.5, -20, 20)); say2(); });
    });
  });

  D(189, 'pump', '打气筒充字', '文字实验', '鼓鼓囊囊', '鼓励页大标题、运动打卡加油', '上下压打气筒，「加油」两个字越来越胖，一停手就慢慢漏气', (st) => {
    const { s, q, drag, say } = sc(st, `<path d="M40 99Q62 108 74 88" fill="none" stroke="var(--dim)" stroke-width="3"/><g k="h"><path d="M28 0V46" stroke="var(--dim)" stroke-width="4"/><path d="M13 0H43" stroke="var(--fg)" stroke-width="7" stroke-linecap="round"/></g><rect x="19" y="56" width="18" height="44" rx="3" fill="var(--red)"/><path d="M12 102H44" stroke="var(--fg)" stroke-width="5" stroke-linecap="round"/><g k="w"><text k="a" font-size="34" class="wcm-f" fill="var(--acc)" stroke="var(--acc)" stroke-linejoin="round">加油</text><text font-size="34" class="wcm-f" fill="var(--bg)" opacity=".92">加油</text></g>${tx(103, 107, 10, '上下压手柄', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const h = q('h'), w = q('w'), a = q('a'); let air = 0, to = 0, y = 22, last = 0, full = false;
    const put = (t) => { emit(Math.round(air * 100) / 100); A(a, { 'stroke-width': (1 + air * 15).toFixed(1) }); T(w, 106, 62 - air * 8, Math.sin(t / 90) * air * 2.4, .74 + air * .3, .66 + air * .44); };
    const lp = loop(s, (k, t) => { air += (to - air) * .16 * k; if (t - last > 900) to = Math.max(0, to - .0035 * k); put(t); if (to >= 1 && !full) { full = true; H('confirm'); say('满了满了'); } if (to < .8) full = false; if (!to && air < .004) { air = 0; put(0); say('又瘪了，再压'); return false; } });
    put(0); T(h, 0, y); const tk = every(8);
    drag({ down() { H('tick'); }, move(p) { const o = y; y = clamp(y + p.dy, 12, 48); T(h, 0, y); if (y > o) { to = Math.min(1, to + (y - o) / 230); last = performance.now(); if (tk(y - o)) say(to > .5 ? '再来几下' : ''); if (y === 48) H('thud'); lp.go(); } }, up() { const o = y; tw(s, 200, (v) => { y = lerp(o, 22, v); T(h, 0, y); }); } });
  });

  D(190, 'fan', '对着风扇喊', '机械拟物', '童年夏天', '变声功能入口、夏日活动页', '按住风扇越转越快，喊出去的「啊」被叶片切得一抖一抖', (st) => {
    const { s, q, drag, say } = sc(st, `<g k="o"></g><path d="M44 82V100M26 102H62" stroke="var(--dim)" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="50" r="35" fill="var(--card)" stroke="var(--dim)" stroke-width="2.5"/><g k="b">${[0, 120, 240].map((a) => `<path d="M0 0C-16-8-16-28 2-30C16-30 14-10 0 0z" fill="var(--acc)" transform="rotate(${a})"/>`).join('')}</g><g stroke="var(--dim)" stroke-width="1" fill="none" opacity=".7"><circle cx="44" cy="50" r="26"/><circle cx="44" cy="50" r="17"/>${[0, 45, 90, 135].map((a) => `<path d="M9 50H79" transform="rotate(${a} 44 50)"/>`).join('')}</g><circle cx="44" cy="50" r="6"/>${tx(116, 106, 10, '按住别松', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const b = q('b'), o = q('o'); let v = 0, a = 0, on = false, t0 = 0, E = []; T(b, 44, 50);
    const lp = loop(s, (k, t) => {
      v += ((on ? 24 : 0) - v) * (on ? .03 : .018) * k; a += v * k; T(b, 44, 50, a);
      if (on && v > 4 && t - t0 > 230 - v * 5) { t0 = t; E.push({ el: add(o, tx(0, 0, 20, '啊', 'class="wcm-f"')), x: 82, y: rnd(36, 60), z: rnd(.7, 1.1) }); H('tick'); }
      E = E.filter((e) => { e.x += (1 + v * .07) * k; const j = Math.floor(e.x / 3) % 2 ? 1 : -1; T(e.el, e.x, e.y + j * v * .22, j * v * .5, e.z * (1 + j * v * .008)); e.el.style.opacity = clamp((158 - e.x) / 34, 0, 1) * (j > 0 ? 1 : .55); if (e.x > 158) { e.el.remove(); return false; } return true; });
      if (!on && v < .15 && !E.length) { v = 0; return false; }
    });
    drag({ down() { on = true; H('zip'); say(''); lp.go(); }, up() { on = false; H('thud'); say(v > 15 ? '嗓子还好吗' : '再久一点'); } });
  });

  /* ==================== 趣味戏法 ==================== */

  D(191, 'sleepy', '睡着的按钮', '趣味戏法', '起床困难', '每日签到、早起打卡按钮', '它在打呼，戳三下才肯醒，晾着不管过一会儿又睡过去', (st) => {
    const { s, q, tap } = sc(st, `<g k="b"><rect x="-54" y="-25" width="108" height="50" rx="25" fill="var(--acc)"/><g stroke="var(--bg)" stroke-width="3" fill="none" stroke-linecap="round"><path k="e"/><path k="m"/></g></g><g k="z" class="wcm-o">${tx(118, 30, 12, 'z')}${tx(128, 20, 15, 'z')}${tx(141, 9, 19, 'Z')}</g>${tx(80, 102, 11, '嘘，它在睡', 'k="t" ' + DIM)}`);
    const b = q('b'), e = q('e'), m = q('m'), z = q('z'), t = q('t'); let n = 0, tm;
    const y = spr(s, (v) => T(b, 80, 58 + v, 0, 1 + v * .012, 1 - v * .018), .16, .8);
    const face = (k) => { emit(k === 3); A(e, { d: ['M-22-3q6 5 12 0M10-3q6 5 12 0', 'M-22-3h12M10-4q6-3 12 0', 'M-22-5h12M10-5h12', 'M-16-7v7M16-7v7'][k] }); A(m, { d: ['M-3 9h6', 'M-3 9q3-2 6 0', 'M-5 10q5-4 10 0', 'M-8 6q8 10 16 0z'][k] }); z.style.opacity = k ? 0 : 1; }; face(0);
    tap(() => {
      clearTimeout(tm); n = Math.min(3, n + 1); face(n); t.textContent = ['', '嗯？谁啊', '再睡五分钟', '醒了！签到成功'][n];
      H(['', 'tick', 'tap', 'confirm'][n]); y.kick([0, 2, 3.4, -7][n]); if (n === 3) burst(s, 80, 40, 12, { c: [YEL, 'var(--red)', GRN], up: 2 });
      tm = setTimeout(() => { n = 0; face(0); t.textContent = '又睡着了'; y.to(0); }, n === 3 ? 3200 : 2600);
    });
  });

  D(192, 'catcup', '猫爪推杯子', '趣味戏法', '猫科反骨', '删除确认、手滑可撤销的提示', '点一下，猫就把杯子往桌边推一点，推第三下，啪', (st) => {
    const cup = `<path d="M-10-22H10L8 0H-8z" fill="${CREAM}"/><path d="M10-18q9 1 7 8t-9 5" fill="none" stroke="#DEC8A2" stroke-width="3"/><path d="M-9.6-18H9.6L9.2-13H-9.2z" fill="${WOODD}"/>`;
    const { s, q, tap } = sc(st, `<rect x="42" y="76" width="200" height="8" rx="2" fill="${WOOD}"/><path d="M52 84V130" stroke="${WOODD}" stroke-width="6"/><g k="c">${cup}</g><g k="h"><path d="M-22-10l2-20 14 9h12l14-9 2 20z" fill="#4A434C"/><path d="M-24 30V0q0-21 24-21T24 0v30z" fill="#4A434C"/><circle cx="-9" cy="-3" r="5" fill="${YEL}"/><circle cx="9" cy="-3" r="5" fill="${YEL}"/><g k="e"><ellipse cx="-9" cy="-3" rx="1.7" ry="4" fill="${INK}"/><ellipse cx="9" cy="-3" rx="1.7" ry="4" fill="${INK}"/></g><path d="M-3 7q1.5 2 3 0q1.5 2 3 0" stroke="${PINK}" stroke-width="1.6" fill="none"/></g><g k="p"><rect x="0" y="-6" width="90" height="12" rx="6" fill="#5B535E"/><path d="M3-2h4M3 2h4" stroke="${PINK}" stroke-width="1.6" stroke-linecap="round"/></g><rect x="100" y="76" width="140" height="8" fill="${WOOD}"/>${tx(58, 14, 11, '点一下，别后悔', 'k="t" ' + DIM)}`);
    const c = q('c'), p = q('p'), h = q('h'), e = q('e'), t = q('t'); let n = 0, x = 88, busy = false; T(c, x, 76); T(h, 132, 47); T(p, 126, 69);
    tap(async () => {
      if (busy) return; busy = true; n++; const x0 = x, x1 = n === 3 ? 36 : x - 17;
      T(e, -2, 0); await tw(s, 220, (v) => T(p, lerp(126, x0 + 12, v), 66), eIO); H('tap');
      await tw(s, n === 3 ? 160 : 300, (v) => { x = lerp(x0, x1, v); T(p, x + 12, 66); T(c, x, 76); }); t.textContent = ['', '它看着你', '它还在看着你', ''][n];
      if (n === 3) {
        T(e, 2, 0); await tw(s, 330, (v) => T(c, 36 - v * 10, 76 + v * 36, -v * 130), eIn); H('shatter'); c.style.opacity = 0;
        burst(s, 26, 108, 14, { c: [CREAM, CREAM, WOODD], v: 3.4, up: 2.4, g: .2, r: 3 }); t.textContent = '不是我干的';
      }
      T(e, 0, 0); await tw(s, 300, (v) => T(p, lerp(x1 + 12, 126, v), 69), eIO);
      if (n === 3) { await wait(700); n = 0; x = 88; c.style.opacity = 1; await tw(s, 260, (v) => T(c, 88, lerp(-10, 76, v)), eIn); H('thud'); t.textContent = '新杯子，请'; }
      busy = false;
    });
  });

  D(193, 'useless', '自己关的开关', '趣味戏法', '无用机器', '免打扰开关、彩蛋和 404 页', '你一打开，盒子里就伸出一只手把它关掉，还一次比一次没耐心', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, tap } = sc(st, `<clipPath id="${id}"><rect x="-80" y="-60" width="320" height="130"/></clipPath><g clip-path="url(#${id})"><g k="h"><path d="M-6 50V-4q0-7 6-7h20q6 0 6 6t-6 6H8V50z" fill="${SKIN}"/><path d="M-8 24H10V50H-8z" fill="var(--red)"/></g></g><g k="d"><path d="M0 0H42V-6H0z" fill="${WOODD}"/></g><rect x="30" y="58" width="100" height="44" rx="3" fill="${WOOD}"/><path d="M36 70h40M50 90h64" stroke="${WOODD}" opacity=".5"/><rect x="92" y="52" width="24" height="7" rx="2" fill="#8E8A95"/><g k="s"><path d="M0 0V-15" stroke="#C9C5CF" stroke-width="5" stroke-linecap="round"/><circle cy="-16" r="4.5" fill="var(--red)"/></g><circle k="l" cx="104" cy="80" r="5" fill="${INK}"/>${tx(80, 13, 11, '把它打开', 'k="t" ' + DIM)}`);
    const h = q('h'), d = q('d'), sw = q('s'), l = q('l'), t = q('t'); let n = 0, busy = false;
    const sws = (v) => T(sw, 104, 53, v), lid = (v) => T(d, 34, 58, -v * 70), hand = (v, r = 0) => T(h, 62, lerp(112, 40, v), r); sws(28); lid(0); hand(0);
    tap(async () => {
      if (busy) return; busy = true; const k = n++ % 5, f = [1, .8, .55, .3, 1][k]; H('tap');
      await tw(s, 90, (v) => sws(lerp(28, -28, v))); A(l, { fill: 'var(--ok)' }); emit(true); t.textContent = '开了';
      await wait([500, 350, 160, 20, 1500][k]); if (k === 4) t.textContent = '咦，这次没来？', await wait(900);
      await tw(s, 240 * f, lid); H('tick'); await tw(s, 340 * f, (v) => hand(v), eBack);
      await tw(s, 200 * f, (v) => T(h, 62 + v * 16, 40 + v * 4, v * 14)); H('thud'); await tw(s, 80, (v) => sws(lerp(-28, 28, v))); A(l, { fill: INK }); emit(false); t.textContent = ['关了', '说了关了', '别闹', '有完没完', '想多了'][k];
      await tw(s, 200 * f, (v) => T(h, 78 - v * 16, 44 - v * 4, 14 - v * 14)); await tw(s, 300 * f, (v) => hand(1 - v), eIO); await tw(s, 160, (v) => lid(1 - v)); H('tick'); busy = false;
    });
  });

  D(194, 'pick2', '三选二开关', '趣味戏法', '甲方教育', '报价页、需求沟通和套餐选择', '好、快、便宜，最多开两个，硬开第三个就会有一个自己跳掉', (st) => {
    const N = ['好', '快', '便宜'];
    const { s, q, qa, tap } = sc(st, `${N.map((n, i) => `<g transform="translate(0 ${22 + i * 30})">${tx(26, 0, 16, n, 'class="wcm-f" style="text-anchor:start"')}<rect k="r" x="72" y="-11" width="42" height="22" rx="11" fill="var(--card)" stroke="var(--line)"/><g k="o" class="wcm-e"><circle r="8.5"/></g></g>`).join('')}${tx(136, 52, 11, '随便', 'k="t"')}${tx(80, 109, 10, '试试三个全开', 'k="tip" class="wcm-p" ' + DIM)}`);
    const r = qa('r'), o = qa('o'), t = q('t'), on = [0, 0, 0]; let last = -1, busy = false;
    const put = () => { emit(on.map(Boolean)); on.forEach((v, i) => { C(o[i], v ? 103 : 83, 0); A(r[i], { fill: v ? 'var(--acc)' : 'var(--card)' }); }); t.textContent = { '000': '随便', '110': '很贵', '101': '很慢', '011': '很烂', '100': '然后呢', '010': '然后呢', '001': '然后呢', '111': '做梦' }[on.join('')]; }; put();
    tap(async (x, y) => {
      if (busy) return; const i = clamp(Math.round((y - 22) / 30), 0, 2); on[i] ^= 1; H('tap'); put();
      if (on[0] + on[1] + on[2] === 3) { busy = true; await wait(330); const c = [0, 1, 2].filter((k) => k !== i); const k = c.includes(last) ? last : pick(c); on[k] = 0; H('reject'); C(o[k], 83, 0); put(); q('tip').textContent = `「${N[k]}」先走了`; busy = false; }
      last = i;
    });
  });

  D(195, 'progress', '耍赖进度条', '趣味戏法', '加载骗局', '上传等待、长任务加载页', '你推它才走，到 99% 就赖着，要顶住不放才肯满，松手就往回溜', (st) => {
    const { s, q, drag } = sc(st, `${tx(80, 34, 30, '0%', 'k="n" class="wcm-m"')}<rect x="16" y="58" width="128" height="16" rx="8" fill="var(--card)" stroke="var(--line)"/><rect k="f" x="16" y="58" width="16" height="16" rx="8" fill="var(--acc)"/><g k="g" stroke="var(--bg)" stroke-width="1.8" stroke-linecap="round" fill="none"><path k="e"/></g>${tx(80, 95, 11, '推我', 'k="t" ' + DIM)}`, 'none');
    const f = q('f'), n = q('n'), g = q('g'), e = q('e'), t = q('t'); let p = 0, on = false, to = 0, held = 0, done = false, off = 0; const tk = every(5);
    const put = (j = 0) => { emit(Math.round(p)); const w = 16 + p * 1.12; A(f, { width: w }); T(g, 16 + w - 9 + j, 66); n.textContent = Math.round(p) + '%'; A(e, { d: done ? 'M-4-1q1.5-3 3 0M2-1q1.5-3 3 0M-2 3q2 2 4 0' : p > 98 ? 'M-4-3l3 2-3 2M5-3L2-1l3 2M-2 4h4' : 'M-3-2v2M3-2v2M-2 4h4' }); }; put();
    const lp = loop(s, (k, tm) => {
      if (done) return false; const o = p;
      if (on) { p += (Math.min(to, 99) - p) * .3 * k; if (p > 98 && to >= 99) { held += k * 16.67; t.textContent = held < 700 ? '就差一点了' : held < 1500 ? '真的，就一点' : '行行行'; if ((tm / 60 | 0) % 3 === 0) H('tick'); if (held > 1700) { p = 100; done = true; put(); t.textContent = '满了，服了你'; H('confirm'); burst(s, 136, 66, 12, { c: ['var(--acc)', YEL, GRN], up: 1.5 }); return false; } } else held = 0; }
      else { p -= (.25 + p * .008) * k; if (p <= 0) { p = 0; put(); t.textContent = '推我'; return false; } }
      tk(p - o); put(p > 98 ? Math.sin(tm / 18) : 0);
    });
    drag({ down(d) { if (done) { done = false; p = 0; } on = true; held = 0; off = p; to = p; H('tap'); t.textContent = '嘿咻'; lp.go(); }, move(d) { to = clamp(off + d.tx * 1.05, 0, 110); }, up() { on = false; if (!done) { t.textContent = p > 60 ? '不扶我就回去了' : '溜了'; H('reject'); lp.go(); } } });
  });

  D(196, 'longhao', '拉长音按钮', '趣味戏法', '聊天潜台词', '聊天快捷回复、带情绪的确认', '往右拽按钮，「好的」就越拖越长，拖多长就有多不情愿', (st) => {
    const { s, q, drag, say } = sc(st, `<g k="m"></g><rect k="r" y="52" height="34" rx="17" fill="var(--acc)"/>${tx(0, 69, 16, '好的', `k="w" ${BG} style="text-anchor:middle"`)}<path k="h" stroke="var(--bg)" stroke-width="2" stroke-linecap="round" opacity=".6"/>${tip('按住右边往外拽', 102)}`, 'none');
    const r = q('r'), w = q('w'), h = q('h'), m = q('m'); const tk = every(9); let W0 = 58, on = false;
    const wd = (k) => (k < .06 ? '好的' : '好' + '—'.repeat(Math.max(1, Math.round(k * 6))) + (k > .85 ? '吧' : '的'));
    const W = spr(s, (v) => { const x = 12, k = clamp((v - 58) / 76, 0, 1); A(r, { x, width: v, y: 52 + k * 4, height: 34 - k * 8 }); A(w, { x: x + v / 2 - 3, 'font-size': 16 - k * 1.5 }); w.textContent = wd(k); A(h, { d: `M${x + v - 8} 65v8` }); }, .17, .68, 58);
    drag({ down() { on = true; H('tap'); }, move(p) { W.set(clamp(58 + p.tx, 52, 134)); tk(p.dx); const k = (W.x - 58) / 76; emit(clamp(k, 0, 1)); say(k < .06 ? '干脆' : k < .35 ? '有点勉强' : k < .75 ? '不太情愿' : '极其不情愿'); },
      up() { on = false; const k = clamp((W.x - 58) / 76, 0, 1), str = wd(k); m.innerHTML = ''; const z = 24 + str.length * 11, g = add(m, `<rect x="${-z}" y="-12" width="${z}" height="24" rx="8" fill="var(--card)" stroke="var(--line)"/>${tx(-z / 2, 0, 12, str)}`); H('zip'); tw(s, 420, (v) => { T(g, 148, lerp(60, 24, v), 0, lerp(.6, 1, v)); g.style.opacity = v; }, eBack); W.to(58); H(k > .7 ? 'reject' : 'pluck'); } });
  });

  D(197, 'liftbtn', '狂按关门键', '趣味戏法', '电梯心理学', '等待页安抚、加载时的小乐子', '使劲戳关门键，它会数你按了几下，但门只按自己的节奏关', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, tap } = sc(st, `<clipPath id="${id}"><rect x="20" y="16" width="72" height="86"/></clipPath><rect x="16" y="12" width="80" height="92" fill="var(--dim)"/><g clip-path="url(#${id})"><rect x="20" y="16" width="72" height="90" fill="${CREAM}"/><path d="M20 88H92" stroke="#C9B490" stroke-width="2"/><g k="p"><circle cx="56" cy="50" r="9" fill="${SKIN}"/><path d="M47 49q0-11 9-11t9 11q-9-5-18 0z" fill="${INK}"/><path d="M42 90V72q0-11 14-11t14 11v18z" fill="var(--red)"/><path d="M52 52h2M59 52h2M54 56h5" stroke="${INK}" stroke-width="1.4"/></g><g k="l"><rect x="-16" y="16" width="36" height="88" fill="#A29DA9"/><path d="M19 16V104" stroke="#77727F" stroke-width="2"/></g><g k="r"><rect x="92" y="16" width="36" height="88" fill="#A29DA9"/><path d="M93 16V104" stroke="#77727F" stroke-width="2"/></g></g><circle k="b" cx="126" cy="40" r="17" fill="var(--card)" stroke="var(--dim)" stroke-width="2.5"/><g k="i"><path d="M115 34l7 6-7 6zM137 34l-7 6 7 6z"/><path d="M126 32v16" stroke="var(--fg)" stroke-width="2"/></g>${tx(126, 74, 20, '0', 'k="n" class="wcm-m"')}${tx(126, 92, 10, '快关门', 'k="t" ' + DIM)}`);
    const l = q('l'), r = q('r'), b = q('b'), n = q('n'), t = q('t'); let c = 0, st_ = 0; const door = (v) => { T(l, v * 36, 0); T(r, -v * 36, 0); };
    tap(async () => {
      if (st_ === 2) return; c++; n.textContent = c; emit(c); H('tap'); A(b, { r: 14.5, fill: 'var(--acc)' }); setTimeout(() => A(b, { r: 17, fill: 'var(--card)' }), 90);
      if (c % 6 === 0) H('reject'); if (st_ === 0) t.textContent = '按了'; else t.textContent = ['没反应', '再按', '用力点', '快快快'][c % 4]; if (st_) return;
      st_ = 1; await wait(2300); st_ = 2; t.textContent = '哦，关了'; H('zip'); await tw(s, 900, door, eIO); H('thud'); await wait(500); t.textContent = c > 1 ? '和你没关系' : '挺有耐心'; H('confirm'); await wait(1300); await tw(s, 700, (v) => door(1 - v), eIO); c = 0; n.textContent = 0; emit(0); t.textContent = '快关门'; st_ = 0;
    });
  });

  D(198, 'checkbird', '对勾变飞鸟', '趣味戏法', '清单诗意', '待办完成、习惯打卡反馈', '打完勾，那个勾会扇扇翅膀，变成一只鸟飞走', (st) => {
    const W = ['交水费', '回妈妈电话', '早点睡'];
    const { s, qa, q, tap } = sc(st, `${W.map((w, i) => `<g transform="translate(0 ${24 + i * 32})"><rect x="18" y="-9" width="18" height="18" rx="5" fill="var(--card)" stroke="var(--dim)" stroke-width="1.8"/>${tx(46, 0, 14, w, 'k="w" class="wcm-f wcm-o" style="text-anchor:start"')}<path k="x" d="M45 0H${50 + w.length * 14}" stroke="var(--dim)" stroke-width="1.6" stroke-dasharray="100" stroke-dashoffset="100"/></g>`).join('')}<g k="b"></g>${tx(134, 108, 9, '点一条', 'k="t" ' + DIM)}`);
    const ws = qa('w'), xs = qa('x'), box = q('b'), t = q('t'), on = [0, 0, 0];
    tap(async (_, y) => {
      const i = clamp(Math.round((y - 24) / 32), 0, 2); if (on[i]) return; on[i] = 1; emit(on.map(Boolean)); const Y = 24 + i * 32, g = add(box, ln('', 'var(--acc)', 3.4)), p = g.firstChild; H('tap');
      // 同一条三点折线：先当对勾，再当两只翅膀
      const sh = (a, b, c) => A(p, { d: `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - sh.q} ${b[0]} ${b[1]}Q${(c[0] + b[0]) / 2} ${(c[1] + b[1]) / 2 - sh.q} ${c[0]} ${c[1]}` }); sh.q = 0; T(g, 27, Y);
      await tw(s, 200, (v) => sh([-5, 0], [lerp(-5, -1, Math.min(1, v * 2)), lerp(0, 4, Math.min(1, v * 2))], [lerp(-5, 7, v), v < .5 ? 4 * v * 2 : lerp(4, -7, v * 2 - 1)]));
      tw(s, 260, (v) => A(xs[i], { 'stroke-dashoffset': 100 - v * 100 })); ws[i].style.opacity = .5; H('confirm'); await wait(160);
      await tw(s, 200, (v) => { sh.q = v * 4; sh([lerp(-5, -10, v), lerp(0, -4, v)], [lerp(-1, 0, v), lerp(4, 3, v)], [lerp(7, 10, v), lerp(-7, -4, v)]); });
      const X1 = rnd(130, 175); let f = 0;
      await tw(s, 1500, (v, k) => { const w = Math.sin(k * 34); if (w > .97 && k - f > .1) { f = k; H('tick'); } sh.q = 4 + w * 2; sh([-10, -4 - w * 6], [0, 3], [10, -4 - w * 6]); const e = k * k; T(g, 27 + (X1 - 27) * k, Y - e * (Y + 34) + Math.sin(k * 5) * 9, -14, 1 - k * .35); }, lin);
      g.remove(); if (on.every(Boolean)) { t.textContent = '清空了'; await wait(700); on.fill(0); emit(on.map(Boolean)); ws.forEach((w) => { w.style.opacity = 1; }); xs.forEach((x) => A(x, { 'stroke-dashoffset': 100 })); H('zip'); t.textContent = '点一条'; }
    });
  });

  D(199, 'burger', '汉堡菜单开吃', '趣味戏法', '界面冷笑话', '侧边菜单展开、外卖点餐首页', '点那三条横线，真的变成一个汉堡，再点就一口一口吃掉', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, tap, say } = sc(st, `<mask id="${id}"><rect x="-80" y="-20" width="320" height="160" fill="#fff"/><g k="h"></g></mask><g mask="url(#${id})"><path k="a" fill="var(--fg)"/><g k="x" opacity="0"><path d="M36 53q6 8 12 2t12 2 12-2 12 2 12-2 12 2 14-4v-4H36z" fill="${GRN}"/><path d="M42 69H118L100 78 90 69z" fill="${YEL}"/>${[[62, 28], [80, 22], [97, 29], [74, 35], [88, 37]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.5" fill="${CREAM}"/>`).join('')}</g><rect k="b" fill="var(--fg)"/><rect k="c" fill="var(--fg)"/></g>${tip('点菜单', 106)}`);
    const a = q('a'), b = q('b'), c = q('c'), x = q('x'), h = q('h'); let m = 0, busy = false;
    const put = (v) => {
      const w = lerp(23, 42, v), t = lerp(37, 14, v), bt = lerp(43, 50, v), r = lerp(3, 24, v), hh = bt - t;
      A(a, { d: `M${80 - w} ${bt - Math.min(3, hh / 2)}V${t + Math.min(r, hh - 3)}Q${80 - w} ${t} ${80 - w + r} ${t}H${80 + w - r}Q${80 + w} ${t} ${80 + w} ${t + Math.min(r, hh - 3)}V${bt - 3}Q${80 + w} ${bt} ${77 + w} ${bt}H${83 - w}Q${80 - w} ${bt} ${80 - w} ${bt - 3}z`, fill: v > .3 ? '#D98F45' : 'var(--fg)' });
      A(b, { x: 80 - w, width: w * 2, y: lerp(51, 58, v), height: lerp(6, 12, v), rx: lerp(3, 6, v), fill: v > .3 ? '#6E3F26' : 'var(--fg)' }); A(c, { x: 80 - w, width: w * 2, y: lerp(65, 75, v), height: lerp(6, 15, v), rx: lerp(3, 7, v), fill: v > .3 ? '#D98F45' : 'var(--fg)' }); A(x, { opacity: clamp(v * 3 - 2, 0, 1) });
    }; put(0);
    tap(async () => {
      if (busy) return; busy = true;
      if (m === 0) { H('spring'); say(''); await tw(s, 420, put, eBack); H('tap'); say('点一下咬一口'); }
      else if (m < 5) { const X = 132 - m * 23; add(h, [[0, -34, 16], [-7, -14, 15], [-5, 7, 15], [2, 30, 18]].map(([dx, dy, r]) => `<circle cx="${X + dx + 8}" cy="${52 + dy}" r="${r}" fill="#000"/>`).join('') + `<rect x="${X + 8}" y="0" width="120" height="110" fill="#000"/>`); H(m === 4 ? 'confirm' : 'shatter'); burst(s, X, 54, 8, { c: ['#D98F45', GRN, YEL], v: 2.4, up: 1 }); say(['', '嗯', '香', '最后一口', '菜单没了'][m]); if (m === 4) { await wait(900); h.innerHTML = ''; put(0); say('再来一份'); m = -1; } }
      m++; emit(m > 0); busy = false;
    });
  });

  D(200, 'tug', '拔河退订', '趣味戏法', '挽留套路', '退订挽留、注销账号确认', '连着快点把绳子拉到自己这边，一停手客服就把你拽回去', (st) => {
    const man = (c, d) => `<circle cy="-30" r="6" fill="${SKIN}"/><path d="M0-23L${-d * 7}-6M${-d * 7}-6L${d * 2} 6M${-d * 7}-6L${-d * 12} 7M0-19L${d * 13}-15" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    const { s, q, tap } = sc(st, `<path d="M-80 88H240" stroke="var(--line)" stroke-width="2"/><path d="M80 80V96" stroke="var(--dim)" stroke-width="1.6" stroke-dasharray="3 3"/><g k="g"><path d="M-44 0H44" stroke="${WOOD}" stroke-width="3.6" stroke-dasharray="6 1.4"/><path d="M-4-5H4V11L0 7-4 11z" fill="var(--red)"/><g transform="translate(-44 15)">${man('var(--acc)', 1)}</g><g transform="translate(44 15)">${man('var(--dim)', -1)}</g></g>${tx(28, 105, 11, '退订')}${tx(130, 105, 11, '再想想', DIM)}${tx(80, 17, 13, '狂点，拉过来', 'k="t"')}`);
    const g = q('g'), t = q('t'); let x = 0, v = 0, busy = false; const put = (j = 0) => { emit(clamp(x / 27, -1, 1)); T(g, 80 + x, 66 + j); }; put();
    const lp = loop(s, (k, tm) => {
      v += .034 * k; v *= Math.pow(.93, k); x += v * k; put(Math.sin(tm / 40) * .7);
      if (x < -27 || x > 27) { busy = true; const win = x < 0; H(win ? 'confirm' : 'reject'); t.textContent = win ? '退订成功，自由了' : '恭喜续费一年'; if (win) burst(s, 40, 50, 14, { c: ['var(--acc)', YEL, GRN], up: 2 }); setTimeout(() => { const a = x; v = 0; tw(s, 420, (e) => { x = a * (1 - e); put(); }, eIO).then(() => { busy = false; t.textContent = '狂点，拉过来'; }); }, 1500); return false; }
    });
    tap(() => { if (busy) return; v -= .92; H('tap'); t.textContent = x > 12 ? '送你三个月会员' : x < -14 ? '求你了' : '亲，别走嘛'; lp.go(); });
  });

  D(201, 'sticks', '摇签筒问事', '趣味戏法', '庙口仪式', '每日一签、随机推荐一条内容', '抓住签筒左右摇，摇够了会跳出一支签，写着今天该干嘛', (st) => {
    const L = ['宜早睡', '忌加班', '宜吃面', '忌逞强', '宜发呆', '宜告白', '忌熬夜'];
    const { s, q, drag, say } = sc(st, `<g k="g"><g k="s">${Array.from({ length: 9 }, (_, i) => `<g><rect x="-2.4" y="-46" width="4.8" height="60" rx="1.5" fill="${i % 2 ? '#E2BE86' : '#D1A768'}"/><rect x="-2.4" y="-46" width="4.8" height="8" rx="1.5" fill="var(--red)"/></g>`).join('')}</g><path d="M-22-14H22L19 38H-19z" fill="${WOODD}"/><path d="M-22-14H22L21.6-7H-21.6zM-19.6 28H19.6L19 38H-19z" fill="${WOOD}"/>${tx(0, 10, 18, '签', `class="wcm-f" fill="${YEL}"`)}</g><g k="o" opacity="0"><rect x="-10" y="-41" width="20" height="82" rx="3" fill="#E2BE86" stroke="${WOODD}"/><rect x="-10" y="-41" width="20" height="13" rx="3" fill="var(--red)"/><g k="w"></g></g>${tx(80, 109, 10, '抓住左右摇', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const g = q('g'), ss = [...q('s').children], o = q('o'), w = q('w'); let e = 0, last = 0, busy = false; const tk = gate(60);
    const jig = (a) => ss.forEach((el, i) => T(el, (i - 4) * 3.9, -rnd(0, a) + (i % 3) * 2, (i - 4) * 2 + rnd(-a, a) * .3)); jig(0);
    const x = spr(s, (v, vel) => { T(g, 62 + v, 62, v * .5 + vel); if (Math.abs(vel) > .6) jig(Math.min(9, Math.abs(vel) * 2.4)); }, .2, .72);
    drag({
      down() { if (busy) return false; emit(null); H('tick'); o.style.opacity = 0; A(o, { opacity: 0 }); },
      async move(p) {
        if (busy) return; x.set(clamp(p.tx, -34, 34)); jig(Math.min(9, Math.abs(p.dx) * 1.4)); T(g, 62 + x.x, 62, x.x * .5); e += Math.abs(p.dx); if (Math.sign(p.dx) !== last && Math.abs(p.dx) > .8) { last = Math.sign(p.dx); tk('tap'); say(e > 200 ? '快了快了' : '心里想着事'); }
        if (e > 330) { busy = true; e = 0; H('zip'); x.to(0); const no = Math.random() * L.length | 0; emit(no); w.innerHTML = [...L[no]].map((c, i) => tx(0, -14 + i * 18, 14, c, `class="wcm-f" fill="${INK}"`)).join(''); A(o, { opacity: 1 }); o.style.opacity = 1; say(''); await tw(s, 560, (v) => T(o, lerp(66, 124, v), lerp(30, 54, v) - Math.sin(v * Math.PI) * 26, v * 368, lerp(.35, 1, v)), eIO); H('confirm'); say('信不信由你'); busy = false; }
      }, up() { x.to(0); },
    });
  });

  D(202, 'rps', '猜拳老赖', '趣味戏法', '公平幻觉', '小游戏、等人时的互动彩蛋', '石头剪刀布随你出，它总是慢半拍偷看，第 5 局才肯让你赢', (st) => {
    const fing = (x, y, l, r) => `<rect x="${x - 3.6}" y="${y - l}" width="7.2" height="${l + 5}" rx="3.6" transform="rotate(${r} ${x} ${y})" fill="${SKIN}" stroke="#B98A64" stroke-width="1"/>`;
    const palm = `<rect x="-14" y="-6" width="28" height="22" rx="9" fill="${SKIN}" stroke="#B98A64" stroke-width="1"/>`;
    const hand = (k) => [`${palm}${[-9, -3, 3, 9].map((x) => fing(x, -3, 6, 0)).join('')}<path d="M-13 5q10-4 15 2" fill="none" stroke="#B98A64" stroke-width="1.4"/>`, `${fing(-5, -4, 24, -12)}${fing(4, -4, 24, 12)}${palm}<path d="M-6 6q8-3 13 2" fill="none" stroke="#B98A64" stroke-width="1.4"/>`, `${fing(-10, -3, 19, -14)}${fing(-3.5, -4, 23, -4)}${fing(3.5, -4, 22, 5)}${fing(10, -3, 18, 14)}${fing(-13, 6, 13, -62)}${palm}`][k];
    const { s, q, tap } = sc(st, `<g k="a"></g><g k="b"></g>${tx(80, 40, 13, 'VS', DIM)}${tx(80, 11, 11, '出一个', 'k="t"')}${[0, 1, 2].map((i) => `<g transform="translate(${36 + i * 44} 97)"><rect x="-19" y="-13" width="38" height="25" rx="8" fill="var(--card)" stroke="var(--line)"/>${tx(0, 0, 12, ['石头', '剪刀', '布'][i])}</g>`).join('')}`);
    const a = q('a'), b = q('b'), t = q('t'); let n = 0, busy = false; a.innerHTML = b.innerHTML = hand(0); T(a, 38, 50); T(b, 122, 50);
    tap(async (x, y) => {
      if (busy) return; if (y < 78) { t.textContent = '下面选一个'; return; }
      busy = true; n++; emit(null); const me = clamp(Math.round((x - 36) / 44), 0, 2), win = n % 5 === 0; a.innerHTML = b.innerHTML = hand(0);
      for (const w of ['石头', '剪刀', '布']) { t.textContent = w; H('tick'); await tw(s, 210, (v) => { const d = -Math.sin(v * Math.PI) * 11; T(a, 38, 50 + d, d); T(b, 122, 50 + d, -d); }, lin); }
      a.innerHTML = hand(me); H('tap'); await wait(win ? 40 : 480); b.innerHTML = hand(win ? (me + 1) % 3 : (me + 2) % 3); emit({ you: me, house: win ? (me + 1) % 3 : (me + 2) % 3 });
      t.textContent = win ? '算你赢一次' : ['我赢了，再来', '网络有点卡', '我没慢出', '承让承让'][(n - 1) % 4]; H(win ? 'confirm' : 'reject'); if (win) burst(s, 38, 40, 12, { c: [YEL, 'var(--acc)', GRN], up: 1.6 }); busy = false;
    });
  });

  D(203, 'mole', '打地鼠清待办', '趣味戏法', '周一泄愤', '批量处理待办、清理未读消息', '点一下开场，待办一个个冒头，趁它没缩回去敲掉', (st) => {
    const id = 'wcm' + ++uid, X = [30, 80, 130], W = ['周报', '回信', '会议', '报销', '改稿', '打卡'];
    const { s, q, qa, tap } = sc(st, `${X.map((x, i) => `<clipPath id="${id}${i}"><rect x="${x - 25}" y="0" width="50" height="86"/></clipPath><ellipse cx="${x}" cy="86" rx="23" ry="7" fill="${INK}"/><g clip-path="url(#${id}${i})"><g k="m"><path d="M-17 50V0q0-18 17-18T17 0v50z" fill="#8A6A52"/><circle cx="-6" cy="-5" r="1.8" fill="${INK}"/><circle cx="6" cy="-5" r="1.8" fill="${INK}"/><ellipse cy="0" rx="3.4" ry="2.4" fill="${PINK}"/><rect x="-15" y="7" width="30" height="14" rx="3" fill="${CREAM}"/>${tx(0, 14, 10, '', `k="w" fill="${INK}"`)}</g></g><path d="M${x - 23} 86a23 7 0 0 0 46 0q0 9-23 9t-23-9z" fill="${GRN}"/>`).join('')}<g k="h" opacity="0"><rect x="-3" y="0" width="6" height="30" rx="3" fill="${WOOD}"/><rect x="-14" y="-9" width="28" height="17" rx="5" fill="var(--red)"/></g>${tx(80, 14, 13, '点一下开打', 'k="t"')}`);
    const ms = qa('m'), ws = qa('w'), h = q('h'), t = q('t'), Y = [130, 130, 130], up = [0, 0, 0]; let run = false, hit = 0; const put = (i) => T(ms[i], X[i], Y[i]); put(0); put(1); put(2);
    const go = (i, y, ms_) => { const a = Y[i]; return tw(s, ms_, (v) => { Y[i] = lerp(a, y, v); put(i); }); };
    tap(async (x) => {
      if (!run) {
        run = true; hit = 0; emit(0); H('confirm'); let prev = -1;
        for (let k = 0; k < 8; k++) { let i; do i = Math.random() * 3 | 0; while (i === prev); prev = i; ws[i].textContent = W[(k + hit) % 6]; t.textContent = `还剩 ${8 - k}`; up[i] = 1; H('tick'); await go(i, 62, 150); for (let j = 0; j < 9 - k * .5 && up[i]; j++) await wait(75); if (up[i]) { up[i] = 0; await go(i, 130, 140); } else await wait(130); }
        t.textContent = hit === 8 ? '今天可以下班了' : `敲掉 ${hit} 个，剩的明天说`; H(hit > 5 ? 'confirm' : 'thud'); await wait(300); run = false; return;
      }
      const i = clamp(Math.round((x - 30) / 50), 0, 2); A(h, { opacity: 1 }); tw(s, 110, (v) => T(h, X[i] + 12, 38 + v * 8, 40 - v * 90), eIn).then(() => setTimeout(() => A(h, { opacity: 0 }), 90));
      if (up[i]) { up[i] = 0; hit++; emit(hit); H('thud'); burst(s, X[i], 46, 8, { c: YEL, v: 2.6, r: 2 }); go(i, 130, 170); } else H('tick');
    });
  });

  D(204, 'candle', '吹不灭的蜡烛', '趣味戏法', '生日整蛊', '生日祝福页、节日活动', '手指从火苗上扫过去就吹灭，可它会自己复燃，第 4 次才认', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<radialGradient id="${id}"><stop offset="0" stop-color="${YEL}" stop-opacity=".38"/><stop offset="1" stop-color="${YEL}" stop-opacity="0"/></radialGradient><circle k="g" cx="80" cy="34" r="54" fill="url(#${id})" class="wcm-o"/><path d="M44 78q0-8 8-8h56q8 0 8 8v24H44z" fill="${CREAM}"/><path d="M44 80q6 9 12 0 6 9 12 0 6 9 12 0 6 9 12 0 6 9 12 0 6 9 12 0v-3q0-7-8-7H52q-8 0-8 7z" fill="${PINK}"/><path d="M32 103H128" stroke="var(--dim)" stroke-width="4" stroke-linecap="round"/><rect x="76" y="46" width="8" height="26" rx="1.5" fill="var(--red)"/><path d="M76 56l8-5M76 64l8-5" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M80 46v-5" stroke="${INK}" stroke-width="1.8"/><g k="f"><path d="M0 0C-9-3-8-13 0-24C8-13 9-3 0 0z" fill="#EE8A3A"/><path d="M0-1C-4.5-3-4-8 0-14C4-8 4.5-3 0-1z" fill="#FFE39A"/></g>${tx(80, 110, 9.5, '手指横着扫过火苗', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const f = q('f'), g = q('g'); let n = 0, lit = true, sz = 1; const b = spr(s, (v) => A(f, { transform: `translate(80 43) skewX(${(-v).toFixed(1)}) scale(${(sz).toFixed(2)} ${(sz * (1 - Math.min(.4, Math.abs(v) / 130))).toFixed(2)})` }), .12, .84);
    const size = (a, c, ms) => tw(s, ms, (v) => { sz = lerp(a, c, v); b.to(b.t); A(f, { transform: `translate(80 43) skewX(${(-b.x).toFixed(1)}) scale(${sz.toFixed(2)})` }); });
    drag({
      down() { H('tick'); if (!lit && n === 0) { lit = true; emit(true); size(0, 1, 260); g.style.opacity = ''; say('再许一个'); H('confirm'); return false; } },
      async move(p) {
        if (!lit) return; const near = Math.abs(p.x - 80) < 26 && p.y < 62; if (near) b.kick(clamp(p.vx * .8, -7, 7));
        if (near && Math.abs(p.vx) > 2.4) {
          lit = false; n++; emit(false); H('zip'); await size(1, 0, 130); g.style.opacity = 0; burst(s, 80, 36, 7, { c: 'var(--dim)', v: .8, g: -.05, r: 3.4, life: 55 }); b.to(0);
          if (n === 4) { n = 0; H('confirm'); say('真灭了，愿望收到'); return; }
          say(['', '灭了？', '又灭了？', '这次总该'][n]); await wait(850); H('pluck'); g.style.opacity = ''; await size(0, 1.3, 160); size(1.3, 1, 200); lit = true; emit(true); say(['', '嘿嘿', '没灭哦', '再用点力'][n]);
        }
      }, up() { b.to(0); },
    });
  });

  D(205, 'eyeroll', '翻白眼按钮', '趣味戏法', '职场表情', '重复点击提示、防手抖连点', '眼珠子跟着你的手指转，戳太多次它就给你翻个大白眼', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, qa, drag, say } = sc(st, `<g k="b"><rect x="-58" y="-34" width="116" height="68" rx="26" fill="var(--acc)"/>${[-24, 24].map((x, i) => `<clipPath id="${id}${i}"><ellipse cx="${x}" cy="-5" rx="17" ry="18"/></clipPath><ellipse cx="${x}" cy="-5" rx="17" ry="18" fill="#fff"/><g clip-path="url(#${id}${i})"><circle k="p" r="7.5" fill="${INK}"/><rect k="l" x="${x - 18}" y="-24" width="36" height="0" fill="color-mix(in srgb,var(--acc) 80%,#000)"/></g>`).join('')}<path k="m" stroke="var(--bg)" stroke-width="3" stroke-linecap="round" fill="none"/></g>${tip('点我，或者拖着玩', 107)}`, 'none');
    const b = q('b'), ps = qa('p'), ls = qa('l'), m = q('m'); let n = 0, tm, busy = false, ex = 0, ey = 0;
    const eyes = (x, y) => { ex = x; ey = y; ps.forEach((p, i) => T(p, (i ? 24 : -24) + x, -5 + y)); }; eyes(0, 3); const lid = (h) => ls.forEach((l) => A(l, { height: h })), mouth = (d) => A(m, { d }); lid(0); mouth('M-6 22q6 4 12 0');
    const y = spr(s, (v) => T(b, 80, 50 + v, 0, 1 + v * .01, 1 - v * .015), .18, .74);
    const look = (p) => { const f = (c) => { const dx = p.x - 80 - c, dy = p.y - 45, d = Math.hypot(dx, dy) || 1, k = Math.min(9, d * .3); return [dx / d * k, dy / d * k]; }; ps.forEach((e, i) => { const [a, c] = f(i ? 24 : -24); T(e, (i ? 24 : -24) + a, -5 + c); ex = a; ey = c; }); };
    drag({
      down(p) { if (busy) return false; look(p); y.to(4); H('tap'); }, move: look,
      async up(p) {
        y.to(0); if (p.far > 9) { H('tick'); const a = ex, c = ey; tw(s, 300, (v) => { if (!busy) eyes(lerp(a, 0, v), lerp(c, 3, v)); }); return; }
        clearTimeout(tm); tm = setTimeout(() => { n = 0; lid(0); mouth('M-6 22q6 4 12 0'); eyes(0, 3); }, 2600); n++; lid(n * 5); mouth('M-6 22h12'); say(['', '收到', '收到了', ''][n] || '');
        if (n >= 3) { busy = true; clearTimeout(tm); mouth('M-7 23q7-4 14 0'); say('……'); await tw(s, 900, (v) => { const a = Math.PI + v * Math.PI * 1.5; eyes(Math.cos(a) * 9, Math.sin(a) * 13); }, eIO); H('reject'); await wait(450); say('点一次就够了'); await tw(s, 300, (v) => { lid(15 * (1 - v)); eyes(0, lerp(-13, 3, v)); }); mouth('M-6 22q6 4 12 0'); n = 0; busy = false; }
      },
    });
  });

  /* ==================== 光影空间 ==================== */

  D(206, 'fireflies', '关灯萤火虫', '光影空间', '夏夜关灯', '夜间模式切换、睡前助眠页', '点台灯关掉，萤火虫就出来了，手指按住它们会慢慢聚过来', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<radialGradient id="${id}"><stop offset="0" stop-color="#F6F0A0"/><stop offset=".25" stop-color="#D9DE6B" stop-opacity=".75"/><stop offset="1" stop-color="#D9DE6B" stop-opacity="0"/></radialGradient><rect k="d" x="-160" width="480" height="116" fill="#10140F" opacity="0" class="wcm-o"/><g k="gr" stroke="#3E5238" stroke-width="2" fill="none" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => `<path d="M${i * 14 - 100} 116q${(i * 7) % 9 - 4}-10 ${(i * 5) % 11 - 5}-${14 + (i * 13) % 17}"/>`).join('')}</g><path k="c" d="M14 88L22 34H34L42 88z" fill="${YEL}" opacity=".28" class="wcm-o"/><path d="M28 38V96M18 98H38" stroke="var(--dim)" stroke-width="3.4" stroke-linecap="round"/><path d="M20 16H36L43 38H13z" fill="var(--red)"/><g k="f"></g>${tx(100, 50, 11, '点台灯', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const d = q('d'), c = q('c'), box = q('f'); let on = true, tx_ = null, idle = 0;
    const fs = Array.from({ length: 13 }, () => ({ el: add(box, `<circle r="9" fill="url(#${id})"/><circle r="1.5" fill="#FFFCE0"/>`), x: rnd(54, 150), y: rnd(14, 100), vx: 0, vy: 0, p: rnd(0, 6), o: 0 }));
    const lp = loop(s, (k, t) => {
      idle += k; const rest = clamp((230 - idle) / 60, 0, 1);
      for (const f of fs) { const a = Math.sin(t / 700 + f.p * 3) * 3 + f.p; f.vx += Math.cos(a) * .03 * k * rest; f.vy += Math.sin(a) * .03 * k * rest; if (tx_) { const dx = tx_[0] - f.x, dy = tx_[1] - f.y, r = Math.hypot(dx, dy) || 1, g = r > 15 ? .05 : -.05; f.vx += dx / r * g * k; f.vy += dy / r * g * k; } if (f.x < 6) f.vx += .05; if (f.x > 154) f.vx -= .05; if (f.y < 8) f.vy += .05; if (f.y > 106) f.vy -= .05; f.vx *= Math.pow(.965, k); f.vy *= Math.pow(.965, k); f.x += f.vx * k; f.y += f.vy * k; f.o += ((on ? 0 : .5 + .5 * Math.sin(t / 380 + f.p * 5) * rest + .5 * (1 - rest) * .6) - f.o) * .07 * k; T(f.el, f.x, f.y); f.el.style.opacity = f.o.toFixed(2); }
      if (tx_) idle = 0; if (idle > 290) return false;
    }); fs.forEach((f) => { f.el.style.opacity = 0; });
    const tk = gate(420);
    drag({ down(p) { idle = 0; if (p.x < 48 && p.y < 100 || on) { on = !on; emit(on); H('tap'); d.style.opacity = on ? 0 : 1; A(d, { opacity: 1 }); c.style.opacity = on ? '' : 0; say(on ? '点台灯' : '按住黑的地方'); A(q('tip'), { fill: on ? 'var(--dim)' : '#9DA68C' }); lp.go(); return false; } tx_ = [p.x, p.y]; say(''); H('bubble'); lp.go(); }, move(p) { tx_ = [clamp(p.x, 8, 152), clamp(p.y, 8, 108)]; tk('tick'); }, up() { tx_ = null; idle = 0; } });
    A(d, { opacity: 1 }); d.style.opacity = 0;
  });

  D(207, 'handshadow', '手影变动物', '光影空间', '停电游戏', '儿童故事页、换头像小互动', '左右拖让影子动起来，上下拖改变大小，点一下换一只', (st) => {
    const id = 'wcm' + ++uid;
    // p 在 -1..1 之间：狗张嘴、兔子动耳朵、鸟扇翅膀
    const SH = [
      (p) => { const o = (p + 1) * 7; return `<path d="M-30 34C-34 6-28-16-6-20L-2-34 9-21 34-14Q40-12 38-7L6 0 34 ${2 + o}Q34 ${8 + o} 26 ${8 + o}L4 14Q2 26 2 34z"/><circle cx="8" cy="-13" r="2" fill="#FFE8B8"/>`; },
      (p) => `<path d="M-8-10Q${-22 - p * 8}-38 ${-12 - p * 10}-44Q${-4 - p * 5}-40 0-14zM4-12Q${8 + p * 10}-42 ${18 + p * 9}-42Q${20 + p * 5}-32 12-8z"/><ellipse cx="4" cy="-2" rx="18" ry="14"/><path d="M-10 4Q-26 18-24 34H16Q20 18 14 6z"/><circle cx="12" cy="-5" r="1.8" fill="#FFE8B8"/>`,
      (p) => `<path d="M0 4Q-18 ${-26 * p - 6} -46 ${-24 * p - 4}Q-30 ${-6 * p + 8}-12 14Q0 22 12 14Q30 ${-6 * p + 8} 46 ${-24 * p - 4}Q18 ${-26 * p - 6} 0 4z"/><path d="M-5 6Q-6-8 2-11L10-7 5-3V8z"/>`,
    ];
    const { s, q, drag, say } = sc(st, `<radialGradient id="${id}"><stop offset="0" stop-color="#FFE8B8"/><stop offset=".8" stop-color="#F6CC83"/><stop offset="1" stop-color="#F6CC83" stop-opacity="0"/></radialGradient><rect x="-160" width="480" height="116" fill="#1B1410"/><circle cx="80" cy="47" r="56" fill="url(#${id})"/><g k="g" fill="#3A2415"></g>${tx(80, 109, 10, '左右拖，上下拖，点一下', 'k="tip" class="wcm-p" fill="#C9B08C"')}`, 'none');
    const g = q('g'); let i = 0, z = .95, busy = false; const tk = every(12);
    const a = spr(s, (v) => { g.innerHTML = SH[i](clamp(v, -1.2, 1.2)); T(g, 80, 50, 0, z); }, .16, .8);
    let z0 = 1; drag({ down() { if (busy) return false; z0 = z; H('tick'); }, move(p) { if (p.far < 6) return; say(''); z = clamp(z0 - p.ty * .012, .55, 1.1); a.set(clamp(p.tx / 28, -1, 1)); tk(p.dx); }, async up(p) { a.to(0); if (p.far < 6) { busy = true; H('pluck'); const c = z; await tw(s, 130, (v) => T(g, 80, 50, 0, c * (1 - v), c)); i = (i + 1) % 3; emit(i); a.set(0); await tw(s, 200, (v) => T(g, 80, 50, 0, c * v, c), eBack); say(['小狗', '兔子', '老鹰'][i]); busy = false; } } });
  });

  D(208, 'shadow', '影子不听话', '光影空间', '彼得潘叛逆', '加载等待、品牌吉祥物彩蛋', '拖着小人走，影子慢半拍跟着，你一停它就自己做动作', (st) => {
    const { s, q, drag, say } = sc(st, `<rect x="-160" width="480" height="86" fill="var(--card)"/><path d="M-160 86H320" stroke="var(--line)" stroke-width="1.5"/><g k="s" opacity=".26"></g><g k="m"></g>${tip('拖着小人走', 107)}`, 'none');
    // 姿势：[左手x,y,右手x,y,左脚x,右脚x,头歪]
    const fig = (p, c) => `<circle cx="${p[6]}" cy="-37" r="7.5" fill="${c}"/><path d="M0-27V-13M0-24L${p[0]} ${p[1]}M0-24L${p[2]} ${p[3]}M0-13L${p[4]} 0M0-13L${p[5]} 0" stroke="${c}" stroke-width="5.4" stroke-linecap="round" fill="none"/>`;
    const ST = [-9, -13, 9, -13, -5, 5, 0], POSE = [['挥手', [-9, -13, 13, -40, -5, 5, 2]], ['叉腰', [-12, -19, 12, -19, -8, 8, -3]], ['比耶', [-13, -40, 13, -40, -9, 9, 0]], ['踢腿', [-13, -26, 12, -28, -3, 17, -4]], ['鞠躬', [2, -8, 16, -10, -4, 4, 13]]];
    const m = q('m'), sh = q('s'); let x = 60, X = 60, ps = ST.slice(), to = ST, walk = 0, idle = 99, n = 0, on = false, big = 1.35, posed = false;
    const put = () => { const w = Math.sin(walk) * 6 * (on ? 1 : 0); m.innerHTML = fig([-9 + w, -13, 9 - w, -13, -5 - w, 5 + w, 0], 'var(--fg)'); T(m, x, 92); sh.innerHTML = fig(ps, 'var(--fg)'); T(sh, X + 34, 86, 0, big); }; put();
    const lp = loop(s, (k, t) => {
      idle += k * 16.67; X += (x - X) * .07 * k; ps = ps.map((v, i) => v + (to[i] - v) * .15 * k);
      if (!on && idle > 380 && !posed) { posed = true; const [w, p] = POSE[n++ % 5]; to = p; H('spring'); say(`影子在${w}`); }
      if (to !== ST && !on && idle < 1700) ps[3] += Math.sin(t / 60) * .9;
      put(); if (idle > 1800 && !on) { to = ST; if (idle > 2500) { ps = ST.slice(); put(); return false; } }
    });
    const tk = every(13); drag({ down() { on = true; posed = false; to = ST; H('tick'); lp.go(); }, move(p) { x = clamp(x + p.dx, 16, 112); walk += Math.abs(p.dx) * .16; tk(p.dx); idle = 0; say(''); }, up() { on = false; idle = 0; lp.go(); } });
  });

  D(209, 'nighttrain', '夜车窗光影', '光影空间', '末班车电影', '播客或歌单封面、行程页背景', '按住让夜车开起来，路灯一道道扫过那个人的脸，松手到站', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><rect x="12" y="10" width="136" height="80" rx="10"/></clipPath><linearGradient id="${id}g"><stop offset="0" stop-color="#FFC987" stop-opacity="0"/><stop offset=".5" stop-color="#FFC987" stop-opacity=".85"/><stop offset="1" stop-color="#FFC987" stop-opacity="0"/></linearGradient><rect x="7" y="5" width="146" height="90" rx="14" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/><g clip-path="url(#${id})"><rect x="12" y="10" width="136" height="80" fill="#15181F"/><g k="f">${[8, 34, 56, 90, 124, 150].map((x, i) => `<rect x="${x}" y="${50 - (i * 17) % 23}" width="22" height="60" fill="#232833"/><rect x="${x + 5}" y="${58 - (i * 17) % 23}" width="4" height="4" fill="#E9B56C" opacity=".7"/><rect x="${x + 13}" y="${68 - (i * 17) % 23}" width="4" height="4" fill="#E9B56C" opacity=".5"/>`).join('')}</g><g k="l">${[0, 1, 2].map(() => `<g><rect x="-20" y="0" width="40" height="100" transform="skewX(-14)" fill="url(#${id}g)"/></g>`).join('')}</g><path d="M96 92q2-18 14-21-4-3-4-8-4-1-4-3l1-3-3-3 4-5q-1-18 15-19 17 1 16 19-1 10-7 14v8q13 5 15 21z" fill="#0B0C10"/><path k="r" d="M106 63q-4-1-4-3l1-3-3-3 4-5q-1-12 6-16M110 71q-12 4-14 20" fill="none" stroke="#FFC987" stroke-width="2.4" stroke-linecap="round" opacity=".12"/></g>${tx(80, 105, 10, '按住发车', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const ls = [...q('l').children], r = q('r'), f = q('f'); let v = 0, d = 20, on = false, far = 0; const gt = gate(130), SN = ['外滩', '家', '海边', '昨天']; let n = 0, near = false;
    const put = () => { let b = 0; ls.forEach((e, i) => { const x = 190 - ((d + i * 80) % 240); T(e, x, 0); b = Math.max(b, 1 - Math.abs(x - 14 - 96) / 30); }); b = clamp(b, 0, 1); A(r, { opacity: (.12 + b * .88).toFixed(2) }); if (b > .7 && !near && v > .5) { near = true; gt('tick'); } if (b < .3) near = false; T(f, -((d * .12) % 34) + 6, 0); }; put();
    const lp = loop(s, (k) => { v += ((on ? 8.5 : 0) - v) * (on ? .018 : .03) * k; d += v * k; far += v * k; put(); if (!on && v < .06) { v = 0; if (far > 260) { say(`${SN[n++ % 4]}，到了`); H('confirm'); } else say('还没到呢'); far = 0; return false; } });
    drag({ down() { on = true; H('thud'); say(''); lp.go(); }, up() { on = false; H('zip'); } });
  });

  D(210, 'fridge', '冰箱灯关没关', '光影空间', '童年悬案', '夜宵外卖入口、好奇心引导页', '慢慢合上冰箱门，剩最后一条缝时，你会看到是谁关的灯', (st) => {
    const { s, q, drag, say } = sc(st, `<path d="M-80 108H240" stroke="var(--line)" stroke-width="2"/><path k="gl" d="M52 12L-20 116H190L116 12z" fill="#FFE9B0" opacity="0"/><rect x="46" y="6" width="68" height="102" rx="7" fill="#CFCAD3"/><rect k="in" x="51" y="11" width="58" height="92" rx="3" fill="#1A1719"/><g k="it"><path d="M51 40H109M51 72H109" stroke="#B9C3C6" stroke-width="2"/><path d="M57 38a11 9 0 0 1 22 0z" fill="var(--red)"/><path d="M57 38a11 9 0 0 1 22 0" fill="none" stroke="${GRN}" stroke-width="2.5"/><path d="M89 38V24l3-5h6l3 5v14z" fill="${CREAM}"/><rect x="58" y="59" width="18" height="12" rx="2" fill="${YEL}"/></g><g k="pg" opacity="0"><g transform="translate(8 0)"><ellipse cx="92" cy="60" rx="8" ry="11" fill="#3B4054"/><ellipse cx="92" cy="63" rx="5" ry="7.5" fill="#fff"/><circle cx="89.5" cy="53" r="1.5" fill="#fff"/><circle cx="94.5" cy="53" r="1.5" fill="#fff"/><path d="M90 56h4l-2 3z" fill="#E08A3A"/><path k="arm" d="M99 58l6-10" stroke="#2A2C36" stroke-width="3" stroke-linecap="round"/></g></g><g><rect x="103" y="42" width="4" height="7" rx="1" fill="#8E8A95"/></g><g k="d"><rect x="0" y="-51" width="68" height="102" rx="7" fill="var(--card)" stroke="var(--dim)" stroke-width="1.5"/><path d="M59-22V12" stroke="var(--dim)" stroke-width="4" stroke-linecap="round"/><rect x="12" y="-34" width="16" height="13" fill="${YEL}" transform="rotate(-6 20 -28)"/></g>${tx(138, 56, 10, '往左拉', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const d = q('d'), inn = q('in'), it = q('it'), gl = q('gl'), pg = q('pg'), arm = q('arm'); let o = 0, o0 = 0, lit = null, by = false; const tk = every(14);
    const put = () => { emit(o); T(d, 46, 57, 0, Math.cos(o * 1.95) || .01, 1); const l = o > (by ? .37 : 0); if (l !== lit) { if (lit !== null) H('tick'); lit = l; A(inn, { fill: l ? '#FFF1CC' : '#1A1719' }); it.style.opacity = l ? 1 : .16; } A(gl, { opacity: l ? .06 + o * .16 : 0 }); A(pg, { opacity: by ? 1 : 0 }); }; put();
    drag({ down() { o0 = o; H('tap'); }, move(p) {
      const a = o; o = clamp(o0 - p.tx / 78, 0, 1); tk(p.dx);
      if (o > .8) { by = false; say('灯亮着'); }
      if (a > .54 && o <= .54) { by = true; A(arm, { d: 'M99 58l5-9' }); say('嗯？'); }
      if (by && a > .37 && o <= .37) { A(arm, { d: 'M99 58l-3-13' }); H('reject'); say('！！！'); }
      put(); if (o === 0 && a > 0) { H('thud'); say(by ? '是它关的' : '再开开看'); by = false; put(); }
    }, up() { if (o < .12 && o > 0) { const a = o; tw(s, 160, (v) => { o = a * (1 - v); put(); }).then(() => { H('thud'); by = false; put(); }); } } });
  });

  D(211, 'moon', '拨动月相', '光影空间', '农历夜空', '日历翻月、经期或睡眠周期', '横着拨一拨，月亮从新月慢慢变圆再缺下去，星星跟着明暗', (st) => {
    const NM = ['朔', '蛾眉月', '上弦', '盈凸', '望', '亏凸', '下弦', '残月'], WD = ['什么都看不见', '刚冒个头', '刚好一半', '快满了', '今晚适合想人', '开始往回收', '又是一半', '天快亮了'];
    const { s, q, qa, drag } = sc(st, `<rect x="-160" width="480" height="116" fill="#14151C"/>${Array.from({ length: 34 }, (_, i) => `<circle k="s" cx="${(i * 71) % 300 - 70}" cy="${(i * 37) % 100 + 6}" r="${.6 + (i % 3) * .4}" fill="#F3E9CF"/>`).join('')}<g k="g"><circle r="31" fill="#262833"/><path k="m" fill="#F5E3B3"/><g fill="#CDB57E" opacity=".45"><circle cx="-9" cy="-10" r="5"/><circle cx="10" cy="4" r="7"/><circle cx="-6" cy="14" r="3.5"/></g></g><g k="dk"></g>${tx(80, 92, 13, '', 'k="n" class="wcm-f" fill="#F3E9CF"')}${tx(80, 107, 10, '', 'k="w" class="wcm-p" fill="#A9A496"')}`, 'none');
    const m = q('m'), n = q('n'), w = q('w'), ss = qa('s'), g = q('g'), dk = q('dk'); let last = -1; T(g, 80, 44); T(dk, 80, 44);
    const p = spr(s, (v) => {
      const f = ((v % 1) + 1) % 1, c = Math.cos(f * 6.2832) * 31, R = 31, right = f < .5; emit(f);
      const d = `M0-31A31 31 0 0 ${right ? 1 : 0} 0 31A${Math.abs(c).toFixed(2)} 31 0 0 ${(right ? c > 0 : c <= 0) ? 0 : 1} 0-31z`; A(m, { d }); const L = (1 - Math.cos(f * 6.2832)) / 2; ss.forEach((e, i) => { e.style.opacity = (1 - L * .75) * (.5 + (i % 4) * .16); });
      const k = Math.round(f * 8) % 8; if (k !== last) { if (last >= 0) H(k === 4 ? 'confirm' : k === 0 ? 'thud' : 'tick'); last = k; n.textContent = NM[k]; w.textContent = WD[k]; }
    }, .1, .8, .13);
    let p0 = 0; drag({ down() { p0 = p.x; p.set(p.x); }, move(e) { p.set(p0 + e.tx / 190); }, up(e) { p.to(Math.round((p.x + e.vx * .012) * 8) / 8); } });
  });

  D(212, 'papercut', '纸雕隧道景', '光影空间', '层叠剪纸', '故事封面、节日贺卡首屏', '手指拖动，五层剪纸前后错开，像往一条纸做的隧道里看', (st) => {
    const N = 5, hole = (r, sd) => { let d = ''; for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.2832, k = r * (1 + .09 * Math.sin(a * 3 + sd) + .06 * Math.sin(a * 5 + sd * 2)); d += `${i ? 'L' : 'M'}${(Math.cos(a) * k * 1.32).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`; } return d + 'z'; };
    const tree = (x, y, h) => `<path d="M${x - h * .3} ${y}L${x} ${y - h}L${x + h * .3} ${y}z"/>`;
    const { s, q, drag, say } = sc(st, `<rect x="-160" width="480" height="116" fill="#FBE3B4"/><circle k="sun" r="13" fill="#F0A552"/><g k="d"><path d="M-7-1H4" stroke="#8C4322" stroke-width="6" stroke-linecap="round"/><path d="M-9 8V-2q0-4 4-4H6L9-13l3 1-1 8-3 3V8M5 8V0M-5 8V0M9-13l-3-5M10-13l3-5" stroke="#8C4322" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${Array.from({ length: N }, (_, i) => `<g k="l"><path d="${hole(28 + i * 9.5, i * 1.7)}" transform="translate(1.5 2.5)" fill="none" stroke="#3B1A0C" stroke-width="3" opacity=".2"/><path fill-rule="evenodd" d="M-300-150H300V150H-300z${hole(28 + i * 9.5, i * 1.7)}" fill="${['#EDB777', '#DE9450', '#C46E35', '#9A4C24', '#6B3218'][i]}"/><g fill="${['#EDB777', '#DE9450', '#C46E35', '#9A4C24', '#6B3218'][i]}">${i % 2 ? tree(-34 - i * 6, 26 + i * 7, 26) + tree(-22 - i * 6, 30 + i * 7, 17) : tree(33 + i * 7, 25 + i * 8, 24) + tree(21 + i * 7, 29 + i * 8, 15)}</g></g>`).join('')}${tx(80, 107, 10, '拖一拖', 'k="tip" class="wcm-p" fill="#F7E1C2"')}`, 'none');
    const ls = [...s.querySelectorAll('[k="l"]')], sun = q('sun'), d = q('d'); let X = 0, Y = 0;
    const put = () => { T(sun, 92 - X * .5, 44 - Y * .5); T(d, 78 - X * .3, 66 - Y * .3); ls.forEach((l, i) => T(l, 80 + X * (i - .6) * .32, 56 + Y * (i - .6) * .32, 0, 1 + i * .012 * Math.hypot(X, Y) / 14)); };
    const sx = spr(s, (v) => { X = v; put(); }, .07, .86), sy = spr(s, (v) => { Y = v; put(); }, .07, .86); const tk = every(16);
    drag({ down() { H('tick'); say(''); }, move(p) { sx.set(clamp(p.tx * .5, -24, 24)); sy.set(clamp(p.ty * .5, -16, 16)); tk(Math.hypot(p.dx, p.dy)); }, up() { sx.to(0); sy.to(0); H('spring'); } });
  });

  D(213, 'aquarium', '鱼缸喂食', '光影空间', '办公桌养鱼', '专注间隙放松、空状态页面', '点水面撒鱼食，鱼会抢着来吃，敲玻璃它们就四散逃开', (st) => {
    const FC = ['var(--red)', YEL, '#E58B4A', CREAM, 'var(--red)'];
    const { s, q, drag, say } = sc(st, `<rect x="-160" width="480" height="116" fill="#1E3B40"/><path d="M-160 12H320" stroke="#A8D0CC" stroke-width="2" opacity=".7"/><rect x="-160" width="480" height="12" fill="#2F5558"/><path d="M-160 104Q-40 96 80 103T320 100V116H-160z" fill="#C9A66B"/><g stroke="${GRN}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M22 104q-8-14 0-26t-2-20M32 104q6-10 0-22M138 103q8-14 0-24t2-16"/></g><path d="M52 40L78 104M70 12L112 104" stroke="#fff" stroke-width="12" opacity=".045"/><g k="p"></g><g k="f"></g><g k="r"></g>${tx(80, 58, 10, '点上面撒食，点下面敲玻璃', 'k="tip" class="wcm-p" fill="#CFE3DF"')}`, 'manipulation');
    const fb = q('f'), pb = q('p'); let P = [], idle = 0, ate = 0;
    const fs = FC.map((c, i) => ({ el: add(fb, `<path k="t" d="M-8 0L-17-6V6z" fill="${c}"/><ellipse rx="10" ry="6" fill="${c}"/><path d="M-1-5.5q-3-5-7-4l2 5z" fill="${c}"/><circle cx="5.5" cy="-1.5" r="1.4" fill="${INK}"/>`), x: 30 + i * 25, y: 40 + (i * 29) % 48, vx: i % 2 ? .3 : -.3, vy: 0, d: i % 2 ? 1 : -1, z: .8 + (i % 3) * .14, p: i * 2 }));
    const put = (f, t) => { f.d += ((f.vx > 0 ? 1 : -1) - f.d) * .2; T(f.el, f.x, f.y, clamp(f.vy * 14, -24, 24) * Math.sign(f.d), f.z * (Math.abs(f.d) < .1 ? .1 : f.d), f.z); T(f.el.firstChild, 0, 0, Math.sin(t / 70 + f.p) * Math.min(14, 40 * Math.abs(f.vx))); }; fs.forEach((f) => { put(f, 0); });
    const lp = loop(s, (k, t) => {
      idle += k; P = P.filter((p) => { p.y += .32 * k; p.x += Math.sin(t / 200 + p.s) * .15 * k; T(p.el, p.x, p.y); for (const f of fs) if (Math.hypot(f.x + f.d * 9 - p.x, f.y - p.y) < 6) { p.el.remove(); ate++; H('bubble'); f.z = Math.min(1.25, f.z + .015); if (ate % 12 === 0) say('别喂了，要撑了'); return false; } if (p.y > 101) { p.el.remove(); return false; } return true; });
      if (P.length) idle = 0; const rest = clamp((200 - idle) / 60, 0, 1);
      for (const f of fs) { let g = null, b = 1e9; for (const p of P) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < b) { b = d; g = p; } } if (g) { f.vx += (g.x - f.x) / b * .055 * k; f.vy += (g.y - f.y) / b * .055 * k; } else { f.vx += Math.sign(f.vx || 1) * .008 * k * rest; f.vy += (Math.sin(t / 900 + f.p) * .006) * k * rest; } for (const h of fs) if (h !== f) { const dx = f.x - h.x, dy = f.y - h.y, d = Math.hypot(dx, dy) || 1; if (d < 15) { f.vx += dx / d * .03 * k; f.vy += dy / d * .03 * k; } } if (f.x < 16) f.vx += .07 * k; if (f.x > 144) f.vx -= .07 * k; if (f.y < 24) f.vy += .05 * k; if (f.y > 94) f.vy -= .05 * k; f.vx *= Math.pow(.97, k); f.vy *= Math.pow(.95, k); f.x += f.vx * k; f.y += f.vy * k; put(f, t); }
      if (idle > 260) return false;
    });
    drag({ down(p) { idle = 0; say(''); if (p.y < 38) { for (let i = 0; i < 4; i++) P.push({ el: add(pb, `<circle r="1.9" fill="#D9935A"/>`), x: clamp(p.x + rnd(-13, 13), 10, 150), y: rnd(10, 15), s: rnd(0, 6) }); H('tick'); } else { H('thud'); for (const f of fs) { const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, q_ = clamp(150 / (d + 12), 1, 5); f.vx += dx / d * q_; f.vy += dy / d * q_ * .7; } const r = add(q('r'), '<circle r="6" fill="none" stroke="#fff" stroke-width="1.5"/>'); tw(s, 380, (v) => { T(r, p.x, p.y, 0, 1 + v * 3); r.style.opacity = 1 - v; }).then(() => r.remove()); } lp.go(); } });
  });

  D(214, 'sheep', '数羊越数越暗', '光影空间', '失眠自救', '助眠计时、睡前仪式页', '点一下跳过一只羊，羊越跳越慢，天越来越黑，数到 8 就晚安', (st) => {
    const { s, q, tap, say } = sc(st, `<path d="M-160 92Q0 80 80 90T320 88V116H-160z" fill="${GRN}"/><g stroke="${WOOD}" stroke-width="4" stroke-linecap="round"><path d="M70 96V70M90 96V70M62 77H98M62 87H98"/></g><g k="s"><path d="M-9 6v9M9 6v9M-4 7v8M5 7v8" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><g fill="${WOODD}" opacity=".45"><circle cx="-9" r="9"/><circle cx="0" cy="-5" r="10"/><circle cx="9" cy="-1" r="9"/><circle cx="0" cy="4" r="9"/></g><g fill="#F7F1E4"><circle cx="-9" r="8"/><circle cx="0" cy="-5" r="9"/><circle cx="9" cy="-1" r="8"/><circle cx="0" cy="4" r="8"/></g><ellipse cx="17" cy="-4" rx="6" ry="7" fill="${INK}"/><path k="e" d="M17-5h3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g><rect k="d" x="-160" width="480" height="116" fill="#0C0E16" opacity="0"/><g k="m" class="wcm-l" style="opacity:0"><path d="M128 14a13 13 0 1 0 11 19a11 11 0 0 1-11-19z" fill="#F5E3B3"/></g>${tx(80, 28, 30, '0', 'k="n" class="wcm-m"')}${tx(80, 51, 10, '点一下，数一只', 'k="tip" class="wcm-p" ' + DIM)}`);
    const sh = q('s'), d = q('d'), n = q('n'), m = q('m'), t = q('tip'); let c = 0, busy = false; T(sh, 24, 80);
    tap(async () => {
      if (busy) return; busy = true;
      if (c === 8) { c = 0; emit(0); H('reject'); say('怎么又醒了'); m.style.opacity = 0; await tw(s, 400, (v) => A(d, { opacity: .86 * (1 - v) })); [n, t].forEach((e, i) => A(e, { fill: i ? 'var(--dim)' : 'var(--fg)' })); n.textContent = 0; T(sh, 24, 80); busy = false; return; }
      c++; emit(c); H('spring'); const ms = 420 + c * 95, a0 = (c - 1) / 8 * .86;
      await tw(s, ms, (v, k) => { T(sh, lerp(24, 138, k), 80 - Math.sin(k * Math.PI) * 46, lerp(-20, 20, k)); A(d, { opacity: lerp(a0, c / 8 * .86, k) }); }, lin); H(c > 5 ? 'tick' : 'tap'); n.textContent = c; if (c === 4) [n, t].forEach((e) => A(e, { fill: '#E9DFC8' }));
      say(['', '一只', '两只', '还不困？', '眼皮重了', '慢一点', '嗯……', '呼……', '晚安'][c]); if (c === 8) { m.style.opacity = 1; H('heartbeat'); }
      await tw(s, 220, (v) => T(sh, 138 + v * 50, 80)); if (c < 8) await tw(s, 240 + c * 20, (v) => T(sh, lerp(-24, 24, v), 80)); busy = false;
    });
  });

  /* ==================== 解压感官 ==================== */

  D(215, 'fur', '顺毛逆毛猫', '解压感官', '撸猫手感', '下拉刷新彩蛋、解压角落', '从左往右摸它会眯眼打呼噜，反着摸，整只猫当场炸毛', (st) => {
    const { s, q, drag, say } = sc(st, `<path k="tl" fill="none" stroke="#C98549" stroke-linecap="round"/><path d="M18 100Q12 52 62 48Q122 42 142 78Q148 100 134 102H28Q19 104 18 100z" fill="#C98549"/><path k="h" stroke="#9C5F2E" stroke-width="2.2" stroke-linecap="round" fill="none"/><g><path d="M10 48L8 24 24 34h14L54 24 52 48q0 22-21 22T10 48z" fill="#D9955A"/><path k="e" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M29 53h4l-2 2.5z" fill="${PINK}"/><path d="M31 56q-3 4-6 1M31 56q3 4 6 1M14 52l-10-2M14 56l-10 2M48 52l10-2M48 56l10 2" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>${tip('从头往尾巴摸', 12)}`, 'none');
    const h = q('h'), e = q('e'), tl = q('tl'); const P = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) P.push([58 + i * 7 + (r % 2) * 3, 53 + r * 10 + Math.pow((i - 4) / 8, 2) * (r < 2 ? 9 : 2), rnd(-.2, .2)]);
    const eye = (k) => A(e, { d: ['M19 46v4M43 46v4', 'M16 48q3 4 6 0M40 48q3 4 6 0', 'M16 44l6 4M46 44l-6 4'][k] }); eye(0); let purr = gate(170), hiss = gate(260), mood = 0, tm;
    const f = spr(s, (v) => { let d = ''; for (const [x, y, j] of P) { const a = .15 - v * 1.75 + j * (1 + Math.max(0, v) * 3), l = 7 + Math.max(0, v) * 5; d += `M${x} ${y}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`; } A(h, { d }); const w = 9 + Math.max(0, v) * 11; A(tl, { 'stroke-width': w, d: `M136 92Q156 88 ${150 + Math.max(0, v) * 2} ${62 - v * 12}` }); }, .14, .7);
    drag({ down() { clearTimeout(tm); H('tick'); }, move(p) { if (p.dx > .4) { f.to(-.1); eye(1); purr('heartbeat'); say('呼噜呼噜'); mood++; } else if (p.dx < -.4) { f.to(1); eye(2); hiss('reject'); say('嘶！反了'); mood = 0; } }, up() { if (mood > 26) say('它认你了'); mood = 0; clearTimeout(tm); tm = setTimeout(() => { f.to(0); eye(0); }, 750); } });
  });

  D(216, 'slime', '史莱姆拉丝', '解压感官', '黏糊糊', '拖拽删除确认、解压小游戏', '捏住史莱姆往外扯，丝越拉越细，扯过头就断，两头各自弹回', (st) => {
    const { s, q, drag, say } = sc(st, `<ellipse cx="80" cy="103" rx="44" ry="5" fill="#000" opacity=".14"/><g fill="${GRN}"><path k="b"/><path k="n"/><circle k="t"/></g><g k="f"><circle cx="-9" r="3" fill="${INK}"/><circle cx="9" r="3" fill="${INK}"/><path k="m" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/></g><ellipse k="g" rx="7" ry="3.5" fill="#fff" opacity=".45"/>${tip('捏住它往上扯', 111)}`, 'none');
    const b = q('b'), n = q('n'), t = q('t'), f = q('f'), g = q('g'), m = q('m'); let hold = false, cut = false, X = 80, Y = 60; const tk = every(9);
    const body = (sq) => { const w = 44 + sq * 14, h = 48 - sq * 16; A(b, { d: `M${80 - w} 102C${80 - w} ${102 - h * 1.3} ${80 - w * .5} ${102 - h} 80 ${102 - h}S${80 + w} ${102 - h * 1.3} ${80 + w} 102Q80 108 ${80 - w} 102z` }); T(f, 80, 102 - h * .5, 0, 1 + sq * .2, 1 - sq * .3); T(g, 60, 102 - h * .8, -20); };
    const q_ = spr(s, body, .18, .72);
    const neck = (x, y) => { const d = Math.hypot(x - 80, y - 60), w0 = Math.max(9, 26 - d * .16), w1 = Math.max(1.2, 13 - d * .16), r = Math.max(6, 15 - d * .09), a = Math.atan2(y - 74, x - 80), nx = -Math.sin(a), ny = Math.cos(a), mx = (80 + x) / 2, my = (74 + y) / 2, p = (cx, cy, w) => `${(cx + nx * w).toFixed(1)} ${(cy + ny * w).toFixed(1)}`; A(n, { d: `M${p(80, 74, w0)}Q${p(mx, my, w1)} ${p(x, y, r * .8)}L${p(x, y, -r * .8)}Q${p(mx, my, -w1)} ${p(80, 74, -w0)}z` }); A(t, { cx: x, cy: y, r }); };
    const face = (k) => A(m, { d: ['M-4 7q4 3 8 0', 'M-4 9q4-5 8 0', 'M-3 8a3 3.5 0 1 0 6 0a3 3.5 0 1 0-6 0'][k] }); face(0); const clr = () => { A(n, { d: '' }); A(t, { r: 0 }); }; clr();
    const back = async () => { hold = false; const x0 = X, y0 = Y; H('spring'); await tw(s, 170, (v) => neck(lerp(x0, 80, v), lerp(y0, 68, v)), eIn); clr(); q_.kick(.09); q_.to(0); face(0); };
    drag({ down(p) { if (cut || p.y < 40) return false; hold = true; X = p.x; Y = p.y; H('bubble'); neck(X, Y); q_.to(.12); },
      move(p) { if (!hold) return; X = clamp(p.x, 8, 152); Y = clamp(p.y, 8, 108); const d = Math.hypot(X - 80, Y - 60); neck(X, Y); q_.to(.12 - d * .003); tk(Math.hypot(p.dx, p.dy)); face(d > 28 ? 2 : 1); say(d > 44 ? '要断了要断了' : ''); if (d > 60 || Y < 10 || X < 10 || X > 150) { hold = false; cut = true; H('pluck'); const x = X, y = Y; A(n, { d: '' }); A(t, { r: 8 }); burst(s, (x + 80) / 2, (y + 74) / 2, 5, { c: GRN, v: 1.5 }); q_.kick(.1); q_.to(0); say('断了'); face(1); tw(s, 620, (v, k) => A(t, { cx: lerp(x, 80, k), cy: lerp(y, 62, k * k) - Math.sin(k * Math.PI) * 10 }), lin).then(() => { clr(); q_.kick(.1); H('bubble'); face(0); say('又长回去了'); cut = false; }); } },
      up() { if (hold) { say('弹回来了'); back(); } } });
  });

  D(217, 'bread', '慢回弹面包', '解压感官', '捏捏乐', '长按确认、烘焙店点单页', '按下去压扁，松手后它很慢很慢地鼓回来，按哪边哪边塌', (st) => {
    const { s, q, drag, say } = sc(st, `<ellipse cx="80" cy="98" rx="60" ry="6" fill="#000" opacity=".15"/><path k="b" fill="#DDA15C"/><path k="t" fill="#C07F3B"/><g k="c" stroke="#F1CB90" stroke-width="5" stroke-linecap="round" fill="none"></g><g k="f"><circle cx="-10" r="2.6" fill="${INK}"/><circle cx="10" r="2.6" fill="${INK}"/><path k="m" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="-18" cy="6" r="4" fill="${PINK}" opacity=".6"/><circle cx="18" cy="6" r="4" fill="${PINK}" opacity=".6"/></g>${tip('按住，再松开', 111)}`, 'none');
    const b = q('b'), t = q('t'), c = q('c'), f = q('f'), m = q('m'); let dep = 0, on = false, px = 80; const pf = gate(300);
    const top = (x) => { const u = (x - 80) / 58, base = 97 - 66 * Math.pow(Math.max(0, 1 - u * u * u * u), .55); return Math.min(94, base + dep * 44 * Math.exp(-Math.pow((x - px) / 32, 2)) + dep * 6); };
    const put = () => { const w = 58 + dep * 9; let d = `M${80 - w} 88`, e = ''; for (let i = 0; i <= 24; i++) { const x = 22 + i * 116 / 24, X = 80 + (x - 80) * w / 58; d += `L${X.toFixed(1)} ${Math.min(90, top(x)).toFixed(1)}`; e += `${i ? 'L' : 'M'}${X.toFixed(1)} ${Math.min(90, top(x)).toFixed(1)}`; } A(b, { d: d + `Q${80 + w} 99 ${70 + w} 99H${90 - w}Q${80 - w} 99 ${80 - w} 88z` }); let k = ''; for (let i = 24; i >= 0; i--) { const x = 22 + i * 116 / 24, X = 80 + (x - 80) * w / 58, y = Math.min(90, top(x)); k += `L${X.toFixed(1)} ${Math.min(93, y + (92 - y) * .42).toFixed(1)}`; } A(t, { d: e + k + 'z' }); c.innerHTML = [50, 80, 110].map((x) => `<path d="M${x - 6} ${(top(x - 6) + 14 - dep * 6).toFixed(1)}L${x + 6} ${(top(x + 6) + 8 - dep * 5).toFixed(1)}"/>`).join(''); T(f, 80, Math.min(89, 72 + dep * 14), 0, 1 + dep * .25, 1 - dep * .4); A(m, { d: on ? 'M-4 7h8' : dep > .1 ? 'M-3 8a3 2 0 1 0 6 0a3 2 0 1 0-6 0' : 'M-5 6q5 4 10 0' }); }; put();
    const lp = loop(s, (k) => { if (on) dep += (1 - dep) * .16 * k; else { dep -= (.0035 + dep * .009) * k; pf('tick'); if (dep <= 0) { dep = 0; put(); H('bubble'); say('回来了，还是那么软'); return false; } } put(); if (on && dep > .995) return false; });
    drag({ down(p) { on = true; px = clamp(p.x, 40, 120); H('thud'); say('噗——'); lp.go(); }, move(p) { px = clamp(p.x, 40, 120); lp.go(); }, up() { on = false; say('慢慢鼓回来'); lp.go(); } });
  });

  D(218, 'cucumber', '咚咚切黄瓜', '解压感官', '厨房节奏', '分段分页操作、菜谱步骤页', '点一下切一刀，薄片往旁边倒，切得越快咚咚声越密', (st) => {
    const id = 'wcm' + ++uid;
    const { s, q, tap, say } = sc(st, `<rect x="6" y="70" width="148" height="28" rx="6" fill="${WOOD}"/><path d="M14 80H146M14 89H120" stroke="${WOODD}" opacity=".45"/><clipPath id="${id}"><rect k="cr" x="0" y="30" width="110" height="50"/></clipPath><g clip-path="url(#${id})"><rect x="10" y="50" width="102" height="25" rx="12" fill="#5C8A45"/><path d="M20 56H104M18 63H106M20 70H104" stroke="#8DB46C" stroke-width="1.8" stroke-dasharray="9 5"/></g><ellipse k="end" cy="62.5" rx="4.5" ry="12.5" fill="#D5E6AE" stroke="#5C8A45" stroke-width="1.6"/><g k="p"></g><g k="k"><path d="M0-34H9V28Q0 26-2 14V-30z" transform="translate(-4 0)" fill="#C9CDD4" stroke="#8E939C"/><path d="M0-34H7V-56q-3.5-4-7 0z" transform="translate(-3 0)" fill="${INK}"/></g>${tx(80, 109, 10, '点一下切一刀', 'k="tip" class="wcm-p" ' + DIM)}`);
    const cr = q('cr'), end = q('end'), pb = q('p'), kn = q('k'); let n = 0, len = 108, busy = false, last = 0, fast = 0; const put = () => { A(cr, { width: len }); A(end, { cx: len }); }; put();
    const ky = spr(s, (v) => T(kn, len - 6, 36 + v, 4), .3, .62);
    tap(async () => {
      if (busy) return; const now = performance.now(); fast = now - last < 260 ? fast + 1 : 0; last = now; n++; len -= 7; emit(n); ky.set(20); ky.to(0); H(fast > 4 ? 'tap' : 'thud'); put();
      const g = add(pb, `<ellipse rx="10.5" ry="11.5" fill="#D5E6AE" stroke="#5C8A45" stroke-width="2"/><circle cx="-3" cy="-3" r="1.2" fill="#A9C27A"/><circle cx="3" cy="-2" r="1.2" fill="#A9C27A"/><circle cx="0" cy="4" r="1.2" fill="#A9C27A"/>`), x0 = len + 5, x1 = 143 - n * 4.2 + rnd(-1, 1); tw(s, 200, (v) => T(g, lerp(x0, x1, v), 63 + v * 5, v * 18, lerp(.4, .8, v), 1)); say(fast > 4 ? '咚咚咚咚咚' : `${n} 片`);
      if (n === 12) { busy = true; await wait(350); H('zip'); say('装盘，下一根'); await tw(s, 420, (v) => T(pb, v * 170, 0), eIn); pb.innerHTML = ''; T(pb, 0, 0); n = 0; emit(0); await tw(s, 300, (v) => { len = lerp(24, 108, v); put(); T(kn, len - 6, 36, 4); }); busy = false; }
    });
  });

  D(219, 'leaves', '踩碎落叶', '解压感官', '秋天脚感', '清空通知、清理列表动作', '手指在落叶堆上划过去，叶子一片片咔嚓碎掉，踩完自己补一层', (st) => {
    const C_ = ['#C8702E', '#D99A3A', '#A84B26', '#B98A3E', '#8E5A2E'], leaf = 'M0-11Q8-7 7 1 5 8 0 10-5 8-7 1-8-7 0-11z';
    const { s, q, drag, say } = sc(st, `<g k="l"></g>${tx(80, 109, 10, '用手指踩过去', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const box = q('l'); let L = [], n = 0, busy = false;
    const fill = (drop) => { box.innerHTML = ''; n = 0; L = Array.from({ length: 28 }, (_, i) => { const c = C_[i % 5], x = 14 + (i % 7) * 22 + rnd(-6, 6), y = 18 + (i / 7 | 0) * 24 + rnd(-5, 5), r = rnd(0, 360), z = rnd(.95, 1.3), el = add(box, `<path d="${leaf}" fill="${c}"/><path d="M0-9V14M0-2L4-5M0-2L-4-5M0 4L4 1M0 4L-4 1" stroke="#5E3618" stroke-width="1" fill="none" opacity=".7"/>`); T(el, x, y, r, z); if (drop) tw(s, 500 + i * 14, (v) => T(el, x + Math.sin(v * 6) * 6 * (1 - v), y - (1 - v) * 130, r + (1 - v) * 90, z)); return { el, x, y, c, r, z, on: true }; }); }; fill();
    const step = async (x, y) => {
      if (busy) return; for (const l of L) if (l.on && Math.hypot(l.x - x, l.y - y) < 13) { l.on = false; n++; H(n % 3 ? 'tick' : 'shatter'); T(l.el, l.x, l.y, l.r + 8, l.z * .9); l.el.style.opacity = .35; l.el.innerHTML = `<path d="M-6-6l5-3 1 7zM2-8l5 5-5 3zM-7 1l6 1-3 6zM1 3l6-1-3 7z" fill="${l.c}"/>`; burst(s, l.x, l.y, 4, { c: l.c, v: 1.7, up: .8, r: 2, life: 26 }); say(['咔嚓', '嚓', '沙沙', '咔'][n % 4]); }
      if (n === 28) { busy = true; say('踩完了，舒服'); H('confirm'); await wait(700); fill(true); await wait(900); busy = false; say('又落了一层'); }
    };
    drag({ down(p) { step(p.x, p.y); }, move(p) { step(p.x, p.y); } });
  });

  D(220, 'edamame', '挤毛豆蹦豆', '解压感官', '夜宵捏捏', '抽奖领券、逐条弹出的提示', '捏一下豆荚，毛豆嗖地蹦出来落进碗里，4 颗挤完换一根', (st) => {
    const { s, q, qa, drag, say } = sc(st, `<g k="bw"><path d="M100 80H152Q150 104 126 104T100 80z" fill="${CREAM}"/></g><g k="in"></g><path d="M100 80H152Q150 104 126 104T100 80z" fill="${CREAM}"/><path d="M103 88H149" stroke="var(--red)" stroke-width="2"/><g k="pod"><path d="M-50 0Q-46-14-30-13-22-19-12-13-2-19 8-13 18-19 28-12 44-10 52 4 40 12 28 12 18 18 8 13-2 18-12 13-22 18-32 13-46 12-50 0z" fill="#7FA84F"/><path d="M-50 0q-6-1-9-6" stroke="#5F8038" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-46-2Q0-8 48 3" stroke="#5F8038" stroke-width="1.5" fill="none"/>${[-30, -11, 8, 27].map((x) => `<ellipse k="n" cx="${x}" cy="0" rx="8" ry="8.5" fill="#A9CC72"/>`).join('')}</g>${tip('捏一下豆荚', 14)}`, 'none');
    const pod = q('pod'), ns = qa('n'), box = q('in'); let n = 0, tot = 0, busy = false; const X = [-30, -11, 8, 27];
    const y = spr(s, (v) => { T(pod, 62, 52, -10, 1 + v * .06, 1 - v * .28); }, .2, .62);
    drag({
      down() { if (busy) return false; y.to(1); H('tick'); say('……'); },
      async up() {
        if (busy) return; y.to(0); y.kick(-.1); if (n >= 4) return; const i = 3 - n++; tot++; emit(tot); A(ns[i], { rx: 6, ry: 2.5, fill: '#6C9142' }); H('pluck'); say(['啵', '嗖', '又一颗', '最后一颗'][n - 1]);
        const b = add(box, `<ellipse rx="7.5" ry="6.5" fill="#A9CC72"/><path d="M-3-2q3-2 5 0" stroke="#DCEFB8" stroke-width="1.5" fill="none"/>`), x0 = 62 + X[i], x1 = 112 + ((tot * 9) % 28), y1 = 80 - Math.min(6, (tot % 12) * .6); tw(s, 520, (v, k) => T(b, lerp(x0, x1, k), lerp(48, y1, k) - Math.sin(k * Math.PI) * 38, k * 420), lin).then(() => H('tap'));
        if (n === 4) { busy = true; await wait(620); await tw(s, 220, (v) => { T(pod, 62 - v * 140, 52 + v * 20, -10 - v * 60); }, eIn); ns.forEach((e) => A(e, { rx: 8, ry: 8.5, fill: '#A9CC72' })); if (tot >= 12) { say('一碗吃完了'); H('confirm'); await tw(s, 260, (v) => { box.style.opacity = 1 - v; }); box.innerHTML = ''; box.style.opacity = 1; tot = 0; emit(0); } n = 0; await tw(s, 260, (v) => T(pod, 62, lerp(-40, 52, v), -10)); busy = false; say('再来一根'); }
      },
    });
  });

  D(221, 'tissue', '抽纸停不下', '解压感官', '手欠体验', '翻下一条、卡片逐张抽取', '往上一抽一张，下一张立刻冒头，抽到最后盒子会跟着你抬起来', (st) => {
    const id = 'wcm' + ++uid, pap = 'M-17 34Q-21 10-15-6-9-14-3-5 3-16 10-6 18-10 17 4 20 20 16 34z';
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><rect x="-120" y="-200" width="240" height="200"/></clipPath><g k="fly"></g><g k="bx"><path d="M-44 0L-36-9H36L44 0z" fill="color-mix(in srgb,var(--acc) 70%,#000)"/><ellipse cy="-4" rx="24" ry="3" fill="${INK}"/><g clip-path="url(#${id})"><g k="p"><path d="${pap}" fill="#FBF8F1" stroke="#D8D1C3" stroke-width="1"/><path d="M-7-6Q-4 12-8 30M6-6Q3 14 7 30" stroke="#D8D1C3" fill="none"/></g></g><rect x="-44" y="0" width="88" height="34" rx="3" fill="var(--acc)"/>${tx(0, 17, 12, '抽一张', 'k="w" ' + BG)}</g>${tx(80, 110, 10, '捏住往上抽', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const p_ = q('p'), bx = q('bx'), w = q('w'), fly = q('fly'); let n = 0, on = false, lift = 0; const MAX = 12; const tk = every(7);
    const Y = spr(s, (v) => T(p_, 0, -26 + v), .2, .68), B = spr(s, (v) => T(bx, 80, 66 - v, v * .25), .18, .66);
    const out = async (vx) => {
      on = false; n++; emit(n); H('zip'); const g = add(fly, `<path d="${pap}" fill="#FBF8F1" stroke="#D8D1C3"/>`), y0 = 40 + Y.x; const d = clamp(vx * 6, -50, 50) || rnd(-30, 30); tw(s, 900, (v, k) => { T(g, 80 + d * k + Math.sin(k * 9) * 7, y0 - 26 * v - 60 * k * k, Math.sin(k * 7) * 20 + d * .5 * k); g.style.opacity = k > .6 ? (1 - k) * 2.5 : 1; }, eOut).then(() => g.remove());
      Y.set(30); B.to(0); if (n >= MAX) { w.textContent = '没了'; say('全抽完了，点一下换新的'); H('confirm'); } else { Y.to(0); w.textContent = `${n} 张`; say(['一张', '再一张', '停不下来', '够用了吧', '还抽？'][n % 5]); }
    };
    drag({
      down() { if (n >= MAX) { n = 0; emit(0); w.textContent = '抽一张'; H('thud'); Y.to(0); say('新的一盒'); return false; } on = true; H('tick'); },
      move(p) { if (!on) return; const u = Math.max(0, -p.ty), hv = n > 8; Y.set(-Math.min(u, 34) * (hv ? .6 : 1)); B.set(hv ? u * .5 : Math.min(3, u * .08)); tk(p.dy); if (u > (hv ? 46 : 26)) out(p.vx); }, up() { if (on) { Y.to(0); B.to(0); } on = false; },
    });
  });

  D(222, 'jelly', '果冻戳晃', '解压感官', 'Q弹晃动', '甜品点单、按钮按压反馈', '戳哪边它就往另一边晃，连着戳会越晃越厉害，樱桃差点掉下来', (st) => {
    const { s, q, drag, say } = sc(st, `<ellipse cx="80" cy="100" rx="62" ry="7" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/><path k="b" fill="#E5A53A"/><path k="t" fill="#8A4A1F"/><path k="g" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/><g k="c"><path d="M0-6q2-10 9-13" stroke="${GRN}" stroke-width="2" fill="none" stroke-linecap="round"/><circle r="7.5" fill="var(--red)"/><circle cx="-2.5" cy="-2.5" r="1.8" fill="#fff" opacity=".7"/></g>${tip('戳它', 13)}`, 'none');
    const b = q('b'), t = q('t'), g = q('g'), c = q('c'); let a = 0, z = 0; const hp = gate(150);
    const put = () => { const h = 54 - z, y = 98 - h, w = 30 + z * .3, W = 42 + z * .4, x = 80 + a, m = 80 + a * .28, my = 98 - h * .5; A(b, { d: `M${80 - W} 94Q${m - (W + w) / 2 - 1} ${my} ${x - w} ${y + 5}Q${x} ${y - 4} ${x + w} ${y + 5}Q${m + (W + w) / 2 + 1} ${my} ${80 + W} 94Q80 104 ${80 - W} 94z` }); const y2 = y + 15; A(t, { d: `M${x - w} ${y + 5}Q${x} ${y - 5} ${x + w} ${y + 5}L${x + w + 2 - a * .12} ${y2}q-7 9-13 0t-14 2-13-2-13 1q-7 5-${Math.max(1, w * 2 - 49).toFixed(1)}-1z` }); A(g, { d: `M${x - w + 5} ${y + 24}Q${m - 32} ${my + 5} ${m - 32} ${my + 12}` }); T(c, x + a * .22, y - 5 - Math.abs(a) * .05, a * 1.3); };
    const A_ = spr(s, (v, vel) => { a = v; put(); if (Math.abs(vel) > 2.4) hp('tick'); }, .085, .945), Z = spr(s, (v) => { z = v; put(); }, .1, .9);
    drag({ down(p) { H('bubble'); const d = p.x < 80 ? 1 : -1; A_.kick(d * (6.5 - Math.min(3, Math.abs(p.x - 80) / 26))); Z.kick(2.4); setTimeout(() => say(Math.abs(A_.v ?? A_.x) > 8 ? '樱桃：救命' : ['duang', 'Q', '弹'][Math.random() * 3 | 0]), 60); }, move(p) { if (p.far > 6) A_.set(clamp(p.tx * .5, -26, 26)); }, up(p) { if (p.far > 6) { A_.to(0); H('spring'); say('duang——'); } } });
  });

  D(223, 'jar', '拧不开瓶盖', '解压感官', '较劲时刻', '解锁会员、隐藏内容揭晓', '左右来回拧，它咯吱咯吱就是不开，攒够劲啵一声飞出去', (st) => {
    const { s, q, drag, say } = sc(st, `<path d="M52 46H108Q114 54 114 62V98Q114 104 108 104H52Q46 104 46 98V62Q46 54 52 46z" fill="var(--card)" stroke="var(--dim)" stroke-width="2"/><path d="M49 66Q80 60 111 66V97Q111 101 107 101H53Q49 101 49 97z" fill="#C84B31"/><rect x="56" y="74" width="48" height="19" rx="3" fill="${CREAM}"/>${tx(80, 83.5, 12, '老干娘', `fill="${INK}"`)}<g k="l"><path d="M-31-9Q-31-13-27-13H27Q31-13 31-9V9H-31z" fill="${YEL}"/><g k="r" stroke="#A8812C" stroke-width="1.8"></g></g>${tx(80, 14, 11, '左右拧瓶盖', 'k="t"')}`, 'none');
    const l = q('l'), r = q('r'), t = q('t'); let a = 0, n = 0, dir = 0, e = 0, open = false; const tk = every(6);
    const rib = () => { let h = ''; for (let i = 0; i < 16; i++) { const k = i / 16 * 6.2832 + a * .05, c = Math.cos(k); if (c > .08) h += `<path d="M${(Math.sin(k) * 30).toFixed(1)}-9V8" opacity="${c.toFixed(2)}"/>`; } r.innerHTML = h; }; rib(); const sh = spr(s, (v) => { if (!open) T(l, 80 + v, 40, v * .7); }, .3, .7);
    drag({
      down() { if (open) { open = false; n = 0; emit(false); T(l, 80, 40); tw(s, 260, (v) => T(l, 80, lerp(-30, 40, v)), eIn).then(() => H('thud')); t.textContent = '盖上了，再拧'; return false; } dir = 0; e = 0; H('tick'); },
      async move(p) {
        if (open) return; const lim = 9 + n * 4; e = clamp(e + p.dx, -lim, lim); a += Math.abs(e) < lim ? p.dx * .8 : 0; rib(); tk(p.dx);
        if (Math.abs(e) >= lim && Math.sign(e) !== dir) { dir = Math.sign(e); n++; H('reject'); sh.kick(dir * 2.5); t.textContent = ['', '嗯……', '咯吱', '虎口疼', '谁拧这么紧', '有点松了'][n] || '';
          if (n >= 6) { open = true; emit(true); H('confirm'); t.textContent = '啵！开了'; burst(s, 80, 44, 12, { c: ['#C84B31', YEL], up: 3 }); await tw(s, 700, (v, k) => T(l, 80 + k * 46, 40 - Math.sin(k * 2.2) * 62 + k * k * 30, k * 400), lin); tw(s, 420, (v) => T(l, 126 + v * 6, lerp(20, 95, v), 400 - v * 50, 1 - v * .22), eIn).then(() => { H('tap'); }); } }
      }, up() { sh.to(0); },
    });
  });

  D(224, 'hug', '按住抱一下', '解压感官', '远程拥抱', '给家人的问候、安慰文案旁', '按住不放，两团小东西慢慢靠过去抱紧，松手才舍不得地分开', (st) => {
    const { s, q, drag, say } = sc(st, `<ellipse cx="80" cy="98" rx="58" ry="5" fill="#000" opacity=".13"/>${['a', 'b'].map((k, i) => `<g k="${k}"><path d="M-25 0Q-27-46 0-46T25 0Q0 5-25 0z" fill="${i ? PINK : 'var(--acc)'}"/><g k="e"></g><circle k="c" cx="${i ? -13 : 13}" cy="-20" r="5" fill="var(--red)" opacity="0"/></g>`).join('')}<path k="h" d="M0 6C-14-4-9-15 0-8C9-15 14-4 0 6z" fill="var(--red)" opacity="0"/><path k="m1" stroke="color-mix(in srgb,var(--acc) 82%,#000)" stroke-width="9" stroke-linecap="round" fill="none"/><path k="m2" stroke="color-mix(in srgb,${PINK} 82%,#000)" stroke-width="9" stroke-linecap="round" fill="none"/>${tx(80, 110, 10, '按住别松手', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const a = q('a'), b = q('b'), es = [a, b].map((g) => g.querySelector('[k="e"]')), cs = [a, b].map((g) => g.querySelector('[k="c"]')), h = q('h'), m1 = q('m1'), m2 = q('m2'); let v = 0, on = false, hold = 0; const bt = gate(760); let sq = null;
    const eye = (c) => { if (sq === c) return; sq = c; es.forEach((e, i) => { const o = i ? -6 : 6; e.innerHTML = c ? `<path d="M${o - 9}-27q3-4 6 0M${o + 3}-27q3-4 6 0M${o - 2}-19q2 2 4 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<circle cx="${o - 6}" cy="-27" r="2.3" fill="${INK}"/><circle cx="${o + 6}" cy="-27" r="2.3" fill="${INK}"/><path d="M${o - 2}-19h4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`; }); };
    const put = () => { const x = lerp(34, 58, v), k = clamp((v - .7) / .3, 0, 1), br = k * Math.sin(hold / 380) * .02; T(a, x, 98, k * 7, 1 - k * .06 + br, 1 + br); T(b, 160 - x, 98, -k * 7, 1 - k * .06 + br, 1 + br); cs.forEach((c) => A(c, { opacity: k * .55 })); eye(k > .4); A(m1, { d: `M${x + 14} 78Q${x + 22} ${84 - k * 6} ${x + 20 + k * 22} ${86 - k * 14}` }); A(m2, { d: `M${146 - x} 84Q${138 - x} ${88 - k * 4} ${140 - x - k * 22} ${90 - k * 8}` }); const o = clamp((hold - 900) / 500, 0, 1); A(h, { opacity: o }); T(h, 80, 32 - o * 8, 0, 1 + .12 * Math.sin(hold / 240)); }; put();
    const lp = loop(s, (k) => { if (on) { v = Math.min(1, v + .017 * k); if (v > .9) { hold += k * 16.67; bt('heartbeat'); say(hold > 5000 ? '可以一直抱着' : hold > 1800 ? '好多了' : '抱住了'); } } else { hold = Math.max(0, hold - k * 34); if (hold > 1400) hold = 1400; if (hold < 700) v = Math.max(0, v - .009 * k); if (v === 0) { put(); say('下次再抱'); return false; } } put(); });
    drag({ down() { on = true; H('bubble'); say('过来'); lp.go(); }, up() { on = false; H('tick'); say(v > .9 ? '再抱一秒' : '还没抱到呢'); lp.go(); } });
  });

  D(225, 'chopstick', '掰筷子看运气', '解压感官', '木头脆响', '外卖下单后、每日运气小签', '捏住往两边掰，掰得整齐还是歪掉全看命，旁边会给个说法', (st) => {
    const { s, q, drag, say } = sc(st, `<g k="a"></g><g k="b"></g>${tx(80, 109, 10, '往两边掰开', 'k="tip" class="wcm-p" ' + DIM)}${tx(80, 11, 13, '', 'k="t" class="wcm-f"')}`, 'none');
    const a = q('a'), b = q('b'), t = q('t'); let done = false, busy = false, mode = 0, n = 0; const tk = every(5);
    // off>0 表示左边那根多带走一块，右边缺一块
    const mk = (off) => { a.innerHTML = `<path d="M-9-44H${off}V${off ? -20 : -44}L0 ${off ? -14 : -44}V42H-4L-9-40z" fill="#E2BE86" stroke="${WOODD}"/>`; b.innerHTML = `<path d="M${off} -44H9V-40L4 42H0V${off ? -14 : -44}L${off} ${off ? -20 : -44}z" fill="#D9B075" stroke="${WOODD}"/>`; }; mk(0);
    const put = (g, r = 0, y = 0) => { T(a, 80 - g, 63 + y, -r, .9); T(b, 80 + g, 63 + y, r, .9); }; put(0);
    const G = spr(s, (v) => { if (!done) put(v * .12, v * .28); }, .25, .6);
    drag({
      async down() { if (busy) return false; H('tick'); if (done) { busy = true; await tw(s, 200, (v) => { a.style.opacity = b.style.opacity = 1 - v; }); done = false; emit(null); mk(0); G.set(0); t.textContent = ''; await tw(s, 220, (v) => { a.style.opacity = b.style.opacity = v; put(0, 0, (1 - v) * -20); }); say('新的一双'); busy = false; } },
      async move(p) {
        if (done || busy) return; const f = Math.abs(p.tx); G.set(Math.min(f, 30)); tk(p.dx); say(f > 18 ? '咯……' : '往两边掰开'); if (f < 30) return;
        done = true; busy = true; n++; mode = Math.random() < .4 || n % 4 === 0 ? 0 : pick([-5, 5, 6, -6]); mk(mode); emit(mode ? 'crooked' : 'even'); H('shatter'); burst(s, 80, 40, mode ? 9 : 4, { c: '#E2BE86', v: 2, up: 1.5, r: 1.8 }); await tw(s, 340, (v) => put(4 + v * 26, 8 + v * 10, -v), eBack); H(mode ? 'reject' : 'confirm'); t.textContent = mode ? pick(['歪了，今天别抽卡', '歪了，挡一次小灾', '歪了，饭照样香']) : pick(['整整齐齐，宜表白', '完美，今天有好事', '笔直，老板请客']); say('点一下换一双'); busy = false;
      }, up() { if (!done) G.to(0); },
    });
  });

  /* ==================== 文字实验 ==================== */

  D(226, 'radical', '拼偏旁成字', '文字实验', '汉字积木', '识字学习、品牌字动画开场', '把右边那块推过去，两半撞在一起就成了一个新字，再讲句人话', (st) => {
    const L = [['日', '月', '明', '有光就好'], ['女', '子', '好', '刚刚好'], ['人', '木', '休', '靠着树歇会儿'], ['田', '力', '男', '地里出力的'], ['口', '鸟', '鸣', '鸟一开口'], ['山', '石', '岩', '山脚的石头']];
    const { s, q, drag, say } = sc(st, `<g k="a">${tx(0, 0, 46, '', 'k="at" class="wcm-f"')}</g><g k="b">${tx(0, 0, 46, '', 'k="bt" class="wcm-f" ' + ACC)}</g><g k="c" opacity="0">${tx(0, 0, 66, '', 'k="ct" class="wcm-f"')}</g>${tip('把右边推过去', 106)}`, 'none');
    const a = q('a'), b = q('b'), c = q('c'), at = q('at'), bt = q('bt'), ct = q('ct'); let i = 0, done = false, busy = false; const tk = every(9);
    const X = spr(s, (v) => { T(b, v, 52, 0, 1); const k = clamp((104 - v) / 40, 0, 1); T(a, 42 + k * 4, 52, 0, 1 - k * .08, 1); }, .18, .72, 116);
    const load = () => { [at, bt, ct].forEach((e, k) => { e.textContent = L[i][k]; }); A(c, { opacity: 0 }); a.style.opacity = b.style.opacity = 1; X.set(116); }; load();
    drag({
      async down() { if (busy) return false; H('tick'); if (done) { busy = true; done = false; emit(false); i = (i + 1) % L.length; await tw(s, 160, (v) => T(c, 80, 52, 0, 1 - v)); load(); await tw(s, 240, (v) => X.set(lerp(190, 116, v))); say('把右边推过去'); busy = false; } },
      async move(p) { if (busy || done) return; X.set(clamp(116 + p.tx, 70, 134)); tk(p.dx); if (X.x < 84) { busy = done = true; emit(true); H('thud'); a.style.opacity = b.style.opacity = 0; A(c, { opacity: 1 }); burst(s, 80, 52, 12, { c: ['var(--acc)', 'var(--fg)'], v: 2.6 }); say(L[i][3]); await tw(s, 320, (v) => T(c, 80, 52, 0, lerp(1.5, 1, v), lerp(.6, 1, v)), eBack); H('confirm'); busy = false; } }, up() { if (!done) X.to(116); },
    });
  });

  D(227, 'hook', '问号钓答案', '文字实验', '标点当工具', '搜索框、常见问题和帮助页', '问号就是鱼钩，拖下去钩住一个词再提上来，答案各有各的敷衍', (st) => {
    const W = [['再等等', 28, 84], ['会的', 66, 90], ['看缘分', 104, 78], ['别问', 140, 91]];
    const { s, q, drag, say } = sc(st, `<path d="M-160 44Q-140 40-120 44T-80 44-40 44 0 44 40 44 80 44 120 44 160 44 200 44 240 44 280 44 320 44V116H-160z" fill="var(--acc)" opacity=".14"/>${W.map(([w, x, y], i) => `<g k="w${i}">${tx(0, 0, 13, w, 'class="wcm-f"')}</g>`).join('')}<path k="ln" stroke="var(--dim)" stroke-width="1.3"/><g k="h"><path d="M0-18V-6M0-6Q2 0 8 2 15 8 9 15 1 21-6 14L-8 9-10 14" transform="translate(-2 0)" stroke="var(--acc)" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-23" r="3" fill="var(--acc)"/></g>${tx(80, 111, 10, '问一件事，把钩放下去', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const h = q('h'), l = q('ln'), ws = W.map((_, i) => q('w' + i)); W.forEach(([, x, y], i) => T(ws[i], x, y)); let c = -1, x = 80, y = 30, busy = false, x0 = 0, y0 = 0; const tk = every(12), rv = every(10);
    const put = (r = 0) => { T(h, x, y, r); A(l, { d: `M80 0Q${(80 + x) / 2} ${y / 2 - 6} ${x} ${y - 24}` }); if (c >= 0) T(ws[c], x, y + 25, r); }; const home = async () => { const a = x, b = y; await tw(s, 300, (v) => { x = lerp(a, 80, v); y = lerp(b, 26, v); put(); }); }; y = 26; put();
    drag({
      down() { if (busy) return false; x0 = x; y0 = y; H('tick'); }, move(p) { if (busy) return; x = clamp(x0 + p.tx, 14, 146); y = clamp(y0 + p.ty * 1.15, 26, 72); put(clamp(p.vx * 2, -20, 20)); if (c < 0) { tk(p.dy); if (y > 50) W.forEach(([w, a, b], i) => { if (c < 0 && Math.abs(a - x) < 15 && Math.abs(b - 16 - y) < 13) { c = i; emit(i); H('pluck'); say('上钩了，提起来'); } }); else say(''); } else rv(p.dy); },
      async up() { if (busy) return; busy = true; if (c < 0) { say(y > 40 ? '空军，再来' : '往下放'); await home(); busy = false; return; } const i = c; H('zip'); const a = x, b = y, bx = a, by = b + 25; c = -1; tw(s, 300, (v) => { x = lerp(a, 80, v); y = lerp(b, 26, v); put(); }); say(''); await tw(s, 440, (v) => T(ws[i], lerp(bx, 80, v), lerp(by, 62, v), 0, 1 + v * 1.1), eBack); H('confirm'); await wait(1300); await tw(s, 420, (v) => T(ws[i], lerp(80, W[i][1], v), lerp(62, W[i][2], v), 0, 2.1 - v * 1.1), eIO); H('bubble'); emit(null); say('换个问法试试'); busy = false; },
    });
  });

  D(228, 'typing', '欲言又止输入', '文字实验', '深夜对话框', '聊天输入提示、情感类文章开头', '点发送，它打了一大段又删掉，来来回回，最后只发出两个字', (st) => {
    const { s, q, tap } = sc(st, `<g k="m" class="wcm-o"></g><rect x="8" y="74" width="112" height="30" rx="15" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/><text k="t" class="wcm-p" x="20" y="89" font-size="13" fill="var(--fg)" style="text-anchor:start;dominant-baseline:central"></text><rect k="c" width="1.8" height="15" y="81.5" fill="var(--acc)"/><circle k="b" cx="138" cy="89" r="14" fill="var(--acc)"/><path d="M132 89l12 0M139 84l5 5-5 5" stroke="var(--bg)" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${tx(80, 14, 10, '点发送', 'k="s" ' + DIM)}`);
    const t = q('t'), c = q('c'), m = q('m'), b = q('b'), z = q('s'); let str = '', busy = false, n = 0; const put = () => { t.textContent = str; A(c, { x: 21 + [...str].length * 13 }); }; put();
    const ty = async (w, sp) => { for (const ch of w) { str += ch; put(); H('tick'); await wait(sp + rnd(0, 60)); } }, del = async (sp) => { while (str) { str = str.slice(0, -1); put(); H('tick'); await wait(sp); } };
    const S = [[['我想你了', 700], ['你最近', 450], ['在吗', 300]], [['其实我很难过', 700], ['今天有点', 450], ['哈哈', 300]], [['我不想干了', 700], ['关于这件事', 450], ['收到', 300]]];
    tap(async () => { if (busy) return; busy = true; m.style.opacity = 0; H('tap'); A(b, { opacity: .4 }); const l = S[n++ % 3]; z.textContent = '正在输入…'; for (let i = 0; i < 3; i++) { await ty(l[i][0], 95); await wait(l[i][1]); if (i < 2) { z.textContent = i ? '又删了' : '删掉了'; await del(i ? 70 : 85); await wait(380); z.textContent = '正在输入…'; } } const w = str, W = 24 + w.length * 15; str = ''; put(); m.innerHTML = `<rect x="${-W}" y="-15" width="${W}" height="30" rx="12" fill="var(--acc)"/>${tx(-W / 2, 0, 15, w, BG)}`; m.style.opacity = 1; H('confirm'); await tw(s, 320, (v) => T(m, 150, lerp(86, 46, v), 0, lerp(.6, 1, v)), eBack); z.textContent = '已读'; A(b, { opacity: 1 }); busy = false; });
  });

  D(229, 'gaptext', '拉开字缝', '文字实验', '话里有话', '态度类文案、海报首屏标题', '横着把这句话扯宽，字缝里就露出它没说出口的那半句', (st) => {
    // 大写项是原话，小写项藏在缝里
    const L = [[['我', 1], ['其实', 0], ['没', 1], ['那么没', 0], ['事', 1]], [['都', 1], ['不太', 0], ['行', 1]], [['你', 1], ['先别', 0], ['忙', 1], ['理我', 0], ['吧', 1]]];
    const { s, q, drag, say } = sc(st, `<g k="g"></g>${tip('按住往右扯', 100)}`, 'none');
    const g = q('g'); let i = 0, el = [], v0 = 0, seen = false; const tk = every(9);
    const put = (v) => { const k = clamp(v, 0, 1), F1 = lerp(34, 23, k), F0 = 17, ws = L[i].map(([w, b]) => [...w].length * (b ? F1 : F0 * k) + (b ? 1 : 3 * k)); let x = 80 - ws.reduce((a, b) => a + b, 0) / 2 * (1 + Math.max(0, v - 1) * .3); L[i].forEach(([w, b], j) => { const cx = x + ws[j] / 2; x += ws[j]; T(el[j], cx, 52, 0, b ? F1 / 34 : Math.max(.01, k), b ? F1 / 34 : 1); el[j].style.opacity = b ? 1 : clamp(k * 1.6 - .5, 0, 1); }); };
    const load = () => { g.innerHTML = ''; el = L[i].map(([w, b]) => add(g, tx(0, 0, b ? 34 : 17, w, `class="wcm-f" ${b ? '' : ACC}`))); }; load();
    const X = spr(s, put, .15, .72); drag({ down() { v0 = X.x; H('tick'); }, move(p) { X.set(clamp(v0 + Math.abs(p.tx) / 62, 0, 1.08)); tk(p.dx); if (X.x > .92 && !seen) { seen = true; H('confirm'); say('原来是这个意思'); } }, async up() { if (seen) { await wait(1100); X.to(0); H('spring'); seen = false; await wait(650); await tw(s, 180, (v) => { g.style.opacity = 1 - v; }); i = (i + 1) % 3; load(); X.set(0); await tw(s, 180, (v) => { g.style.opacity = v; }); say('再扯一句'); } else { X.to(0); H('pluck'); say('再用点力'); } } });
  });

  D(230, 'reflect', '水面倒影真话', '文字实验', '表里不一', '情绪日记、双关标题首屏', '水上写着「还行」，倒影却是另一句，往上拖把倒影翻过来看', (st) => {
    const L = [['还行', '累了'], ['不饿', '想吃'], ['随便', '选我'], ['晚安', '别走']], id = 'wcm' + ++uid;
    const { s, q, drag, say } = sc(st, `<clipPath id="${id}"><rect x="-160" y="-60" width="480" height="116"/></clipPath><rect x="-160" y="56" width="480" height="64" fill="var(--acc)" opacity=".16"/><g k="u">${tx(0, -23, 42, '', 'k="a" class="wcm-f"')}</g><g k="d">${tx(0, -23, 42, '', 'k="b" class="wcm-f" ' + ACC)}</g><g k="w" stroke="var(--acc)" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"><path d="M10 56H150"/><path d="M30 66h16M112 71h20M52 98h12M96 94h18"/></g>${tx(80, 108, 10, '往上拖，把倒影翻过来', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
    const u = q('u'), d = q('d'), a = q('a'), b = q('b'); let i = 0, v0 = 0, st_ = 0; const tk = every(10); const load = () => { a.textContent = L[i][0]; b.textContent = L[i][1]; }; load();
    const X = spr(s, (v) => { const c = Math.cos(clamp(v, -.1, 1.1) * Math.PI); T(u, 80, 56, 0, 1, c || .01); T(d, 80, 56, 0, 1, -c || -.01); u.style.opacity = c > 0 ? 1 : .4; d.style.opacity = c > 0 ? .42 : 1; }, .1, .76);
    drag({ down() { v0 = X.x; H('tick'); }, move(p) { X.set(clamp(v0 - p.ty / 60, 0, 1)); tk(p.dy); }, async up(p) { const go = p.far < 6 ? (st_ ? 0 : 1) : X.x > .5 ? 1 : 0; X.to(go); H('bubble'); if (go !== st_) { st_ = go; emit(!!go); if (go) { H('heartbeat'); say('真话浮上来了'); } else { say('又按回水里了'); await wait(520); if (!st_ && X.x < .15) { i = (i + 1) % 4; await tw(s, 160, (v) => { a.style.opacity = b.style.opacity = 1 - v; }); load(); await tw(s, 200, (v) => { a.style.opacity = b.style.opacity = v; }); say('往上拖，把倒影翻过来'); } } } } });
  });

  D(231, 'stroke', '一笔一变字', '文字实验', '书法升级打怪', '等级成长、会员进阶展示', '每点一下多添一笔，一变十，十变土，一路写到国', (st) => {
    const S = [['M30 57Q80 53 130 56'], ['M80 14V104'], ['M22 98Q80 94 138 97'], ['M38 18Q80 15 122 17'], ['M98 74L112 85'], []], N = ['一', '十', '土', '王', '玉', '国'], T_ = ['从一开始', '十全十美', '踏实了', '当上王了', '多一点成玉', '护起来，成国了'];
    const { s, q, tap, say } = sc(st, `<g k="g"><g k="i" stroke="var(--fg)" stroke-width="9" stroke-linecap="round" fill="none"></g></g><path k="fr" d="M42 16V91M42 16H118V91M42 91H118" stroke="var(--acc)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0"/>${tx(146, 14, 14, '一', 'k="n" class="wcm-f" ' + DIM)}${tx(80, 109, 10, '点一下，添一笔', 'k="tip" class="wcm-p" ' + DIM)}`);
    const g = q('g'), box = q('i'), fr = q('fr'), n = q('n'); let i = 0, busy = false; const Y = 53; T(g, 80, Y); const base = (z, dy = 0) => A(g, { transform: `translate(80 ${54 + dy}) scale(${z}) translate(-80 -58)` });
    const draw = async (d) => { const p = add(box, `<path d="${d}"/>`).firstChild, L = p.getTotalLength(); A(p, { 'stroke-dasharray': L }); await tw(s, 240 + L * 1.2, (v) => A(p, { 'stroke-dashoffset': L * (1 - v) }), eIO); H('thud'); }; const Z = spr(s, (v) => base(v), .2, .7, .82); add(box, `<path d="${S[0][0]}"/>`);
    tap(async () => { if (busy) return; busy = true; H('tick');
      if (i === 5) { await tw(s, 260, (v) => { g.style.opacity = 1 - v; A(fr, { opacity: 1 - v }); }); box.innerHTML = ''; g.style.opacity = 1; Z.set(.82); i = 0; emit(0); n.textContent = '一'; await draw(S[0][0]); say(T_[0]); busy = false; return; }
      i++; emit(i); if (i < 5) { await draw(S[i][0]); Z.kick(.02); } else { const L = fr.getTotalLength(); Z.to(.5); A(fr, { opacity: 1, 'stroke-dasharray': L }); await tw(s, 700, (v) => A(fr, { 'stroke-dashoffset': L * (1 - v) }), eIO); H('confirm'); burst(s, 80, 54, 14, { c: ['var(--acc)', YEL], v: 3.2 }); }
      n.textContent = N[i]; say(T_[i]); busy = false; });
  });

  D(232, 'echo', '山谷回声回嘴', '文字实验', '嘴硬山谷', '意见反馈页、发送后的回应', '朝山谷喊一句，回声越传越小，最后那句是山自己加的', (st) => {
    const L = [['喂', ['喂', '喂', '喂'], '听见了'], ['有人吗', ['有人吗', '人吗', '吗'], '没人'], ['我不干了', ['不干了', '干了', '干'], '那就干'], ['我好累', ['好累', '累', '累'], '那就睡']];
    const { s, q, tap } = sc(st, `<path d="M-160 116V70L20 40 46 74 80 50 112 78 142 34 320 74V116z" fill="var(--dim)" opacity=".28"/><path d="M-160 116V96L30 82 66 100 104 84 150 98 320 88V116z" fill="var(--dim)" opacity=".4"/><g k="m"><circle cy="-15" r="5" fill="${SKIN}"/><path d="M0-10V0M-4 9L0 0 4 9" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" fill="none"/><path k="ar" d="M0-8L6-13" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/></g><g k="o"></g><g k="e"><path k="es" stroke="var(--fg)" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>${tx(80, 109, 10, '点一下，喊一声', 'k="tip" class="wcm-p" fill="var(--fg)"')}`);
    const o = q('o'), m = q('m'), es = q('es'), tp = q('tip'); T(m, 20, 78); let n = 0, busy = false; const face = (k) => A(es, { d: ['', 'M132 58h4M144 58h4', 'M131 57l5 2M149 57l-5 2M137 66q3-2 6 0'][k] }); face(0);
    tap(async () => {
      if (busy) return; busy = true; tp.textContent = ''; const [a, e, r] = L[n++ % 4]; H('tap'); const y = spr(s, (v) => T(m, 20, 78, v), .2, .7); y.kick(-6); const P = [[92, 40, 17], [122, 24, 13], [104, 13, 10]];
      const fly = (w, x0, y0, x1, y1, z, op, ms) => { const w2 = z * [...w].length / 2 + 4, X = clamp(x1, w2, 160 - w2), g = add(o, tx(0, 0, z, w, 'class="wcm-f"')); return tw(s, ms, (v) => { T(g, lerp(clamp(x0, w2, 160 - w2), X, v), lerp(y0, y1, v), 0, lerp(.4, 1, v)); g.style.opacity = op * Math.min(1, v * 2); }).then(() => tw(s, 460, (v) => { g.style.opacity = op * (1 - v); })).then(() => g.remove()); };
      fly(a, 24, 58, 46, 30, 20, 1, 420); await wait(620); for (let i = 0; i < 3; i++) { H(i ? 'tick' : 'thud'); fly(e[i], 140, 56, P[i][0], P[i][1], P[i][2], 1 - i * .22, 420); await wait(480); }
      await wait(560); face(1); H('reject'); await wait(480); face(2); H('confirm'); const g = add(o, tx(0, 0, 25, r, 'class="wcm-f" ' + ACC)); await tw(s, 300, (v) => T(g, 88, 26, 0, lerp(.5, 1, v)), eBack); await wait(1100); await tw(s, 280, (v) => { g.style.opacity = 1 - v; }); g.remove(); face(0); tp.textContent = '换一句再喊'; busy = false;
    });
  });

  D(233, 'onion', '剥洋葱心事', '文字实验', '一层层说', '情绪打卡、深度访谈引导页', '点一下剥一层，嘴上说没事，剥到最里面才是真心话', (st) => {
    const W = ['没事', '有点累', '其实委屈', '想被抱抱'], CL = ['#B4683C', '#D59A63', '#EBC9A0', '#F8E9D2'], sh = 'M0-46C10-38 44-32 44 4 44 34 22 46 0 46S-44 34-44 4C-44-32-10-38 0-46z';
    const { s, q, tap, say } = sc(st, `<g k="o"></g>${tx(80, 110, 10, '点一下剥一层', 'k="tip" class="wcm-p" ' + DIM)}`);
    const o = q('o'); let i = 0, L = [], busy = false; const Z = spr(s, (v) => T(o, 80, 53, 0, 1 + v * .02, 1 - v * .02), .18, .7);
    const mk = () => { o.innerHTML = ''; L = []; for (let k = 3; k >= 0; k--) { const z = 1 - k * .08, g = add(o, `<g transform="scale(${z})"><path d="${sh}" fill="${CL[k]}"/><path d="M0-44Q-26-10-14 44M0-44Q26-10 14 44M0-44Q-46-8-32 32M0-44Q46-8 32 32" stroke="#7A3F1E" stroke-width="1.2" fill="none" opacity=".22"/>${k ? '' : `<path d="M-2-44l-4-6M1-44v-7M3-44l5-5" stroke="${WOODD}" stroke-width="2" stroke-linecap="round"/>`}</g>${tx(0, 4, [20, 18, 15, 13][k], W[k], `class="wcm-f" fill="${INK}"`)}`); L[k] = g; if (k) g.lastChild.style.opacity = 0; } }; mk();
    tap(async () => { if (busy) return; busy = true; if (i === 3) { H('tick'); await tw(s, 220, (v) => { o.style.opacity = 1 - v; }); mk(); i = 0; emit(0); await tw(s, 220, (v) => { o.style.opacity = v; }); say('嘴又硬回去了'); busy = false; return; }
      const g = L[i], d = i % 2 ? -1 : 1; H('zip'); L[i + 1].lastChild.style.opacity = 1; Z.kick(3); i++; emit(i); await tw(s, 480, (v, k) => { T(g, d * k * 74, k * k * 46 - Math.sin(k * Math.PI) * 16, d * k * 75, 1 - k * .3, 1 - k * .5); g.style.opacity = 1 - k * k; }, lin); g.remove(); if (i < 3) { burst(s, 80 + (i === 1 ? -10 : 10), 40, 3, { c: '#8FC3DC', v: 1.2, g: .12, r: 2.2 }); H('bubble'); say(['', '眼睛有点辣', '快到了'][i]); } else { H('heartbeat'); say('早说嘛'); burst(s, 80, 46, 10, { c: ['var(--red)', PINK], v: 2, up: 1.4 }); } busy = false; });
  });
})();
