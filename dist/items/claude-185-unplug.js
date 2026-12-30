/*! motion-wild v0.2.0 · claude-185-unplug · Unplug & Clock Out · MIT */
const ID = 'claude-185-unplug@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-f{font-family:"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wcm-p{font-weight:400;transition:opacity .25s}
.wcm-o{transition:opacity .4s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `boolean`. true while plugged in. Starts true. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.random() * a.length | 0];
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
  const CREAM = '#F7E9D2';
  const YEL = '#F0BE4F';
  const NS = 'http://www.w3.org/2000/svg';
  const tx = (x, y, z, str, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${str}</text>`;
  const tip = (str, y = 108) => tx(80, y, 10, str, 'k="tip" class="wcm-p" fill="var(--dim)"');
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
  const add = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.appendChild(g); return g; };
  const burst = (s, x, y, n, { c = 'var(--acc)', v = 2.4, g = .12, r = 2, up = 0, life = 38, html } = {}) => {
      const box = add(s, ''), ps = Array.from({ length: n }, (_, i) => {
        const a = rnd(0, 6.28), q = rnd(.35, 1) * v;
        return { el: add(box, html ? (typeof html === 'function' ? html(i) : html) : `<circle r="${rnd(.5, 1) * r}" fill="${Array.isArray(c) ? pick(c) : c}"/>`), x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, r: rnd(0, 360), w: rnd(-9, 9) };
      });
      box.style.pointerEvents = 'none'; let t = 0;
      loop(s, (k) => { t += k; for (const p of ps) { p.vy += g * k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.w * k; T(p.el, p.x, p.y, p.r); } box.style.opacity = clamp((life - t) / 14, 0, 1); if (t > life) { box.remove(); return false; } }).go();
    };
  ((st) => {
      const { s, q, drag, say } = sc(st, `<rect x="10" y="18" width="66" height="46" rx="5" fill="var(--fg)"/><rect k="sc" x="14" y="22" width="58" height="38" rx="2" fill="var(--acc)" class="wcm-o"/>${tx(43, 41, 14, '加班中', 'k="w" class="wcm-f" fill="var(--bg)"')}<path d="M43 64v11M29 77h28" stroke="var(--fg)" stroke-width="4" stroke-linecap="round"/><path k="l" fill="none" stroke="var(--dim)" stroke-width="3.4" stroke-linecap="round"/><rect x="133" y="38" width="20" height="38" rx="4" fill="var(--card)" stroke="var(--dim)" stroke-width="1.6"/><path d="M139 51v5M139 60v5" stroke="var(--dim)" stroke-width="3"/><g k="p"><path d="M9-5h9M9 5h9" stroke="#A9A5B0" stroke-width="3"/><rect x="-12" y="-10" width="21" height="20" rx="5" fill="var(--red)"/><path d="M-6-4v8M-1-4v8" stroke="#fff" stroke-width="1.6" opacity=".5"/></g>${tip('拽住插头往左拔', 106)}`, 'none');
      const p = q('p'), l = q('l'), w = q('w'), scn = q('sc'); let on = true, x = 123, y = 57;
      const put = () => { T(p, x, y, on ? 0 : clamp((y - 57) * .5, -30, 30)); A(l, { d: `M43 77C50 ${108 - (123 - x) * .05} ${x - 40} ${y + 34} ${x - 12} ${y}` }); }; put();
      const flip = (v) => { on = v; emit(v); A(scn, { fill: v ? 'var(--acc)' : '#141216' }); w.textContent = v ? '加班中' : '下班了'; A(w, { fill: v ? 'var(--bg)' : CREAM }); say(v ? '唉，又开机了' : '谁也别找我'); H(v ? 'reject' : 'confirm'); burst(s, 131, 57, 8, { c: YEL, v: 2.6, r: 1.6, g: .05, life: 18 }); };
      drag({ down(e) { if (Math.hypot(e.x - x, e.y - y) > 32) return false; H('tick'); }, move(e) {
        if (on) { x = 123 + clamp(e.tx, -60, 0) * .16; y = 57; if (e.tx < -34) { flip(false); e.sx = e.x - (x - 123); e.sy = e.y; } }
        else { x = clamp(e.x, 58, 123); y = clamp(e.y, 24, 92); if (x > 112 && Math.abs(y - 57) < 11) { x = 123; y = 57; e.sx = e.x; flip(true); } }
        put(); }, up() { if (on) { const a = x; tw(s, 160, (v) => { if (on) { x = lerp(a, 123, v); put(); } }); } else { const a = y; tw(s, 420, (v) => { if (!on) { y = lerp(a, 88, v); put(); } }, eBack); } } });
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
