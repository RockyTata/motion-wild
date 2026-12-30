/*! motion-wild v0.2.0 · origami-send · Paper Plane Dispatch · MIT */
const ID = 'origami-send@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}
.wc54-w svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
  (function (st) {
        const K = [
          [[-24, -7, -24, -32, 0, -32, 0, 32, -24, 32], [24, -7, 24, -32, 0, -32, 0, 32, 24, 32], [0, -32, -24, -7, -24, -32], [0, -32, 24, -7, 24, -32]],
          [[-24, -7, -12, -19, 0, -32, 0, 32, -24, 32], [24, -7, 12, -19, 0, -32, 0, 32, 24, 32], [0, -32, -24, -7, -1, -7], [0, -32, 24, -7, 1, -7]],
          [[-13, 22, -7, -5, 0, -34, 0, 32, -14, 32], [13, 22, 7, -5, 0, -34, 0, 32, 14, 32], [0, -34, -13, 26, -2, 24], [0, -34, 13, 26, 2, 24]],
          [[-28, -8, 1, -11, 30, -14, -9, 5, -18, -2], [-2, 23, 14, 4, 30, -14, -9, 5, -5, 14], [30, -14, -9, 5, -7, 18], [30, -14, -7, 18, 0, 10]]];
        const r = root(st, 54, `<svg><path class="tr" fill="none" stroke="var(--dim)" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><g class="g" stroke-linejoin="round"><polygon fill="var(--card)" stroke="var(--dim)" stroke-width="1"/><polygon fill="var(--card)" stroke="var(--dim)" stroke-width="1"/><g class="tx" stroke="var(--dim)" stroke-width="2.2" stroke-linecap="round"><path d="M-14 -12H14M-14 -2H14M-14 8H6"/><circle cx="12" cy="20" r="4.5" fill="var(--red)" stroke="none"/></g><polygon fill="var(--acc)"/><polygon fill="var(--acc)" /></g></svg><div class="wc35-tip">点一下寄出</div>`);
        const g = r.querySelector('.g'), ps = [...g.querySelectorAll('polygon')], tr = r.querySelector('.tr'), tx = r.querySelector('.tx'), tip = r.querySelector('.wc35-tip'); let busy = false;
        const pose = (i, t) => ps.forEach((p, n) => { const a = K[i][n], b = K[Math.min(3, i + 1)][n]; p.setAttribute('points', a.map((v, k) => lerp(v, b[k], t).toFixed(2)).join(' ')); });
        const at = (x, y, a = 0, s = 1) => g.setAttribute('transform', `translate(${x} ${y}) rotate(${a}) scale(${s})`);
        const flap = (o) => { ps[2].style.opacity = o; ps[3].style.opacity = o; ps[3].style.filter = 'brightness(.82)'; };
        const home = () => { const z = Math.min(1.35, r.clientHeight / 104); pose(0, 0); at(r.clientWidth / 2, r.clientHeight / 2 - 6, 0, z); flap(0); tx.style.opacity = 1; tr.setAttribute('d', ''); };
        new ResizeObserver(() => { if (!busy) home(); }).observe(r);
        r.addEventListener('click', async () => {
          if (busy) return; busy = true; tip.style.opacity = 0; const w = r.clientWidth, h = r.clientHeight, cx = w / 2, cy = h / 2 - 6, z = Math.min(1.35, h / 104);
          const seg = (i, ms) => new Promise((ok) => { H('tick'); tween(r, ms, (t) => { pose(i, t); if (i === 0) { flap(Math.min(1, t * 3)); tx.style.opacity = 1 - t * 2; } }, () => { H('tap'); setTimeout(ok, 90); }, eIO); });
          await seg(0, 300); await seg(1, 300); await seg(2, 340);
          const R = h * .24, pts = [];
          // 路线：先往右滑，画一个圈，再从右上角飞出去
          const pos = (t) => { if (t < .3) { const q = t / .3; return [cx + q * q * w * .14, cy + q * h * .16]; } if (t < .72) { const q = (t - .3) / .42 * 6.2832; return [cx + w * .14 + Math.sin(q) * R, cy + h * .16 - (1 - Math.cos(q)) * R]; } const q = (t - .72) / .28; return [cx + w * .14 + q * w * .55, cy + h * .16 - q * q * h * .8]; };
          H('zip'); let pa = 0;
          tween(r, 1500, (_, t) => { const [x, y] = pos(t), [x2, y2] = pos(Math.min(1, t + .012)); let a = Math.atan2(y2 - y, x2 - x); if (t > .985) a = pa; pa = a; while (pts.length <= t * 120) pts.push(pos(pts.length / 120).map((v) => v.toFixed(1)).join(' ')); at(x, y, a * 57.3 + 25, z * (1 - t * .42)); tr.setAttribute('d', 'M' + pts.join('L')); tr.style.opacity = t > .8 ? (1 - t) * 5 : 1; }, () => {
            H('confirm'); tip.textContent = '寄到了'; tip.style.opacity = 1;
            setTimeout(() => { home(); at(cx, h + 60, 0, z); tween(r, 460, (t) => at(cx, lerp(h + 60, cy, t), 0, z), () => { busy = false; tip.textContent = '点一下寄出'; }, eBack); }, 650);
          }, (t) => t);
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
