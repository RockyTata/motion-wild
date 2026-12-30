/*! motion-wild v0.2.0 · claude-206-fireflies · Lights-Out Fireflies · MIT */
const ID = 'claude-206-fireflies@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-p{font-weight:400;transition:opacity .25s}
.wcm-o{transition:opacity .4s}`;
let uid = 0;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `boolean`. true while the lamp is on. Starts true. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const YEL = '#F0BE4F';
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
  const T = (el, x = 0, y = 0, r = 0, sx = 1, sy = sx) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const A = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const add = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.appendChild(g); return g; };
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  ((st) => {
      const id = 'wcm' + ++uid;
      const { s, q, drag, say } = sc(st, `<radialGradient id="${id}"><stop offset="0" stop-color="#F6F0A0"/><stop offset=".25" stop-color="#D9DE6B" stop-opacity=".75"/><stop offset="1" stop-color="#D9DE6B" stop-opacity="0"/></radialGradient><rect k="d" x="-160" width="480" height="116" fill="#10140F" opacity="0" class="wcm-o"/><g k="gr" stroke="#3E5238" stroke-width="2" fill="none" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => `<path d="M${i * 14 - 100} 116q${(i * 7) % 9 - 4}-10 ${(i * 5) % 11 - 5}-${14 + (i * 13) % 17}"/>`).join('')}</g><path k="c" d="M14 88L22 34H34L42 88z" fill="${YEL}" opacity=".28" class="wcm-o"/><path d="M28 38V96M18 98H38" stroke="var(--dim)" stroke-width="3.4" stroke-linecap="round"/><path d="M20 16H36L43 38H13z" fill="var(--red)"/><g k="f"></g>${tx(100, 50, 11, '点台灯', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
      const d = q('d'), c = q('c'), box = q('f'); let on = true, tx_ = null, idle = 0;
      const fs = Array.from({ length: 13 }, () => ({ el: add(box, `<circle r="9" fill="url(#${id})"/><circle r="1.5" fill="#FFFCE0"/>`), x: rnd(54, 150), y: rnd(14, 100), vx: 0, vy: 0, p: rnd(0, 6), o: 0 }));
      const lp = loop(s, (k, t) => {
        idle += k; const rest = clamp((230 - idle) / 60, 0, 1);
        for (const f of fs) { const a = Math.sin(t / 700 + f.p * 3) * 3 + f.p; f.vx += Math.cos(a) * .03 * k * rest; f.vy += Math.sin(a) * .03 * k * rest; if (tx_) { const dx = tx_[0] - f.x, dy = tx_[1] - f.y, r = Math.hypot(dx, dy) || 1, g = r > 15 ? .05 : -.05; f.vx += dx / r * g * k; f.vy += dy / r * g * k; } if (f.x < 6) f.vx += .05; if (f.x > 154) f.vx -= .05; if (f.y < 8) f.vy += .05; if (f.y > 106) f.vy -= .05; f.vx *= Math.pow(.965, k); f.vy *= Math.pow(.965, k); f.x += f.vx * k; f.y += f.vy * k; f.o += ((on ? 0 : .5 + .5 * Math.sin(t / 380 + f.p * 5) * rest + .5 * (1 - rest) * .6) - f.o) * .07 * k; T(f.el, f.x, f.y); f.el.style.opacity = f.o.toFixed(2); }
        if (tx_) idle = 0; if (idle > 290) return false;
      }); fs.forEach((f) => { f.el.style.opacity = 0; });
      const tk = gate(420);
      drag({ down(p) { idle = 0; if (p.x < 48 && p.y < 100 || on) { on = !on; emit(on); H('tap'); d.style.opacity = on ? 0 : 1; A(d, { opacity: 1 }); c.style.opacity = on ? '' : 0; say(on ? '点台灯' : '按住黑的地方'); A(q('tip'), { fill: on ? 'var(--dim)' : '#9DA68C' }); lp.go(); return false; } tx_ = [p.x, p.y]; say(''); H('bubble'); lp.go(); }, move(p) { tx_ = [clamp(p.x, 8, 152), clamp(p.y, 8, 108)]; tk('tick'); }, up() { tx_ = null; idle = 0; } });
      A(d, { opacity: 1 }); d.style.opacity = 0;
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
