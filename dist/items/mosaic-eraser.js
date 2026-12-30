/*! motion-wild v0.2.0 · mosaic-eraser · Mosaic Scratch-Off · MIT */
const ID = 'mosaic-eraser@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc41-b{position:relative;width:144px;height:80px;pointer-events:none;border-radius:6px;overflow:hidden;background:var(--card)}
.wc41-t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
.wc41-t small{font-size:10.5px;color:var(--dim)}
.wc41-t b{font:900 25px/1.1"Songti SC","Noto Serif SC","Source Han Serif SC",serif;color:var(--acc)}
.wc41-g{position:absolute;inset:0;display:grid;grid-template-columns:repeat(18,1fr);grid-template-rows:repeat(10,1fr)}
.wc41-g i{transition:transform .22s ease-in,opacity .22s}
.wc41-g i.off{transform:scale(0) rotate(40deg);opacity:0}
.wc41-e{position:absolute;left:0;top:0;width:36px;height:22px;margin:-11px 0 0-18px;border-radius:4px;background:linear-gradient(90deg,var(--red)0 38%,var(--fg) 38% 100%);pointer-events:none;box-shadow:0 3px 8px rgba(0,0,0,.25)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  (function (st) {
        const N = 18, M = 10;
        const r = root(st, 41, `<div class="wc41-b"><div class="wc41-t"><small></small><b></b></div><div class="wc41-g"></div></div><div class="wc41-e"></div>`, true);
        const box = r.querySelector('.wc41-b'), g = r.querySelector('.wc41-g'), er = r.querySelector('.wc41-e'), sm = r.querySelector('small'), bb = r.querySelector('.wc41-t b');
        const say = [['今年年终奖', '两箱橘子'], ['老板的承诺', '下次一定'], ['体重真实值', '你别看了']]; let n = -1, cells = [], left = 0, done = false;
        g.innerHTML = '<i></i>'.repeat(N * M); cells = [...g.children];
        const park = () => { er.style.transition = 'transform .4s cubic-bezier(.2,1.3,.4,1)'; er.style.transform = `translate(${r.clientWidth / 2 + 54}px,${r.clientHeight / 2 + 38}px) rotate(-18deg)`; };
        const fill = () => {
          n = (n + 1) % say.length; sm.textContent = say[n][0]; bb.textContent = say[n][1]; left = N * M; done = false;
          cells.forEach((c, i) => { const x = i % N, y = i / N | 0, mid = Math.exp(-((x - 8.5) ** 2 / 34 + (y - 5.5) ** 2 / 5)); const v = clamp(mid * 70 + rnd(-14, 18), 4, 80); c.style.background = `color-mix(in srgb,${Math.random() < .5 ? 'var(--acc)' : 'var(--dim)'} ${v}%,var(--card-2))`; c.style.transitionDelay = (x + y) * 14 + 'ms'; c.className = ''; });
          setTimeout(() => cells.forEach((c) => { c.style.transitionDelay = ''; }), 620);
        };
        const g8 = gate(70);
        const rub = (p) => {
          er.style.transition = 'none'; er.style.transform = `translate(${p.x}px,${p.y}px) rotate(${-18 + clamp(p.dx, -8, 8) * 2}deg)`; if (done) return;
          const cx = (p.x - (p.w - 144) / 2) / 8, cy = (p.y - (p.h - 80) / 2) / 8; let hit = 0;
          for (let y = Math.floor(cy - 1.4); y <= cy + 1.4; y++) for (let x = Math.floor(cx - 2); x <= cx + 2; x++) { const c = x >= 0 && x < N && y >= 0 && y < M && cells[y * N + x]; if (c && !c.className) { c.className = 'off'; left--; hit++; } }
          if (hit) g8('tick');
          if (left < N * M * .36) { done = true; H('confirm'); cells.forEach((c) => { if (!c.className) { c.style.transitionDelay = rnd(0, 260) + 'ms'; c.className = 'off'; } }); }
        };
        let was; drag(r, { down(p) { was = done; if (was) { H('zip'); fill(); return false; } rub(p); }, move: rub, up: park });
        fill(); new ResizeObserver(park).observe(r);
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
