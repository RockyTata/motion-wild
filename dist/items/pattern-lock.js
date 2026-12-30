/*! motion-wild v0.2.0 · pattern-lock · Brass Pin Pattern Lock · MIT */
const ID = 'pattern-lock@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc63-w svg{width:156px;height:108px;pointer-events:none;overflow:visible}
.wc63-k{transition:transform .4s cubic-bezier(.2,1.6,.4,1)}
.wc63-p{transition:transform .22s cubic-bezier(.2,1.6,.4,1)}
.wc63-w.no svg{animation:wc63s .3s linear}
@keyframes wc63s{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number[]`. Dots joined so far, 0 to 8 in the order they were joined. [] when cleared. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const root = (st, n, html, noTouch) => {
      if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
      st.innerHTML = `<div class="wc35-f ${noTouch ? 'wc35-n' : ''} wc${n}-w">${html}</div>`;
      return st.firstElementChild;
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
  (function (st) {
        const P = [[0, 1, 2, 4, 6], [0, 3, 6, 7, 8], [2, 1, 4, 7, 6], [0, 4, 8, 5, 2]], xy = (i) => [15 + i % 3 * 33, 21 + (i / 3 | 0) * 33];
        const r = root(st, 63, `<svg viewBox="0 0 156 108"><path class="hint" fill="none" stroke="var(--dim)" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round" opacity=".8"/>${Array.from({ length: 9 }, (_, i) => { const [x, y] = xy(i); return `<circle cx="${x}" cy="${y}" r="9.500" fill="var(--card)" stroke="var(--line)"/><circle class="n" cx="${x}" cy="${y}" r="4" fill="var(--dim)"/>`; }).join('')}<path class="ln" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g class="wc63-k"><path d="M112 50V34A15 15 0 0 1 142 34V50" fill="none" stroke="var(--dim)" stroke-width="6"/></g><rect x="102" y="47" width="50" height="44" rx="7" fill="var(--acc)"/><rect x="107" y="54" width="40" height="30" rx="3" fill="#1A120D"/>${[0, 1, 2, 3, 4].map((i) => `<g class="wc63-p"><rect x="${109.6 + i * 7.400}" y="66" width="5" height="15" rx="1.4" fill="#C9A06C"/><rect x="${109.6 + i * 7.400}" y="66" width="5" height="4" rx="1.4" fill="#F4DDB8"/></g>`).join('')}<path d="M108 65H146" stroke="var(--ok)" stroke-width="1" stroke-dasharray="2 2"/></svg>`, true);
        const $ = (q) => r.querySelector(q), sv = $('svg'), hint = $('.hint'), ln = $('.ln'), kk = $('.wc63-k'), ns = [...r.querySelectorAll('.n')], pins = [...r.querySelectorAll('.wc63-p')]; let k = 0, path = [], lock = false;
        const draw = (c) => { emit(path); const q = path.map((i) => xy(i).join(' ')); if (c && q.length) q.push(c.join(' ')); ln.setAttribute('d', q.length > 1 ? 'M' + q.join('L') : ''); ns.forEach((n, i) => { const on = path.includes(i); n.setAttribute('fill', on ? 'var(--acc)' : 'var(--dim)'); n.setAttribute('r', on ? 6 : 4); }); pins.forEach((p, i) => { p.style.transform = path[i] === P[k][i] ? 'translateY(-10px)' : path[i] === undefined ? '' : `translateY(${i % 2 ? -4 : -6}px)`; }); };
        const next = () => { path = []; ln.setAttribute('stroke', 'var(--acc)'); kk.style.transform = ''; hint.setAttribute('d', 'M' + P[k].map((i) => xy(i).join(' ')).join('L')); hint.style.opacity = .8; draw(); lock = false; };
        const pt = (p) => [p.x - (p.w - 156) / 2, p.y - (p.h - 108) / 2];
        const mv = (p) => { if (lock) return; const c = pt(p); for (let i = 0; i < 9; i++) { const [x, y] = xy(i); if (!path.includes(i) && Math.hypot(c[0] - x, c[1] - y) < 13) { path.push(i); H('tap'); } } draw(c); };
        drag(r, { down(p) { if (lock) return false; path = []; mv(p); }, move: mv, up() {
          if (lock) return; if (!path.length) return draw(); lock = true; draw(); const ok = path.join() === P[k].join() || path.slice().reverse().join() === P[k].join();
          if (ok) { pins.forEach((p) => { p.style.transform = 'translateY(-10px)'; }); hint.style.opacity = 0; ln.setAttribute('stroke', 'var(--ok)'); H('confirm'); setTimeout(() => { kk.style.transformOrigin = '142px 50px'; kk.style.transform = 'translateY(-9px) rotate(9deg)'; H('spring'); }, 160); k = (k + 1) % P.length; setTimeout(next, 1500); }
          else { ln.setAttribute('stroke', 'var(--red)'); H('reject'); r.classList.add('no'); setTimeout(() => { r.classList.remove('no'); next(); }, 520); } } }); next();
      })($mw.root);
  $mw.ready();
  return $mw.destroy;
}
export default mount;

function $scope(el, onFeedback, onChange) {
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
  let armed = false, sent;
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
    // 报值：小数留三位，和上次一样就不吭声；挂载时的初始值只记下来，不算「变了」
    change(value) {
      const now = JSON.stringify(value, (_, v) => (typeof v === 'number' ? Math.round(v * 1e3) / 1e3 : v));
      if (dead || now === sent) return;
      sent = now; if (armed) onChange?.(JSON.parse(now));
    },
    ready() { armed = true; },
    destroy() {
      if (dead) return;
      dead = true;
      offs.forEach((off) => off());
      root.remove();
      if (!--style.uses) style.remove();
    }
  };
}
