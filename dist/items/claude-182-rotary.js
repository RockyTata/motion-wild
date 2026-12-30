/*! motion-wild v0.2.0 · claude-182-rotary · Rotary Dial · MIT */
const ID = 'claude-182-rotary@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-f{font-family:"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wcm-m{font-family:ui-monospace,Menlo,monospace}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `string`. Digits dialled, up to three, then back to an empty string. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const lin = (t) => t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const CREAM = '#F7E9D2';
  const INK = '#2B1D15';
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
  const every = (px, kind = 'tick') => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); return true; } }; };
  ((st) => {
      const ang = (i) => -50 - 30 * i, X = 56, Y = 58;
      const pt = (a, r) => [Math.cos(a / 57.296) * r, Math.sin(a / 57.296) * r];
      const { s, q, drag } = sc(st, `<circle cx="${X}" cy="${Y}" r="52" fill="var(--red)"/><circle cx="${X}" cy="${Y}" r="48" fill="${CREAM}"/>${Array.from({ length: 10 }, (_, i) => { const [x, y] = pt(ang(i), 37); return tx(X + x, Y + y, 11, (i + 1) % 10, `class="wcm-m" fill="${INK}"`); }).join('')}<g k="d"><path fill-rule="evenodd" d="M-48 0a48 48 0 1 0 96 0a48 48 0 1 0-96 0z${Array.from({ length: 10 }, (_, i) => { const [x, y] = pt(ang(i), 37); return `M${x - 8.6} ${y}a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0-17.2 0z`; }).join('')}" fill="${INK}" opacity=".82"/><circle r="19" fill="${CREAM}"/>${tx(0, 0, 9, '拨我', `class="wcm-f" fill="${INK}"`)}</g><path d="M${X + 29} ${Y + 5}L${X + 52} ${Y + 9}" stroke="#A9A5B0" stroke-width="4" stroke-linecap="round"/>${tx(133, 30, 10, '拨 3 位', 'k="t" ' + DIM)}${tx(133, 58, 22, '___', 'k="n" class="wcm-m"')}`, 'none');
      const d = q('d'), n = q('n'), t = q('t'); let r = 0, i = -1, max = 0, pa = 0, num = '', busy = false; const tk = every(15);
      const A0 = (p) => Math.atan2(p.y - Y, p.x - X) * 57.296; T(d, X, Y);
      drag({
        down(p) { if (busy) return false; const a = A0(p), rr = Math.hypot(p.x - X, p.y - Y); if (rr < 20 || rr > 56) return false; let b = 99; for (let k = 0; k < 10; k++) { const g = Math.abs(((a - ang(k)) % 360 + 540) % 360 - 180); if (g < b) { b = g; i = k; } } if (b > 16) return false; max = 60 + 30 * i; pa = a; r = 0; H('tap'); },
        move(p) { const a = A0(p), g = ((a - pa) % 360 + 540) % 360 - 180; pa = a; const o = r; r = clamp(r + g, 0, max); tk(r - o); if (r === max && o < max) H('thud'); T(d, X, Y, r); },
        async up() {
          busy = true; const r0 = r, ok = r0 > max - 14; const g = every(15);
          await tw(s, 120 + r0 * 2.6, (v) => { const x = r0 * (1 - v); g(r - x); r = x; T(d, X, Y, r); }, lin);
          if (ok) { num += (i + 1) % 10; n.textContent = num.padEnd(3, '_'); emit(num); H('confirm'); t.textContent = '嘟'; if (num.length === 3) { t.textContent = num === '520' ? '我也是' : '接通中'; await wait(1100); t.textContent = num === '520' ? '在呢' : '对方已挂'; H(num === '520' ? 'heartbeat' : 'reject'); await wait(900); num = ''; n.textContent = '___'; emit(num); t.textContent = '再拨'; } } else if (r0 > 8) t.textContent = '要转到底';
          busy = false;
        },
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
