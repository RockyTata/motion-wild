/*! motion-wild v0.2.0 · claude-186-peephole · Doorbell Peephole · MIT */
const ID = 'claude-186-peephole@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}`;
let uid = 0;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const WOOD = '#B98554';
  const INK = '#2B1D15';
  const YEL = '#F0BE4F';
  const SKIN = '#F2C9A5';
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
  const A = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  ((st) => {
      const id = 'wcm' + ++uid;
      const face = (k) => ({
        cat: `<path d="M-19-14l3-17 13 9h6l13-9 3 17z" fill="${WOOD}"/><circle r="21" fill="${WOOD}"/><ellipse cx="-8" cy="-3" rx="4.5" ry="5.5" fill="#fff"/><ellipse cx="8" cy="-3" rx="4.5" ry="5.5" fill="#fff"/><circle cx="-7" cy="-3" r="2.6" fill="${INK}"/><circle cx="7" cy="-3" r="2.6" fill="${INK}"/><path d="M-4 8q2 3 4 0q2 3 4 0M-12 6l-14-2M12 6l14-2" stroke="${INK}" stroke-width="1.6" fill="none"/>`,
        food: `<path d="M-22 40q0-20 22-20t22 20z" fill="${YEL}"/><circle r="19" fill="${SKIN}"/><path d="M-20-4a20 20 0 0 1 40 0z" fill="${YEL}"/><path d="M-21-4H21" stroke="#B98A2C" stroke-width="4"/><circle cx="-7" cy="4" r="2" fill="${INK}"/><circle cx="7" cy="4" r="2" fill="${INK}"/><path d="M-5 10q5 4 10 0" stroke="${INK}" stroke-width="1.8" fill="none"/>`,
        mom: `<circle cy="-16" r="10" fill="${INK}"/><circle r="22" fill="${INK}"/><ellipse cy="3" rx="17" ry="18" fill="${SKIN}"/><path d="M-11-4l7 2M11-4l-7 2" stroke="${INK}" stroke-width="2"/><circle cx="-6" cy="2" r="2" fill="${INK}"/><circle cx="6" cy="2" r="2" fill="${INK}"/><path d="M-5 12q5-4 10 0" stroke="${INK}" stroke-width="2" fill="none"/>`, none: '',
      })[k];
      const { s, q, tap } = sc(st, `<clipPath id="${id}"><circle cx="58" cy="58" r="37"/></clipPath><circle cx="58" cy="58" r="45" fill="#8E8A95"/><circle cx="58" cy="58" r="40" fill="#5E5A66"/><g clip-path="url(#${id})"><rect x="18" y="18" width="80" height="80" fill="#E9D3AE"/><path d="M18 98L44 62H72L98 98M44 62V18M72 62V18" stroke="#BFA47A" stroke-width="2" fill="#D9BE94"/><g k="v"></g></g><path d="M34 38q9-11 22-11" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".6"/><rect x="116" y="36" width="32" height="44" rx="8" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/><circle k="b" cx="132" cy="58" r="10" fill="var(--red)"/>${tx(132, 92, 10, '叮咚', 'k="t" ' + DIM)}`);
      const v = q('v'), b = q('b'), t = q('t'), Q = [['food', '外卖到了'], ['cat', '喵？'], ['none', '没人…'], ['mom', '开门！']]; let n = 0, busy = false;
      tap(async () => {
        if (busy) return; busy = true; const [k, w] = Q[n++ % 4]; A(b, { r: 8 }); H('confirm'); t.textContent = '叮咚'; await wait(130); A(b, { r: 10 });
        if (v.innerHTML) await tw(s, 220, (x) => T(v, 58 - x * 60, 66)); v.innerHTML = face(k); T(v, 58, 58, 0, .01);
        for (const [a, c] of [[.2, .42], [.42, .72], [.72, 1.25]]) { await tw(s, 300, (x) => T(v, 58, 58 + (1 - Math.abs(x - .5) * 2) * -3 + c * 7, 0, lerp(a, c, x)), eIO); if (k !== 'none') H('tap'); await wait(110); }
        t.textContent = w; H(k === 'mom' ? 'thud' : k === 'none' ? 'reject' : 'spring'); busy = false;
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
