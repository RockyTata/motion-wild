/*! motion-wild v0.2.0 · weather-drag · Weather Scrubbing Sky · MIT */
const ID = 'weather-drag@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
.wc35-f *{box-sizing:border-box}
.wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
.wc35-n{touch-action:none}
.wc65-w>i{position:absolute;inset:0;background:var(--fg);opacity:0;pointer-events:none}
.wc65-w svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wc65-t{position:absolute;left:10px;top:8px;font:800 19px/1 ui-monospace,Menlo,monospace;pointer-events:none}
.wc65-t small{display:block;margin-top:4px;font:600 10.5px/1 inherit;font-family:inherit;color:var(--dim)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. 0 to 1: 0 is clear sky, 1 is full storm. Starts at 0.15. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame } = $mw;
  const H = (k) => $mw.play(k);
  const emit = (v) => $mw.change(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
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
        const rain = Array.from({ length: 24 }, (_, i) => [8 + (i * 37) % 150, (i * 53) % 90]);
        const cloud = (c) => `<path fill="${c}" d="M0 22A11 11 0 0 1 9 7A17 17 0 0 1 40 3A13 13 0 0 1 60 10A9 9 0 0 1 58 27H7A8 8 0 0 1 0 22Z"/>`;
        const r = root(st, 65, `<i></i><svg viewBox="0 0 165 116" preserveAspectRatio="xMidYMax meet"><g class="su"><circle r="15" fill="var(--acc)"/><g stroke="var(--acc)" stroke-width="2.4" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => `<path d="M0 -20V-25" transform="rotate(${i * 36})"/>`).join('')}</g></g><g class="rn" stroke="var(--dim)" stroke-width="1.5" stroke-linecap="round">${rain.map(() => '<path/>').join('')}</g><g class="c1">${cloud('var(--dim)')}</g><g class="c2">${cloud('var(--card)')}</g><path class="bo" d="M112 40L102 60H110L104 78L122 54H113L119 40Z" fill="var(--acc)" opacity="0"/><path d="M-200 102H400" stroke="var(--fg)" stroke-width="1.6"/><g class="pd"><ellipse cx="88" cy="105" rx="22" ry="2.6" fill="var(--dim)" opacity=".5"/></g><g stroke="var(--fg)" stroke-width="3" stroke-linecap="round" fill="none"><path d="M70 102V90M70 90L66 102M70 90V78M70 82L78 76"/><circle cx="70" cy="72" r="4.6" fill="var(--fg)" stroke="none"/><path d="M78 84V50" stroke-width="2"/></g><g class="um"><path d="M-24 0A24 20 0 0 1 24 0Q20 -4 16 0Q12 -4 8 0Q4 -4 0 0Q-4 -4 -8 0Q-12 -4 -16 0Q-20 -4 -24 0Z" fill="var(--red)"/></g></svg><div class="wc65-t"><span></span><small></small></div>`, true);
        const $ = (q) => r.querySelector(q), dk = r.firstElementChild, su = $('.su'), rn = [...$('.rn').children], c1 = $('.c1'), c2 = $('.c2'), bo = $('.bo'), um = $('.um'), pd = $('.pd'), t1 = $('.wc65-t span'), t2 = $('.wc65-t small'); let v = .15, b0 = 0, rt = 0, on = false, lastT = 0, lv = 0, boom = false, tp = 0;
        const draw = () => {
          emit(v);
          const w = clamp((v - .4) / .45, 0, 1), o = eBack(clamp((v - .38) / .2, 0, 1)); dk.style.opacity = clamp(v - .3, 0, 1) * .24; su.setAttribute('transform', `translate(${112 - v * 10} ${28 + v * 26}) rotate(${v * 160}) scale(${1 - v * .35})`); su.style.opacity = 1 - clamp((v - .5) * 2.5, 0, 1);
          c1.setAttribute('transform', `translate(${lerp(190, 92, eOut(v))} ${1}) scale(1.05)`); c2.setAttribute('transform', `translate(${lerp(-80, 50, eIO(clamp((v - .15) / .6, 0, 1)))} ${5}) scale(1.1)`); um.setAttribute('transform', `translate(78 52) scale(${.1 + o * .9} ${1.25 - o * .25})`); pd.setAttribute('transform', `translate(${88 * (1 - w)} 0) scale(${w} 1)`);
          rn.forEach((l, i) => { const q = w * 24 > i, y = 42 + (rain[i][1] + rt) % 60, x = rain[i][0] - (y - 42) * .16; const hid = Math.abs(x - 78) < 23 && y > 36; l.style.opacity = q && !hid ? .9 : 0; l.setAttribute('d', `M${x} ${y}l-1.6 9`); });
          t1.textContent = Math.round(28 - v * 13) + '°'; const l = v < .3 ? 0 : v < .5 ? 1 : v < .9 ? 2 : 3; t2.textContent = ['晴', '多云', '下雨', '打雷'][l]; if (l !== lv) { lv = l; H('tap'); if (l === 2) H('spring'); }
        };
        const lp = loop(r, (k, t) => { rt += 3.1 * k * clamp((v - .3) * 2, 0, 1); draw(); if (on) lastT = t; return on || (v > .4 && t - lastT < 1600); }); // 松手后再下一会儿就定格，不空转
        const bolt = () => { H('thud'); let n = 0; const f = () => { const q = n % 2 === 0; bo.setAttribute('opacity', q ? 1 : 0); dk.style.background = q ? 'var(--acc)' : ''; if (++n < 6) setTimeout(f, [60, 70, 110, 60, 160, 0][n]); }; f(); };
        drag(r, { down() { b0 = v; on = true; lp.go(); }, move(p) { v = clamp(b0 + p.tx / 105, 0, 1); const s = Math.round(v * 14); if (s !== tp) { tp = s; H('tick'); } if (v > .96 && !boom) { boom = true; bolt(); } if (v < .85) boom = false; }, up() { on = false; } }); draw();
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
