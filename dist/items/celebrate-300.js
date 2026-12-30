/*! motion-wild v0.2.0 · celebrate-300 · 300th Confetti Cascade · MIT */
const ID = 'celebrate-300@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wgm-c{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;cursor:pointer;position:relative;overflow:hidden;padding:6px}
.wgm-pill{padding:5px 12px;border-radius:99px;border:1px solid var(--line);background:var(--card);font-size:11.5px;font-weight:800;color:var(--fg);transition:all .28s cubic-bezier(.22,1.3,.36,1)}
.wgm-pill.on{border-color:var(--acc);background:var(--acc-bg);color:var(--acc);transform:scale(1.06)}
.wgm-sp{position:absolute;width:5px;height:5px;border-radius:50%;background:var(--acc);pointer-events:none;animation:wgmPop .62s ease-out forwards}
@keyframes wgmPop{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(var(--x),var(--y)) scale(.2)}}`;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout } = $mw;
  const H = (k, t) => $mw.play(k, t);
  ((st)=>{ st.innerHTML=`<div class="wgm-c"><div class="wgm-pill on">300 圆满 · 点我</div></div>`; const w=st.firstElementChild, cs=['#F5B583','#91D5A2','#E8857A','#F1EDF0']; w.onclick=()=>{ for(let i=0;i<18;i++){ const sp=document.createElement('i'); sp.className='wgm-sp'; sp.style.left='50%'; sp.style.top='50%'; sp.style.background=cs[i%cs.length]; const ang=Math.PI*2*i/18, dist=26+Math.random()*36; sp.style.setProperty('--x',(Math.cos(ang)*dist).toFixed(1)+'px'); sp.style.setProperty('--y',(Math.sin(ang)*dist).toFixed(1)+'px'); w.appendChild(sp); setTimeout(()=>sp.remove(),650); } H('shatter'); }; })($mw.root);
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
