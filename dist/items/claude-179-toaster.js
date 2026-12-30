/*! motion-wild v0.2.0 · claude-179-toaster · Toaster Toast · MIT */
const ID = 'claude-179-toaster@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-f{font-family:"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wcm-p{font-weight:400;transition:opacity .25s}`;
let uid = 0;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.random() * a.length | 0];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const INK = '#2B1D15';
  const YEL = '#F0BE4F';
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
