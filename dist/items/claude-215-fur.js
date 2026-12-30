/*! motion-wild v0.2.0 · claude-215-fur · Pet With & Against · MIT */
const ID = 'claude-215-fur@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-p{font-weight:400;transition:opacity .25s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, clearTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const INK = '#2B1D15';
  const PINK = '#EFA79A';
  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
  const tip = (str, y = 108) => tx(80, y, 10, str, 'k="tip" class="wcm-p" fill="var(--dim)"');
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
  const A = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  ((st) => {
      const { s, q, drag, say } = sc(st, `<path k="tl" fill="none" stroke="#C98549" stroke-linecap="round"/><path d="M18 100Q12 52 62 48Q122 42 142 78Q148 100 134 102H28Q19 104 18 100z" fill="#C98549"/><path k="h" stroke="#9C5F2E" stroke-width="2.2" stroke-linecap="round" fill="none"/><g><path d="M10 48L8 24 24 34h14L54 24 52 48q0 22-21 22T10 48z" fill="#D9955A"/><path k="e" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M29 53h4l-2 2.5z" fill="${PINK}"/><path d="M31 56q-3 4-6 1M31 56q3 4 6 1M14 52l-10-2M14 56l-10 2M48 52l10-2M48 56l10 2" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>${tip('从头往尾巴摸', 12)}`, 'none');
      const h = q('h'), e = q('e'), tl = q('tl'); const P = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) P.push([58 + i * 7 + (r % 2) * 3, 53 + r * 10 + Math.pow((i - 4) / 8, 2) * (r < 2 ? 9 : 2), rnd(-.2, .2)]);
      const eye = (k) => A(e, { d: ['M19 46v4M43 46v4', 'M16 48q3 4 6 0M40 48q3 4 6 0', 'M16 44l6 4M46 44l-6 4'][k] }); eye(0); let purr = gate(170), hiss = gate(260), mood = 0, tm;
      const f = spr(s, (v) => { let d = ''; for (const [x, y, j] of P) { const a = .15 - v * 1.75 + j * (1 + Math.max(0, v) * 3), l = 7 + Math.max(0, v) * 5; d += `M${x} ${y}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`; } A(h, { d }); const w = 9 + Math.max(0, v) * 11; A(tl, { 'stroke-width': w, d: `M136 92Q156 88 ${150 + Math.max(0, v) * 2} ${62 - v * 12}` }); }, .14, .7);
      drag({ down() { clearTimeout(tm); H('tick'); }, move(p) { if (p.dx > .4) { f.to(-.1); eye(1); purr('heartbeat'); say('呼噜呼噜'); mood++; } else if (p.dx < -.4) { f.to(1); eye(2); hiss('reject'); say('嘶！反了'); mood = 0; } }, up() { if (mood > 26) say('它认你了'); mood = 0; clearTimeout(tm); tm = setTimeout(() => { f.to(0); eye(0); }, 750); } });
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
