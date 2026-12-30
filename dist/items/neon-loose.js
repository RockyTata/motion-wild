/*! motion-wild v0.2.0 · neon-loose · Flickering Neon Sign · MIT */
const ID = 'neon-loose@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc66-b{position:relative;padding:15px 13px 15px;border-radius:10px;background:#1A1310;display:flex;gap:4px;pointer-events:none;box-shadow:inset 0 0 0 1px rgba(255,220,190,.16),0 6px 16px rgba(0,0,0,.25);transform-origin:50% -30px}
.wc66-b::before,.wc66-b::after{content:"";position:absolute;bottom:100%;width:1.5px;height:40px;background:var(--dim)}
.wc66-b::before{left:18px}
.wc66-b::after{right:18px}
.wc66-b.hit{animation:wc66h .5s cubic-bezier(.2,.8,.4,1)}
@keyframes wc66h{20%{transform:rotate(5deg)}45%{transform:rotate(-3.5deg)}70%{transform:rotate(1.5deg)}}
.wc66-b i{font:600 35px/1.1"PingFang SC","Noto Sans SC",sans-serif;color:transparent;-webkit-text-stroke:1.2px #5C4A3E}
.wc66-b i.on{-webkit-text-stroke:1.2px #FFE9D2;text-shadow:0 0 5px #F39A55,0 0 16px #E0702E}
.wc66-b i:first-child.on{-webkit-text-stroke-color:#FFD8D0;text-shadow:0 0 5px #EF5B48,0 0 16px #C93223}
.wc66-k{position:absolute;left:44px;bottom:9px;width:14px;height:14px;opacity:0;overflow:visible}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `boolean`. true while the tube is lit. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const root = (st, n, html, noTouch) => {
      if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
      st.innerHTML = `<div class="wc35-f ${noTouch ? 'wc35-n' : ''} wc${n}-w">${html}</div>`;
      return st.firstElementChild;
    };
  (function (st) {
        const r = root(st, 66, `<div class="wc66-b"><i class="on">不</i><i class="on">开</i><i class="on">心</i><svg class="wc66-k" viewBox="-7 -7 14 14" stroke="#FFE9D2" stroke-width="1.5" stroke-linecap="round"><path d="M0 -3V-9M3 -1L8 -4M-3 -1L-8 -4M2 2L5 7M-2 2L-5 7"/></svg></div>`), b = r.firstElementChild, [no, k1, k2, sp] = b.children; let lit = true, busy = false;
        r.addEventListener('click', () => {
          if (busy) return; busy = true; H('thud'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); lit = !lit; emit(lit); const end = lit;
          const seq = [[0, 40], [1, 70], [0, 50], [1, 130], [0, 90], [1, 40], [0, 240], [1, 60], [0, 60], [end ? 1 : 0, 0]]; let i = 0;
          const f = () => { const [o, d] = seq[i]; no.className = o ? 'on' : ''; sp.style.opacity = o ? 0 : 1; if (i === 1) { k2.className = ''; } if (i === 3) { k2.className = 'on'; k1.className = ''; } if (i === 4) k1.className = 'on'; if (!o) H('tick'); if (++i < seq.length) setTimeout(f, d); else { sp.style.opacity = 0; busy = false; H(end ? 'reject' : 'confirm'); } }; setTimeout(f, 90);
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
