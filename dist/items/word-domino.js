/*! motion-wild v0.2.0 · word-domino · Word Dominoes · MIT */
const ID = 'word-domino@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc44-b{position:relative;width:161px;height:64px;pointer-events:none;border-bottom:1.5px solid var(--dim)}
.wc44-t{position:absolute;bottom:0;width:15px;height:42px;border-radius:2.5px;background:var(--fg);color:var(--bg);display:grid;place-items:center;font:700 13px/1"Songti SC","Noto Serif SC","Source Han Serif SC",serif;transform-origin:100% 100%}
.wc44-t:nth-child(1){background:var(--acc)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  (function (st) {
        const T = '一推就全倒'; const r = root(st, 44, `<div class="wc44-b">${[...T].map((c, i) => `<div class="wc44-t" style="left:${8 + i * 24}px">${c}</div>`).join('')}</div>`, true);
        const el = [...r.querySelectorAll('.wc44-t')], a = el.map(() => 0), v = el.map(() => 0); let mode = 'up';
        const show = () => el.forEach((e, i) => { e.style.transform = `rotate(${a[i]}deg)`; });
        const lim = (i) => (i === el.length - 1 ? 90 : 51);
        // 前一块的角度碰到阈值，才把速度传给下一块，所以真的是一个撞一个
        const lp = loop(r, (k) => {
          let mv = false;
          for (let i = 0; i < el.length; i++) {
            if (v[i] === 0) continue; mv = true;
            v[i] += (.25 + a[i] * .022) * k; a[i] += v[i] * k;
            if (i < el.length - 1 && a[i] > 14 && a[i + 1] === 0) { v[i + 1] = Math.max(.9, v[i] * .75); a[i + 1] = .1; H('tick'); }
            if (a[i] >= lim(i)) { a[i] = lim(i); if (i === el.length - 1 && v[i] > 2) { v[i] *= -.18; H('thud'); if (v[i] > -1.0) v[i] = 0; } else v[i] = 0; }
          }
          show(); if (!mv) { mode = 'down'; return false; }
        });
        const kick = () => { mode = 'fall'; v[0] = .8; H('tap'); lp.go(); };
        drag(r, { down() {
          if (mode === 'down') { mode = 'busy'; H('zip'); const f = [...a]; tween(r, 800, (_, t) => { el.forEach((_, i) => { a[i] = f[i] * (1 - eBack(clamp(t * 2 - (4 - i) * .22, 0, 1))); }); show(); }, () => { a.fill(0); v.fill(0); show(); mode = 'up'; H('confirm'); }, (t) => t); return false; }
          if (mode !== 'up') return false;
        }, move(p) { if (mode !== 'up') return; a[0] = clamp(p.tx * .5, -5, 15); show(); if (a[0] >= 13) kick(); },
        up(p) { if (mode !== 'up') return; if (Math.abs(p.tx) < 5) return kick(); const f = a[0]; mode = 'busy'; H('spring'); tween(r, 420, (_, t) => { a[0] = f * Math.exp(-4 * t) * Math.cos(t * 15); show(); }, () => { a[0] = 0; show(); mode = 'up'; }, (t) => t); } });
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
