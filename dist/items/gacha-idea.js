/*! motion-wild v0.2.0 · gacha-idea · Gacha Idea Capsule · MIT */
const ID = 'gacha-idea@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc49-b{position:relative;width:156px;height:108px;pointer-events:none}
.wc49-b>svg{position:absolute;left:0;top:2px;width:80px;height:104px;overflow:visible}
.wc49-ball{transform-box:fill-box}
.wc49-w.run .wc49-ball{animation:wc49j .17s linear 5 alternate}
@keyframes wc49j{to{transform:translate(var(--jx),var(--jy))}}
.wc49-knob{transform-origin:40px 78px;transition:transform .85s cubic-bezier(.5,.1,.3,1)}
.wc49-e{position:absolute;left:33px;top:88px;width:18px;height:18px;opacity:0}
.wc49-e i{position:absolute;left:0;width:18px;height:9px;transition:transform .35s cubic-bezier(.2,1.5,.4,1),opacity .35s .1s}
.wc49-e i:first-child{top:0;border-radius:9px 9px 0 0;background:var(--acc)}
.wc49-e i:last-child{top:9px;border-radius:0 0 9px 9px;background:var(--fg)}
.wc49-e.open i:first-child{transform:translateY(-11px) rotate(-30deg);opacity:0}
.wc49-e.open i:last-child{transform:translateY(9px) rotate(20deg);opacity:0}
.wc49-p{position:absolute;right:0;top:20px;width:70px;padding:10px 0;background:var(--card);box-shadow:0 0 0 1px var(--line);text-align:center;font:700 13px/1.5"Songti SC","Noto Serif SC","Source Han Serif SC",serif;transform-origin:50% 100%;transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .2s}
.wc49-p.hide{transform:translateY(22px) scale(.15,.05);opacity:0;transition:transform .2s,opacity .15s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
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
        const cs = ['var(--acc)', 'var(--fg)', 'var(--red)', 'var(--dim)', 'var(--ok)'], at = [[22, 45], [33, 48], [45, 48], [57, 45], [27, 35], [39, 37], [51, 36], [34, 26], [46, 26]];
        const r = root(st, 49, `<div class="wc49-b"><svg viewBox="0 0 80 104"><circle cx="40" cy="32" r="30" fill="var(--card)" stroke="var(--dim)" stroke-width="1.5"/>${at.map((p, i) => `<g class="wc49-ball" style="--jx:${(i % 3 - 1) * 5}px;--jy:${-4 - i % 4 * 2.4}px"><circle cx="${p[0]}" cy="${p[1]}" r="6.6" fill="${cs[i % 5]}"/><path d="M${p[0] - 6.6} ${p[1]}A6.6 6.6 0 0 1 ${p[0] + 6.6} ${p[1]}Z" fill="var(--card)" opacity=".42" transform="rotate(${i * 47} ${p[0]} ${p[1]})"/></g>`).join('')}<path d="M18 17A28 28 0 0 1 31 7" stroke="var(--fg)" stroke-width="2" stroke-linecap="round" fill="none" opacity=".4"/><path d="M12 56H68L72 102H8Z" fill="var(--red)"/><rect x="9" y="53" width="62" height="6" rx="3" fill="var(--fg)"/><circle cx="40" cy="76" r="11" fill="var(--card)"/><g class="wc49-knob"><circle cx="40" cy="76" r="9" fill="none"/><rect x="31" y="73.4" width="18" height="5.2" rx="2.6" fill="var(--fg)"/></g><rect x="28" y="91" width="28" height="11" rx="3" fill="#140D0A"/></svg><div class="wc49-e"><i></i><i></i></div><div class="wc49-p"></div></div>`);
        const $ = (q) => r.querySelector(q), kn = $('.wc49-knob'), eg = $('.wc49-e'), pa = $('.wc49-p'); kn.style.transformOrigin = '40px 76px';
        const say = ['给路灯<br>写情书', '倒着走<br>回家', '采访<br>一只猫', '用左手<br>画老板', '录下<br>雨的声', '给明天<br>留个座', '把云<br>编个号']; let n = 0, rot = 0, busy = false; pa.innerHTML = '拧一下<br>试试';
        r.addEventListener('click', () => {
          if (busy) return; busy = true; pa.classList.add('hide'); eg.className = 'wc49-e'; eg.style.opacity = 0; rot += 360; kn.style.transform = `rotate(${rot}deg)`; r.classList.add('run');
          [0, 150, 300, 450, 600].forEach((t) => setTimeout(() => H('tick'), t));
          setTimeout(() => {
            r.classList.remove('run'); H('thud'); eg.style.opacity = 1;
            tween(r, 700, (_, t) => { eg.style.transform = `translate(${eOut(t) * 80}px,${-Math.abs(Math.sin(t * 9.42)) * 13 * (1 - t)}px) rotate(${eOut(t) * 540}deg)`; }, () => { eg.classList.add('open'); H('bubble'); pa.innerHTML = say[n++ % say.length]; setTimeout(() => { pa.classList.remove('hide'); H('confirm'); setTimeout(() => { busy = false; }, 300); }, 120); }, (t) => t);
          }, 880);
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
