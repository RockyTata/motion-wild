/*! motion-wild v0.2.0 · claude-187-drawer · Keepsake Drawer · MIT */
const ID = 'claude-187-drawer@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}`;
let uid = 0;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. 0 to 1: how far the drawer is open. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const WOOD = '#B98554';
  const WOODD = '#8A5A34';
  const CREAM = '#F7E9D2';
  const INK = '#2B1D15';
  const YEL = '#F0BE4F';
  const GRN = '#7DA870';
  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
  const ln = (d, c = 'var(--fg)', w = 2, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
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
  const A = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const every = (px, kind = 'tick') => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); return true; } }; };
  ((st) => {
      const id = 'wcm' + ++uid;
      const key = ln('M-9 0H9M4 0v5M8 0v4', YEL, 2.4) + `<circle cx="-11" r="4.5" fill="none" stroke="${YEL}" stroke-width="2.4"/>`;
      const pho = `<rect x="-12" y="-10" width="24" height="21" fill="${CREAM}"/><rect x="-10" y="-8" width="20" height="13" fill="${GRN}"/><circle cx="4" cy="-4" r="2.4" fill="${YEL}"/>`;
      const tap3 = `<rect x="-14" y="-9" width="28" height="18" rx="2" fill="var(--red)"/><rect x="-10" y="-6" width="20" height="8" fill="${CREAM}"/><circle cx="-5" cy="-2" r="2.4" fill="${INK}"/><circle cx="5" cy="-2" r="2.4" fill="${INK}"/>`;
      const btn = `<circle r="7" fill="var(--acc)"/><circle cx="-2" cy="-2" r="1.2" fill="${INK}"/><circle cx="2" cy="-2" r="1.2" fill="${INK}"/><circle cx="-2" cy="2" r="1.2" fill="${INK}"/><circle cx="2" cy="2" r="1.2" fill="${INK}"/>`;
      const let_ = `<rect x="-14" y="-9" width="28" height="18" fill="${CREAM}" stroke="#C9B490"/><path d="M-14-9L0 2L14-9" fill="none" stroke="#C9B490"/><circle cy="2" r="3" fill="var(--red)"/>`;
      const SET = [[key, pho, btn], [tap3, let_, key], [pho, let_, tap3]], WD = ['老家钥匙和一张合照', '没寄出去的信', '那年夏天录的歌'];
      const { s, q, drag } = sc(st, `<clipPath id="${id}"><rect k="cl" x="24" y="24" width="112" height="0"/></clipPath><rect x="16" y="6" width="128" height="104" rx="4" fill="${WOODD}"/><rect x="22" y="22" width="116" height="82" fill="#3A2414"/><g clip-path="url(#${id})"><rect x="26" y="24" width="108" height="80" fill="#6B4527"/><g k="i"></g></g><g k="f"><rect x="21" y="0" width="118" height="34" rx="3" fill="${WOOD}" stroke="#6B4527" stroke-width="1.5"/><path d="M30 8h70M36 27h84" stroke="${WOODD}" stroke-width="1" opacity=".5"/><rect x="66" y="13" width="28" height="8" rx="4" fill="${YEL}"/></g>${tx(80, 14, 9.5, '拉开看看', `k="t" fill="${CREAM}"`)}`, 'none');
      const f = q('f'), cl = q('cl'), it = q('i'), t = q('t'); let o = 0, n = 0, full = false; const tk = every(8);
      const fill = () => { it.innerHTML = SET[n % 3].map((h) => `<g>${h}</g>`).join(''); }; fill();
      const put = () => { T(f, 0, 24 + o); emit(o / 46); A(cl, { height: o }); [...it.children].forEach((g, i) => T(g, 47 + i * 33, 10 + o * .72 - (i % 2) * 4, [-14, 8, 20][i] + o * .15)); }; put();
      drag({ down() { H('tap'); p0 = o; }, move(p) { o = clamp(p0 + p.ty, 0, 46); tk(p.dy); if (o > 43 && !full) { full = true; H('thud'); t.textContent = WD[n % 3]; } put(); }, up() { const a = o, b = o > 22 ? 46 : 0; tw(s, 220, (v) => { o = lerp(a, b, v); put(); }).then(() => { if (b) { if (!full) { full = true; H('thud'); t.textContent = WD[n % 3]; } } else { if (full) { n++; fill(); put(); } full = false; H('tap'); t.textContent = '拉开看看'; } }); } });
      let p0 = 0;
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
