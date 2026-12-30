/*! motion-wild v0.2.0 · code-lens · Source Code Loupe · MIT */
const ID = 'code-lens@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc42-l{position:absolute;inset:0;pointer-events:none}
.wc42-c{background:var(--fg);color:var(--bg)}
.wc42-k{position:absolute;left:50%;top:50%;width:136px;height:84px;margin:-42px 0 0-68px}
.wc42-k>*{position:absolute;white-space:nowrap;overflow:hidden}
.wc42-a{left:8px;top:8px;width:28px;height:28px;border-radius:50%}
.wc42-t{left:44px;top:8px;width:84px;height:28px}
.wc42-b{left:8px;top:48px;width:120px;height:28px;border-radius:14px;display:grid;place-items:center}
.wc42-u .wc42-k{background:var(--card);border-radius:12px;box-shadow:0 0 0 1px var(--line)}
.wc42-u .wc42-a{background:var(--acc)}
.wc42-u .wc42-t{font-size:13px;font-weight:700;line-height:15px}
.wc42-u .wc42-t small{display:block;font-size:10px;line-height:13px;font-weight:400;color:var(--dim)}
.wc42-u .wc42-b{background:var(--acc);color:var(--bg);font-size:12px;font-weight:700}
.wc42-c .wc42-k>*{outline:1px dashed currentColor;outline-offset:-1px;font:600 9.5px/14px ui-monospace,Menlo,monospace}
.wc42-c .wc42-a{display:grid;place-items:center}
.wc42-r{position:absolute;left:0;top:0;width:66px;height:66px;margin:-33px;border-radius:50%;border:3px solid var(--acc);pointer-events:none;box-shadow:0 5px 14px rgba(0,0,0,.28)}
.wc42-r::after{content:"";position:absolute;left:56px;top:50px;width:24px;height:7px;border-radius:4px;background:var(--acc);transform:rotate(45deg);transform-origin:0 50%}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame, ResizeObserver } = $mw;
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
        const r = root(st, 42, `<div class="wc42-l wc42-u"><div class="wc42-k"><i class="wc42-a"></i><div class="wc42-t">橘子汽水<small>冰的，刚开</small></div><div class="wc42-b">来一瓶</div></div></div><div class="wc42-l wc42-c"><div class="wc42-k"><i class="wc42-a">img</i><div class="wc42-t">h3 13px/700<br>p 10px dim</div><div class="wc42-b">radius:14px</div></div></div><div class="wc42-r"></div>`, true);
        const code = r.children[1], ring = r.children[2]; let x = 0, y = 0, tx = 0, ty = 0, on = false, zone = -1;
        const draw = () => { code.style.clipPath = `circle(31px at ${x}px ${y}px)`; ring.style.transform = `translate(${x}px,${y}px)`; };
        const lp = loop(r, (k) => {
          x += (tx - x) * .32 * k; y += (ty - y) * .32 * k; draw();
          const lx = x - r.clientWidth / 2 + 68, ly = y - r.clientHeight / 2 + 42, z = lx < 0 || lx > 136 || ly < 0 || ly > 84 ? -1 : ly > 44 ? 2 : lx < 40 ? 0 : 1;
          if (z !== zone) { zone = z; if (z >= 0) H('tap'); }
          return on || Math.hypot(tx - x, ty - y) > .3;
        });
        const mv = (p) => { tx = clamp(p.x, 8, p.w - 8); ty = clamp(p.y, 8, p.h - 8); lp.go(); };
        drag(r, { down(p) { on = true; mv(p); }, move: mv, up() { on = false; H('tick'); } });
        new ResizeObserver(() => { x = tx = r.clientWidth / 2 + 34; y = ty = r.clientHeight / 2 - 16; draw(); }).observe(r);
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
