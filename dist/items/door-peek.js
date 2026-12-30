/*! motion-wild v0.2.0 · door-peek · Door Crack Peek · MIT */
const ID = 'door-peek@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc55-w{perspective:340px}
.wc55-r{position:absolute;left:50%;top:50%;width:60px;height:88px;margin:-50px 0 0-30px;background:#17100C;box-shadow:0 0 0 4px var(--card),0 0 0 5px var(--line);overflow:hidden;pointer-events:none}
.wc55-g{position:absolute;inset:0;background:radial-gradient(circle at 50% 20%,#FFD9A8,#D98A4C 60%,#8A4A25)}
.wc55-r svg{position:absolute;inset:0;width:100%;height:100%}
.wc55-d{position:absolute;left:50%;top:50%;width:60px;height:88px;margin:-50px 0 0-30px;background:var(--card-2);background:color-mix(in srgb,var(--fg) 20%,var(--card-2));transform-origin:0 50%;pointer-events:none;box-shadow:inset 0 0 0 1px var(--line)}
.wc55-d::before{content:"";position:absolute;left:9px;right:9px;top:9px;height:30px;box-shadow:inset 0 0 0 1px var(--dim),0 40px 0 0 transparent;opacity:.5}
.wc55-d::after{content:"";position:absolute;right:6px;top:46px;width:6px;height:6px;border-radius:50%;background:var(--acc)}
.wc55-l{position:absolute;left:50%;top:calc(50% + 38px);width:150px;height:24px;margin-left:-75px;background:linear-gradient(var(--acc),transparent);clip-path:polygon(30%0,70%0,96% 100%,10% 100%);transform-origin:50%0;pointer-events:none}
.wc55-m{position:absolute;right:8px;top:8px;font:700 11px/1.35"Songti SC","Noto Serif SC","Source Han Serif SC",serif;color:var(--dim);writing-mode:vertical-rl;letter-spacing:1px;pointer-events:none}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. Door angle in degrees, 0 (shut) to 98. Starts at 16. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };
  (function (st) {
        const r = root(st, 55, `<div class="wc55-l"></div><div class="wc55-r"><div class="wc55-g"></div><svg viewBox="0 0 60 88"><path d="M16 88C13 66 17 58 21 54C17 47 17 38 18 31L25 38Q30 36.500 35 38L42 31C43 38 43 47 39 54C43 58 47 66 44 88Z" fill="#1D130E"/><path d="M44 84Q57 80 52 64" stroke="#1D130E" stroke-width="5" stroke-linecap="round" fill="none"/><g class="ey" fill="#FFE3B5"><ellipse cx="25" cy="45" rx="3.2" ry="3.8"/><ellipse cx="35" cy="45" rx="3.2" ry="3.8"/></g><g class="pu" fill="#1D130E"><ellipse cx="25" cy="45" rx="1.1" ry="2.8"/><ellipse cx="35" cy="45" rx="1.1" ry="2.8"/></g></svg></div><div class="wc55-d"></div><div class="wc55-m">慢点推</div>`, true);
        const $ = (q) => r.querySelector(q), L = $('.wc55-l'), G = $('.wc55-g'), Dd = $('.wc55-d'), M = $('.wc55-m'), ey = $('.ey'), pu = $('.pu'); let a = 16, lock = false, seen = false, fast = 0; ey.style.transformOrigin = pu.style.transformOrigin = '30px 45px'; const tk = every(9, 'tick');
        const draw = () => { emit(Math.round(a)); const q = clamp(a / 95, 0, 1); Dd.style.transform = `rotateY(${-a}deg)`; Dd.style.filter = `brightness(${1 - q * .35})`; G.style.opacity = q * q; L.style.opacity = q * .75; L.style.transform = `scale(${.25 + q * .75},${.5 + q * .5})`; pu.setAttribute('transform', `translate(${(1 - q) * 1.6} 0)`); };
        const to = (n, ms, fn, e = eOut) => { const f = a; tween(r, ms, (t) => { a = lerp(f, n, t); draw(); }, fn, e); };
        const blink = (v) => { ey.style.transform = pu.style.transform = `scaleY(${v})`; };
        const slam = () => { lock = true; M.textContent = '被发现了'; blink(.1); to(0, 130, () => { H('thud'); tween(r, 340, (_, t) => { const q = Math.exp(-5 * t) * Math.sin(t * 30) * 2.4; Dd.style.translate = q + 'px 0'; }, () => { Dd.style.translate = ''; setTimeout(() => { blink(1); H('tick'); to(16, 500, () => { M.textContent = '慢点推'; lock = seen = false; }); }, 550); }, (t) => t); }, (t) => t * t); };
        let base; drag(r, { down() { if (lock) return false; base = a; fast = 0; }, move(p) {
          if (lock) return; const n = clamp(base - p.tx * 1.05, 4, 98), sp = Math.abs(p.dx) / p.dt; fast = fast * .7 + sp * .3; tk(n - a); a = n; draw();
          if (fast > .75 && !seen && p.tx < 0) return slam();
          if (a > 80 && !seen) { seen = true; H('confirm'); M.textContent = '是只猫'; blink(.35); setTimeout(() => blink(1), 180); }
        }, up() { if (lock) return; lock = true; H('spring'); setTimeout(() => to(16, 700, () => { lock = seen = false; M.textContent = '慢点推'; H('tap'); }, eIO), seen ? 900 : 60); } });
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
