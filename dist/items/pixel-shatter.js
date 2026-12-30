/*! motion-wild v0.2.0 · pixel-shatter · Pixel Shatter & Mend · MIT */
const ID = 'pixel-shatter@0.2.0';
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
  const lerp = (a, b, t) => a + (b - a) * t;
  const col = (n) => getComputedStyle($mw.root).getPropertyValue(n).trim() || '#888';
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
  (function (st) {
        const r = root(st, 36, ''); const N = 22, M = 15; let S = 5, c, broken = false, busy = false; const ps = [];
        for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
          const u = i / N, v = j / M; let k = 0;
          if (Math.hypot((i - 14) * 1, j - 5.4) < 3.7) k = 1;
          if (v > .74 - .3 * Math.sin(u * 2.7 + .25)) k = 2;
          if (v > .98 - .42 * Math.sin(u * 2.2 + 1.1) + (u < .5 ? .1 : 0) - u * .16) k = 3;
          if (k === 0 && j % 3 === 2 && i > 1 && i < 9 && j < 6) k = 4;
          ps.push({ i, j, k, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 });
        }
        const home = (p) => [c.w / 2 + (p.i - N / 2) * S, c.h / 2 + (p.j - M / 2) * S];
        c = canvas(r, (g) => {
          const pal = [col('--card'), col('--acc'), col('--dim'), col('--fg'), col('--card-2')];
          for (const p of ps) { g.fillStyle = pal[p.k]; if (p.a) { g.save(); g.translate(p.x + S / 2, p.y + S / 2); g.rotate(p.a); g.fillRect(-S / 2, -S / 2, S - .5, S - .5); g.restore(); } else g.fillRect(p.x, p.y, S - .5, S - .5); }
        }, (w, h) => { S = Math.floor(Math.min(w / 28, h / 18)); broken = false; busy = false; for (const p of ps) { p.x = w / 2 + (p.i - N / 2) * S; p.y = h / 2 + (p.j - M / 2) * S; p.a = 0; } });
        const fall = loop(r, (k) => {
          let mv = 0; const fl = c.h - S - 3;
          for (const p of ps) {
            if (p.rest) continue; mv++;
            p.vy += .34 * k; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k;
            if (p.x < 1 || p.x > c.w - S - 1) { p.vx *= -.5; p.x = clamp(p.x, 1, c.w - S - 1); }
            if (p.y > fl - p.pile) { p.y = fl - p.pile; if (p.vy > 1.4) { p.vy *= -.34; p.vx *= .6; p.va *= .5; } else p.rest = true; }
          }
          c.draw(); if (!mv) { busy = false; return false; }
        });
        r.addEventListener('click', (e) => {
          if (busy) return; busy = true;
          const b = r.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
          if (!broken) {
            broken = true; H('shatter');
            for (const p of ps) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) + 8, f = 130 / (d + 18); p.vx = dx / d * f + rnd(-.8, .8); p.vy = dy / d * f - rnd(.4, 2.4); p.va = rnd(-.25, .25); p.pile = Math.random() ** 2 * 13; p.rest = false; }
            fall.go();
          } else {
            for (const p of ps) { p.fx = p.x; p.fy = p.y; p.fa = p.a % 6.283; }
            H('zip');
            tween(r, 950, (_, t) => {
              for (const p of ps) { const q = eIO(clamp((t * 1.7) - (M - p.j) / M * .5 - p.i / N * .2, 0, 1)); const [hx, hy] = home(p); p.x = lerp(p.fx, hx, q); p.y = lerp(p.fy, hy, q) - Math.sin(q * 3.14) * 14; p.a = q >= 1 ? 0 : p.fa * (1 - q); }
              c.draw();
            }, () => { broken = false; busy = false; H('confirm'); }, (t) => t);
          }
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
