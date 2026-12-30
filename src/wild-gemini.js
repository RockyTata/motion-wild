window.WILD_DEMOS = window.WILD_DEMOS || [];
(() => {
  const H = (k, t) => window.WILD_HAPTIC?.play(k, t);
  // 只报状态变成了什么，没人接就什么都不做
  const emit = (v) => window.WILD_HAPTIC?.change?.(v);
  const s = document.createElement('style');
  s.textContent = `
  /* 68 书脊摊平 */
  .wg68{display:flex;perspective:420px;cursor:pointer;gap:1px}
  .wg68-p{width:54px;height:68px;background:var(--card);border:1px solid var(--line);border-radius:3px 8px 8px 3px;padding:6px;font-size:10px;font-weight:700;display:flex;flex-direction:column;justify-content:space-between;transition:transform .52s cubic-bezier(.22,1.2,.36,1),border-color .2s}
  .wg68-p.l{border-radius:8px 3px 3px 8px;transform-origin:right;transform:rotateY(36deg)}
  .wg68-p.r{transform-origin:left;transform:rotateY(-36deg)}
  .wg68.on .wg68-p{transform:rotateY(0);border-color:var(--acc)}
  /* 69 日晷投影 */
  .wg69{width:100%;height:100%;display:grid;place-items:center;touch-action:none;position:relative;cursor:ew-resize}
  .wg69-d{width:76px;height:76px;border-radius:50%;border:1px solid var(--line);background:var(--card);position:relative;display:grid;place-items:center}
  .wg69-sh{position:absolute;left:50%;top:50%;width:34px;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--acc),transparent);transform-origin:left center;opacity:.75}
  .wg69-pin{width:8px;height:8px;border-radius:50%;background:var(--acc);z-index:2}
  .wg69-t{position:absolute;bottom:4px;font-family:ui-monospace,Menlo,monospace;font-size:9.5px;color:var(--dim)}
  /* 70 宣纸晕染 */
  .wg70{width:100%;height:100%;position:relative;cursor:pointer;display:grid;place-items:center;font-size:11px;color:var(--dim)}
  .wg70-ink{position:absolute;border-radius:50%;background:radial-gradient(circle,var(--acc) 0%,transparent 72%);pointer-events:none;transform:translate(-50%,-50%) scale(.15);opacity:.65;transition:transform .9s cubic-bezier(.16,1,.3,1),opacity .9s ease}
  .wg70-ink.go{transform:translate(-50%,-50%) scale(1.6);opacity:0}
  /* 71 建筑蓝图标注 */
  .wg71{width:100%;height:100%;display:grid;place-items:center;cursor:pointer}
  .wg71-b{width:74px;height:44px;border:1.5px solid var(--acc);position:relative;display:grid;place-items:center;font-family:ui-monospace,Menlo,monospace;font-size:10px;font-weight:700;transition:width .4s cubic-bezier(.22,1.25,.36,1),height .4s cubic-bezier(.22,1.25,.36,1)}
  .wg71-b.on{width:116px;height:58px}
  .wg71-b::before{content:attr(data-w);position:absolute;top:-16px;font-size:9px;color:var(--acc)}
  .wg71-b::after{content:attr(data-h);position:absolute;right:-30px;font-size:9px;color:var(--dim)}
  /* 72 唱片抽套 */
  .wg72{position:relative;width:118px;height:66px;cursor:pointer}
  .wg72-disc{position:absolute;left:22px;top:3px;width:60px;height:60px;border-radius:50%;background:repeating-radial-gradient(circle,#111 0 3px,#26242c 3px 5px);border:1px solid var(--line);display:grid;place-items:center;transition:transform .48s cubic-bezier(.22,1.25,.36,1)}
  .wg72-disc i{width:18px;height:18px;border-radius:50%;background:var(--acc)}
  .wg72.on .wg72-disc{transform:translateX(34px) rotate(120deg)}
  .wg72-cov{position:absolute;left:8px;top:0;width:66px;height:66px;border-radius:7px;background:var(--card);border:1px solid var(--line);padding:7px;font-size:10px;font-weight:800;display:flex;flex-direction:column;justify-content:space-between;z-index:2}
  /* 73 打字机回车 */
  .wg73{width:138px;cursor:pointer}
  .wg73-p{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:6px 8px;font-family:ui-monospace,Menlo,monospace;font-size:11px;min-height:48px;transition:transform .34s cubic-bezier(.22,1.35,.36,1)}
  .wg73-p.ret{transform:translateX(-14px)}
  /* 74 扇形色卡 */
  .wg74{width:100%;height:100%;display:grid;place-items:center;cursor:pointer;position:relative}
  .wg74-c{position:absolute;width:28px;height:64px;border-radius:6px;transform-origin:bottom center;border:1px solid rgba(0,0,0,.25);transition:transform .45s cubic-bezier(.22,1.3,.36,1)}
  /* 75 相机对焦锁定 */
  .wg75{width:100%;height:100%;position:relative;cursor:crosshair;display:grid;place-items:center;font-size:10.5px;color:var(--dim)}
  .wg75-box{position:absolute;width:40px;height:40px;border:1.5px solid var(--acc);border-radius:4px;transform:translate(-50%,-50%) scale(1.4);opacity:0;pointer-events:none;transition:transform .24s cubic-bezier(.22,1.25,.36,1),opacity .2s,border-color .2s}
  .wg75-box.lock{opacity:1;transform:translate(-50%,-50%) scale(1);border-color:var(--ok)}
  /* 76 景深虚化调节 */
  .wg76{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer}
  .wg76-r{display:flex;gap:10px;font-size:14px;font-weight:900}
  .wg76-r span{transition:filter .35s,transform .35s,color .35s}
  /* 77 盲文凸点摸读 */
  .wg77{display:grid;grid-template-columns:repeat(6,16px);gap:6px;touch-action:none}
  .wg77-d{width:16px;height:16px;border-radius:50%;background:var(--card);border:1px solid var(--line);transition:transform .22s cubic-bezier(.22,1.5,.36,1),background .2s}
  .wg77-d.on{background:var(--acc);border-color:var(--acc);transform:scale(1.25)}
  /* 78 织物波纹 */
  .wg78{display:flex;gap:4px;align-items:center;height:66px;touch-action:none;cursor:pointer}
  .wg78-s{width:5px;height:44px;border-radius:3px;background:var(--line);transition:height .28s cubic-bezier(.22,1.4,.36,1),background .2s}
  .wg78-s.hot{height:64px;background:var(--acc)}
  /* 79 莫比乌斯环 */
  .wg79{width:100%;height:100%;display:grid;place-items:center;cursor:pointer}
  .wg79 svg{transition:transform .6s cubic-bezier(.22,1.25,.36,1)}
  .wg79.on svg{transform:rotate(180deg) scale(1.08)}
  /* 80 等高线隆起 */
  .wg80{width:100%;height:100%;display:grid;place-items:center;cursor:pointer;position:relative}
  .wg80-r{position:absolute;border-radius:50%;border:1px solid var(--acc);transition:transform .45s cubic-bezier(.22,1.35,.36,1),opacity .3s}
  /* 81 音叉共振 */
  .wg81{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer}
  .wg81-f{width:34px;height:52px;position:relative}
  .wg81-f.vib{animation:wg81v .45s ease-out}
  @keyframes wg81v{0%,100%{transform:translateX(0)}15%{transform:translateX(-4px)}35%{transform:translateX(3.5px)}55%{transform:translateX(-2.5px)}75%{transform:translateX(1.5px)}}
  /* 82 星座连线 */
  .wg82{width:100%;height:100%;cursor:pointer}
  /* 83 擦玻璃起雾 */
  .wg83{width:100%;height:100%;position:relative;display:grid;place-items:center;touch-action:none;cursor:pointer}
  .wg83-tx{font-size:15px;font-weight:900;color:var(--acc)}
  .wg83-fog{position:absolute;inset:0;background:var(--card);opacity:.92;backdrop-filter:blur(8px);display:grid;place-items:center;font-size:11px;color:var(--dim);transition:opacity .35s}
  /* 84 灯塔扫光 */
  .wg84{width:100%;height:100%;position:relative;display:grid;place-items:center;cursor:pointer;overflow:hidden}
  .wg84-beam{position:absolute;left:50%;top:50%;width:120px;height:40px;background:linear-gradient(90deg,rgba(245,181,131,.45),transparent);transform-origin:left center;transition:transform .55s cubic-bezier(.22,1.2,.36,1);pointer-events:none}
  .wg84-c{width:14px;height:14px;border-radius:50%;background:var(--acc);z-index:2}
  /* 85 活字铅印 */
  .wg85{display:flex;gap:5px;cursor:pointer}
  .wg85-b{width:28px;height:36px;border-radius:6px;background:var(--card);border:1px solid var(--line);box-shadow:0 4px 0 var(--line);display:grid;place-items:center;font-size:14px;font-weight:900;transition:transform .14s,box-shadow .14s,border-color .2s}
  .wg85-b.dn{transform:translateY(3px);box-shadow:0 1px 0 var(--acc);border-color:var(--acc);color:var(--acc)}
  /* 86 折扇展开 */
  .wg86{width:100%;height:100%;display:grid;place-items:center;cursor:pointer;position:relative;padding-top:26px}
  .wg86-r{position:absolute;bottom:14px;width:16px;height:60px;border-radius:4px 4px 2px 2px;background:var(--card);border:1px solid var(--line);transform-origin:bottom center;transition:transform .48s cubic-bezier(.22,1.28,.36,1),border-color .25s}
  .wg86.on .wg86-r{border-color:var(--acc)}
  /* 87 电梯楼层灯 */
  .wg87{display:flex;align-items:center;gap:10px;cursor:pointer}
  .wg87-num{font-family:ui-monospace,Menlo,monospace;font-size:26px;font-weight:900;color:var(--acc);width:36px;text-align:center}
  .wg87-ar{font-size:14px;color:var(--ok);transition:transform .25s}
  /* 88 底片透光 */
  .wg88{width:128px;height:66px;border-radius:8px;border:1px solid var(--line);background:var(--card);display:grid;place-items:center;font-size:13px;font-weight:900;cursor:pointer;transition:filter .35s,background .35s}
  .wg88.neg{filter:invert(1) sepia(.35)}
  /* 89 指尖推沙 */
  .wg89{width:100%;height:100%;touch-action:none;cursor:crosshair}
  /* 90 电子木鱼 */
  .wg90{width:100%;height:100%;display:grid;place-items:center;position:relative;cursor:pointer}
  .wg90-f{width:56px;height:44px;border-radius:26px 26px 20px 20px;background:var(--card);border:2px solid var(--acc);display:grid;place-items:center;font-size:12px;font-weight:900;transition:transform .14s cubic-bezier(.22,1.5,.36,1)}
  .wg90-f.hit{transform:scale(.88)}
  .wg90-p{position:absolute;font-size:11px;font-weight:800;color:var(--acc);pointer-events:none;animation:wg90f .65s ease-out forwards}
  @keyframes wg90f{from{opacity:1;transform:translateY(-8px)}to{opacity:0;transform:translateY(-36px)}}
  /* 91 钟摆衰减 */
  .wg91{width:100%;height:100%;display:flex;justify-content:center;cursor:pointer}
  .wg91-arm{width:2px;height:66px;background:var(--line);transform-origin:top center;position:relative;margin-top:8px}
  .wg91-bob{position:absolute;bottom:-8px;left:-8px;width:18px;height:18px;border-radius:50%;background:var(--acc)}
  /* 92 光栅动画条 */
  .wg92{width:132px;height:68px;border-radius:9px;border:1px solid var(--line);position:relative;overflow:hidden;touch-action:none;cursor:ew-resize;display:grid;place-items:center;font-size:14px;font-weight:900;color:var(--acc)}
  .wg92-g{position:absolute;inset:0;background:repeating-linear-gradient(90deg,var(--bg) 0 4px,transparent 4px 8px);transition:transform .08s linear}
  /* 93 水银分裂吸合 */
  .wg93{width:100%;height:100%;display:grid;place-items:center;cursor:pointer;position:relative}
  .wg93-d{position:absolute;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--acc) 55%,#7c4f2b);transition:transform .46s cubic-bezier(.22,1.35,.36,1)}
  /* 94 音乐盒滚筒 */
  .wg94{display:flex;gap:5px;align-items:flex-end;height:56px;cursor:pointer}
  .wg94-t{width:8px;border-radius:3px;background:var(--card);border:1px solid var(--line);transition:transform .16s,background .16s}
  .wg94-t.pl{transform:translateY(-8px);background:var(--acc);border-color:var(--acc)}
  /* 95 激光灼刻 */
  .wg95{width:132px;height:58px;border-radius:9px;background:var(--card);border:1px solid var(--line);position:relative;display:grid;place-items:center;cursor:pointer;overflow:hidden}
  .wg95-tx{font-family:ui-monospace,Menlo,monospace;font-size:13px;font-weight:900;letter-spacing:2px;color:var(--acc);clip-path:inset(0 100% 0 0);transition:clip-path .65s linear}
  .wg95.on .wg95-tx{clip-path:inset(0 0 0 0)}
  .wg95-beam{position:absolute;top:0;bottom:0;width:2px;background:var(--acc);left:0;opacity:0;transition:left .65s linear,opacity .15s}
  .wg95.on .wg95-beam{left:100%;opacity:1}
  /* 96 磁悬浮微倾 */
  .wg96{width:110px;height:64px;border-radius:11px;background:var(--card);border:1px solid var(--acc);display:grid;place-items:center;font-size:11.5px;font-weight:800;cursor:pointer;transition:transform .36s cubic-bezier(.22,1.3,.36,1),box-shadow .36s;box-shadow:0 8px 14px rgba(0,0,0,.35)}
  .wg96.on{transform:translateY(-7px) rotate(-3deg);box-shadow:0 18px 22px rgba(0,0,0,.45)}
  /* 97 丝带书签下拉 */
  .wg97{width:100%;height:100%;position:relative;display:flex;justify-content:center;cursor:pointer}
  .wg97-r{width:28px;height:44px;background:var(--acc);clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%);transition:height .4s cubic-bezier(.22,1.35,.36,1);display:grid;place-items:center;color:#140F0B;font-size:10px;font-weight:900}
  .wg97.on .wg97-r{height:82px}
  /* 98 拖动日食 */
  .wg98{width:100%;height:100%;display:grid;place-items:center;position:relative;touch-action:none;cursor:ew-resize}
  .wg98-sun{width:46px;height:46px;border-radius:50%;background:var(--acc);box-shadow:0 0 18px rgba(245,181,131,.45)}
  .wg98-moon{position:absolute;width:44px;height:44px;border-radius:50%;background:var(--bg);transform:translateX(-28px);transition:transform .12s linear}
  /* 99 咖啡拉花涡流 */
  .wg99{width:100%;height:100%;display:grid;place-items:center;cursor:pointer}
  .wg99-cup{width:68px;height:68px;border-radius:50%;border:2px solid var(--line);background:radial-gradient(circle,#5c3a21,#2b1a0e);display:grid;place-items:center;overflow:hidden}
  .wg99-latte{width:40px;height:40px;border-radius:50% 50% 50% 12%;border:3px solid var(--acc);transition:transform .7s cubic-bezier(.22,1.25,.36,1)}
  .wg99.on .wg99-latte{transform:rotate(360deg) scale(1.12)}
  /* 100 终章烟花 */
  .wg100{width:100%;height:100%;position:relative;display:grid;place-items:center;cursor:pointer;overflow:hidden}
  .wg100-sp{position:absolute;width:5px;height:5px;border-radius:50%;pointer-events:none;animation:wg100b .72s cubic-bezier(.16,1,.3,1) forwards}
  @keyframes wg100b{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(var(--x),var(--y)) scale(.2)}}
  `;
  document.head.appendChild(s);

  window.WILD_DEMOS.push(
    { rank:68, id:'book-spine-open', name:'纸书书脊摊平', maker:'Gemini', cat:'光影空间', vibe:'Editorial Print', note:'双页带书脊夹角，点击像真书一样咔嗒摊平，适合书房和阅读器入口。',
      mount(st){ st.innerHTML=`<div class="wg68"><div class="wg68-p l"><b>第壹章</b><small style="color:var(--dim)">左页</small></div><div class="wg68-p r"><b>点摊平</b><small style="color:var(--acc)">右页</small></div></div>`; st.firstElementChild.onclick=function(){ emit(this.classList.toggle('on')); H('spring'); }; } },
    { rank:69, id:'sundial-shadow', name:'日晷投影旋盘', maker:'Gemini', cat:'光影空间', vibe:'Braun / 日晷', note:'左右拖动或点击，太阳角度与投影同步旋转，实时报时带刻度轻震。',
      mount(st){ let ang=30, last=30; st.innerHTML=`<div class="wg69"><div class="wg69-d"><div class="wg69-sh" style="transform:rotate(${ang}deg)"></div><div class="wg69-pin"></div></div><span class="wg69-t">10:00 · 拖动</span></div>`; const w=st.firstElementChild, sh=w.querySelector('.wg69-sh'), tx=w.querySelector('.wg69-t'); let dg=false, sx=0, sa=30; const upd=()=>{ sh.style.transform=`rotate(${ang}deg)`; const hr=Math.floor(((ang%360+360)%360)/30)+6; tx.textContent=`${String(hr>23?hr-24:hr).padStart(2,'0')}:00 · 日晷`; emit(hr>23?hr-24:hr); if(Math.abs(ang-last)>=15){ last=ang; H('tick'); } }; w.onpointerdown=e=>{ dg=true; sx=e.clientX; sa=ang; w.setPointerCapture(e.pointerId); }; w.onpointermove=e=>{ if(!dg)return; ang=sa+(e.clientX-sx)*1.6; upd(); }; w.onpointerup=()=>{ if(dg&&ang===sa){ ang+=45; upd(); } dg=false; }; } },
    { rank:70, id:'xuan-ink-bloom', name:'宣纸水墨晕染', maker:'Gemini', cat:'光影空间', vibe:'东方水墨', note:'点哪里就在指尖落下一滴暖墨缓缓晕开，伴随轻柔触觉反馈。',
      mount(st){ st.innerHTML=`<div class="wg70">点任意位置落墨</div>`; const w=st.firstElementChild; w.onclick=e=>{ const r=w.getBoundingClientRect(), d=document.createElement('i'); d.className='wg70-ink'; d.style.width=d.style.height='56px'; d.style.left=(e.clientX-r.left)+'px'; d.style.top=(e.clientY-r.top)+'px'; w.appendChild(d); requestAnimationFrame(()=>d.classList.add('go')); setTimeout(()=>d.remove(),920); H('bubble'); }; } },
    { rank:71, id:'blueprint-dim', name:'建筑蓝图标尺', maker:'Gemini', cat:'光影空间', vibe:'建筑制图', note:'点击放大容器时四边标尺数值实时重算，极客设计感拉满。',
      mount(st){ st.innerHTML=`<div class="wg71"><div class="wg71-b" data-w="74 mm" data-h="44">点我扩尺</div></div>`; const b=st.querySelector('.wg71-b'); st.firstElementChild.onclick=()=>{ const on=b.classList.toggle('on'); emit(on); b.dataset.w=on?'116 mm':'74 mm'; b.dataset.h=on?'58':'44'; H('zip'); }; } },
    { rank:72, id:'vinyl-sleeve-pull', name:'唱片封套抽出', maker:'Gemini', cat:'机械拟物', vibe:'ECM Records', note:'点击黑胶唱片从方正封套里旋转滑出半张，音乐卡交互绝配。',
      mount(st){ st.innerHTML=`<div class="wg72"><div class="wg72-disc"><i></i></div><div class="wg72-cov"><span>SIDE A</span><small style="color:var(--acc)">点抽唱片</small></div></div>`; st.firstElementChild.onclick=function(){ emit(this.classList.toggle('on')); H('spring'); }; } },
    { rank:73, id:'typewriter-carriage', name:'打字机咔嗒回车', maker:'Gemini', cat:'文字实验', vibe:'复古机械', note:'点一下敲出下一句并模拟机械字车咔嗒左推回车。',
      mount(st){ const ls=['第一行：敢想','第二行：敢做','第三行：克制']; let i=0; st.innerHTML=`<div class="wg73"><div class="wg73-p">${ls[0]}</div></div>`; const p=st.querySelector('.wg73-p'); st.firstElementChild.onclick=()=>{ i=(i+1)%3; emit(i); p.classList.add('ret'); H('thud'); setTimeout(()=>{ p.textContent=ls[i]; p.classList.remove('ret'); H('tick'); },170); }; } },
    { rank:74, id:'pantone-fan', name:'色卡扇形展开', maker:'Gemini', cat:'趣味戏法', vibe:'Pantone 色卡', note:'5 片色卡收成一叠，点一下优雅扇形摊开供单手挑色。',
      mount(st){ const cs=['#F5B583','#E8857A','#91D5A2','#8AB4F8','#C7A2F5'], angs=[-36,-18,0,18,36]; let open=false; st.innerHTML=`<div class="wg74">${cs.map(c=>`<div class="wg74-c" style="background:${c}"></div>`).join('')}</div>`; const cards=[...st.querySelectorAll('.wg74-c')]; st.firstElementChild.onclick=()=>{ open=!open; emit(open); cards.forEach((c,i)=>c.style.transform=open?`rotate(${angs[i]}deg) translateY(-6px)`:'rotate(0)'); H(open?'zip':'tick'); }; } },
    { rank:75, id:'camera-af-lock', name:'相机绿框合焦', maker:'Gemini', cat:'机械拟物', vibe:'Leica / 相机', note:'点舞台任意处弹出取景对焦框，瞬间收缩变绿锁定并给一记确认双震。',
      mount(st){ st.innerHTML=`<div class="wg75">点任意处对焦<div class="wg75-box"></div></div>`; const w=st.firstElementChild, box=w.querySelector('.wg75-box'); let tm; w.onclick=e=>{ const r=w.getBoundingClientRect(); box.classList.remove('lock'); box.style.left=(e.clientX-r.left)+'px'; box.style.top=(e.clientY-r.top)+'px'; void box.offsetWidth; box.classList.add('lock'); H('tick'); clearTimeout(tm); tm=setTimeout(()=>H('confirm'),180); }; } },
    { rank:76, id:'aperture-dof', name:'光圈景深切焦', maker:'Gemini', cat:'光影空间', vibe:'光学摄影', note:'点击在前景、中景、背景间切换合焦点，未对焦层柔和虚化。',
      mount(st){ let f=0; st.innerHTML=`<div class="wg76"><div class="wg76-r"><span>前景</span><span>中景</span><span>远景</span></div><small style="font-size:10px;color:var(--dim)">点一下切换焦点</small></div>`; const sp=[...st.querySelectorAll('.wg76-r span')]; const upd=()=>sp.forEach((x,i)=>{ x.style.filter=i===f?'blur(0)':'blur(2.6px)'; x.style.color=i===f?'var(--acc)':'var(--dim)'; x.style.transform=i===f?'scale(1.12)':'scale(.95)'; }); upd(); st.firstElementChild.onclick=()=>{ f=(f+1)%3; emit(f); upd(); H('tick'); }; } },
    { rank:77, id:'braille-touch-dots', name:'盲文凸点摸读', maker:'Gemini', cat:'解压感官', vibe:'触觉无障碍', note:'手指滑过 12 颗凸点，每摸到一颗立刻弹起并触发一次极轻盲文点震。',
      mount(st){ st.innerHTML=`<div class="wg77">${Array.from({length:12}).map(()=>`<i class="wg77-d"></i>`).join('')}</div>`; const w=st.firstElementChild; const ds=[...w.children]; let last=null; const hit=(e)=>{ const el=document.elementFromPoint(e.clientX,e.clientY); if(el&&el.classList.contains('wg77-d')&&el!==last){ last=el; el.classList.toggle('on'); emit(ds.map(d=>d.classList.contains('on'))); H('tick',24); } }; w.onpointerdown=hit; w.onpointermove=e=>{ if(e.buttons||e.pointerType==='touch')hit(e); }; w.onpointerup=()=>{ last=null; }; } },
    { rank:78, id:'fabric-wave-strings', name:'织物琴弦波纹', maker:'Gemini', cat:'解压感官', vibe:'触觉织物', note:'手指横扫 12 根竖线，像拨动织物或竖琴一样掀起起伏波浪与轻震。',
      mount(st){ st.innerHTML=`<div class="wg78">${Array.from({length:12}).map(()=>`<i class="wg78-s"></i>`).join('')}</div>`; const w=st.firstElementChild; const ss=[...w.children]; let last=-1; /* 弦只有 5px 宽，手指多半落在缝里：按横坐标找最近的一根，扫得快就把中间跨过的也补上 */ const hot=i=>{ const el=ss[i]; el.classList.add('hot'); H('tick',22); setTimeout(()=>el.classList.remove('hot'),260); }; const hit=e=>{ const r=w.getBoundingClientRect(), i=Math.max(0,Math.min(11,Math.floor((e.clientX-r.left)/r.width*12))); if(i===last)return; if(last<0)hot(i); else for(let j=last,d=i>last?1:-1;j!==i;)hot(j+=d); last=i; }; w.onpointerdown=hit; w.onpointermove=e=>{ if(e.buttons||e.pointerType==='touch')hit(e); }; w.onpointerup=w.onpointerleave=()=>{ last=-1; }; } },
    { rank:79, id:'mobius-loop', name:'极简莫比乌斯', maker:'Gemini', cat:'光影空间', vibe:'几何美学', note:'点击无限双环丝滑翻转 180 度，克制又带一点数学优雅。',
      mount(st){ st.innerHTML=`<div class="wg79"><svg width="88" height="44" viewBox="0 0 88 44"><path d="M22 22c0-11 10-16 22 0s22 11 22 0-10-16-22 0-22 11-22 0z" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/></svg></div>`; st.firstElementChild.onclick=function(){ emit(this.classList.toggle('on')); H('spring'); }; } },
    { rank:80, id:'topo-contour-rise', name:'等高线地形隆起', maker:'Gemini', cat:'光影空间', vibe:'地理制图', note:'点一下同心等高线按层级依次弹开隆起，像把平面地图捏成山丘。',
      mount(st){ st.innerHTML=`<div class="wg80">${[26,44,62,80].map((d,i)=>`<i class="wg80-r" style="width:${d}px;height:${d*0.62}px;opacity:${.9-i*.18}"></i>`).join('')}</div>`; const rs=[...st.querySelectorAll('.wg80-r')]; let up=false; st.firstElementChild.onclick=()=>{ up=!up; emit(up); rs.forEach((r,i)=>r.style.transform=up?`translateY(${-(3-i)*5}px) scale(${1.08})`:''); H('zip'); }; } },
    { rank:81, id:'tuning-fork-ring', name:'音叉敲击共振', maker:'Gemini', cat:'解压感官', vibe:'声学实体', note:'敲一下极简音叉，叉臂高频微颤并伴随琴弦衰减式连震。',
      mount(st){ st.innerHTML=`<div class="wg81"><svg class="wg81-f" viewBox="0 0 34 52"><path d="M9 4v22a8 8 0 0 0 16 0V4M17 34v14" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/></svg><small style="font-size:10px;color:var(--dim)">敲一下共振</small></div>`; const f=st.querySelector('.wg81-f'); st.firstElementChild.onclick=()=>{ f.classList.remove('vib'); void f.offsetWidth; f.classList.add('vib'); H('pluck'); }; } },
    { rank:82, id:'star-constellation', name:'星图连线点亮', maker:'Gemini', cat:'光影空间', vibe:'天文星图', note:'每点一次依次把暗星用暖金线连成星座，全连亮后给确认双震。',
      mount(st){ const pts=[[24,72],[54,32],[88,46],[122,26],[138,70]]; let k=1; const draw=()=>{ st.innerHTML=`<svg class="wg82" viewBox="0 0 160 100"><polyline points="${pts.slice(0,k).map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="1.8"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i<k?4:2.5}" fill="${i<k?'var(--acc)':'var(--dim)'}"/>`).join('')}</svg>`; st.firstElementChild.onclick=()=>{ k=k>=pts.length?1:k+1; emit(k); draw(); H(k===pts.length?'confirm':'tick'); }; }; draw(); } },
    { rank:83, id:'foggy-glass-wipe', name:'起雾玻璃擦字', maker:'Gemini', cat:'解压感官', vibe:'冬日车窗', note:'在起雾玻璃上抹几下逐渐擦亮底下的暖橙大字，擦净自动清雾。',
      mount(st){ let op=0.92; st.innerHTML=`<div class="wg83"><span class="wg83-tx">擦亮看见字</span><div class="wg83-fog">按住左右擦雾</div></div>`; const w=st.firstElementChild, fog=w.querySelector('.wg83-fog'); const wipe=()=>{ op=op<=0.05?0.92:Math.max(0,op-0.22); emit(1-op); fog.style.opacity=op; H(op<=0.05?'confirm':'tick',55); }; w.onpointermove=e=>{ if(e.buttons||e.pointerType==='touch')wipe(); }; w.onclick=wipe; } },
    { rank:84, id:'lighthouse-sweep', name:'灯塔光束旋转', maker:'Gemini', cat:'光影空间', vibe:'极简灯塔', note:'点一下灯塔光束转过 90 度扫过暗夜，克制有氛围。',
      mount(st){ let a=-20; st.innerHTML=`<div class="wg84"><div class="wg84-beam" style="transform:rotate(${a}deg)"></div><i class="wg84-c"></i></div>`; const b=st.querySelector('.wg84-beam'); st.firstElementChild.onclick=()=>{ a+=90; emit((a%360+360)%360); b.style.transform=`rotate(${a}deg)`; H('tap'); }; } },
    { rank:85, id:'letterpress-blocks', name:'活字铅块压印', maker:'Gemini', cat:'机械拟物', vibe:'活字印刷', note:'按下铅字块像真印刷一样下沉出墨并给一记沉稳重击震动。',
      mount(st){ st.innerHTML=`<div class="wg85">${['活','字','印'].map(t=>`<div class="wg85-b">${t}</div>`).join('')}</div>`; st.querySelectorAll('.wg85-b').forEach((b,i,all)=>b.onclick=()=>{ b.classList.toggle('dn'); emit([...all].map(x=>x.classList.contains('dn'))); H('thud'); }); } },
    { rank:86, id:'folding-fan-open', name:'东方折扇展收', maker:'Gemini', cat:'趣味戏法', vibe:'东方器物', note:'7 根扇骨收成一束，点击按物理角度优雅展开成半圆。',
      mount(st){ const angs=[-54,-36,-18,0,18,36,54]; st.innerHTML=`<div class="wg86">${angs.map(()=>`<i class="wg86-r"></i>`).join('')}</div>`; const w=st.firstElementChild, rs=[...w.querySelectorAll('.wg86-r')]; w.onclick=()=>{ const on=w.classList.toggle('on'); emit(on); rs.forEach((r,i)=>r.style.transform=on?`rotate(${angs[i]}deg)`:'rotate(0)'); H(on?'zip':'tick'); }; } },
    { rank:87, id:'elevator-floor-led', name:'电梯楼层滚灯', maker:'Gemini', cat:'机械拟物', vibe:'建筑空间', note:'点一下模拟电梯爬楼数字逐层跳灯，停靠楼层叮一下确认双震。',
      mount(st){ let fl=8, busy=false; st.innerHTML=`<div class="wg87"><span class="wg87-ar">▲</span><span class="wg87-num">08</span><small style="font-size:10px;color:var(--dim)">点坐电梯</small></div>`; const n=st.querySelector('.wg87-num'), ar=st.querySelector('.wg87-ar'); st.firstElementChild.onclick=()=>{ if(busy)return; busy=true; const target=fl>15?3:fl+5, dir=target>fl?1:-1; ar.textContent=dir>0?'▲':'▼'; const iv=setInterval(()=>{ fl+=dir; n.textContent=String(fl).padStart(2,'0'); H('tick',40); if(fl===target){ clearInterval(iv); busy=false; emit(fl); H('confirm',20); } },110); }; } },
    { rank:88, id:'film-negative-light', name:'胶片底片透光', maker:'Gemini', cat:'光影空间', vibe:'暗房摄影', note:'点一下在胶片负片和正片显影之间瞬时翻转，暗房质感十足。',
      mount(st){ st.innerHTML=`<div class="wg88 neg">点我正片显影</div>`; st.firstElementChild.onclick=function(){ const neg=this.classList.toggle('neg'); emit(!neg); this.textContent=neg?'点我正片显影':'显影完成'; H('tap'); }; } },
    { rank:89, id:'zen-sand-draw', name:'枯山水指尖推沙', maker:'Gemini', cat:'解压感官', vibe:'禅意沙盘', note:'直接在沙盘上画线条推沙，再点一下轻抚平整。',
      mount(st){ st.innerHTML=`<canvas class="wg89" width="160" height="110"></canvas>`; const c=st.firstElementChild, ctx=c.getContext('2d'); let dg=false, lx=0, ly=0; const pt=e=>{ const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]; }; c.onpointerdown=e=>{ dg=true; [lx,ly]=pt(e); c.setPointerCapture(e.pointerId); H('tick'); }; c.onpointermove=e=>{ if(!dg)return; const [x,y]=pt(e); ctx.strokeStyle='#F5B583'; ctx.lineWidth=3; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(x,y); ctx.stroke(); lx=x; ly=y; H('tick',55); }; c.onpointerup=()=>{ dg=false; }; c.ondblclick=()=>{ ctx.clearRect(0,0,c.width,c.height); H('spring'); }; } },
    { rank:90, id:'wooden-fish-tap', name:'赛博木鱼积德', maker:'Gemini', cat:'解压感官', vibe:'解压上瘾', note:'敲一下木鱼压缩回弹、飘出「功德 +1」，配上沉稳敲击震动极解压。',
      mount(st){ let cnt=0; st.innerHTML=`<div class="wg90"><div class="wg90-f">功德 0</div></div>`; const w=st.firstElementChild, f=w.querySelector('.wg90-f'); w.onclick=()=>{ cnt++; emit(cnt); f.textContent=`功德 ${cnt}`; f.classList.add('hit'); setTimeout(()=>f.classList.remove('hit'),110); const p=document.createElement('span'); p.className='wg90-p'; p.textContent='功德 +1'; w.appendChild(p); setTimeout(()=>p.remove(),660); H('thud',20); }; } },
    { rank:91, id:'pendulum-decay', name:'重力钟摆衰减', maker:'Gemini', cat:'物理玩具', vibe:'经典物理', note:'轻推一下钟摆，按真实阻尼余弦自然来回摆动直到停稳。',
      mount(st){ st.innerHTML=`<div class="wg91"><div class="wg91-arm"><i class="wg91-bob"></i></div></div>`; const arm=st.querySelector('.wg91-arm'); let raf=0; st.firstElementChild.onclick=()=>{ cancelAnimationFrame(raf); const t0=performance.now(); H('tap'); const tick=t=>{ const dt=(t-t0)/1000; if(dt>2.6){ arm.style.transform=''; return; } const ang=38*Math.exp(-1.1*dt)*Math.cos(6.2*dt); arm.style.transform=`rotate(${ang.toFixed(1)}deg)`; raf=requestAnimationFrame(tick); }; raf=requestAnimationFrame(tick); }; } },
    { rank:92, id:'barrier-grid-scan', name:'光栅条纹显影', maker:'Gemini', cat:'趣味戏法', vibe:'视觉错觉', note:'左右拖动黑色光栅条，底下隐藏文字随条纹错位产生动态显影错觉。',
      mount(st){ st.innerHTML=`<div class="wg92"><span>拖动看光栅</span><div class="wg92-g"></div></div>`; const w=st.firstElementChild, g=w.querySelector('.wg92-g'); let dg=false, sx=0, x=0; w.onpointerdown=e=>{ dg=true; sx=e.clientX-x; w.setPointerCapture(e.pointerId); }; w.onpointermove=e=>{ if(!dg)return; x=e.clientX-sx; g.style.transform=`translateX(${(x%8)}px)`; H('tick',48); }; w.onpointerup=()=>{ dg=false; }; } },
    { rank:93, id:'mercury-split', name:'水银珠分裂吸合', maker:'Gemini', cat:'物理玩具', vibe:'液态金属', note:'点一下金属液滴弹裂成三颗，再点像水银一样吸回一颗大珠。',
      mount(st){ let sp=false; st.innerHTML=`<div class="wg93"><i class="wg93-d"></i><i class="wg93-d"></i><i class="wg93-d"></i></div>`; const ds=[...st.querySelectorAll('.wg93-d')]; st.firstElementChild.onclick=()=>{ sp=!sp; emit(sp); ds[0].style.transform=sp?'translate(-32px,0) scale(.72)':''; ds[2].style.transform=sp?'translate(32px,0) scale(.72)':''; H(sp?'bubble':'thud'); }; } },
    { rank:94, id:'music-box-comb', name:'音乐盒拨片滚奏', maker:'Gemini', cat:'机械拟物', vibe:'八音盒', note:'点一下 7 根金属音齿依次弹起演奏，手指跟着感受一串轻快琶音震动。',
      mount(st){ st.innerHTML=`<div class="wg94">${[26,30,34,38,42,46,50].map(h=>`<i class="wg94-t" style="height:${h}px"></i>`).join('')}</div>`; const ts=[...st.querySelectorAll('.wg94-t')]; st.firstElementChild.onclick=()=>ts.forEach((t,i)=>setTimeout(()=>{ t.classList.add('pl'); H('tick',20); setTimeout(()=>t.classList.remove('pl'),180); },i*70)); } },
    { rank:95, id:'laser-engrave', name:'激光束灼刻铭文', maker:'Gemini', cat:'光影空间', vibe:'精密加工', note:'点一下暖橙激光束从左扫到右，扫过之处逐字刻出铭文。',
      mount(st){ st.innerHTML=`<div class="wg95"><span class="wg95-tx">CRAFT · 1984</span><i class="wg95-beam"></i></div>`; const w=st.firstElementChild; w.onclick=()=>{ w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); H('zip'); }; } },
    { rank:96, id:'maglev-hover-card', name:'磁悬浮微倾漂浮', maker:'Gemini', cat:'光影空间', vibe:'悬浮质感', note:'点一下卡片脱离平面轻轻浮起并带微倾角，底部投影同步变远变柔。',
      mount(st){ st.innerHTML=`<div class="wg96">点我磁悬浮</div>`; st.firstElementChild.onclick=function(){ emit(this.classList.toggle('on')); H('spring'); }; } },
    { rank:97, id:'ribbon-bookmark-pull', name:'丝带书签下拉', maker:'Gemini', cat:'趣味戏法', vibe:'精装书感', note:'点一下暖橙丝带书签弹性拉长，适合藏目录或触发秘密彩蛋。',
      mount(st){ st.innerHTML=`<div class="wg97"><div class="wg97-r">拉</div></div>`; st.firstElementChild.onclick=function(){ emit(this.classList.toggle('on')); H('spring'); }; } },
    { rank:98, id:'solar-eclipse-drag', name:'指尖拖动日全食', maker:'Gemini', cat:'光影空间', vibe:'宇宙浪漫', note:'左右拖动黑月遮住暖橙太阳，刚好重合那一刻给一记心跳震动。',
      mount(st){ st.innerHTML=`<div class="wg98"><i class="wg98-sun"></i><i class="wg98-moon"></i></div>`; const w=st.firstElementChild, m=w.querySelector('.wg98-moon'); let dg=false, sx=0, x=-28, hit=false; w.onpointerdown=e=>{ dg=true; sx=e.clientX-x; w.setPointerCapture(e.pointerId); }; w.onpointermove=e=>{ if(!dg)return; const px=x; x=Math.max(-44,Math.min(44,e.clientX-sx)); m.style.transform=`translateX(${x}px)`; emit(1-Math.abs(x)/44); /* 拖得快会一步跨过正中间，跨过也算重合 */ if(!hit&&(Math.abs(x)<4||px*x<0)){ hit=true; H('heartbeat'); } else if(Math.abs(x)>10){ hit=false; } }; w.onpointerup=()=>{ if(dg&&Math.abs(x+28)<2){ x=0; m.style.transform='translateX(0)'; emit(1); H('heartbeat'); } dg=false; }; } },
    { rank:99, id:'latte-art-swirl', name:'咖啡拉花旋转', maker:'Gemini', cat:'解压感官', vibe:'咖啡美学', note:'点一下杯中奶泡拉花丝滑旋转绽放，给饮品或日常打卡加一点温度。',
      mount(st){ st.innerHTML=`<div class="wg99"><div class="wg99-cup"><div class="wg99-latte"></div></div></div>`; st.firstElementChild.onclick=function(){ emit(this.classList.toggle('on')); H('spring'); }; } },
    { rank:100, id:'finale-fireworks', name:'终章暖金烟花', maker:'Gemini', cat:'解压感官', vibe:'百大压轴', note:'点任意位置炸开 14 颗暖金火星礼花，配碎裂连震，百大原创压轴彩蛋。',
      mount(st){ st.innerHTML=`<div class="wg100"><span style="font-size:11.5px;font-weight:800;color:var(--acc)">点我放终章烟花</span></div>`; const w=st.firstElementChild, cs=['#F5B583','#E8857A','#91D5A2','#F1EDF0']; w.onclick=e=>{ const r=w.getBoundingClientRect(), cx=e.clientX-r.left, cy=e.clientY-r.top; for(let i=0;i<14;i++){ const sp=document.createElement('i'); sp.className='wg100-sp'; sp.style.left=cx+'px'; sp.style.top=cy+'px'; sp.style.background=cs[i%cs.length]; const ang=Math.PI*2*i/14+(Math.random()-.5)*.2, dist=24+Math.random()*32; sp.style.setProperty('--x',(Math.cos(ang)*dist).toFixed(1)+'px'); sp.style.setProperty('--y',(Math.sin(ang)*dist).toFixed(1)+'px'); w.appendChild(sp); setTimeout(()=>sp.remove(),740); } H('shatter'); }; } }
  );
})();
