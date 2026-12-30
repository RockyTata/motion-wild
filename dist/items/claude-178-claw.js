/*! motion-wild v0.2.0 · claude-178-claw · Almost Claw · MIT */
const ID = 'claude-178-claw@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-p{font-weight:400;transition:opacity .25s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.random() * a.length | 0];
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIn = (t) => t * t;
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lin = (t) => t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const CREAM = '#F7E9D2';
  const INK = '#2B1D15';
  const YEL = '#F0BE4F';
  const GRN = '#7DA870';
  const PINK = '#EFA79A';
  const NS = 'http://www.w3.org/2000/svg';
  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
  const DIM = 'fill="var(--dim)"';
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
  const tw = (el, ms, fn, ease = eOut) => new Promise((ok) => {
      const t0 = performance.now();
      loop(el, () => { const t = Math.min(1, (performance.now() - t0) / ms); fn(ease(t), t); if (t >= 1) { ok(); return false; } }).go();
    });
  const T = (el, x = 0, y = 0, r = 0, sx = 1, sy = sx) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const A = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const add = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.appendChild(g); return g; };
  const burst = (s, x, y, n, { c = 'var(--acc)', v = 2.4, g = .12, r = 2, up = 0, life = 38, html } = {}) => {
      const box = add(s, ''), ps = Array.from({ length: n }, (_, i) => {
        const a = rnd(0, 6.28), q = rnd(.35, 1) * v;
        return { el: add(box, html ? (typeof html === 'function' ? html(i) : html) : `<circle r="${rnd(.5, 1) * r}" fill="${Array.isArray(c) ? pick(c) : c}"/>`), x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, r: rnd(0, 360), w: rnd(-9, 9) };
      });
      box.style.pointerEvents = 'none'; let t = 0;
      loop(s, (k) => { t += k; for (const p of ps) { p.vy += g * k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.w * k; T(p.el, p.x, p.y, p.r); } box.style.opacity = clamp((life - t) / 14, 0, 1); if (t > life) { box.remove(); return false; } }).go();
    };
  const every = (px, kind = 'tick') => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); return true; } }; };
  ((st) => {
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
    })($mw.root);
  return $mw.destroy;
}
export default mount;

function $scope(el, onFeedback) {
  const home = el.getRootNode() instanceof ShadowRoot ? el.getRootNode() : document.head;
  let style = home.querySelector(`style[data-mw="${ID}"]`);
  if (!style) {
    style = document.createElement('style');
    style.dataset.mw = ID; style.textContent = CSS; style.uses = 0;
    home.append(style);
  }
  style.uses++;

  const root = document.createElement('div');
  root.className = 'mw-root';
  el.append(root);

  const offs = [];
  const last = {};
  let dead = false;
  const timer = (start, stop, once) => {
    const live = new Set();
    offs.push(() => live.forEach((id) => stop(id)));
    return [(fn, ...rest) => {
      if (dead) return 0;
      const id = start((...a) => { if (once) live.delete(id); fn(...a); }, ...rest);
      live.add(id);
      return id;
    }, (id) => { live.delete(id); stop(id); }];
  };
  const watch = (Base) => class extends Base { constructor(fn) { super(fn); offs.push(() => this.disconnect()); } };
  const [setTimeout, clearTimeout] = timer(window.setTimeout.bind(window), window.clearTimeout.bind(window), true);
  const [setInterval, clearInterval] = timer(window.setInterval.bind(window), window.clearInterval.bind(window));
  const [requestAnimationFrame, cancelAnimationFrame] = timer(window.requestAnimationFrame.bind(window), window.cancelAnimationFrame.bind(window), true);

  return {
    root, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame,
    ResizeObserver: watch(window.ResizeObserver), MutationObserver: watch(window.MutationObserver),
    addEventListener(...a) { window.addEventListener(...a); offs.push(() => window.removeEventListener(...a)); },
    // 组件自己从不出声、不震动，只告诉外面「这一下该是什么手感」
    play(kind = 'tap', gap = 24) {
      const now = performance.now();
      if (dead || !onFeedback || now - (last[kind] ?? -1e9) < gap) return; // 同一种才节流，不然收尾那声会被上一格的滴答吃掉
      last[kind] = now; onFeedback(kind);
    },
    destroy() {
      if (dead) return;
      dead = true;
      offs.forEach((off) => off());
      root.remove();
      if (!--style.uses) style.remove();
    }
  };
}
