/*! motion-wild v0.2.0 · balloon-pop · Balloon Inflate & Pop · MIT */
const ID = 'balloon-pop@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wa22-toy{display:block;width:100%;height:100%;min-width:0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;-webkit-tap-highlight-color:transparent}`;
let uid=0;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback } = {}) {
  const $mw = $scope(el, onFeedback);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const A='var(--acc)';
  const F='var(--fg)';
  const D='var(--dim)';
  const C='var(--card-2)';
  const R='var(--red)';
  const {sin,cos,abs,round,PI,atan2,hypot}=Math;
  const rad=PI/180;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const group=(tr,body,o=1)=>`<g transform="${tr}" opacity="${o}">${body}</g>`;
  const rot=(a,body,x=80,y=56)=>group(`rotate(${a} ${x} ${y})`,body);
  const at=(x,y,body,o=1)=>group(`translate(${x} ${y})`,body,o);
  const paint=(f,s,w)=>`fill="${f}" stroke="${s}" stroke-width="${w}"`;
  const box=(x,y,b,h,r=0,f=C,s='none',w=1)=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" ${paint(f,s,w)}/>`;
  const path=(d,f='none',s='none',w=1)=>`<path d="${d}" ${paint(f,s,w)}/>`;
  const line=(d,s=D,w=1)=>path(d,'none',s,w);
  const burst=(x,y,t,n=14,size=29)=>at(x,y,many(n,i=>rot(i*360/n,box(-1,-(5+size*t*(.6+i%4*.13)),2,5,1,[A,F,R][i%3]),0,0)),1-t);
  const buzz=k=>$mw.play(k);
  const name = "Balloon Inflate & Pop";
  const i = 21;
  (function (stage){
        const n=i+1, key='wa'+String(n).padStart(2,'0')+'-', tag=key+(++uid);
        stage.innerHTML=`<svg class="${key}toy" viewBox="0 0 160 112" stroke-linejoin="round" stroke-linecap="round" aria-label="${name}"></svg>`;
        const svg=stage.firstChild;
        let x=80,y=56,sx,sy,dx=0,dy=0,down=false,active,raf,start,prev,angle=0,v=0,base=0,step,held=0;
        let a=0,b=0,z=0,idx=0,seq=[],digits=[4,2,8],balls=[],last=-1,marks=[],faces=[[0,1,2,3],[1,2,3,0],[2,3,0,1]];
        const hit=(value,kind='tick')=>{if(step!==value){step=value;buzz(kind)}};
        function run(ms,fn){
          cancelAnimationFrame(raf);
          const begin=performance.now();
          function frame(now){
            if(!svg.parentNode || (!svg.isConnected && now>begin))return;
            const t=clamp((now-begin)/ms);
            fn(t); draw();
            if(t<1)raf=requestAnimationFrame(frame);
          }
          frame(begin);
        }
        const ease=t=>1-(1-t)**3;
        function gesture(phase){
          const first=phase===0,end=phase===2,drag=hypot(dx,dy)>4;
          const theta=atan2(x-80,56-y)/rad;
          if(first){base=v;prev=theta;step=undefined;held=0}
          const delta=(theta-prev+540)%360-180;
          prev=theta;
          { if(first){z=0;run(1350,t=>{
                v=clamp(t*1.5);
                if(t<2/3)hit(Math.floor(v*4),'heartbeat');
                else {hit('pop','bubble');z=1+(t*3-2)}
              })}
              if(end){const q=v,pop=z;run(550,t=>{
                v=q*(1-t)**2;
                if(pop){z=pop+(2-pop)*clamp(t*2);if(t>=.5){z=0;v=0}}
              })} }
          draw();
        }
        function pointer(e,phase){
          if(phase===0){
            if(down)return;
            active=e.pointerId;svg.setPointerCapture(active);down=true;
            cancelAnimationFrame(raf);start=e.timeStamp;
          }else if(!down||active!==e.pointerId)return;
          const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
          x=clamp(p.x,0,160);y=clamp(p.y,0,112);
          if(!phase){sx=x;sy=y}
          dx=x-sx;dy=y-sy;held=e.timeStamp-start;
          if(phase===2)down=false;
          gesture(phase);
        }
        ['pointerdown','pointermove','pointerup','pointercancel'].forEach((ev,j)=>svg.addEventListener(ev,e=>pointer(e,Math.min(j,2))));
        function pattern(j){
          const u=j%13-6,w=Math.floor(j/13)-3;
          return [abs(w-round(2*sin(u)))<1,abs(u)+abs(w)*2<6,(u*u+w*w)%5<2][idx];
        }
        function draw(){
          let out='';
          const clip=(shape,body)=>`<clipPath id="${tag}">${shape}</clipPath><g clip-path="url(#${tag})">${body}</g>`;
          const mountain=path('M8 87L49 37 71 62 105 20 152 85V103H8Z',D)+path('M8 98L66 55 84 73 120 49 152 75V104H8Z',F);
          const flame=(xx,yy)=>at(xx,yy,group(`scale(${v})`,path('M0 0Q-15 -4 -5 -18L-3 -12Q4 -21 2 -30Q20 -4 0 0',R)+path('M0 0Q-8 -6 3 -15Q9 -2 0 0',A)));
          { out=z?burst(80,53,z-1,26,43):at(80,48,group(`scale(${.75+v*.51})`,path('M0 34C-39 18 -38 -33 0 -33S39 18 0 34L5 39H-5Z',R)+line('M-17 -10Q-15 -18 -9 -20',F,4)+line('M0 39q-3 4 0 9',D))); }
          svg.innerHTML=out;
        }
        draw();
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
