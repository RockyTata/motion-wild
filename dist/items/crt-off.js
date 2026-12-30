/*! motion-wild v0.2.0 · crt-off · CRT Power-Off · MIT */
const ID = 'crt-off@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc67-b{position:relative;width:132px;height:92px;border-radius:13px;background:color-mix(in srgb,var(--fg) 26%,var(--card));box-shadow:inset 0 0 0 1px var(--line),0 4px 10px rgba(0,0,0,.16);margin-top:6px}
.wc67-b::before,.wc67-b::after{content:"";position:absolute;bottom:100%;left:50%;width:1.5px;height:20px;background:var(--dim);transform-origin:bottom}
.wc67-b::before{transform:rotate(-38deg)}
.wc67-b::after{transform:rotate(38deg)}
.wc67-s{position:absolute;left:8px;top:8px;width:88px;height:76px;border-radius:14px/11px;background:#120E0C;overflow:hidden;box-shadow:inset 0 0 0 2px rgba(0,0,0,.5)}
.wc67-p{position:absolute;inset:0;overflow:hidden}
.wc67-p.off{animation:wc67o .62s cubic-bezier(.4,0,.2,1) forwards}
.wc67-p.in{animation:wc67i .42s cubic-bezier(.2,.9,.3,1)}
@keyframes wc67o{0%{transform:none;filter:none}34%{transform:scale(1.02,.02);filter:brightness(5) saturate(0)}66%{transform:scale(.6,.016);filter:brightness(8) saturate(0)}88%{transform:scale(.03,.03);filter:brightness(9) saturate(0);opacity:1}100%{transform:scale(0);opacity:0}}
@keyframes wc67i{0%{transform:scale(.7,.01);filter:brightness(7)}60%{transform:scale(1,.9);filter:brightness(2)}100%{transform:none;filter:none}}
.wc67-p canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:none}
.wc67-c{position:absolute;inset:0;display:none;place-items:center;font:900 24px/1.15"Songti SC","Noto Serif SC","Source Han Serif SC",serif;color:#F5E7D6;text-align:center}
.wc67-c.on{display:grid}
.wc67-c0{background:linear-gradient(90deg,#EDE1D0 0 16.6%,#D9A85C 0 33.3%,#7FA08A 0 50%,#C8683C 0 66.6%,#9A3B2E 0 83.3%,#2B221D 0)}
.wc67-c1{background:linear-gradient(#5A2B1C 0 64%,#20140F 64%)}
.wc67-c1::before{content:"";position:absolute;left:50%;top:26%;width:40px;height:40px;margin-left:-20px;border-radius:50%;background:#F0A35E;clip-path:inset(0 0 11px 0)}
.wc67-c2{background:#2C211B}
.wc67-k{position:absolute;right:7px;width:22px;height:22px;border-radius:50%;border:0;padding:0;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);transition:transform .3s cubic-bezier(.3,1.6,.5,1);pointer-events:none}
.wc67-k::after{content:"";position:absolute;left:10px;top:3px;width:2px;height:8px;border-radius:1px;background:var(--acc)}
.wc67-g{position:absolute;right:8px;bottom:10px;width:20px;height:18px;background:repeating-linear-gradient(to bottom,var(--dim)0 1.5px,transparent 1.5px 4.5px)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `{ on: boolean; channel: number }`. Power state and channel, 0 to 2. */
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
  (function (st) {
        const r = root(st, 67, `<div class="wc67-b"><div class="wc67-s"><div class="wc67-p"><div class="wc67-c wc67-c0 on"></div><div class="wc67-c wc67-c1"></div><div class="wc67-c wc67-c2">明天<br>见</div><canvas width="44" height="38"></canvas></div></div><div class="wc67-k" style="top:10px"></div><div class="wc67-k" style="top:37px"></div><div class="wc67-g"></div></div>`), $ = (q) => r.querySelector(q), bd = $('.wc67-b'), p = $('.wc67-p'), cv = $('canvas'), g = cv.getContext('2d'), ch = [...r.querySelectorAll('.wc67-c')], [kp, kc] = r.querySelectorAll('.wc67-k'); let on = true, n = 0, rc = 0, busy = false;
        const noise = (ms, fn) => { cv.style.display = 'block'; const im = g.createImageData(44, 38), a = new Uint32Array(im.data.buffer); tween(r, ms, () => { for (let i = 0; i < a.length; i++) { const v = Math.random() * 230 | 0; a[i] = 0xff000000 | v * .86 << 16 | v * .94 << 8 | v; } g.putImageData(im, 0, 0); }, () => { cv.style.display = 'none'; fn && fn(); }); };
        const tune = (i) => ch.forEach((c, k) => c.classList.toggle('on', k === i));
        r.addEventListener('click', (e) => {
          if (busy) return; const b = bd.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, pw = x > 97 && y < 36; busy = true;
          if (on && !pw) { n = (n + 1) % 3; emit({ on, channel: n }); rc += 60; kc.style.transform = `rotate(${rc}deg)`; H('tap'); noise(260, () => { busy = false; H('tick'); }); tune(n); return; }
          on = !on; emit({ on, channel: n }); kp.style.transform = on ? '' : 'rotate(-120deg)'; H('tap');
          if (!on) { p.className = 'wc67-p off'; setTimeout(() => H('zip'), 60); setTimeout(() => { H('pluck'); busy = false; }, 620); } else { p.className = 'wc67-p in'; H('spring'); noise(420, () => { p.className = 'wc67-p'; busy = false; H('confirm'); }); }
        });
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
