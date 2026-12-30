/*! motion-wild v0.2.0 · claude-224-hug · Hold to Hug · MIT */
const ID = 'claude-224-hug@0.2.0';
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
  const lerp = (a, b, t) => a + (b - a) * t;
  const INK = '#2B1D15';
  const PINK = '#EFA79A';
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
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  ((st) => {
      const { s, q, drag, say } = sc(st, `<ellipse cx="80" cy="98" rx="58" ry="5" fill="#000" opacity=".13"/>${['a', 'b'].map((k, i) => `<g k="${k}"><path d="M-25 0Q-27-46 0-46T25 0Q0 5-25 0z" fill="${i ? PINK : 'var(--acc)'}"/><g k="e"></g><circle k="c" cx="${i ? -13 : 13}" cy="-20" r="5" fill="var(--red)" opacity="0"/></g>`).join('')}<path k="h" d="M0 6C-14-4-9-15 0-8C9-15 14-4 0 6z" fill="var(--red)" opacity="0"/><path k="m1" stroke="color-mix(in srgb,var(--acc) 82%,#000)" stroke-width="9" stroke-linecap="round" fill="none"/><path k="m2" stroke="color-mix(in srgb,${PINK} 82%,#000)" stroke-width="9" stroke-linecap="round" fill="none"/>${tx(80, 110, 10, '按住别松手', 'k="tip" class="wcm-p" ' + DIM)}`, 'none');
      const a = q('a'), b = q('b'), es = [a, b].map((g) => g.querySelector('[k="e"]')), cs = [a, b].map((g) => g.querySelector('[k="c"]')), h = q('h'), m1 = q('m1'), m2 = q('m2'); let v = 0, on = false, hold = 0; const bt = gate(760); let sq = null;
      const eye = (c) => { if (sq === c) return; sq = c; es.forEach((e, i) => { const o = i ? -6 : 6; e.innerHTML = c ? `<path d="M${o - 9}-27q3-4 6 0M${o + 3}-27q3-4 6 0M${o - 2}-19q2 2 4 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<circle cx="${o - 6}" cy="-27" r="2.3" fill="${INK}"/><circle cx="${o + 6}" cy="-27" r="2.3" fill="${INK}"/><path d="M${o - 2}-19h4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`; }); };
      const put = () => { const x = lerp(34, 58, v), k = clamp((v - .7) / .3, 0, 1), br = k * Math.sin(hold / 380) * .02; T(a, x, 98, k * 7, 1 - k * .06 + br, 1 + br); T(b, 160 - x, 98, -k * 7, 1 - k * .06 + br, 1 + br); cs.forEach((c) => A(c, { opacity: k * .55 })); eye(k > .4); A(m1, { d: `M${x + 14} 78Q${x + 22} ${84 - k * 6} ${x + 20 + k * 22} ${86 - k * 14}` }); A(m2, { d: `M${146 - x} 84Q${138 - x} ${88 - k * 4} ${140 - x - k * 22} ${90 - k * 8}` }); const o = clamp((hold - 900) / 500, 0, 1); A(h, { opacity: o }); T(h, 80, 32 - o * 8, 0, 1 + .12 * Math.sin(hold / 240)); }; put();
      const lp = loop(s, (k) => { if (on) { v = Math.min(1, v + .017 * k); if (v > .9) { hold += k * 16.67; bt('heartbeat'); say(hold > 5000 ? '可以一直抱着' : hold > 1800 ? '好多了' : '抱住了'); } } else { hold = Math.max(0, hold - k * 34); if (hold > 1400) hold = 1400; if (hold < 700) v = Math.max(0, v - .009 * k); if (v === 0) { put(); say('下次再抱'); return false; } } put(); });
      drag({ down() { on = true; H('bubble'); say('过来'); lp.go(); }, up() { on = false; H('tick'); say(v > .9 ? '再抱一秒' : '还没抱到呢'); lp.go(); } });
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
