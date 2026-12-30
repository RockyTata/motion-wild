/*! motion-wild v0.2.0 · sticky-peel · Sticky Note Peel · MIT */
const ID = 'sticky-peel@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc46-b{position:relative;width:112px;height:86px;pointer-events:none}
.wc46-s{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:3px;box-shadow:inset 0 0 0 1px var(--line);font-size:10.5px;color:var(--dim)}
.wc46-s b{font:700 15px/1.3"Songti SC","Noto Serif SC","Source Han Serif SC",serif;color:var(--fg)}
.wc46-n{position:absolute;inset:0;background:var(--acc);color:var(--bg);padding:12px;font:700 17px/1.35"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wc46-b svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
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
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };
  (function (st) {
        const W = 112, Q = 86;
        const r = root(st, 46, `<div class="wc46-b"><div class="wc46-s">其实<b></b></div><div class="wc46-n"></div><svg><defs><linearGradient id="wc46g" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".35" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient></defs><polygon class="sh" fill="#000" opacity=".14"/><polygon class="a" fill="var(--acc)"/><polygon class="b" fill="url(#wc46g)"/></svg></div>`, true);
        const uid = 'wc46g' + Math.random().toString(36).slice(2, 7), $ = (q) => r.querySelector(q), N = $('.wc46-n'), A = $('.a'), B = $('.b'), SH = $('.sh'), G = $('linearGradient'), txt = $('.wc46-s b'); G.id = uid; B.setAttribute('fill', `url(#${uid})`);
        const say = [['我没事<br>不用管我', '快来哄我'], ['马上到<br>五分钟', '还没出门'], ['已读<br>收到', '根本没看']]; let i = 0, px, py, lock = false; const tk = every(11, 'tick');
        const cut = (poly, mx, my, nx, ny, s) => { const o = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], da = s * ((a[0] - mx) * nx + (a[1] - my) * ny), db = s * ((b[0] - mx) * nx + (b[1] - my) * ny); if (da <= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
        const draw = () => {
          const nx = W - px, ny = Q - py, mx = (W + px) / 2, my = (Q + py) / 2, nn = nx * nx + ny * ny || 1, R = [[0, 0], [W, 0], [W, Q], [0, Q]];
          const keep = cut(R, mx, my, nx, ny, 1), off = cut(R, mx, my, nx, ny, -1).map(([a, b]) => { const d = 2 * ((a - mx) * nx + (b - my) * ny) / nn; return [a - d * nx, b - d * ny]; });
          N.style.clipPath = keep.length > 2 ? `polygon(${keep.map((q) => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',')})` : 'polygon(0 0,0 0,0 0)';
          const s = off.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '); A.setAttribute('points', s); B.setAttribute('points', s); SH.setAttribute('points', s); SH.setAttribute('transform', 'translate(-3 4)');
          G.setAttribute('x1', mx); G.setAttribute('y1', my); G.setAttribute('x2', px); G.setAttribute('y2', py);
        };
        const lay = () => { N.innerHTML = say[i][0]; txt.textContent = say[i][1]; px = W - 15; py = Q - 13; draw(); };
        const to = (x, y, ms, fn, e) => { const a = px, b = py; tween(r, ms, (t) => { px = lerp(a, x, t); py = lerp(b, y, t); draw(); }, fn, e); };
        let bx, by, open = false;
        drag(r, { down() { if (lock) return false; if (open) { lock = true; H('thud'); i = (i + 1) % say.length; N.innerHTML = say[i][0]; to(W - 15, Q - 13, 360, () => { open = lock = false; txt.textContent = say[i][1]; }); return false; } bx = px; by = py; },
          move(p) { if (lock || open) return; px = clamp(bx + p.tx, -W, W - 6); py = clamp(by + p.ty, -Q, Q - 5); tk(Math.hypot(p.dx, p.dy)); draw(); },
          up() { if (lock || open) return; lock = true; if (Math.hypot(W - px, Q - py) > 72) { H('zip'); to(-W * 2.1, -Q * 1.1, 420, () => { open = true; lock = false; H('confirm'); }, (t) => t * t); } else { H('spring'); to(W - 15, Q - 13, 420, () => { lock = false; }, eBack); } } });
        lay();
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
