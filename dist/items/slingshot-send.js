/*! motion-wild v0.2.0 · slingshot-send · Slingshot Message · MIT */
const ID = 'slingshot-send@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}
.wc45-w svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const root = (st, n, html, noTouch) => {
      if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
      st.innerHTML = `<div class="wc35-f ${noTouch ? 'wc35-n' : ''} wc${n}-w">${html}</div>`;
      return st.firstElementChild;
    };
  const loop = (el, step) => {
      let id = 0, last = 0;
      const f = (t) => {
        const k = clamp((t - last) / 16.67, .3, 2.2); last = t;
        id = 0;
        if (el.isConnected && step(k, t) !== false && !id) id = requestAnimationFrame(f);
      };
      return {
        go() { if (!id) { last = performance.now(); id = requestAnimationFrame(f); } },
        stop() { cancelAnimationFrame(id); id = 0; },
      };
    };
  const tween = (el, ms, fn, done, ease = eOut) => {
      const t0 = performance.now(); let dead = false;
      loop(el, () => {
        if (dead) return false;
        const t = Math.min(1, (performance.now() - t0) / ms);
        fn(ease(t), t);
        if (t >= 1) { done && done(); return false; }
      }).go();
      return () => { dead = true; };
    };
  const drag = (el, { down, move, up }) => {
      let on = false, p = null;
      const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      el.addEventListener('pointerdown', (e) => {
        if (on) return;
        const [x, y] = at(e);
        p = { x, y, sx: x, sy: y, dx: 0, dy: 0, tx: 0, ty: 0, w: el.clientWidth, h: el.clientHeight, t: e.timeStamp, dt: 16 };
        if (down && down(p, e) === false) return;
        on = true;
        try { el.setPointerCapture(e.pointerId); } catch {}
      });
      el.addEventListener('pointermove', (e) => {
        if (!on) return;
        const [x, y] = at(e);
        p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y; p.tx = x - p.sx; p.ty = y - p.sy;
        p.dt = Math.max(4, e.timeStamp - p.t); p.t = e.timeStamp;
        move && move(p, e);
      });
      const end = (e) => { if (!on) return; on = false; up && up(p, e); };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    };
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };
  (function (st) {
        const r = root(st, 45, `<svg><g class="ph"><rect x="-13" y="-22" width="26" height="44" rx="5" fill="var(--card)" stroke="var(--fg)" stroke-width="2"/><rect class="sc" x="-9.5" y="-16" width="19" height="32" rx="1.5" fill="var(--card-2)"/><path class="ck" d="M-5 0L-1.5 4L5.5 -4" fill="none" stroke="var(--bg)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/></g><g class="dt" fill="var(--dim)">${'<circle r="1.4"/>'.repeat(9)}</g><path class="b1" stroke="var(--red)" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="fk" stroke="var(--fg)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="b2" stroke="var(--red)" stroke-width="3.4" fill="none" stroke-linecap="round"/><g class="bl"><rect x="-15" y="-10" width="30" height="20" rx="10" fill="var(--acc)"/><path d="M-9 7L-13 13L-3 9Z" fill="var(--acc)"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="var(--bg)">在吗</text></g></svg><div class="wc35-tip">往左下拉</div>`, true);
        const $ = (q) => r.querySelector(q), ph = $('.ph'), sc = $('.sc'), ck = $('.ck'), dots = [...$('.dt').children], b1 = $('.b1'), b2 = $('.b2'), bl = $('.bl'), fk = $('.fk'), tip = $('.wc35-tip');
        let W = 0, Hh = 0, ax, ay, x, y, vx, vy, st0 = 'idle', py = .36; const G = .27, K = .285, tk = every(6, 'tick');
        const bands = () => { b1.setAttribute('d', `M${ax - 10} ${ay}L${x - 6} ${y}`); b2.setAttribute('d', st0 === 'fly' ? `M${ax - 10} ${ay}Q${ax} ${ay + 5} ${ax + 10} ${ay}` : `M${ax + 10} ${ay}L${x} ${y + 2}L${x - 7} ${y}`); b1.style.opacity = st0 === 'fly' ? 0 : 1; };
        const ball = (a = 0) => bl.setAttribute('transform', `translate(${x} ${y}) rotate(${a})`);
        const phone = (dx = 0, a = 0) => ph.setAttribute('transform', `translate(${W - 26 + dx} ${Hh * py}) rotate(${a})`);
        const aim = (on) => dots.forEach((d, i) => { const t = (i + 1) * 2.4; d.setAttribute('cx', x + vx * t); d.setAttribute('cy', y + vy * t + .5 * G * t * t); d.style.opacity = on ? 1 - i / 10 : 0; });
        const rest = () => { st0 = 'idle'; x = ax; y = ay; vx = vy = 0; ball(); bands(); aim(false); sc.setAttribute('fill', 'var(--card-2)'); ck.setAttribute('opacity', 0); phone(); tip.style.opacity = 1; };
        new ResizeObserver(() => { W = r.clientWidth; Hh = r.clientHeight; ax = Math.max(48, W * .3); ay = Hh - 56; fk.setAttribute('d', `M${ax - 10} ${ay}Q${ax - 9} ${ay + 17} ${ax} ${ay + 20}Q${ax + 9} ${ay + 17} ${ax + 10} ${ay}M${ax} ${ay + 20}V${Hh + 4}`); rest(); }).observe(r);
        const fly = loop(r, (k) => {
          vy += G * k; x += vx * k; y += vy * k; ball(Math.atan2(vy, vx) * 40);
          if (Math.abs(x - (W - 26)) < 20 && Math.abs(y - Hh * py) < 30) {
            st0 = 'hit'; H('confirm'); x = -99; ball(); sc.setAttribute('fill', 'var(--ok)'); ck.setAttribute('opacity', 1);
            tween(r, 600, (_, t) => { const q = Math.exp(-4 * t) * Math.sin(t * 22); phone(q * 7, q * 16); }, () => setTimeout(() => { py = py < .5 ? .58 : .34; rest(); }, 500), (t) => t); return false;
          }
          if (x > W + 30 || x < -30 || y > Hh + 24) { st0 = 'miss'; H('reject'); tip.textContent = '没中，再来'; setTimeout(rest, 380); return false; }
        });
        drag(r, { down() { if (st0 !== 'idle') return false; st0 = 'pull'; tip.style.opacity = 0; H('tap'); },
          move(p) { if (st0 !== 'pull') return; let dx = p.tx, dy = p.ty; const d = Math.hypot(dx, dy), m = d > 38 ? 38 / d : 1; dx *= m; dy *= m; if (d < 42) tk(Math.hypot(p.dx, p.dy)); x = clamp(ax + dx, 10, W); y = Math.min(ay + dy, Hh - 8); vx = (ax - x) * K; vy = (ay - y) * K; ball(); bands(); aim(true); },
          up() { if (st0 !== 'pull') return; aim(false); if (Math.hypot(ax - x, ay - y) < 9) return rest(); H('pluck'); st0 = 'fly'; bands(); fly.go(); } });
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
