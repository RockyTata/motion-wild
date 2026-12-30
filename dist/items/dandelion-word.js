/*! motion-wild v0.2.0 · dandelion-word · Dandelion Breeze · MIT */
const ID = 'dandelion-word@0.2.0';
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
  const { setTimeout, clearTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const SERIF = '"Songti SC","Noto Serif SC","Source Han Serif SC",serif';
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const col = (n) => getComputedStyle($mw.root).getPropertyValue(n).trim() || '#888';
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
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
  const tween = (el, ms, fn, done, ease = eOut) => {
      const t0 = performance.now(); let dead = false;
      loop(el, () => {
        if (dead) return false;
        const t = Math.min(1, (performance.now() - t0) / ms);
        fn(ease(t), t);
        if (t >= 1) { done && done(); return false; }
      }).go();
      return () => { dead = true; };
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  (function (st) {
        const r = root(st, 38, '', true); let ps = [], stem = [], timer = 0; const g8 = gate(80);
        const c = canvas(r, (g, w, h) => {
          const fg = col('--fg'), ac = col('--acc');
          g.strokeStyle = col('--dim'); g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(stem[0], stem[1]); g.quadraticCurveTo(w / 2 + 7, h * .88, w / 2 - 5, h + 4); g.stroke();
          g.fillStyle = fg; g.beginPath();
          for (const p of ps) if (!p.free && !p.gone) { g.moveTo(p.x + 1.35 * p.s, p.y); g.arc(p.x, p.y, 1.35 * p.s, 0, 7); }
          g.fill();
          g.strokeStyle = ac; g.fillStyle = ac; g.lineWidth = .8;
          for (const p of ps) if (p.free) {
            const a = p.vx * .25; g.save(); g.translate(p.x, p.y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -6); g.moveTo(0, -6); g.lineTo(-3, -9); g.moveTo(0, -6); g.lineTo(3, -9); g.moveTo(0, -6); g.lineTo(0, -10); g.stroke(); g.fillRect(-.7, -1, 1.4, 2.4); g.restore();
          }
        }, (w, h) => {
          const o = document.createElement('canvas'), z = Math.round(Math.min(h * .76, 120)); o.width = o.height = z; const x = o.getContext('2d', { willReadFrequently: true });
          x.font = `900 ${z * .94}px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('愿', z / 2, z / 2 + 1);
          const d = x.getImageData(0, 0, z, z).data; ps = []; const step = z > 100 ? 3.4 : 2.7;
          for (let yy = 1; yy < z; yy += step) for (let xx = 1; xx < z; xx += step) if (d[((yy | 0) * z + (xx | 0)) * 4 + 3] > 110) { const px = w / 2 - z / 2 + xx, py = h * .44 - z / 2 + yy; ps.push({ hx: px, hy: py, x: px, y: py, vx: 0, vy: 0, s: 1, ph: rnd(0, 6) }); }
          stem = [w / 2, h * .44 + z * .42];
        });
        const lp = loop(r, (k, t) => {
          let live = 0;
          for (const p of ps) if (p.free) {
            live++; p.vx += .012 * k; p.vy -= .008 * k; p.vx *= .992; p.vy *= .985;
            p.x += (p.vx + Math.sin(t / 420 + p.ph) * .35) * k; p.y += (p.vy + Math.cos(t / 510 + p.ph) * .25) * k;
            if (p.x < -12 || p.x > c.w + 12 || p.y < -8 || p.y > c.h + 14) { p.free = false; p.gone = true; }
          }
          c.draw();
          if (!live) { clearTimeout(timer); timer = setTimeout(grow, 450); return false; }
        });
        const grow = () => {
          const g = ps.filter((p) => p.gone); if (!g.length || ps.some((p) => p.free)) return;
          g.forEach((p) => { p.gone = false; p.x = p.hx; p.y = p.hy; p.s = 0; p.dl = Math.hypot(p.hx - stem[0], p.hy - stem[1]) / 130; });
          H('pluck'); tween(r, 1000, (_, t) => { g.forEach((p) => { p.s = eBack(clamp(t * 2 - p.dl, 0, 1)); }); c.draw(); }, null, (t) => t);
        };
        const blow = (p, sp) => {
          let hit = 0; const f = clamp(16 / p.dt, .3, 2);
          for (const q of ps) if (!q.free && !q.gone && q.s > .6 && Math.hypot(q.x - p.x, q.y - p.y) < 19) { q.free = true; q.vx = clamp(p.dx * f * .22, -3.4, 3.4) + rnd(-.5, .9) * sp; q.vy = clamp(p.dy * f * .16, -2.4, 2) - rnd(.1, .9) * sp; hit++; }
          if (hit) { g8('tick'); lp.go(); }
        };
        drag(r, { down(p) { clearTimeout(timer); blow(p, 1.6); }, move(p) { blow(p, 1); }, up() { if (!ps.some((q) => q.free)) { timer = setTimeout(grow, 300); } } });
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
