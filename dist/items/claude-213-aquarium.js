/*! motion-wild v0.2.0 · claude-213-aquarium · Desk Fishbowl · MIT */
const ID = 'claude-213-aquarium@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-p{font-weight:400;transition:opacity .25s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const CREAM = '#F7E9D2';
  const INK = '#2B1D15';
  const YEL = '#F0BE4F';
  const GRN = '#7DA870';
  const NS = 'http://www.w3.org/2000/svg';
  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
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
  ((st) => {
      const FC = ['var(--red)', YEL, '#E58B4A', CREAM, 'var(--red)'];
      const { s, q, drag, say } = sc(st, `<rect x="-160" width="480" height="116" fill="#1E3B40"/><path d="M-160 12H320" stroke="#A8D0CC" stroke-width="2" opacity=".7"/><rect x="-160" width="480" height="12" fill="#2F5558"/><path d="M-160 104Q-40 96 80 103T320 100V116H-160z" fill="#C9A66B"/><g stroke="${GRN}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M22 104q-8-14 0-26t-2-20M32 104q6-10 0-22M138 103q8-14 0-24t2-16"/></g><path d="M52 40L78 104M70 12L112 104" stroke="#fff" stroke-width="12" opacity=".045"/><g k="p"></g><g k="f"></g><g k="r"></g>${tx(80, 58, 10, '点上面撒食，点下面敲玻璃', 'k="tip" class="wcm-p" fill="#CFE3DF"')}`, 'manipulation');
      const fb = q('f'), pb = q('p'); let P = [], idle = 0, ate = 0;
      const fs = FC.map((c, i) => ({ el: add(fb, `<path k="t" d="M-8 0L-17-6V6z" fill="${c}"/><ellipse rx="10" ry="6" fill="${c}"/><path d="M-1-5.5q-3-5-7-4l2 5z" fill="${c}"/><circle cx="5.5" cy="-1.5" r="1.4" fill="${INK}"/>`), x: 30 + i * 25, y: 40 + (i * 29) % 48, vx: i % 2 ? .3 : -.3, vy: 0, d: i % 2 ? 1 : -1, z: .8 + (i % 3) * .14, p: i * 2 }));
      const put = (f, t) => { f.d += ((f.vx > 0 ? 1 : -1) - f.d) * .2; T(f.el, f.x, f.y, clamp(f.vy * 14, -24, 24) * Math.sign(f.d), f.z * (Math.abs(f.d) < .1 ? .1 : f.d), f.z); T(f.el.firstChild, 0, 0, Math.sin(t / 70 + f.p) * Math.min(14, 40 * Math.abs(f.vx))); }; fs.forEach((f) => { put(f, 0); });
      const lp = loop(s, (k, t) => {
        idle += k; P = P.filter((p) => { p.y += .32 * k; p.x += Math.sin(t / 200 + p.s) * .15 * k; T(p.el, p.x, p.y); for (const f of fs) if (Math.hypot(f.x + f.d * 9 - p.x, f.y - p.y) < 6) { p.el.remove(); ate++; H('bubble'); f.z = Math.min(1.25, f.z + .015); if (ate % 12 === 0) say('别喂了，要撑了'); return false; } if (p.y > 101) { p.el.remove(); return false; } return true; });
        if (P.length) idle = 0; const rest = clamp((200 - idle) / 60, 0, 1);
        for (const f of fs) { let g = null, b = 1e9; for (const p of P) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < b) { b = d; g = p; } } if (g) { f.vx += (g.x - f.x) / b * .055 * k; f.vy += (g.y - f.y) / b * .055 * k; } else { f.vx += Math.sign(f.vx || 1) * .008 * k * rest; f.vy += (Math.sin(t / 900 + f.p) * .006) * k * rest; } for (const h of fs) if (h !== f) { const dx = f.x - h.x, dy = f.y - h.y, d = Math.hypot(dx, dy) || 1; if (d < 15) { f.vx += dx / d * .03 * k; f.vy += dy / d * .03 * k; } } if (f.x < 16) f.vx += .07 * k; if (f.x > 144) f.vx -= .07 * k; if (f.y < 24) f.vy += .05 * k; if (f.y > 94) f.vy -= .05 * k; f.vx *= Math.pow(.97, k); f.vy *= Math.pow(.95, k); f.x += f.vx * k; f.y += f.vy * k; put(f, t); }
        if (idle > 260) return false;
      });
      drag({ down(p) { idle = 0; say(''); if (p.y < 38) { for (let i = 0; i < 4; i++) P.push({ el: add(pb, `<circle r="1.9" fill="#D9935A"/>`), x: clamp(p.x + rnd(-13, 13), 10, 150), y: rnd(10, 15), s: rnd(0, 6) }); H('tick'); } else { H('thud'); for (const f of fs) { const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, q_ = clamp(150 / (d + 12), 1, 5); f.vx += dx / d * q_; f.vy += dy / d * q_ * .7; } const r = add(q('r'), '<circle r="6" fill="none" stroke="#fff" stroke-width="1.5"/>'); tw(s, 380, (v) => { T(r, p.x, p.y, 0, 1 + v * 3); r.style.opacity = 1 - v; }).then(() => r.remove()); } lp.go(); } });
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
