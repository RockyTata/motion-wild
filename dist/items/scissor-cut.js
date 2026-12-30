/*! motion-wild v0.2.0 · scissor-cut · Paper Scissor Snip · MIT */
const ID = 'scissor-cut@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc40-p{position:relative;width:126px;height:84px;pointer-events:none;transition:opacity .25s,transform .4s cubic-bezier(.3,1.4,.5,1)}
.wc40-h{position:absolute;left:0;right:0;height:42px;background:var(--card);display:flex;align-items:center;justify-content:center;font:700 14px/1"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wc40-a{top:0;border-radius:8px 8px 0 0;box-shadow:inset 0 0 0 1px var(--line)}
.wc40-b{bottom:0;border-radius:0 0 8px 8px;background:var(--acc-bg);background-color:color-mix(in srgb,var(--acc) 22%,var(--card));transform-origin:100%0}
.wc40-b.fall{transition:transform .75s cubic-bezier(.5,0,.9,.6),opacity .75s}
.wc40-d{position:absolute;left:0;right:0;top:41px;border-top:2px dashed var(--dim);opacity:.7}
.wc40-s{position:absolute;left:0;top:42px;width:0;height:0}
.wc40-s svg{position:absolute;left:-36px;top:-16px;width:44px;height:32px;overflow:visible}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. 0 to 1: how far the cut has gone. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };
  (function (st) {
        const blade = (c) => `<g class="${c}"><path d="M0 0L30 -3.2Q33 -1 30 0Z" fill="var(--fg)" transform="translate(14 16)"/><path d="M14 16L4 20" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/><circle cx="-1" cy="22" r="5.5" fill="none" stroke="var(--red)" stroke-width="3.6"/></g>`;
        const r = root(st, 40, `<div class="wc40-p"><div class="wc40-h wc40-a">今天</div><div class="wc40-h wc40-b">没做完的事</div><div class="wc40-d"></div><div class="wc40-s"><svg viewBox="0 0 44 32"><g class="u">${blade('')}</g><g class="d"><g transform="matrix(1 0 0 -1 0 32)">${blade('')}</g></g><circle cx="14" cy="16" r="1.8" fill="var(--card)"/></svg></div></div>`, true);
        const $ = (q) => r.querySelector(q), P = $('.wc40-p'), B = $('.wc40-b'), S = $('.wc40-s'), L = $('.wc40-d'), u = $('.u'), d = $('.d'), W = 126;
        let x = 26, base = 0, lock = false; const snip = every(15, 'tick');
        const draw = () => {
          emit(clamp((x - 26) / 100, 0, 1)); const a = 4 + 17 * Math.abs(Math.cos(x / 15 * Math.PI / 1)); S.style.transform = `translateX(${x}px)`;
          u.setAttribute('transform', `rotate(${-a} 14 16)`); d.setAttribute('transform', `rotate(${a} 14 16)`);
          L.style.clipPath = `inset(-2px 0 -2px ${x}px)`; B.style.transform = `rotate(${-x / W * 5}deg)`;
        };
        const reset = () => { P.style.transition = 'none'; P.style.opacity = 0; P.style.transform = 'translateY(-16px)'; B.classList.remove('fall'); B.style.opacity = 1; S.style.opacity = 1; x = 26; draw(); void P.offsetWidth; P.style.transition = ''; P.style.opacity = 1; P.style.transform = ''; lock = false; };
        drag(r, { down() { if (lock) return false; base = x; }, move(p) {
          if (lock) return; const n = clamp(base + p.tx, x, W + 6); if (n > x) { snip(n - x); x = n; draw(); }
          if (x >= W) { lock = true; H('zip'); S.style.opacity = 0; B.classList.add('fall'); B.style.transform = 'translateY(96px) rotate(-26deg)'; B.style.opacity = .2; setTimeout(() => H('thud'), 620); setTimeout(reset, 1500); }
        }, up() {} });
        draw();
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
