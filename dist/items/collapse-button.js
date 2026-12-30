/*! motion-wild v0.2.0 · collapse-button · Crumbling Button · MIT */
const ID = 'collapse-button@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc43-p{position:absolute;left:50%;top:50%;width:112px;height:44px;margin:-22px 0 0-56px;border-radius:12px;background:var(--acc);color:var(--bg);display:grid;place-items:center;font-size:16px;font-weight:800;letter-spacing:3px;will-change:transform}
.wc43-p.back{transition:transform .5s cubic-bezier(.2,1.25,.4,1)}
.wc43-w::after{content:"";position:absolute;left:12px;right:12px;bottom:8px;height:1px;background:var(--line)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  (function (st) {
        const poly = ['0 0,28 0,20 46,0 58', '28 0,56 0,48 52,20 46', '56 0,82 0,70 40,48 52', '82 0,100 0,100 52,70 40', '0 58,20 46,34 100,0 100', '20 46,48 52,60 100,34 100', '48 52,70 40,84 100,60 100', '70 40,100 52,100 100,84 100'].map((p) => p.split(',').map((q) => q.split(' ').map(Number)));
        const r = root(st, 43, poly.map((p) => `<div class="wc43-p" style="clip-path:polygon(${p.map((q) => q[0] + '% ' + q[1] + '%').join(',')})">别按我</div>`).join(''));
        const ps = [...r.children].map((el, i) => { const p = poly[i], cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; el.style.transformOrigin = `${cx}% ${cy}%`; return { el, cx: (cx - 50) * 1.12, cy: (cy - 50) * .44, x: 0, y: 0, a: 0 }; });
        const show = (o) => { o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.a}deg)`; };
        let down = false, busy = false, T = 0; const g8 = gate(90);
        const lp = loop(r, (k) => {
          T += k; let mv = 0; const fl = r.clientHeight / 2 - 27, wl = r.clientWidth / 2 - 14;
          for (const o of ps) {
            if (o.rest) continue; mv++;
            if (T < o.wait) continue;
            o.vy += .42 * k; o.x += o.vx * k; o.y += o.vy * k; o.a += o.va * k;
            if (Math.abs(o.cx + o.x) > wl) { o.vx *= -.6; o.x = clamp(o.cx + o.x, -wl, wl) - o.cx; }
            if (o.cy + o.y > fl) { o.y = fl - o.cy; if (o.vy > 1.6) { g8('tap'); o.vy *= -.38; o.vx *= .7; o.va *= -.5; } else o.rest = true; }
            show(o);
          }
          if (!mv) { busy = false; return false; }
        });
        new ResizeObserver(() => { if (!busy) { down = false; ps.forEach((o) => { o.x = o.y = o.a = 0; show(o); }); } }).observe(r);
        r.addEventListener('click', () => {
          if (busy) return; busy = true;
          if (!down) {
            down = true; T = 0; H('thud');
            ps.forEach((o, i) => { o.el.classList.remove('back'); o.x = o.cx * .05; o.y = o.cy * .1; o.a = rnd(-2, 2); show(o); o.vx = o.cx * .03 + rnd(-.7, .7); o.vy = i < 4 ? -rnd(.4, 1.8) : 0; o.va = rnd(-5, 5); o.wait = 9 + (i < 4 ? rnd(4, 14) : rnd(0, 6)); o.rest = false; });
            setTimeout(() => H('shatter'), 200); lp.go();
          } else {
            H('zip'); ps.forEach((o, i) => { o.el.style.transitionDelay = (7 - i) * 40 + 'ms'; o.el.classList.add('back'); o.x = o.y = o.a = 0; show(o); });
            setTimeout(() => { ps.forEach((o) => { o.el.classList.remove('back'); o.el.style.transitionDelay = ''; }); down = false; busy = false; H('confirm'); }, 830);
          }
        });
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
