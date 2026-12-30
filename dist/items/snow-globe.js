/*! motion-wild v0.2.0 · snow-globe · Snow Globe Shake · MIT */
const ID = 'snow-globe@0.2.0';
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  (function (st) {
        const r = root(st, 57, '', true); let gx = 0, gy = 0, vx = 0, vy = 0, tx = 0, ty = 0, on = false, ld = 0; const g8 = gate(110);
        const gnd = (x) => 23 - Math.cos(x / 22) * 4, fs = Array.from({ length: 95 }, () => { const x = rnd(-34, 34); return { x, y: gnd(x) - rnd(0, 1.5), vx: 0, vy: 0, r: rnd(.8, 1.9), z: true, p: rnd(0, 6) }; });
        const c = canvas(r, (g, w, h) => {
          const k = h / 116; g.save(); g.translate(w / 2 + gx, h / 2 - 7 * k + gy); g.rotate(gx * .012); g.scale(k, k);
          g.fillStyle = col('--red'); g.beginPath(); g.moveTo(-28, 33); g.lineTo(28, 33); g.lineTo(34, 52); g.quadraticCurveTo(0, 57, -34, 52); g.fill(); g.fillStyle = col('--acc'); g.fillRect(-12, 40, 24, 6);
          g.save(); g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fillStyle = '#2B221E'; g.fill(); g.clip();
          g.fillStyle = '#F0A35E'; g.globalAlpha = .9; g.beginPath(); g.arc(17, -20, 5, 0, 7); g.fill(); g.globalAlpha = 1;
          g.fillStyle = '#5E7A62'; for (const [x, s] of [[-22, 1], [22, .8]]) { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, 19 - 30 * s + i * 7 * s); g.lineTo(x - (5 + i * 2.4) * s, 19 - 17 * s + i * 7 * s); g.lineTo(x + (5 + i * 2.4) * s, 19 - 17 * s + i * 7 * s); g.fill(); } }
          g.fillStyle = '#B9512F'; g.fillRect(-10, 2, 20, 20); g.fillStyle = '#F6EBDD'; g.beginPath(); g.moveTo(-15, 4); g.lineTo(0, -11); g.lineTo(15, 4); g.fill(); g.fillStyle = '#FFD08A'; g.fillRect(-5.500, 8, 5, 5); g.fillRect(1.500, 8, 5, 5);
          g.fillStyle = '#F6EBDD'; g.beginPath(); g.moveTo(-44, 46); for (let x = -44; x <= 44; x += 4) g.lineTo(x, gnd(x)); g.lineTo(44, 46); g.fill();
          g.beginPath(); for (const f of fs) { g.moveTo(f.x + f.r, f.y); g.arc(f.x, f.y, f.r, 0, 7); } g.fill(); g.restore();
          g.strokeStyle = col('--dim'); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 36, 3.5, 4.3); g.stroke(); g.restore();
        });
        const lp = loop(r, (k, t) => {
          const ox = vx, oy = vy; if (on) { vx = (tx - gx) * .4; vy = (ty - gy) * .4; } else { vx = (vx - gx * .16) * .82; vy = (vy - gy * .16) * .82; } gx += vx * k; gy += vy * k;
          const ax = vx - ox, ay = vy - oy, pw = Math.hypot(ax, ay); let live = 0;
          for (const f of fs) {
            if (pw > 1.3) { f.z = false; const an = rnd(0, 6.283), po = Math.min(pw, 6) * rnd(.05, .42); f.vx = clamp(f.vx + Math.cos(an) * po, -2.6, 2.6); f.vy = clamp(f.vy + Math.sin(an) * po - po * .35, -2.4, 2.4); }
            if (f.z) continue; live++; f.vy += .016 * k; f.vx *= .965; f.vy *= .965; f.x += (f.vx + Math.sin(t / 600 + f.p) * .14) * k; f.y += f.vy * k;
            const d = Math.hypot(f.x, f.y); if (d > 40) { f.x *= 40 / d; f.y *= 40 / d; f.vx *= -.4; f.vy *= -.3; }
            if (f.y > gnd(f.x) && f.vy >= 0) { f.y = gnd(f.x) - rnd(0, 1.5); f.z = true; f.vx = f.vy = 0; }
          }
          c.draw(); return on || live > 0 || Math.hypot(vx, vy) + Math.hypot(gx, gy) > .08;
        });
        drag(r, { down() { on = true; H('tap'); lp.go(); }, move(p) { tx = clamp(p.tx, -22, 22); ty = clamp(p.ty, -9, 7); const d = Math.sign(p.dx); if (Math.abs(p.dx) > 1 && d !== ld) { ld = d; g8('spring'); } if (Math.abs(p.tx) > 40) { p.sx = p.x - Math.sign(p.tx) * 40; } }, up() { on = false; tx = ty = 0; H('tick'); } });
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
