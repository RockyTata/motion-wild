/*! motion-wild v0.2.0 · bubble-wrap · Endless Bubble Wrap · MIT */
const ID = 'bubble-wrap@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc62-g{margin-bottom:12px;display:grid;grid-template-columns:repeat(6,22px);gap:3px;pointer-events:none;transition:transform .38s cubic-bezier(.5,0,.3,1),opacity .3s}
.wc62-g i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.8)0 7%,rgba(255,255,255,.2) 34%,rgba(0,0,0,.02) 62%,rgba(0,0,0,.26)),color-mix(in srgb,var(--dim) 34%,var(--card));box-shadow:0 2px 3px rgba(0,0,0,.16);transition:transform .16s cubic-bezier(.3,1.8,.5,1)}
.wc62-g i.x{background:conic-gradient(from var(--r),var(--card-2),var(--card) 18%,var(--card-2) 34%,var(--line) 52%,var(--card) 70%,var(--card-2));box-shadow:inset 0 0 0 1px var(--line);transform:scale(.9) rotate(var(--r))}
.wc62-n{position:absolute;right:10px;bottom:2px;font:700 10px/1.2 ui-monospace,Menlo,monospace;color:var(--dim);pointer-events:none}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. Bubbles popped so far. */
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
        const N = 6, M = 4, r = root(st, 62, `<div class="wc62-g">${'<i></i>'.repeat(N * M)}</div><div class="wc62-n">0</div>`, true), g = r.firstElementChild, cs = [...g.children], nu = r.lastElementChild; let n = 0, left = N * M, lock = false;
        const hit = (p) => {
          if (lock) return; const x = Math.floor((p.x - (p.w - 147) / 2) / 25), y = Math.floor((p.y - (p.h - 109) / 2) / 25); if (x < 0 || x >= N || y < 0 || y >= M) return; const c = cs[y * N + x]; if (c.className) return;
          c.style.setProperty('--r', (Math.random() * 360 | 0) + 'deg'); c.className = 'x'; H('bubble'); nu.textContent = ++n; emit(n); if (--left) return;
          lock = true; setTimeout(() => { H('zip'); g.style.transform = 'translateY(-125%) rotate(-5deg)'; setTimeout(() => { cs.forEach((c) => { c.className = ''; }); g.style.transition = 'none'; g.style.transform = 'translateY(125%)'; void g.offsetWidth; g.style.transition = ''; g.style.transform = ''; left = N * M; setTimeout(() => { lock = false; H('tap'); }, 380); }, 400); }, 260);
        };
        drag(r, { down: (p) => { hit(p); }, move: hit });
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
