/*! motion-wild v0.2.0 · mood-thermometer · Mood Thermometer · MIT */
const ID = 'mood-thermometer@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc39-g{display:flex;align-items:center;gap:20px;pointer-events:none}
.wc39-t{position:relative;width:14px;height:84px;border-radius:8px 8px 0 0;background:var(--card);box-shadow:inset 0 0 0 1.5px var(--line);margin-bottom:16px}
.wc39-t::after{content:"";position:absolute;left:50%;bottom:-16px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:var(--red)}
.wc39-m{position:absolute;left:4px;right:4px;bottom:0;height:100%;border-radius:4px 4px 0 0;background:var(--red);transform-origin:bottom}
.wc39-k{position:absolute;left:19px;top:4px;bottom:6px;width:6px;background:repeating-linear-gradient(to bottom,var(--dim)0 1px,transparent 1px 9px);opacity:.6}
.wc39-r{text-align:center;width:72px}
.wc39-r svg{display:block;width:62px;height:62px;margin:0 auto 5px;overflow:visible}
.wc39-r b{font-size:12.5px;font-weight:700;white-space:nowrap}
.wc39-w.hot .wc39-g{animation:wc39s .09s linear infinite}
@keyframes wc39s{0%{transform:translate(1px,-1px)}50%{transform:translate(-1.5px,1px)}100%{transform:translate(1px,1px)}}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. 0 to 1: mercury level. Starts at 0.5. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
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
        const r = root(st, 39, `<div class="wc39-g"><div class="wc39-t"><div class="wc39-m"></div><div class="wc39-k"></div></div><div class="wc39-r"><svg viewBox="0 0 60 60"><circle class="f" cx="30" cy="30" r="27" stroke="var(--line)" stroke-width="1.5"/><g fill="var(--fg)"><ellipse class="e" cx="21" cy="27" rx="2.7" ry="3.4"/><ellipse class="e" cx="39" cy="27" rx="2.7" ry="3.4"/></g><g stroke="var(--fg)" stroke-width="2.4" stroke-linecap="round" fill="none"><path class="b1"/><path class="b2"/><path class="m"/></g></svg><b></b></div></div>`, true);
        const $ = (q) => r.querySelector(q), m = $('.wc39-m'), f = $('.f'), b1 = $('.b1'), b2 = $('.b2'), mo = $('.m'), es = r.querySelectorAll('.e'), tx = $('.wc39-r b');
        const W = ['冻住了', '有点丧', '还不错', '上头了', '要炸了']; let v = .5, lv = 2, tk = 25, stop = null;
        const set = (n) => {
          v = clamp(n, 0, 1); emit(v); m.style.transform = `scaleY(${.06 + v * .9})`;
          const good = 1 - Math.abs(v - .5) * 3.4, hot = clamp((v - .6) / .4, 0, 1), cold = clamp((.35 - v) / .35, 0, 1);
          f.setAttribute('fill', v > .5 ? `color-mix(in srgb,var(--red) ${hot * 85}%,var(--card))` : `color-mix(in srgb,var(--dim) ${cold * 55}%,var(--card))`);
          const y = 40 + hot * 2; mo.setAttribute('d', `M${20 + hot * 2} ${y}Q30 ${y + good * 9} ${40 - hot * 2} ${y}`);
          b1.setAttribute('d', `M16 ${18 - cold * -1 - hot}L25 ${18 + hot * 6 - cold * 4}`); b2.setAttribute('d', `M44 ${18 + cold - hot}L35 ${18 + hot * 6 - cold * 4}`);
          es.forEach((e) => e.setAttribute('ry', 3.4 - cold * 2.3 - hot * .9));
          const l = v < .14 ? 0 : v < .36 ? 1 : v < .64 ? 2 : v < .9 ? 3 : 4; tx.textContent = W[l];
          if (l !== lv) { lv = l; H(l === 4 ? 'reject' : 'tap'); r.classList.toggle('hot', l === 4); }
          const k = Math.round(v * 18); if (k !== tk) { tk = k; H('tick'); }
        };
        let base; drag(r, { down() { stop && stop(); base = v; }, move(p) { set(base - p.ty / 84); if (v === 0 || v === 1) { base = v + p.ty / 84; } },
          up() { const a = v; stop = tween(r, 1100, (_, t) => set(.5 + (a - .5) * Math.exp(-4.6 * t) * Math.cos(t * 13)), () => { set(.5); H('spring'); }, (t) => t); } });
        set(.5);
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
