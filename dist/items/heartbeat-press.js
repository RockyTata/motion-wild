/*! motion-wild v0.2.0 · heartbeat-press · Pulse-Up Heartbeat · MIT */
const ID = 'heartbeat-press@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc35-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wc47-h{position:absolute;left:50%;top:50%;width:54px;height:50px;margin:-46px 0 0-58px;pointer-events:none;overflow:visible}
.wc47-n{position:absolute;left:50%;top:50%;margin:-40px 0 0 8px;pointer-events:none;font-size:10px;color:var(--dim)}
.wc47-n b{display:block;font:800 29px/1 ui-monospace,Menlo,monospace;color:var(--fg);font-variant-numeric:tabular-nums}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
  const H = (k) => $mw.play(k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const col = (n) => getComputedStyle($mw.root).getPropertyValue(n).trim() || '#888';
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
  const themed = new Set();
  const canvas = (el, draw, onSize) => {
      const cv = document.createElement('canvas'); cv.className = 'wc35-cv'; el.prepend(cv);
      const o = { cv, ctx: cv.getContext('2d'), w: 0, h: 0, draw() { if (o.w) { o.ctx.clearRect(0, 0, o.w, o.h); draw(o.ctx, o.w, o.h); } } };
      const size = () => {
        const w = el.clientWidth, h = el.clientHeight; if (!w || !h || (w === o.w && h === o.h)) return;
        const d = Math.min(3, window.devicePixelRatio || 1);
        o.w = w; o.h = h; cv.width = w * d; cv.height = h * d; o.ctx.setTransform(d, 0, 0, d, 0, 0);
        onSize && onSize(w, h); o.draw();
      };
      new ResizeObserver(size).observe(el);
      themed.add(() => o.draw());
      size();
      return o;
    };
  (function (st) {
        const r = root(st, 47, `<svg class="wc47-h" viewBox="0 0 54 50"><path d="M27 47C10 34 3 26 3 16A12 12 0 0 1 27 11A12 12 0 0 1 51 16C51 26 44 34 27 47Z" fill="var(--red)"/><path d="M11 17A6 6 0 0 1 17 10" stroke="var(--card)" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/></svg><div class="wc47-n"><b>62</b>次 / 分</div>`, true);
        const he = r.querySelector('.wc47-h'), nu = r.querySelector('b'); he.style.transformOrigin = '50% 55%'; let bpm = 62, ph = 1, on = false, buf = [];
        const wave = (p) => 16 * Math.exp(-(((p - .16) / .022) ** 2)) - 7 * Math.exp(-(((p - .215) / .022) ** 2)) - 3 * Math.exp(-(((p - .11) / .02) ** 2)) + 3.4 * Math.exp(-(((p - .42) / .05) ** 2));
        const c = canvas(r, (g, w, h) => {
          const y = h / 2 + 34, n = buf.length; g.strokeStyle = col('--red'); g.lineWidth = 1.9; g.lineJoin = 'round'; g.beginPath();
          if (!n) { g.globalAlpha = .4; g.moveTo(12, y); g.lineTo(w - 12, y); } else { g.moveTo(12, y); for (let i = 0; i < n; i++) g.lineTo(w - 12 - (n - 1 - i) * 1.6, y - buf[i]); }
          g.stroke(); g.globalAlpha = 1; if (n) { g.fillStyle = col('--red'); g.beginPath(); g.arc(w - 12, y - buf[n - 1], 2.6, 0, 7); g.fill(); }
        }, () => { buf = []; });
        const lp = loop(r, (k) => {
          bpm = clamp(bpm + (on ? .75 : -.62) * k, 62, 188); ph += bpm / 3600 * k;
          if (ph >= 1) { if (!on && bpm <= 62) { ph = 1; he.style.transform = ''; c.draw(); return false; } ph %= 1; H('heartbeat'); }
          const m = Math.ceil((c.w - 24) / 1.6); buf.push(wave(ph)); while (buf.length > m) buf.shift();
          const b = .2 + (bpm - 62) / 126 * .12; he.style.transform = `scale(${1 + b * Math.exp(-(((ph - .12) / .07) ** 2)) + b * .5 * Math.exp(-(((ph - .32) / .06) ** 2))})`;
          nu.textContent = Math.round(bpm); nu.style.color = bpm > 150 ? 'var(--red)' : ''; c.draw();
        });
        drag(r, { down() { on = true; lp.go(); }, up() { on = false; } });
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
