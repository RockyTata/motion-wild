/*! motion-wild v0.2.0 · sundial-shadow · Sundial Shadow · MIT */
const ID = 'sundial-shadow@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wg69{width:100%;height:100%;display:grid;place-items:center;touch-action:none;position:relative;cursor:ew-resize}
.wg69-d{width:76px;height:76px;border-radius:50%;border:1px solid var(--line);background:var(--card);position:relative;display:grid;place-items:center}
.wg69-sh{position:absolute;left:50%;top:50%;width:34px;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--acc),transparent);transform-origin:left center;opacity:.75}
.wg69-pin{width:8px;height:8px;border-radius:50%;background:var(--acc);z-index:2}
.wg69-t{position:absolute;bottom:4px;font-family:ui-monospace,Menlo,monospace;font-size:9.5px;color:var(--dim)}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number`. Hour shown by the dial, 6 to 17. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const H = (k, t) => $mw.play(k, t);
  const emit = (v) => $mw.change(v);
  (function (st){ let ang=30, last=30; st.innerHTML=`<div class="wg69"><div class="wg69-d"><div class="wg69-sh" style="transform:rotate(${ang}deg)"></div><div class="wg69-pin"></div></div><span class="wg69-t">10:00 · 拖动</span></div>`; const w=st.firstElementChild, sh=w.querySelector('.wg69-sh'), tx=w.querySelector('.wg69-t'); let dg=false, sx=0, sa=30; const upd=()=>{ sh.style.transform=`rotate(${ang}deg)`; const hr=Math.floor(((ang%360+360)%360)/30)+6; tx.textContent=`${String(hr>23?hr-24:hr).padStart(2,'0')}:00 · 日晷`; emit(hr>23?hr-24:hr); if(Math.abs(ang-last)>=15){ last=ang; H('tick'); } }; w.onpointerdown=e=>{ dg=true; sx=e.clientX; sa=ang; w.setPointerCapture(e.pointerId); }; w.onpointermove=e=>{ if(!dg)return; ang=sa+(e.clientX-sx)*1.6; upd(); }; w.onpointerup=()=>{ if(dg&&ang===sa){ ang+=45; upd(); } dg=false; }; })($mw.root);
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
