/*! motion-wild v0.2.0 · claude-210-fridge · Fridge Light Mystery · MIT */
const ID = 'claude-210-fridge@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wcm-s{position:absolute;inset:0;width:100%;height:100%;overflow:visible;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-weight:700;text-anchor:middle;dominant-baseline:central}
.wcm-s text{pointer-events:none}
.wcm-s :is(path,rect,ellipse)[fill="#F7E9D2"]:not([stroke]){stroke:rgba(122,84,48,.42);stroke-width:1.1;stroke-linejoin:round}
.wcm-p{font-weight:400;transition:opacity .25s}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. 0 to 1: how far the door is open. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const CREAM = '#F7E9D2';
  const YEL = '#F0BE4F';
  const GRN = '#7DA870';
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
  const every = (px, kind = 'tick') => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); return true; } }; };
  ((st) => {
      const { s, q, drag, say } = sc(st, `<path d="M-80 108H240" stroke="var(--line)" stroke-width="2"/><path k="gl" d="M52 12L-20 116H190L116 12z" fill="#FFE9B0" opacity="0"/><rect x="46" y="6" width="68" height="102" rx="7" fill="#CFCAD3"/><rect k="in" x="51" y="11" width="58" height="92" rx="3" fill="#1A1719"/><g k="it"><path d="M51 40H109M51 72H109" stroke="#B9C3C6" stroke-width="2"/><path d="M57 38a11 9 0 0 1 22 0z" fill="var(--red)"/><path d="M57 38a11 9 0 0 1 22 0" fill="none" stroke="${GRN}" stroke-width="2.5"/><path d="M89 38V24l3-5h6l3 5v14z" fill="${CREAM}"/><rect x="58" y="59" width="18" height="12" rx="2" fill="${YEL}"/></g><g k="pg" opacity="0"><g transform="translate(8 0)"><ellipse cx="92" cy="60" rx="8" ry="11" fill="#3B4054"/><ellipse cx="92" cy="63" rx="5" ry="7.5" fill="#fff"/><circle cx="89.5" cy="53" r="1.5" fill="#fff"/><circle cx="94.5" cy="53" r="1.5" fill="#fff"/><path d="M90 56h4l-2 3z" fill="#E08A3A"/><path k="arm" d="M99 58l6-10" stroke="#2A2C36" stroke-width="3" stroke-linecap="round"/></g></g><g><rect x="103" y="42" width="4" height="7" rx="1" fill="#8E8A95"/></g><g k="d"><rect x="0" y="-51" width="68" height="102" rx="7" fill="var(--card)" stroke="var(--dim)" stroke-width="1.5"/><path d="M59-22V12" stroke="var(--dim)" stroke-width="4" stroke-linecap="round"/><rect x="12" y="-34" width="16" height="13" fill="${YEL}" transform="rotate(-6 20 -28)"/></g>${tx(138, 56, 10, '往左拉', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
      const d = q('d'), inn = q('in'), it = q('it'), gl = q('gl'), pg = q('pg'), arm = q('arm'); let o = 0, o0 = 0, lit = null, by = false; const tk = every(14);
      const put = () => { emit(o); T(d, 46, 57, 0, Math.cos(o * 1.95) || .01, 1); const l = o > (by ? .37 : 0); if (l !== lit) { if (lit !== null) H('tick'); lit = l; A(inn, { fill: l ? '#FFF1CC' : '#1A1719' }); it.style.opacity = l ? 1 : .16; } A(gl, { opacity: l ? .06 + o * .16 : 0 }); A(pg, { opacity: by ? 1 : 0 }); }; put();
      drag({ down() { o0 = o; H('tap'); }, move(p) {
        const a = o; o = clamp(o0 - p.tx / 78, 0, 1); tk(p.dx);
        if (o > .8) { by = false; say('灯亮着'); }
        if (a > .54 && o <= .54) { by = true; A(arm, { d: 'M99 58l5-9' }); say('嗯？'); }
        if (by && a > .37 && o <= .37) { A(arm, { d: 'M99 58l-3-13' }); H('reject'); say('！！！'); }
        put(); if (o === 0 && a > 0) { H('thud'); say(by ? '是它关的' : '再开开看'); by = false; put(); }
      }, up() { if (o < .12 && o > 0) { const a = o; tw(s, 160, (v) => { o = a * (1 - v); put(); }).then(() => { H('thud'); by = false; put(); }); } } });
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
