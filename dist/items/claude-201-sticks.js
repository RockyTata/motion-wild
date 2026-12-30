/*! motion-wild v0.2.0 · claude-201-sticks · Temple Fortune Box · MIT */
const ID = 'claude-201-sticks@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-f{font-family:"Songti SC","Noto Serif SC","Source Han Serif SC",serif}
.wcm-p{font-weight:400;transition:opacity .25s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number | null`. Index of the drawn stick, 0 to 6. null while shaking. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const WOOD = '#B98554';
  const WOODD = '#8A5A34';
  const INK = '#2B1D15';
  const YEL = '#F0BE4F';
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  ((st) => {
      const L = ['宜早睡', '忌加班', '宜吃面', '忌逞强', '宜发呆', '宜告白', '忌熬夜'];
      const { s, q, drag, say } = sc(st, `<g k="g"><g k="s">${Array.from({ length: 9 }, (_, i) => `<g><rect x="-2.4" y="-46" width="4.8" height="60" rx="1.5" fill="${i % 2 ? '#E2BE86' : '#D1A768'}"/><rect x="-2.4" y="-46" width="4.8" height="8" rx="1.5" fill="var(--red)"/></g>`).join('')}</g><path d="M-22-14H22L19 38H-19z" fill="${WOODD}"/><path d="M-22-14H22L21.6-7H-21.6zM-19.6 28H19.6L19 38H-19z" fill="${WOOD}"/>${tx(0, 10, 18, '签', `class="wcm-f" fill="${YEL}"`)}</g><g k="o" opacity="0"><rect x="-10" y="-41" width="20" height="82" rx="3" fill="#E2BE86" stroke="${WOODD}"/><rect x="-10" y="-41" width="20" height="13" rx="3" fill="var(--red)"/><g k="w"></g></g>${tx(80, 109, 10, '抓住左右摇', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
      const g = q('g'), ss = [...q('s').children], o = q('o'), w = q('w'); let e = 0, last = 0, busy = false; const tk = gate(60);
      const jig = (a) => ss.forEach((el, i) => T(el, (i - 4) * 3.9, -rnd(0, a) + (i % 3) * 2, (i - 4) * 2 + rnd(-a, a) * .3)); jig(0);
      const x = spr(s, (v, vel) => { T(g, 62 + v, 62, v * .5 + vel); if (Math.abs(vel) > .6) jig(Math.min(9, Math.abs(vel) * 2.4)); }, .2, .72);
      drag({
        down() { if (busy) return false; emit(null); H('tick'); o.style.opacity = 0; A(o, { opacity: 0 }); },
        async move(p) {
          if (busy) return; x.set(clamp(p.tx, -34, 34)); jig(Math.min(9, Math.abs(p.dx) * 1.4)); T(g, 62 + x.x, 62, x.x * .5); e += Math.abs(p.dx); if (Math.sign(p.dx) !== last && Math.abs(p.dx) > .8) { last = Math.sign(p.dx); tk('tap'); say(e > 200 ? '快了快了' : '心里想着事'); }
          if (e > 330) { busy = true; e = 0; H('zip'); x.to(0); const no = Math.random() * L.length | 0; emit(no); w.innerHTML = [...L[no]].map((c, i) => tx(0, -14 + i * 18, 14, c, `class="wcm-f" fill="${INK}"`)).join(''); A(o, { opacity: 1 }); o.style.opacity = 1; say(''); await tw(s, 560, (v) => T(o, lerp(66, 124, v), lerp(30, 54, v) - Math.sin(v * Math.PI) * 26, v * 368, lerp(.35, 1, v)), eIO); H('confirm'); say('信不信由你'); busy = false; }
        }, up() { x.to(0); },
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
