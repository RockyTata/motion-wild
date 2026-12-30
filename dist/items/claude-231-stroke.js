/*! motion-wild v0.2.0 · claude-231-stroke · Stroke-by-Stroke · MIT */
const ID = 'claude-231-stroke@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-f{font-family:"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wcm-p{font-weight:400;transition:opacity .25s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. Strokes written, 0 to 5. */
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
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
  const tw = (el, ms, fn, ease = eOut) => new Promise((ok) => {
      const t0 = performance.now();
      loop(el, () => { const t = Math.min(1, (performance.now() - t0) / ms); fn(ease(t), t); if (t >= 1) { ok(); return false; } }).go();
    });
  const spr = (el, fn, k = .14, d = .78, x0 = 0) => {
      const o = { x: x0, v: 0, t: x0 };
      const L = loop(el, (dt) => {
        const n = dt > 1.2 ? 2 : 1, h = dt / n;
        for (let i = 0; i < n; i++) { o.v = (o.v + (o.t - o.x) * k * h) * Math.pow(d, h); o.x += o.v * h; }
        const done = Math.abs(o.v) < .003 && Math.abs(o.t - o.x) < .003;
        if (done) { o.x = o.t; o.v = 0; }
        fn(o.x, o.v); if (done) return false;
      });
      o.to = (t) => { o.t = t; L.go(); }; o.kick = (v) => { o.v += v; L.go(); };
      o.set = (x) => { L.stop(); o.x = o.t = x; o.v = 0; fn(x, 0); };
      fn(x0, 0); return o;
    };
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
      const S = [['M30 57Q80 53 130 56'], ['M80 14V104'], ['M22 98Q80 94 138 97'], ['M38 18Q80 15 122 17'], ['M98 74L112 85'], []], N = ['一', '十', '土', '王', '玉', '国'], T_ = ['从一开始', '十全十美', '踏实了', '当上王了', '多一点成玉', '护起来，成国了'];
      const { s, q, tap, say } = sc(st, `<g k="g"><g k="i" stroke="var(--fg)" stroke-width="9" stroke-linecap="round" fill="none"></g></g><path k="fr" d="M42 16V91M42 16H118V91M42 91H118" stroke="var(--acc)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0"/>${tx(146, 14, 14, '一', 'k="n" class="wcm-f" ' + DIM)}${tx(80, 109, 10, '点一下，添一笔', 'k="tip" class="wcm-p" ' + DIM)}`);
      const g = q('g'), box = q('i'), fr = q('fr'), n = q('n'); let i = 0, busy = false; const Y = 53; T(g, 80, Y); const base = (z, dy = 0) => A(g, { transform: `translate(80 ${54 + dy}) scale(${z}) translate(-80 -58)` });
      const draw = async (d) => { const p = add(box, `<path d="${d}"/>`).firstChild, L = p.getTotalLength(); A(p, { 'stroke-dasharray': L }); await tw(s, 240 + L * 1.2, (v) => A(p, { 'stroke-dashoffset': L * (1 - v) }), eIO); H('thud'); }; const Z = spr(s, (v) => base(v), .2, .7, .82); add(box, `<path d="${S[0][0]}"/>`);
      tap(async () => { if (busy) return; busy = true; H('tick');
        if (i === 5) { await tw(s, 260, (v) => { g.style.opacity = 1 - v; A(fr, { opacity: 1 - v }); }); box.innerHTML = ''; g.style.opacity = 1; Z.set(.82); i = 0; emit(0); n.textContent = '一'; await draw(S[0][0]); say(T_[0]); busy = false; return; }
        i++; emit(i); if (i < 5) { await draw(S[i][0]); Z.kick(.02); } else { const L = fr.getTotalLength(); Z.to(.5); A(fr, { opacity: 1, 'stroke-dasharray': L }); await tw(s, 700, (v) => A(fr, { 'stroke-dashoffset': L * (1 - v) }), eIO); H('confirm'); burst(s, 80, 54, 14, { c: ['var(--acc)', YEL], v: 3.2 }); }
        n.textContent = N[i]; say(T_[i]); busy = false; });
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
