/*! motion-wild v0.2.0 · runaway-button · Runaway Decline Button · MIT */
const ID = 'runaway-button@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}
.wc35-q{position:absolute;top:14px;left:0;right:0;text-align:center;font:700 14px/1.3"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wc35-b{position:absolute;left:50%;top:50%;width:52px;height:28px;margin:-14px 0 0-26px;border-radius:14px;border:0;padding:0;font-size:12px!important;font-weight:700!important;cursor:pointer}
.wc35-ok{background:var(--acc);color:var(--bg);transition:transform .4s cubic-bezier(.3,1.6,.5,1)}
.wc35-no{background:var(--card);color:var(--fg);box-shadow:inset 0 0 0 1px var(--line);transition:transform .26s cubic-bezier(.2,1.5,.4,1);white-space:nowrap}
.wc35-no.tired{transition:transform .7s cubic-bezier(.4,0,.2,1);color:var(--dim)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout } = $mw;
  const H = (k) => $mw.play(k);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const root = (st, n, html, noTouch) => {
      if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
      st.innerHTML = `<div class="wc35-f ${noTouch ? 'wc35-n' : ''} wc${n}-w">${html}</div>`;
      return st.firstElementChild;
    };
  (function (st) {
        const r = root(st, 35, `<div class="wc35-q">周末来加班？</div><button class="wc35-b wc35-ok">好的</button><button class="wc35-b wc35-no">不去</button>`, true);
        const [q, ok, no] = r.children;
        const words = ['不去', '抓不到', '差一点', '再来', '手真慢', '等等', '我认输'];
        let x, y, n, big, busy = 0, lock = false;
        const put = (rot = 0) => { no.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`; ok.style.transform = `translate(-34px,18px) scale(${big})`; };
        const reset = () => { x = 34; y = 18; n = 0; big = 1; lock = false; no.classList.remove('tired'); no.textContent = words[0]; q.textContent = '周末来加班？'; put(); };
        const dodge = (px, py) => {
          const t = performance.now(); if (t - busy < 170) return; busy = t;
          const mx = r.clientWidth / 2 - 30, my = r.clientHeight / 2 - 18;
          let best = -1e9, bx = x, by = y;
          for (let i = 0; i < 24; i++) {
            const cx = rnd(-mx, mx), cy = rnd(-my + 24, my);
            const hitOk = Math.abs(cx + 34) < 56 && Math.abs(cy - 18) < 32;
            const sc = Math.min(90, Math.hypot(cx - px, cy - py)) + rnd(0, 26) - (hitOk ? 120 : 0);
            if (sc > best) { best = sc; bx = cx; by = cy; }
          }
          const dir = bx > x ? 1 : -1; x = bx; y = by; n++; big = 1 + n * .045;
          no.textContent = words[n]; H('spring');
          if (n >= 6) { no.classList.add('tired'); put(8); } else { put(dir * 14); setTimeout(() => put(), 150); }
        };
        r.addEventListener('pointerdown', (e) => {
          if (lock) return;
          const b = r.getBoundingClientRect(), px = e.clientX - b.left - b.width / 2, py = e.clientY - b.top - b.height / 2;
          if (n < 6) { if (Math.abs(px - x) < 34 && Math.abs(py - y) < 24) { e.preventDefault(); dodge(px, py); } return; }
          if (Math.abs(px - x) < 34 && Math.abs(py - y) < 24) { lock = true; H('confirm'); q.textContent = '行，好好休息'; ok.style.transform = 'translate(-34px,18px) scale(0)'; x = 0; y = 14; put(); ok.style.transform = 'translate(-34px,18px) scale(0)'; setTimeout(reset, 1700); }
        });
        r.addEventListener('pointermove', (e) => {
          if (lock || n >= 6) return;
          const b = r.getBoundingClientRect(), px = e.clientX - b.left - b.width / 2, py = e.clientY - b.top - b.height / 2;
          if (Math.hypot(px - x, (py - y) * 1.3) < 32) dodge(px, py);
        });
        ok.addEventListener('click', () => { if (lock || performance.now() - busy < 400) return; lock = true; H('reject'); q.textContent = '就等你这句'; big = 1.25; put(); setTimeout(reset, 1500); });
        reset();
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
