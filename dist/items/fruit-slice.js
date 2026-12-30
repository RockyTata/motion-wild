/*! motion-wild v0.2.0 · fruit-slice · Juicy Fruit Slash · MIT */
const ID = 'fruit-slice@0.2.0';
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
  (function (st) {
        const r = root(st, 51, '', true); let k = 0, mode = 'in', R = 34, trail = [], halves = [], drops = [], sc = 0, ent = null;
        const F = [
          { skin: '#E08A3C', rim: '#F4DDB8', meat: '#F0A24E', jus: '#F0A24E' }, { skin: '#4F7F4A', rim: '#D9E3BE', meat: '#D4574A', jus: '#D4574A' }, { skin: '#80623F', rim: '#8FAE4F', meat: '#A4C25E', jus: '#A4C25E' }];
        const whole = (g) => {
          const f = F[k]; g.fillStyle = f.skin; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
          if (k === 1) { g.save(); g.clip(); g.strokeStyle = '#2F5A35'; g.lineWidth = 5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(0, 0, Math.abs(i) * R * .42 + .1, R, 0, i < 0 ? 1.57 : -1.57, i < 0 ? 4.71 : 1.57); g.stroke(); } g.restore(); }
          else { g.fillStyle = 'rgba(40,20,5,.2)'; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * R * .9; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, .8, 0, 7); g.fill(); } }
          g.fillStyle = 'rgba(255,255,255,.26)'; g.beginPath(); g.ellipse(-R * .38, -R * .45, R * .26, R * .13, -.7, 0, 7); g.fill();
          if (k === 0) { g.fillStyle = '#4F7F4A'; g.beginPath(); g.moveTo(0, -R + 2); g.quadraticCurveTo(6, -R - 13, 19, -R - 7); g.quadraticCurveTo(13, -R + 4, 0, -R + 2); g.fill(); }
        };
        const inside = (g) => {
          const f = F[k]; g.fillStyle = f.skin; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = f.rim; g.beginPath(); g.arc(0, 0, R - 2.5, 0, 7); g.fill(); g.fillStyle = f.meat; g.beginPath(); g.arc(0, 0, R - 5.5, 0, 7); g.fill();
          if (k === 0) { g.strokeStyle = f.rim; g.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i * .6283 + .3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)); g.stroke(); } }
          if (k === 1) { g.fillStyle = '#2A1712'; for (let i = 0; i < 12; i++) { const a = i * .5236 + .2, d = R * (i % 2 ? .52 : .34); g.save(); g.rotate(a); g.beginPath(); g.ellipse(d, 0, 2.4, 1.4, 0, 0, 7); g.fill(); g.restore(); } }
          if (k === 2) { g.fillStyle = '#EDF0D2'; g.beginPath(); g.arc(0, 0, R * .22, 0, 7); g.fill(); g.fillStyle = '#2A2415'; for (let i = 0; i < 20; i++) { g.save(); g.rotate(i * .31416); g.beginPath(); g.ellipse(R * .4, 0, 2, 1, 0, 0, 7); g.fill(); g.restore(); } }
        };
        const c = canvas(r, (g, w, h) => {
          if (mode !== 'cut') { g.save(); g.translate(w / 2, h / 2 + 3); g.scale(sc, sc); whole(g); g.restore(); }
          for (const a of halves) { g.save(); g.translate(w / 2 + a.x, h / 2 + 3 + a.y); g.rotate(a.a); g.rotate(a.dir); g.beginPath(); if (a.s < 0) g.rect(-90, -90, 180, 90 + a.off); else g.rect(-90, a.off, 180, 90); g.clip(); g.rotate(-a.dir); inside(g); g.restore(); }
          g.fillStyle = F[k].jus; for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
          if (trail.length > 1) { g.strokeStyle = col('--fg'); g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { g.lineWidth = i / trail.length * 4; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); } }
        }, (w, h) => { R = h * .31; });
        const grow = () => { mode = 'in'; halves = []; drops = []; k = (k + 1) % 3; tween(r, 420, (t) => { sc = t; c.draw(); }, () => { sc = 1; mode = 'ok'; H('tap'); }, eBack); };
        const lp = loop(r, (q) => {
          const n = performance.now(); trail = trail.filter((t) => n - t.t < 110);
          for (const a of halves) { a.vy += .24 * q; a.x += a.vx * q; a.y += a.vy * q; a.a += a.va * q; }
          for (const d of drops) { d.vy += .22 * q; d.x += d.vx * q; d.y += d.vy * q; } drops = drops.filter((d) => d.y < c.h + 6);
          c.draw(); if (mode === 'cut' && halves.every((a) => a.y > c.h / 2 + R + 10)) { grow(); return trail.length > 0; }
          return trail.length > 0 || mode === 'cut';
        });
        const slice = (a, b) => {
          mode = 'cut'; H('zip'); setTimeout(() => H('bubble'), 70); const cx = c.w / 2, cy = c.h / 2 + 3, dir = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(dir), ny = Math.cos(dir), off = clamp((a.x - cx) * nx + (a.y - cy) * ny, -R * .6, R * .6);
          halves = [-1, 1].map((s) => ({ s, off, dir, x: 0, y: 0, a: 0, vx: nx * s * 1.5, vy: ny * s * 1.5 - 1.7, va: s * .022 }));
          for (let i = 0; i < 20; i++) { const t = rnd(-1, 1); drops.push({ x: cx + Math.cos(dir) * t * R + nx * off, y: cy + Math.sin(dir) * t * R + ny * off, vx: nx * rnd(-3, 3) + Math.cos(dir) * 1.4, vy: ny * rnd(-3, 3) - rnd(0, 2.6), r: rnd(1, 3) }); }
        };
        const isIn = (p) => Math.hypot(p.x - c.w / 2, p.y - c.h / 2 - 3) < R;
        const mv = (p) => {
          const pt = { x: p.x, y: p.y, t: performance.now() }, pv = trail[trail.length - 1]; trail.push(pt); lp.go(); if (mode !== 'ok') return;
          if (isIn(pt)) { if (!ent) ent = pv || pt; if (Math.hypot(pt.x - ent.x, pt.y - ent.y) > R * 1.25) { slice(ent, pt); ent = null; } }
          else if (ent) { if (Math.hypot(pt.x - ent.x, pt.y - ent.y) > R * .6) slice(ent, pt); ent = null; }
          else if (pv && isIn({ x: (pv.x + pt.x) / 2, y: (pv.y + pt.y) / 2 })) slice(pv, pt); // 划得太快时两次采样会直接跨过水果
        };
        drag(r, { down(p) { ent = null; trail = []; mv(p); }, move: mv, up() { ent = null; } });
        k = 2; grow();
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
