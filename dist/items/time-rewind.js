/*! motion-wild v0.2.0 · time-rewind · Tape Rewind Undo · MIT */
const ID = 'time-rewind@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}
.wc60-c{position:absolute;left:50%;top:50%;width:34px;height:38px;margin:-19px 0 0-17px;display:grid;place-items:center;font:900 32px/1"Songti SC","Noto Serif SC","Source Han Serif SC",serif;pointer-events:none}
.wc60-d{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:var(--acc);pointer-events:none}
.wc60-w .wc35-tip{top:8px;bottom:auto}
.wc60-v{position:absolute;inset:0;pointer-events:none;opacity:0;background:repeating-linear-gradient(to bottom,var(--line)0 1px,transparent 1px 4px)}
.wc60-v::before,.wc60-v::after{content:"";position:absolute;top:9px;left:10px;border:5px solid transparent;border-right:8px solid var(--red);border-left:0}
.wc60-v::after{left:19px}
.wc60-w.rew .wc60-v{opacity:1}
.wc60-w.rew .wc60-c{text-shadow:-1.5px 0 var(--red),1.5px 0 var(--acc)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, clearTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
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
  (function (st) {
        const r = root(st, 60, [...'覆水难收'].map((t) => `<div class="wc60-c">${t}</div>`).join('') + '<i class="wc60-d"></i>'.repeat(16) + '<div class="wc60-v"></div><div class="wc35-tip">点一下打翻</div>', true);
        const cs = [...r.querySelectorAll('.wc60-c')], ds = [...r.querySelectorAll('.wc60-d')], tip = r.querySelector('.wc35-tip'), LEN = 95; let rec = null, t = 0, dir = 0, tm = 0, fixed = false, last = 0;
        const base = () => { cs.forEach((e, i) => { e.style.transform = `translate(${(i - 1.5) * 36}px,-6px)`; }); ds.forEach((e) => { e.style.opacity = 0; }); };
        // 先把整段坠落算好存成录像，倒带就是把同一段录像反着放
        const film = () => {
          const fl = r.clientHeight / 2 - 26, wl = r.clientWidth / 2 - 18, o = cs.map((_, i) => ({ x: (i - 1.5) * 36, y: -6, a: 0, vx: (i - 1.5) * .3 + rnd(-.25, .25), vy: -rnd(1.2, 3), va: rnd(-6, 6), d: i * 4 })).concat(ds.map((_, i) => ({ x: rnd(-60, 60), y: fl + 14, a: 0, vx: rnd(-2, 2), vy: -rnd(1.5, 4.6), va: 0, d: 22 + i % 4 * 4, p: 1 })));
          return Array.from({ length: LEN }, (_, f) => o.map((q) => { if (f >= q.d) { q.vy += .3; q.x += q.vx; q.y += q.vy; q.a += q.va; const g = q.p ? fl + 15 : fl; if (q.y > g) { q.y = g; q.vy *= q.p ? 0 : -.42; q.vx *= q.p ? 0 : .6; q.va *= .45; if (Math.abs(q.vy) < .7) q.vy = q.va = 0; } if (Math.abs(q.x) > wl) { q.x = clamp(q.x, -wl, wl); q.vx *= -.5; } } return [q.x, q.y, q.a, f >= q.d]; }));
        };
        const show = () => { const f = rec[clamp(Math.round(t), 0, LEN - 1)]; cs.forEach((e, i) => { const q = f[i]; e.style.transform = `translate(${q[0]}px,${q[1]}px) rotate(${q[2]}deg)`; }); ds.forEach((e, i) => { const q = f[i + 4]; e.style.opacity = q[3] ? 1 : 0; e.style.transform = `translate(${q[0]}px,${q[1]}px)`; }); };
        const lp = loop(r, (k) => {
          t += dir * k * (dir < 0 ? 1.15 : 1); const s = Math.floor(t / 8); if (s !== last) { last = s; if (dir < 0) H('tick'); else if (s === 3) H('shatter'); else if (s === 4) H('thud'); }
          if (dir < 0 && t < 40 && !fixed) { fixed = true; cs[2].textContent = '可'; cs[2].style.color = 'var(--acc)'; }
          if (t >= LEN - 1) { t = LEN - 1; dir = 0; show(); tip.textContent = '按住倒带'; tip.style.opacity = 1; return false; }
          if (t <= 0) { t = 0; dir = 0; rec = null; base(); r.classList.remove('rew'); H('confirm'); tip.textContent = '收回来了'; tip.style.opacity = 1; return false; }
          show();
        });
        drag(r, { down() {
          clearTimeout(tm);
          if (!rec) { cs[2].textContent = '难'; cs[2].style.color = ''; fixed = false; rec = film(); t = 0; dir = 1; tip.style.opacity = 0; H('tap'); lp.go(); return; }
          tm = setTimeout(() => { if (!rec) return; dir = -1; r.classList.add('rew'); tip.style.opacity = 0; H('zip'); lp.go(); }, t >= LEN - 1 ? 60 : 200);
        }, up() { clearTimeout(tm); if (rec && dir < 0) { dir = 1; r.classList.remove('rew'); lp.go(); } } });
        base(); new ResizeObserver(() => { if (!rec) base(); }).observe(r);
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
