/*! motion-wild v0.2.0 · star-trails · Star Trail Sweep · MIT */
const ID = 'star-trails@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const col = (n) => getComputedStyle($mw.root).getPropertyValue(n).trim() || '#888';
  const root = (st, n, html, noTouch) => {
      if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
      st.innerHTML = `<div class="wc35-f ${noTouch ? 'wc35-n' : ''} wc${n}-w">${html}</div>`;
      return st.firstElementChild;
    };
  const loop = (el, step) => {
      let id = 0, last = 0;
      const f = (t) => {
        const k = clamp((t - last) / 16.67, .3, 2.2); last = t;
        id = 0;
        if (el.isConnected && step(k, t) !== false && !id) id = requestAnimationFrame(f);
      };
      return {
        go() { if (!id) { last = performance.now(); id = requestAnimationFrame(f); } },
        stop() { cancelAnimationFrame(id); id = 0; },
      };
    };
  const drag = (el, { down, move, up }) => {
      let on = false, p = null;
      const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      el.addEventListener('pointerdown', (e) => {
        if (on) return;
        const [x, y] = at(e);
        p = { x, y, sx: x, sy: y, dx: 0, dy: 0, tx: 0, ty: 0, w: el.clientWidth, h: el.clientHeight, t: e.timeStamp, dt: 16 };
        if (down && down(p, e) === false) return;
        on = true;
        try { el.setPointerCapture(e.pointerId); } catch {}
      });
      el.addEventListener('pointermove', (e) => {
        if (!on) return;
        const [x, y] = at(e);
        p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y; p.tx = x - p.sx; p.ty = y - p.sy;
        p.dt = Math.max(4, e.timeStamp - p.t); p.t = e.timeStamp;
        move && move(p, e);
      });
      const end = (e) => { if (!on) return; on = false; up && up(p, e); };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    };
  const themed = new Set();
  const canvas = (el, draw, onSize) => {
      const cv = document.createElement('canvas'); cv.className = 'wc35-cv'; el.prepend(cv);
      const o = { cv, ctx: cv.getContext('2d'), w: 0, h: 0, draw() { if (o.w) { o.ctx.clearRect(0, 0, o.w, o.h); draw(o.ctx, o.w, o.h); } } };
      const size = () => {
        const w = el.clientWidth, h = el.clientHeight; if (!w || !h || (w === o.w && h === o.h)) return;
        const d = Math.min(3, window.devicePixelRatio || 1);
        o.w = w; o.h = h; cv.width = w * d; cv.height = h * d; o.ctx.setTransform(d, 0, 0, d, 0, 0);
        onSize && onSize(w, h); o.draw();
      };
      new ResizeObserver(size).observe(el);
      themed.add(() => o.draw());
      size();
      return o;
    };
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };
  (function (st) {
        const r = root(st, 58, '', true); let rot = 0, tr = 0, v = 0, on = false, sg = 1; const tk = every(.14, 'tick');
        const S = Array.from({ length: 74 }, (_, i) => ({ d: 6 + Math.sqrt(i / 74) * 1.02 * 100, a: i * 2.39996, w: i % 7 === 0 ? 1.9 : rnd(.7, 1.3), h: i % 5 === 0, k: rnd(.6, 1.15) }));
        const c = canvas(r, (g, w, h) => {
          const fg = col('--fg'), ac = col('--acc'), z = Math.max(w, h * 1.4) / 165, cx = w * .5, cy = h * .56; g.lineCap = 'round';
          for (const s of S) { const a = s.a + rot, l = Math.max(.001, tr * s.k); g.strokeStyle = s.h ? ac : fg; g.lineWidth = s.w * (tr > .02 ? 1 : 1.7); g.globalAlpha = s.h ? 1 : .45 + s.w * .22; g.beginPath(); sg > 0 ? g.arc(cx, cy, s.d * z, a - l, a) : g.arc(cx, cy, s.d * z, a, a + l); g.stroke(); }
          g.globalAlpha = 1; g.fillStyle = col('--card-2'); g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .82); g.lineTo(w * .2, h * .66); g.lineTo(w * .36, h * .8); g.lineTo(w * .56, h * .7); g.lineTo(w * .8, h * .86); g.lineTo(w, h * .76); g.lineTo(w, h); g.fill();
          g.fillStyle = fg; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .92); g.lineTo(w * .3, h * .84); g.lineTo(w * .62, h * .93); g.lineTo(w, h * .87); g.lineTo(w, h); g.fill();
          const X = w * .3, Y = h * .855; g.fillStyle = ac; g.beginPath(); g.moveTo(X - 9, Y + 1); g.lineTo(X, Y - 12); g.lineTo(X + 9, Y + 1); g.fill(); g.fillStyle = fg; g.beginPath(); g.moveTo(X - 2.5, Y + 1); g.lineTo(X, Y - 6); g.lineTo(X + 2.5, Y + 1); g.fill();
        });
        const turn = (d) => { if (Math.abs(d) > .0004) { if (Math.sign(d) !== sg) { sg = Math.sign(d); tr *= .3; } tr = Math.min(2.4, tr + Math.abs(d)); rot += d; tk(d); } };
        const lp = loop(r, (k) => { if (!on) { turn(v * k); v *= Math.pow(.95, k); if (Math.abs(v) < .004) tr *= Math.pow(.955, k); } c.draw(); if (!on && tr < .004) { tr = 0; v = 0; c.draw(); return false; } });
        drag(r, { down() { on = true; v = 0; H('tap'); lp.go(); }, move(p) { const d = p.dx * .013; turn(d); v = v * .5 + d * .5 * Math.min(1.5, 16 / p.dt); }, up() { on = false; v = clamp(v, -.14, .14); H('pluck'); lp.go(); } });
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
