/*! motion-wild v0.2.0 · lever-slot · Slot Machine Poetry · MIT */
const ID = 'lever-slot@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc50-m{display:flex;gap:4px;padding:8px;border-radius:12px;background:var(--fg);pointer-events:none;margin-right:20px;position:relative}
.wc50-r{width:36px;height:52px;border-radius:5px;overflow:hidden;background:var(--card);position:relative}
.wc50-r::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.32),transparent 32% 68%,rgba(0,0,0,.32))}
.wc50-s{display:block}
.wc50-s i{display:grid;place-items:center;height:52px;font:700 15px/1"Songti SC","Noto Serif SC","Source Han Serif SC",serif;color:var(--fg)}
.wc50-r:nth-child(2) i{color:var(--acc)}
.wc50-l{position:absolute;right:-9px;top:50%;width:9px;height:14px;margin-top:-7px;background:var(--dim);border-radius:0 4px 4px 0}
.wc50-l u{position:absolute;left:4px;top:7px;width:4px;height:30px;margin-top:-30px;background:var(--dim);border-radius:2px;transform-origin:50% 100%}
.wc50-l b{position:absolute;left:-1px;top:-30px;width:15px;height:15px;border-radius:50%;background:var(--red)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number[] | null`. Symbol index (0 to 4) on each of the three reels. null while spinning. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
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
        const A = [['今天', '明天', '周五', '半夜', '下雨'], ['适合', '必须', '偷偷', '不许', '一起'], ['早睡', '摸鱼', '吃面', '发呆', '看海']], N = 5, LAP = 6;
        const r = root(st, 50, `<div class="wc50-m">${A.map((l) => `<div class="wc50-r"><span class="wc50-s">${Array.from({ length: LAP * N }, (_, i) => `<i>${l[i % N]}</i>`).join('')}</span></div>`).join('')}<div class="wc50-l"><u></u><b></b></div></div>`, true);
        const ss = [...r.querySelectorAll('.wc50-s')], u = r.querySelector('u'), b = r.querySelector('.wc50-l b'), cur = [0, 1, 2]; let q = 0, busy = false;
        const put = (i, k) => { ss[i].style.transform = `translateY(${-k * 52}px)`; }; cur.forEach((c, i) => put(i, c));
        const lever = (v) => { q = v; b.style.transform = `translateY(${v * 44}px)`; const y = -22 + v * 44; u.style.transform = `scaleY(${-y / 30 || .01})`; }; lever(0);
        const tk = every(7, 'tick');
        const spin = () => {
          busy = true; let left = 3; emit(null);
          ss.forEach((s, i) => { const to = Math.random() * N | 0, d = 900 + i * 420; s.style.transition = 'none'; put(i, cur[i]); void s.offsetWidth; s.style.transition = `transform ${d}ms cubic-bezier(.3,.05,.25,1.06)`; put(i, N * (LAP - 2) + to); cur[i] = to; for (let t = 90; t < d - 200; t += 110 + i * 30) i === 2 && setTimeout(() => H('tick'), t); setTimeout(() => { H('thud'); s.style.transition = 'none'; put(i, to); if (!--left) { busy = false; emit(cur); setTimeout(() => H('confirm'), 140); } }, d + 20); });
        };
        drag(r, { down() { if (busy) return false; }, move(p) { if (busy) return; const v = clamp(p.ty / 50, 0, 1); if (v !== q) tk((v - q) * 50); lever(v); },
          up(p) { if (busy) return; const go = q > .6 || (Math.abs(p.ty) < 5 && Math.abs(p.tx) < 5), f = q; if (go) H('spring');
            if (go && f < .1) tween(r, 480, (_, t) => lever(Math.sin(t * 3.14)), spin, (t) => t); else { tween(r, 450, (_, t) => lever(clamp(f * Math.exp(-5 * t) * Math.cos(t * 9), -.1, 1)), () => lever(0), (t) => t); if (go) spin(); } } });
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
