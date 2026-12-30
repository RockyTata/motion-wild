/*! motion-wild v0.2.0 · black-hole · Black Hole Sweep · MIT */
const ID = 'black-hole@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc37-c{position:absolute;left:0;top:0;padding:2px 7px;border-radius:7px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);font-size:10.5px;font-weight:600;white-space:nowrap;will-change:transform}
.wc37-c.back{transition:transform .7s cubic-bezier(.16,1.3,.4,1),opacity .2s}
.wc37-h{position:absolute;left:0;top:0;width:0;height:0;z-index:3}
.wc37-h svg{position:absolute;left:-40px;top:-40px;width:80px;height:80px;overflow:visible;transition:transform .32s cubic-bezier(.3,1.5,.5,1)}
.wc37-r{position:absolute;left:0;top:0;width:20px;height:20px;margin:-10px;border-radius:50%;border:2px solid var(--acc);opacity:0;pointer-events:none}
.wc37-r.go{animation:wc37r .7s cubic-bezier(.1,.7,.3,1)}
@keyframes wc37r{0%{opacity:1;transform:scale(.2)}100%{opacity:0;transform:scale(11)}}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  (function (st) {
        const list = [['周报', .17, .2], ['未读 99+', .74, .17], ['会议', .86, .52], ['改第八版', .27, .84], ['房租', .78, .84], ['在吗', .13, .52]];
        const r = root(st, 37, list.map((l) => `<span class="wc37-c">${l[0]}</span>`).join('') +
          `<div class="wc37-h"><svg viewBox="-40 -40 80 80"><g transform="rotate(-18)"><ellipse rx="25" ry="7" fill="none" stroke="var(--acc)" stroke-width="3" opacity=".55"/><circle r="14.5" fill="none" stroke="var(--acc)" stroke-width="1.6"/><circle r="13" fill="#080504"/><path d="M-25 0A25 7 0 0 0 25 0" fill="none" stroke="var(--acc)" stroke-width="3.4" stroke-linecap="round"/></g></svg><div class="wc37-r"></div></div>`, true);
        const hole = r.querySelector('.wc37-h'), svg = hole.firstElementChild, ring = hole.lastElementChild;
        const cs = [...r.querySelectorAll('.wc37-c')].map((el, i) => ({ el, fx: list[i][1], fy: list[i][2] }));
        let hx, hy, tx, ty, on = false, eaten = 0, lock = false;
        const show = (o, rot = 0, sx = 1, sy = 1) => { o.el.style.transform = `translate(${o.x}px,${o.y}px) translate(-50%,-50%) rotate(${rot}rad) scale(${sx},${sy})`; };
        const home = () => { const w = r.clientWidth, h = r.clientHeight; for (const o of cs) { o.x = o.fx * w; o.y = o.fy * h; o.vx = o.vy = 0; o.cap = o.gone = false; o.el.style.opacity = 1; show(o); } };
        const place = () => { hole.style.transform = `translate(${hx}px,${hy}px)`; };
        const lp = loop(r, (k) => {
          hx += (tx - hx) * .3 * k; hy += (ty - hy) * .3 * k; place();
          let live = on || Math.hypot(tx - hx, ty - hy) > .4;
          for (const o of cs) {
            if (o.gone) continue;
            const dx = hx - o.x, dy = hy - o.y, d = Math.hypot(dx, dy) || 1;
            if (!o.cap && on && d < 46) { o.cap = true; H('tick'); }
            if (!o.cap) continue;
            live = true;
            const f = clamp(46 / d, .6, 4) * .34; // 越近越快，侧向再推一把就成了螺旋
            o.vx = (o.vx + (dx / d * f - dy / d * f * .55) * k) * .93; o.vy = (o.vy + (dy / d * f + dx / d * f * .55) * k) * .93;
            o.x += o.vx * k; o.y += o.vy * k;
            const q = clamp(d / 46, 0, 1); show(o, Math.atan2(dy, dx), (1 + (1 - q) * .8) * Math.max(.12, q), Math.max(.08, q * q)); 
            o.age = (o.age || 0) + k;
            if (d < 11 || o.age > 90) { o.gone = true; o.age = 0; o.el.style.opacity = 0; eaten++; H('bubble'); svg.style.transform = `scale(${1 + eaten * .09})`; }
          }
          if (eaten === cs.length) { burst(); return false; }
          return live;
        });
        const burst = () => {
          lock = true; on = false; H('thud'); svg.style.transform = 'scale(0)';
          setTimeout(() => {
            H('shatter'); ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go');
            for (const o of cs) { o.x = hx; o.y = hy; show(o, 0, .1, .1); void o.el.offsetWidth; o.el.classList.add('back'); }
            home(); eaten = 0;
            setTimeout(() => { cs.forEach((o) => o.el.classList.remove('back')); tx = r.clientWidth / 2; ty = r.clientHeight / 2; hx = tx; hy = ty; place(); svg.style.transform = ''; lock = false; }, 760);
          }, 460);
        };
        drag(r, { down(p) { if (lock) return false; on = true; tx = p.x; ty = p.y; lp.go(); }, move(p) { if (lock) return; tx = clamp(p.x, 0, p.w); ty = clamp(p.y, 0, p.h); lp.go(); }, up() { on = false; } });
        new ResizeObserver(() => { if (lock) return; hx = tx = r.clientWidth / 2; hy = ty = r.clientHeight / 2; eaten = 0; svg.style.transform = ''; place(); home(); }).observe(r);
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
