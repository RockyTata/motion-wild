/*! motion-wild v0.2.0 · sulking-button · Sulking Button · MIT */
const ID = 'sulking-button@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}
.wc61-b{width:104px;height:66px;pointer-events:none;border-radius:20px;background:var(--acc);color:var(--bg);position:relative;transition:transform .42s cubic-bezier(.3,1.7,.5,1),border-radius .4s;transform-origin:50% 100%;margin-bottom:14px}
.wc61-b svg{position:absolute;left:50%;top:3px;width:64px;height:36px;margin-left:-32px;overflow:visible}
.wc61-b b{position:absolute;left:0;right:0;bottom:7px;text-align:center;font-size:12.5px;font-weight:800}
.wc61-d{position:absolute;width:5px;height:7px;border-radius:50% 50% 50% 50%/65% 65% 40% 40%;background:#FFF6EA;pointer-events:none;animation:wc61t .75s cubic-bezier(.5,0,1,.7) forwards}
@keyframes wc61t{to{transform:translate(var(--tx),56px);opacity:0}}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. Sulk level, 0 (happy) to 5. Tapping raises it, dragging soothes it. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, clearTimeout } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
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
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };
  (function (st) {
        const r = root(st, 61, `<div class="wc61-b"><svg viewBox="0 0 64 36"><g fill="none" stroke="var(--bg)" stroke-width="2.8" stroke-linecap="round"><path class="e1"/><path class="e2"/><path class="m"/></g></svg><b></b></div><div class="wc35-tip"></div>`, true);
        const $ = (q) => r.querySelector(q), b = $('.wc61-b'), sv = $('svg'), e1 = $('.e1'), e2 = $('.e2'), m = $('.m'), tx = $('.wc61-b b'), tip = $('.wc35-tip'); let n = 0, pet = 0, tm = 0; const W = ['点我', '轻一点', '有点疼', '还点呀', '真要哭了', '不理你了'], tk = every(14, 'tick');
        const draw = () => {
          emit(n); const q = n / 5, up = 5 - n * 2.6; if (n === 0) { e1.setAttribute('d', 'M17 17Q21 11 25 17'); e2.setAttribute('d', 'M39 17Q43 11 47 17'); } else { e1.setAttribute('d', `M17 ${14 + q * 4}L25 ${15 - q * 3}`); e2.setAttribute('d', `M47 ${14 + q * 4}L39 ${15 - q * 3}`); }
          m.setAttribute('d', `M25 ${26 + (n > 2 ? 2 : 0)}Q32 ${26 + up} 39 ${26 + (n > 2 ? 2 : 0)}`); sv.style.opacity = n === 5 ? 0 : 1; tx.textContent = W[n]; tip.textContent = n === 5 ? '左右摸摸它' : ''; tx.style.transform = n === 5 ? 'translateY(-16px) scaleX(-1)' : '';
          b.style.borderRadius = `${20 + n * 3}px ${20 + n * 3}px ${20 - n}px ${20 - n}px`; b.style.transform = `scale(${1 + q * .08},${1 - q * .2})` + (n === 5 ? ' scaleX(-1)' : '');
        };
        const poke = () => {
          H(n >= 3 ? 'reject' : 'tap'); if (n < 5) n++; draw(); const f = b.style.transform; b.style.transition = 'none'; b.style.transform = f + ' scale(1.16,.74)'; void b.offsetWidth; b.style.transition = ''; b.style.transform = f;
          if (n >= 3 && n < 5) for (let i = 0; i < n - 1; i++) setTimeout(() => { const d = document.createElement('i'), s = i % 2 ? 1 : -1; d.className = 'wc61-d'; d.style.cssText = `left:${r.clientWidth / 2 + s * 14 - 2}px;top:${r.clientHeight / 2 - 16}px;--tx:${s * rnd(4, 14)}px`; r.append(d); setTimeout(() => d.remove(), 780); H('tick'); }, i * 130);
        };
        drag(r, { down() { clearTimeout(tm); pet = 0; }, move(p) { pet += Math.abs(p.dx); tk(p.dx); if (n && pet > 46) { pet = 0; n--; H(n ? 'spring' : 'confirm'); draw(); } const x = clamp(p.tx, -26, 26); b.style.translate = x * .2 + 'px 0'; }, up(p) { b.style.translate = ''; if (Math.abs(p.tx) < 8 && Math.abs(p.ty) < 8 && pet < 20) { if (n === 5) H('reject'); else poke(); } } }); draw();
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
