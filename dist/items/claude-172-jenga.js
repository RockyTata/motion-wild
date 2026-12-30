/*! motion-wild v0.2.0 · claude-172-jenga · Jenga Tower · MIT */
const ID = 'claude-172-jenga@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-m{font-family:ui-monospace,Menlo,monospace}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. Blocks pulled out. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.random() * a.length | 0];
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const lin = (t) => t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const WOOD = '#B98554';
  const WOODD = '#8A5A34';
  const NS = 'http://www.w3.org/2000/svg';
  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
  const DIM = 'fill="var(--dim)"';
  const sc = (st, html, touch = 'manipulation') => {
      if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
      st.innerHTML = `<svg class="wcm-s" viewBox="0 0 160 116" fill="var(--fg)" style="touch-action:${touch}"><rect x="-160" width="480" height="116" fill="transparent"/>${html}</svg>`;
      const s = st.firstElementChild;
      const at = (e) => {
        const r = s.getBoundingClientRect(), k = Math.min(r.width / 160, r.height / 116) || 1;
        return [(e.clientX - r.left - (r.width - 160 * k) / 2) / k, (e.clientY - r.top - (r.height - 116 * k) / 2) / k];
      };
      const q = (k) => s.querySelector(`[k="${k}"]`);
      return {
        s, q, qa: (k) => [...s.querySelectorAll(`[k="${k}"]`)],
        say: (str) => { const t = q('tip'); if (t) { t.textContent = str; t.style.opacity = str ? 1 : 0; } },
        tap: (fn) => s.addEventListener('click', (e) => { const [x, y] = at(e); fn(x, y); }),
        drag: ({ down, move, up }) => {
          let on = false, p;
          s.addEventListener('pointerdown', (e) => {
            if (on) return;
            const [x, y] = at(e);
            p = { x, y, sx: x, sy: y, dx: 0, dy: 0, tx: 0, ty: 0, vx: 0, vy: 0, t: e.timeStamp, far: 0 };
            if (down && down(p) === false) return;
            on = true; try { s.setPointerCapture(e.pointerId); } catch {}
          });
          s.addEventListener('pointermove', (e) => {
            if (!on) return;
            const [x, y] = at(e), dt = Math.max(4, e.timeStamp - p.t);
            p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y; p.tx = x - p.sx; p.ty = y - p.sy; p.t = e.timeStamp;
            p.vx = lerp(p.vx, p.dx / dt * 16, .6); p.vy = lerp(p.vy, p.dy / dt * 16, .6); p.far = Math.max(p.far, Math.hypot(p.tx, p.ty));
            move && move(p);
          });
          const end = () => { if (on) { on = false; up && up(p); } };
          s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
        },
      };
    };
  const loop = (el, step) => {
      let id = 0, last = 0;
      const f = (t) => { const k = clamp((t - last) / 16.67, .3, 2.5); last = t; id = 0; if (el.isConnected && step(k, t) !== false && !id) id = requestAnimationFrame(f); };
      return { go() { if (!id) { last = performance.now(); id = requestAnimationFrame(f); } }, stop() { cancelAnimationFrame(id); id = 0; }, on: () => !!id };
    };
  const tw = (el, ms, fn, ease = eOut) => new Promise((ok) => {
      const t0 = performance.now();
      loop(el, () => { const t = Math.min(1, (performance.now() - t0) / ms); fn(ease(t), t); if (t >= 1) { ok(); return false; } }).go();
    });
  const T = (el, x = 0, y = 0, r = 0, sx = 1, sy = sx) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const add = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.appendChild(g); return g; };
  const tumble = (s, it, floor, ms = 1100) => new Promise((ok) => {
      let t = 0, hit = 0;
      loop(s, (k) => {
        t += k * 16.67;
        for (const p of it) {
          p.vy += .32 * k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.w * k;
          if (p.y > floor) { p.y = floor; if (p.vy > 1.6 && t - hit > 90) { hit = t; H('tick'); } p.vy *= -.34; p.vx *= .7; p.w *= .5; }
          T(p.el, p.x, p.y, p.r);
        }
        if (t > ms) { ok(); return false; }
      }).go();
    });
  ((st) => {
      const { s, q, tap } = sc(st, `<path d="M-80 104H240" stroke="var(--line)" stroke-width="2"/><g k="g"></g>${tx(24, 48, 24, '0', 'k="n" class="wcm-m"')}${tx(24, 67, 9, '抽走', DIM)}${tx(136, 58, 10, '点一块', 'k="t" ' + DIM)}`);
      const g = q('g'), nn = q('n'), t = q('t'); let R, n, busy;
      const reset = () => {
        n = 0; busy = false; emit(0); nn.textContent = 0; g.innerHTML = '';
        R = Array.from({ length: 7 }, (_, r) => [0, 1, 2].map((c) => { const el = add(g, `<rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="${[WOOD, '#C99763', '#AD7A4B'][(r + c * 2) % 3]}" stroke="${WOODD}" stroke-width=".8"/><path d="M-5-1.5h9M-4 2h6" stroke="${WOODD}" stroke-width=".8" opacity=".5"/>`); const o = { el, x: 61 + c * 19, y: 97 - r * 12.6 }; T(el, o.x, o.y); return o; }));
      };
      reset();
      tap(async (x, y) => {
        if (busy) return;
        const r = clamp(Math.round((97 - y) / 12.6), 0, 6), c = clamp(Math.round((x - 61) / 19), 0, 2), o = R[r][c];
        if (!o || o.out || Math.abs(x - 80) > 36) return;
        if (r === 6) { t.textContent = '顶层不行'; H('reject'); return; }
        busy = true; o.out = true; H('zip'); nn.textContent = ++n; emit(n);
        const dir = c === 0 ? -1 : c === 2 ? 1 : pick([-1, 1]);
        await tw(s, 260, (v) => { T(o.el, o.x + dir * v * 56, o.y); o.el.style.opacity = 1 - v; });
        const left = R[r].map((b, i) => !b.out && i).filter((i) => i !== false);
        const bad = !left.length || (left.length === 1 && left[0] !== 1);
        const lean = bad ? (left[0] === 0 ? 1 : -1) : 0;
        const ups = R.slice(r + 1).flat().filter((b) => !b.out);
        await tw(s, 320, (v, k) => ups.forEach((b) => T(b.el, b.x + Math.sin(k * 15) * (1 - k) * 2 + lean * v * (97 - b.y - r * 12.6) * .12, b.y, lean * v * 5)), lin);
        if (bad) {
          H('shatter'); t.textContent = n > 5 ? '厉害了' : '垮了';
          await tumble(s, ups.map((b) => ({ ...b, vx: lean * rnd(.4, 2.6), vy: rnd(-1.5, .5), r: lean * 5, w: rnd(-9, 9) })), 97);
          await wait(500); reset(); t.textContent = '再来';
        } else { t.textContent = ['稳', '呼', '别抖', '小心'][n % 4]; H('tick'); busy = false; }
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
