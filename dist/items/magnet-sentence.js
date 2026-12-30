/*! motion-wild v0.2.0 · magnet-sentence · Magnetic Word Scramble · MIT */
const ID = 'magnet-sentence@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}
.wc59-t{position:absolute;left:0;top:0;width:28px;height:34px;margin:-17px 0 0-14px;border-radius:5px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line),0 2px 0 var(--line);display:grid;place-items:center;font:900 18px/1"Songti SC","Noto Serif SC","Source Han Serif SC",serif;pointer-events:none}
.wc59-t.fly{transition:transform .5s cubic-bezier(.2,1.4,.4,1)}
.wc59-m{position:absolute;left:0;top:0;width:36px;height:40px;margin:-38px 0 0-18px;pointer-events:none;transition:opacity .2s;z-index:3}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number[]`. Current order of the four word tiles, e.g. [0, 3, 2, 1]. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  (function (st) {
        const T = ['屡', '战', '屡', '败'], O = [[0, 1, 2, 3], [0, 3, 2, 1]];
        const r = root(st, 59, T.map((t) => `<div class="wc59-t">${t}</div>`).join('') + `<svg class="wc59-m" viewBox="0 0 36 40"><path d="M7 38V18A11 11 0 0 1 29 18V38" fill="none" stroke="var(--red)" stroke-width="9"/><path d="M7 38V29M29 38V29" stroke="var(--fg)" stroke-width="9"/></svg><div class="wc35-tip">按住，搅一搅</div>`, true);
        const ts = [...r.querySelectorAll('.wc59-t')].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0 })), m = r.querySelector('.wc59-m'), tip = r.querySelector('.wc35-tip'); ts[1].el.style.color = 'var(--acc)'; let n = 0, on = false, px, py, mix = 0, lock = false; const g8 = gate(140);
        const show = (o) => { o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.a}deg)`; };
        const line = () => { const cx = r.clientWidth / 2, cy = r.clientHeight / 2 + 13; O[n].forEach((id, i) => { const o = ts[id]; o.x = cx + (i - 1.5) * 34; o.y = cy; o.a = 0; o.vx = o.vy = 0; show(o); }); };
        const mag = () => { m.style.transform = on ? `translate(${px}px,${py}px)` : `translate(${r.clientWidth - 22}px,${43}px) rotate(12deg)`; };
        new ResizeObserver(() => { line(); mag(); }).observe(r);
        const lp = loop(r, (k) => {
          if (!on) return false;
          ts.forEach((o, i) => {
            const dx = px - o.x, dy = py + 6 - o.y, d = Math.hypot(dx, dy) || 1; if (d < 64) { const f = 26 / (d + 10); o.vx += dx / d * f * k; o.vy += dy / d * f * k; }
            ts.forEach((q, j) => { if (i === j) return; const ex = o.x - q.x || .1, ey = o.y - q.y || .1, e = Math.hypot(ex, ey); if (e < 29) { const f = (29 - e) * .1; o.vx += ex / e * f; o.vy += ey / e * f; if (d < 40) g8('tick'); } });
            o.vx *= .86; o.vy *= .86; o.x = clamp(o.x + o.vx * k, 15, r.clientWidth - 15); o.y = clamp(o.y + o.vy * k, 18, r.clientHeight - 18); o.a += (clamp(o.vx * 7, -34, 34) - o.a) * .2; mix += Math.hypot(o.vx, o.vy) * k; show(o);
          });
        });
        const mv = (p) => { px = clamp(p.x, 10, p.w - 10); py = clamp(p.y, 24, p.h); mag(); };
        drag(r, { down(p) { if (lock) return false; on = true; mix = 0; tip.style.opacity = 0; ts.forEach((o) => o.el.classList.remove('fly')); mv(p); H('tap'); lp.go(); }, move: mv,
          up() { on = false; lock = true; mag(); if (mix > 60) n = 1 - n; emit(O[n]); ts.forEach((o, i) => { o.el.classList.add('fly'); o.el.style.transitionDelay = O[n].indexOf(i) * 60 + 'ms'; }); H('zip'); line(); setTimeout(() => { H('confirm'); ts.forEach((o) => { o.el.classList.remove('fly'); o.el.style.transitionDelay = ''; }); tip.textContent = n ? '换个说法就赢了' : '再搅一次试试'; tip.style.opacity = 1; lock = false; }, 720); } });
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
