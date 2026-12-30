/*! motion-wild v0.2.0 · water-ripple · Pond Stone Ripples · MIT */
const ID = 'water-ripple@0.2.0';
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
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const SERIF = '"Songti SC","Noto Serif SC","Source Han Serif SC",serif';
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  (function (st) {
        const r = root(st, 52, '', true); let W, Hh, a, b, src, img, off, ox, fa = 0; const g8 = gate(120);
        const c = canvas(r, (g, w, h) => { if (fa) { g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, w, h); } else scene(g, w, h); }, (w, h) => {
          const k = Math.min(1.5, Math.sqrt(52000 / (w * h))); W = Math.round(w * k); Hh = Math.round(h * k); a = new Float32Array(W * Hh); b = new Float32Array(W * Hh);
          off = document.createElement('canvas'); off.width = W; off.height = Hh; ox = off.getContext('2d', { willReadFrequently: true }); fa = 0; src = null;
        });
        function scene(g, w, h) {
          g.fillStyle = col('--card-2'); g.fillRect(0, 0, w, h); g.strokeStyle = col('--line'); g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(w / 2, h / 2, i * h * .16, 0, 7); g.stroke(); }
          g.fillStyle = col('--fg'); g.font = `700 ${h * .5}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('静', w / 2, h / 2 + 2); g.fillStyle = col('--acc'); g.beginPath(); g.arc(w / 2 + h * .36, h / 2 - h * .2, h * .032, 0, 7); g.fill();
        }
        themed.add(() => { src = null; });
        const lp = loop(r, () => {
          if (!src) { ox.clearRect(0, 0, W, Hh); scene(ox, W, Hh); src = new Uint32Array(ox.getImageData(0, 0, W, Hh).data.buffer); img = ox.createImageData(W, Hh); }
          let e = 0; const out = img.data, sp = new Uint8ClampedArray(src.buffer);
          for (let y = 1; y < Hh - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) { const v = ((a[i - 1] + a[i + 1] + a[i - W] + a[i + W]) * .5 - b[i]) * .978; b[i] = v; if (v > e) e = v; else if (-v > e) e = -v; }
          const t = a; a = b; b = t;
          for (let y = 0; y < Hh; y++) for (let x = 0, i = y * W; x < W; x++, i++) {
            const dx = x && x < W - 1 ? a[i - 1] - a[i + 1] : 0, dy = y && y < Hh - 1 ? a[i - W] - a[i + W] : 0;
            const sx = clamp(x + (dx * .9 | 0), 0, W - 1), sy = clamp(y + (dy * .9 | 0), 0, Hh - 1), q = (sy * W + sx) * 4, o = i * 4, l = clamp((dx + dy) * 5, -70, 70);
            out[o] = sp[q] + l; out[o + 1] = sp[q + 1] + l * .86; out[o + 2] = sp[q + 2] + l * .7; out[o + 3] = 255;
          }
          ox.putImageData(img, 0, 0); if (e < .22) { fa = 0; a.fill(0); b.fill(0); c.draw(); return false; } fa = 1; c.draw();
        });
        const drop = (px, py, rad, pow) => { const X = px / c.w * W, Y = py / c.h * Hh; for (let y = Math.max(1, Y - rad | 0); y < Math.min(Hh - 1, Y + rad); y++) for (let x = Math.max(1, X - rad | 0); x < Math.min(W - 1, X + rad); x++) { const d = Math.hypot(x - X, y - Y) / rad; if (d < 1) a[y * W + x] -= pow * (Math.cos(d * 3.14) + 1) / 2; } lp.go(); };
        drag(r, { down(p) { H('bubble'); setTimeout(() => H('pluck'), 130); drop(p.x, p.y, 8, 34); }, move(p) { drop(p.x, p.y, 5, 9); g8('tick'); } });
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
