/* 野生动效 #035–#067（Claude）
   约定：所有循环都走 loop()，动画停了就自己结束，不留常驻 rAF。
   画布类的颜色在每次重画时现读 CSS 变量，切深浅色和切大图会自动重画。 */
window.WILD_DEMOS = window.WILD_DEMOS || [];
(() => {
  const SERIF = '"Songti SC","Noto Serif SC","Source Han Serif SC",serif';
  const s = document.createElement('style');
  s.textContent = `
  /* 公共底板：借用 35 号前缀，免得和另外两家撞名 */
  .wc35-f{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1.3}
  .wc35-f *{box-sizing:border-box}
  .wc35-f button{font:inherit;-webkit-tap-highlight-color:transparent}
  .wc35-n{touch-action:none}
  .wc35-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .wc35-tip{position:absolute;left:0;right:0;bottom:5px;text-align:center;font-size:10px;color:var(--dim);pointer-events:none;transition:opacity .25s}

  /* 35 逃跑按钮 */
  .wc35-q{position:absolute;top:14px;left:0;right:0;text-align:center;font:700 14px/1.3 ${SERIF}}
  .wc35-b{position:absolute;left:50%;top:50%;width:52px;height:28px;margin:-14px 0 0 -26px;border-radius:14px;border:0;padding:0;font-size:12px!important;font-weight:700!important;cursor:pointer}
  .wc35-ok{background:var(--acc);color:var(--bg);transition:transform .4s cubic-bezier(.3,1.6,.5,1)}
  .wc35-no{background:var(--card);color:var(--fg);box-shadow:inset 0 0 0 1px var(--line);transition:transform .26s cubic-bezier(.2,1.5,.4,1);white-space:nowrap}
  .wc35-no.tired{transition:transform .7s cubic-bezier(.4,0,.2,1);color:var(--dim)}

  /* 37 黑洞 */
  .wc37-c{position:absolute;left:0;top:0;padding:2px 7px;border-radius:7px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);font-size:10.5px;font-weight:600;white-space:nowrap;will-change:transform}
  .wc37-c.back{transition:transform .7s cubic-bezier(.16,1.3,.4,1),opacity .2s}
  .wc37-h{position:absolute;left:0;top:0;width:0;height:0;z-index:3}
  .wc37-h svg{position:absolute;left:-40px;top:-40px;width:80px;height:80px;overflow:visible;transition:transform .32s cubic-bezier(.3,1.5,.5,1)}
  .wc37-r{position:absolute;left:0;top:0;width:20px;height:20px;margin:-10px;border-radius:50%;border:2px solid var(--acc);opacity:0;pointer-events:none}
  .wc37-r.go{animation:wc37r .7s cubic-bezier(.1,.7,.3,1)}
  @keyframes wc37r{0%{opacity:1;transform:scale(.2)}100%{opacity:0;transform:scale(11)}}

  /* 39 温度计 */
  .wc39-g{display:flex;align-items:center;gap:20px;pointer-events:none}
  .wc39-t{position:relative;width:14px;height:84px;border-radius:8px 8px 0 0;background:var(--card);box-shadow:inset 0 0 0 1.5px var(--line);margin-bottom:16px}
  .wc39-t::after{content:"";position:absolute;left:50%;bottom:-16px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:var(--red)}
  .wc39-m{position:absolute;left:4px;right:4px;bottom:0;height:100%;border-radius:4px 4px 0 0;background:var(--red);transform-origin:bottom}
  .wc39-k{position:absolute;left:19px;top:4px;bottom:6px;width:6px;background:repeating-linear-gradient(to bottom,var(--dim) 0 1px,transparent 1px 9px);opacity:.6}
  .wc39-r{text-align:center;width:72px}
  .wc39-r svg{display:block;width:62px;height:62px;margin:0 auto 5px;overflow:visible}
  .wc39-r b{font-size:12.5px;font-weight:700;white-space:nowrap}
  .wc39-w.hot .wc39-g{animation:wc39s .09s linear infinite}
  @keyframes wc39s{0%{transform:translate(1px,-1px)}50%{transform:translate(-1.5px,1px)}100%{transform:translate(1px,1px)}}

  /* 40 剪刀 */
  .wc40-p{position:relative;width:126px;height:84px;pointer-events:none;transition:opacity .25s,transform .4s cubic-bezier(.3,1.4,.5,1)}
  .wc40-h{position:absolute;left:0;right:0;height:42px;background:var(--card);display:flex;align-items:center;justify-content:center;font:700 14px/1 ${SERIF}}
  .wc40-a{top:0;border-radius:8px 8px 0 0;box-shadow:inset 0 0 0 1px var(--line)}
  .wc40-b{bottom:0;border-radius:0 0 8px 8px;background:var(--acc-bg);background-color:color-mix(in srgb,var(--acc) 22%,var(--card));transform-origin:100% 0}
  .wc40-b.fall{transition:transform .75s cubic-bezier(.5,0,.9,.6),opacity .75s}
  .wc40-d{position:absolute;left:0;right:0;top:41px;border-top:2px dashed var(--dim);opacity:.7}
  .wc40-s{position:absolute;left:0;top:42px;width:0;height:0}
  .wc40-s svg{position:absolute;left:-36px;top:-16px;width:44px;height:32px;overflow:visible}

  /* 41 马赛克 */
  .wc41-b{position:relative;width:144px;height:80px;pointer-events:none;border-radius:6px;overflow:hidden;background:var(--card)}
  .wc41-t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
  .wc41-t small{font-size:10.5px;color:var(--dim)}.wc41-t b{font:900 25px/1.1 ${SERIF};color:var(--acc)}
  .wc41-g{position:absolute;inset:0;display:grid;grid-template-columns:repeat(18,1fr);grid-template-rows:repeat(10,1fr)}
  .wc41-g i{transition:transform .22s ease-in,opacity .22s}
  .wc41-g i.off{transform:scale(0) rotate(40deg);opacity:0}
  .wc41-e{position:absolute;left:0;top:0;width:36px;height:22px;margin:-11px 0 0 -18px;border-radius:4px;background:linear-gradient(90deg,var(--red) 0 38%,var(--fg) 38% 100%);pointer-events:none;box-shadow:0 3px 8px rgba(0,0,0,.25)}

  /* 42 代码镜 */
  .wc42-l{position:absolute;inset:0;pointer-events:none}
  .wc42-c{background:var(--fg);color:var(--bg)}
  .wc42-k{position:absolute;left:50%;top:50%;width:136px;height:84px;margin:-42px 0 0 -68px}
  .wc42-k>*{position:absolute;white-space:nowrap;overflow:hidden}
  .wc42-a{left:8px;top:8px;width:28px;height:28px;border-radius:50%}
  .wc42-t{left:44px;top:8px;width:84px;height:28px}
  .wc42-b{left:8px;top:48px;width:120px;height:28px;border-radius:14px;display:grid;place-items:center}
  .wc42-u .wc42-k{background:var(--card);border-radius:12px;box-shadow:0 0 0 1px var(--line)}
  .wc42-u .wc42-a{background:var(--acc)}
  .wc42-u .wc42-t{font-size:13px;font-weight:700;line-height:15px}.wc42-u .wc42-t small{display:block;font-size:10px;line-height:13px;font-weight:400;color:var(--dim)}
  .wc42-u .wc42-b{background:var(--acc);color:var(--bg);font-size:12px;font-weight:700}
  .wc42-c .wc42-k>*{outline:1px dashed currentColor;outline-offset:-1px;font:600 9.5px/14px ui-monospace,Menlo,monospace}
  .wc42-c .wc42-a{display:grid;place-items:center}
  .wc42-r{position:absolute;left:0;top:0;width:66px;height:66px;margin:-33px;border-radius:50%;border:3px solid var(--acc);pointer-events:none;box-shadow:0 5px 14px rgba(0,0,0,.28)}
  .wc42-r::after{content:"";position:absolute;left:56px;top:50px;width:24px;height:7px;border-radius:4px;background:var(--acc);transform:rotate(45deg);transform-origin:0 50%}

  /* 43 坍塌按钮 */
  .wc43-p{position:absolute;left:50%;top:50%;width:112px;height:44px;margin:-22px 0 0 -56px;border-radius:12px;background:var(--acc);color:var(--bg);display:grid;place-items:center;font-size:16px;font-weight:800;letter-spacing:3px;will-change:transform}
  .wc43-p.back{transition:transform .5s cubic-bezier(.2,1.25,.4,1)}
  .wc43-w::after{content:"";position:absolute;left:12px;right:12px;bottom:8px;height:1px;background:var(--line)}

  /* 44 多米诺 */
  .wc44-b{position:relative;width:161px;height:64px;pointer-events:none;border-bottom:1.5px solid var(--dim)}
  .wc44-t{position:absolute;bottom:0;width:15px;height:42px;border-radius:2.5px;background:var(--fg);color:var(--bg);display:grid;place-items:center;font:700 13px/1 ${SERIF};transform-origin:100% 100%}
  .wc44-t:nth-child(1){background:var(--acc)}

  /* 45 弹弓 */
  .wc45-w svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}

  /* 46 便利贴 */
  .wc46-b{position:relative;width:112px;height:86px;pointer-events:none}
  .wc46-s{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:3px;box-shadow:inset 0 0 0 1px var(--line);font-size:10.5px;color:var(--dim)}
  .wc46-s b{font:700 15px/1.3 ${SERIF};color:var(--fg)}
  .wc46-n{position:absolute;inset:0;background:var(--acc);color:var(--bg);padding:12px;font:700 17px/1.35 ${SERIF}}
  .wc46-b svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}

  /* 47 心跳 */
  .wc47-h{position:absolute;left:50%;top:50%;width:54px;height:50px;margin:-46px 0 0 -58px;pointer-events:none;overflow:visible}
  .wc47-n{position:absolute;left:50%;top:50%;margin:-40px 0 0 8px;pointer-events:none;font-size:10px;color:var(--dim)}
  .wc47-n b{display:block;font:800 29px/1 ui-monospace,Menlo,monospace;color:var(--fg);font-variant-numeric:tabular-nums}

  /* 48 呼吸 */
  .wc48-w svg{width:112px;height:112px;pointer-events:none;overflow:visible}

  /* 49 扭蛋机 */
  .wc49-b{position:relative;width:156px;height:108px;pointer-events:none}
  .wc49-b>svg{position:absolute;left:0;top:2px;width:80px;height:104px;overflow:visible}
  .wc49-ball{transform-box:fill-box}
  .wc49-w.run .wc49-ball{animation:wc49j .17s linear 5 alternate}
  @keyframes wc49j{to{transform:translate(var(--jx),var(--jy))}}
  .wc49-knob{transform-origin:40px 78px;transition:transform .85s cubic-bezier(.5,.1,.3,1)}
  .wc49-e{position:absolute;left:33px;top:88px;width:18px;height:18px;opacity:0}
  .wc49-e i{position:absolute;left:0;width:18px;height:9px;transition:transform .35s cubic-bezier(.2,1.5,.4,1),opacity .35s .1s}
  .wc49-e i:first-child{top:0;border-radius:9px 9px 0 0;background:var(--acc)}
  .wc49-e i:last-child{top:9px;border-radius:0 0 9px 9px;background:var(--fg)}
  .wc49-e.open i:first-child{transform:translateY(-11px) rotate(-30deg);opacity:0}.wc49-e.open i:last-child{transform:translateY(9px) rotate(20deg);opacity:0}
  .wc49-p{position:absolute;right:0;top:20px;width:70px;padding:10px 0;background:var(--card);box-shadow:0 0 0 1px var(--line);text-align:center;font:700 13px/1.5 ${SERIF};transform-origin:50% 100%;transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .2s}
  .wc49-p.hide{transform:translateY(22px) scale(.15,.05);opacity:0;transition:transform .2s,opacity .15s}

  /* 50 老虎机 */
  .wc50-m{display:flex;gap:4px;padding:8px;border-radius:12px;background:var(--fg);pointer-events:none;margin-right:20px;position:relative}
  .wc50-r{width:36px;height:52px;border-radius:5px;overflow:hidden;background:var(--card);position:relative}
  .wc50-r::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.32),transparent 32% 68%,rgba(0,0,0,.32))}
  .wc50-s{display:block}
  .wc50-s i{display:grid;place-items:center;height:52px;font:700 15px/1 ${SERIF};color:var(--fg)}
  .wc50-r:nth-child(2) i{color:var(--acc)}
  .wc50-l{position:absolute;right:-9px;top:50%;width:9px;height:14px;margin-top:-7px;background:var(--dim);border-radius:0 4px 4px 0}
  .wc50-l u{position:absolute;left:4px;top:7px;width:4px;height:30px;margin-top:-30px;background:var(--dim);border-radius:2px;transform-origin:50% 100%}
  .wc50-l b{position:absolute;left:-1px;top:-30px;width:15px;height:15px;border-radius:50%;background:var(--red)}

  /* 53 荧光笔 */
  .wc53-t{position:relative;font:700 16px/1.72 ${SERIF};text-align:center;pointer-events:none}
  .wc53-w canvas{opacity:.5}

  /* 54 纸飞机 */
  .wc54-w svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}

  /* 55 门缝 */
  .wc55-w{perspective:340px}
  .wc55-r{position:absolute;left:50%;top:50%;width:60px;height:88px;margin:-50px 0 0 -30px;background:#17100C;box-shadow:0 0 0 4px var(--card),0 0 0 5px var(--line);overflow:hidden;pointer-events:none}
  .wc55-g{position:absolute;inset:0;background:radial-gradient(circle at 50% 20%,#FFD9A8,#D98A4C 60%,#8A4A25)}
  .wc55-r svg{position:absolute;inset:0;width:100%;height:100%}
  .wc55-d{position:absolute;left:50%;top:50%;width:60px;height:88px;margin:-50px 0 0 -30px;background:var(--card-2);background:color-mix(in srgb,var(--fg) 20%,var(--card-2));transform-origin:0 50%;pointer-events:none;box-shadow:inset 0 0 0 1px var(--line)}
  .wc55-d::before{content:"";position:absolute;left:9px;right:9px;top:9px;height:30px;box-shadow:inset 0 0 0 1px var(--dim),0 40px 0 0 transparent;opacity:.5}
  .wc55-d::after{content:"";position:absolute;right:6px;top:46px;width:6px;height:6px;border-radius:50%;background:var(--acc)}
  .wc55-l{position:absolute;left:50%;top:calc(50% + 38px);width:150px;height:24px;margin-left:-75px;background:linear-gradient(var(--acc),transparent);clip-path:polygon(30% 0,70% 0,96% 100%,10% 100%);transform-origin:50% 0;pointer-events:none}
  .wc55-m{position:absolute;right:8px;top:8px;font:700 11px/1.35 ${SERIF};color:var(--dim);writing-mode:vertical-rl;letter-spacing:1px;pointer-events:none}

  /* 56 百叶窗 */
  .wc56-v{position:absolute;inset:0;background:linear-gradient(to bottom,#F4C894 0,#D9743C 62%,#7A3D24 62%,#341B13 100%);pointer-events:none}
  .wc56-v::before{content:"";position:absolute;left:50%;top:62%;width:58px;height:58px;margin:-46px 0 0 -29px;border-radius:50%;background:#FFF1DA;clip-path:inset(0 0 12px 0)}
  .wc56-v::after{content:"";position:absolute;left:50%;top:67%;width:40px;height:14px;margin-left:-20px;background:repeating-linear-gradient(to bottom,#FFF1DA 0 2px,transparent 2px 5px);opacity:.75}
  .wc56-s{position:absolute;left:0;right:0;height:13.2%;background:linear-gradient(to bottom,var(--card),var(--card-2));box-shadow:inset 0 -1px 0 var(--line),0 1px 3px rgba(0,0,0,.22);pointer-events:none;transition:transform .22s cubic-bezier(.2,1,.4,1)}
  .wc56-c{position:absolute;right:14px;top:0;width:1.5px;height:64%;background:var(--dim);pointer-events:none}
  .wc56-c::after{content:"";position:absolute;left:-3px;bottom:-10px;width:7px;height:12px;border-radius:3px;background:var(--acc)}

  /* 59 磁铁 */
  .wc59-t{position:absolute;left:0;top:0;width:28px;height:34px;margin:-17px 0 0 -14px;border-radius:5px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line),0 2px 0 var(--line);display:grid;place-items:center;font:900 18px/1 ${SERIF};pointer-events:none}
  .wc59-t.fly{transition:transform .5s cubic-bezier(.2,1.4,.4,1)}
  .wc59-m{position:absolute;left:0;top:0;width:36px;height:40px;margin:-38px 0 0 -18px;pointer-events:none;transition:opacity .2s;z-index:3}

  /* 60 倒带 */
  .wc60-c{position:absolute;left:50%;top:50%;width:34px;height:38px;margin:-19px 0 0 -17px;display:grid;place-items:center;font:900 32px/1 ${SERIF};pointer-events:none}
  .wc60-d{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:var(--acc);pointer-events:none}
  .wc60-w .wc35-tip{top:8px;bottom:auto}
  .wc60-v{position:absolute;inset:0;pointer-events:none;opacity:0;background:repeating-linear-gradient(to bottom,var(--line) 0 1px,transparent 1px 4px)}
  .wc60-v::before,.wc60-v::after{content:"";position:absolute;top:9px;left:10px;border:5px solid transparent;border-right:8px solid var(--red);border-left:0}
  .wc60-v::after{left:19px}
  .wc60-w.rew .wc60-v{opacity:1}
  .wc60-w.rew .wc60-c{text-shadow:-1.5px 0 var(--red),1.5px 0 var(--acc)}

  /* 61 委屈钮 */
  .wc61-b{width:104px;height:66px;pointer-events:none;border-radius:20px;background:var(--acc);color:var(--bg);position:relative;transition:transform .42s cubic-bezier(.3,1.7,.5,1),border-radius .4s;transform-origin:50% 100%;margin-bottom:14px}
  .wc61-b svg{position:absolute;left:50%;top:3px;width:64px;height:36px;margin-left:-32px;overflow:visible}
  .wc61-b b{position:absolute;left:0;right:0;bottom:7px;text-align:center;font-size:12.5px;font-weight:800}
  .wc61-d{position:absolute;width:5px;height:7px;border-radius:50% 50% 50% 50%/65% 65% 40% 40%;background:#FFF6EA;pointer-events:none;animation:wc61t .75s cubic-bezier(.5,0,1,.7) forwards}
  @keyframes wc61t{to{transform:translate(var(--tx),56px);opacity:0}}

  /* 62 气泡膜 */
  .wc62-g{margin-bottom:12px;display:grid;grid-template-columns:repeat(6,22px);gap:3px;pointer-events:none;transition:transform .38s cubic-bezier(.5,0,.3,1),opacity .3s}
  .wc62-g i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.8) 0 7%,rgba(255,255,255,.2) 34%,rgba(0,0,0,.02) 62%,rgba(0,0,0,.26)),color-mix(in srgb,var(--dim) 34%,var(--card));box-shadow:0 2px 3px rgba(0,0,0,.16);transition:transform .16s cubic-bezier(.3,1.8,.5,1)}
  .wc62-g i.x{background:conic-gradient(from var(--r),var(--card-2),var(--card) 18%,var(--card-2) 34%,var(--line) 52%,var(--card) 70%,var(--card-2));box-shadow:inset 0 0 0 1px var(--line);transform:scale(.9) rotate(var(--r))}
  .wc62-n{position:absolute;right:10px;bottom:2px;font:700 10px/1.2 ui-monospace,Menlo,monospace;color:var(--dim);pointer-events:none}

  /* 63 连线锁 */
  .wc63-w svg{width:156px;height:108px;pointer-events:none;overflow:visible}
  .wc63-k{transition:transform .4s cubic-bezier(.2,1.6,.4,1)}
  .wc63-p{transition:transform .22s cubic-bezier(.2,1.6,.4,1)}
  .wc63-w.no svg{animation:wc63s .3s linear}
  @keyframes wc63s{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}

  /* 64 音量字 */
  .wc64-t{display:flex;font:900 60px/1 ${SERIF};pointer-events:none;margin-bottom:16px}
  .wc64-t i{font-style:normal;display:block}
  .wc64-b{position:absolute;left:50%;bottom:9px;width:132px;height:14px;margin-left:-66px;display:flex;gap:3px;align-items:flex-end;pointer-events:none}
  .wc64-b i{flex:1;height:100%;background:var(--dim);transform-origin:bottom;transform:scaleY(.14);border-radius:1px}
  .wc64-b i.on{background:var(--acc)}

  /* 65 变天 */
  .wc65-w>i{position:absolute;inset:0;background:var(--fg);opacity:0;pointer-events:none}
  .wc65-w svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .wc65-t{position:absolute;left:10px;top:8px;font:800 19px/1 ui-monospace,Menlo,monospace;pointer-events:none}
  .wc65-t small{display:block;margin-top:4px;font:600 10.5px/1 inherit;font-family:inherit;color:var(--dim)}

  /* 66 霓虹 */
  .wc66-b{position:relative;padding:15px 13px 15px;border-radius:10px;background:#1A1310;display:flex;gap:4px;pointer-events:none;box-shadow:inset 0 0 0 1px rgba(255,220,190,.16),0 6px 16px rgba(0,0,0,.25);transform-origin:50% -30px}
  .wc66-b::before,.wc66-b::after{content:"";position:absolute;bottom:100%;width:1.5px;height:40px;background:var(--dim)}
  .wc66-b::before{left:18px}.wc66-b::after{right:18px}
  .wc66-b.hit{animation:wc66h .5s cubic-bezier(.2,.8,.4,1)}
  @keyframes wc66h{20%{transform:rotate(5deg)}45%{transform:rotate(-3.5deg)}70%{transform:rotate(1.5deg)}}
  .wc66-b i{font:600 35px/1.1 "PingFang SC","Noto Sans SC",sans-serif;color:transparent;-webkit-text-stroke:1.2px #5C4A3E}
  .wc66-b i.on{-webkit-text-stroke:1.2px #FFE9D2;text-shadow:0 0 5px #F39A55,0 0 16px #E0702E}
  .wc66-b i:first-child.on{-webkit-text-stroke-color:#FFD8D0;text-shadow:0 0 5px #EF5B48,0 0 16px #C93223}
  .wc66-k{position:absolute;left:44px;bottom:9px;width:14px;height:14px;opacity:0;overflow:visible}

  /* 67 老电视 */
  .wc67-b{position:relative;width:132px;height:92px;border-radius:13px;background:color-mix(in srgb,var(--fg) 26%,var(--card));box-shadow:inset 0 0 0 1px var(--line),0 4px 10px rgba(0,0,0,.16);margin-top:6px}
  .wc67-b::before,.wc67-b::after{content:"";position:absolute;bottom:100%;left:50%;width:1.5px;height:20px;background:var(--dim);transform-origin:bottom}
  .wc67-b::before{transform:rotate(-38deg)}.wc67-b::after{transform:rotate(38deg)}
  .wc67-s{position:absolute;left:8px;top:8px;width:88px;height:76px;border-radius:14px/11px;background:#120E0C;overflow:hidden;box-shadow:inset 0 0 0 2px rgba(0,0,0,.5)}
  .wc67-p{position:absolute;inset:0;overflow:hidden}
  .wc67-p.off{animation:wc67o .62s cubic-bezier(.4,0,.2,1) forwards}
  .wc67-p.in{animation:wc67i .42s cubic-bezier(.2,.9,.3,1)}
  @keyframes wc67o{0%{transform:none;filter:none}34%{transform:scale(1.02,.02);filter:brightness(5) saturate(0)}66%{transform:scale(.6,.016);filter:brightness(8) saturate(0)}88%{transform:scale(.03,.03);filter:brightness(9) saturate(0);opacity:1}100%{transform:scale(0);opacity:0}}
  @keyframes wc67i{0%{transform:scale(.7,.01);filter:brightness(7)}60%{transform:scale(1,.9);filter:brightness(2)}100%{transform:none;filter:none}}
  .wc67-p canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:none}
  .wc67-c{position:absolute;inset:0;display:none;place-items:center;font:900 24px/1.15 ${SERIF};color:#F5E7D6;text-align:center}
  .wc67-c.on{display:grid}
  .wc67-c0{background:linear-gradient(90deg,#EDE1D0 0 16.6%,#D9A85C 0 33.3%,#7FA08A 0 50%,#C8683C 0 66.6%,#9A3B2E 0 83.3%,#2B221D 0)}
  .wc67-c1{background:linear-gradient(#5A2B1C 0 64%,#20140F 64%)}.wc67-c1::before{content:"";position:absolute;left:50%;top:26%;width:40px;height:40px;margin-left:-20px;border-radius:50%;background:#F0A35E;clip-path:inset(0 0 11px 0)}
  .wc67-c2{background:#2C211B}
  .wc67-k{position:absolute;right:7px;width:22px;height:22px;border-radius:50%;border:0;padding:0;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);transition:transform .3s cubic-bezier(.3,1.6,.5,1);pointer-events:none}
  .wc67-k::after{content:"";position:absolute;left:10px;top:3px;width:2px;height:8px;border-radius:1px;background:var(--acc)}
  .wc67-g{position:absolute;right:8px;bottom:10px;width:20px;height:18px;background:repeating-linear-gradient(to bottom,var(--dim) 0 1.5px,transparent 1.5px 4.5px)}
  `;
  document.head.appendChild(s);

  /* ---------- 小工具 ---------- */
  const H = (k) => window.WILD_HAPTIC?.play(k);
  // 只报状态变成了什么，没人接就什么都不做
  const emit = (v) => window.WILD_HAPTIC?.change?.(v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const col = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
  const eOut = (t) => 1 - Math.pow(1 - t, 3);
  const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

  const root = (st, n, html, noTouch) => {
    if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
    st.innerHTML = `<div class="wc35-f ${noTouch ? 'wc35-n' : ''} wc${n}-w">${html}</div>`;
    return st.firstElementChild;
  };
  // step 返回 false 就停；卡片被移出页面也停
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
  // 坐标都换算成相对 el 左上角；down 返回 false 表示这次不接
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
  // 切换深浅色时，所有画布和现算颜色的地方重画一次
  const themed = new Set();
  new MutationObserver(() => themed.forEach((f) => f())).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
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
  // 同一种震动限频，免得手机马达糊成一片
  const gate = (ms) => { let t = 0; return (k) => { const n = performance.now(); if (n - t > ms) { t = n; H(k); } }; };
  const every = (px, kind) => { let a = 0; return (d) => { a += Math.abs(d); if (a >= px) { a %= px; H(kind); } }; };

  const D = [];

  /* ---------- 35 ---------- */
  D.push({ rank: 35, id: 'runaway-button', name: '逃跑拒绝按钮', cat: '趣味戏法', vibe: '反直觉幽默',
    note: '去点「不去」，它会躲开你的手指，追上 6 次它才肯认输',
    mount(st) {
      const r = root(st, 35, `<div class="wc35-q">周末来加班？</div><button class="wc35-b wc35-ok">好的</button><button class="wc35-b wc35-no">不去</button>`, true);
      const [q, ok, no] = r.children;
      const words = ['不去', '抓不到', '差一点', '再来', '手真慢', '等等', '我认输'];
      let x, y, n, big, busy = 0, lock = false;
      const put = (rot = 0) => { no.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`; ok.style.transform = `translate(-34px,18px) scale(${big})`; };
      const reset = () => { x = 34; y = 18; n = 0; big = 1; lock = false; no.classList.remove('tired'); no.textContent = words[0]; q.textContent = '周末来加班？'; put(); };
      const dodge = (px, py) => {
        const t = performance.now(); if (t - busy < 170) return; busy = t;
        const mx = r.clientWidth / 2 - 30, my = r.clientHeight / 2 - 18;
        let best = -1e9, bx = x, by = y;
        for (let i = 0; i < 24; i++) {
          const cx = rnd(-mx, mx), cy = rnd(-my + 24, my);
          const hitOk = Math.abs(cx + 34) < 56 && Math.abs(cy - 18) < 32;
          const sc = Math.min(90, Math.hypot(cx - px, cy - py)) + rnd(0, 26) - (hitOk ? 120 : 0);
          if (sc > best) { best = sc; bx = cx; by = cy; }
        }
        const dir = bx > x ? 1 : -1; x = bx; y = by; n++; big = 1 + n * .045;
        no.textContent = words[n]; H('spring');
        if (n >= 6) { no.classList.add('tired'); put(8); } else { put(dir * 14); setTimeout(() => put(), 150); }
      };
      r.addEventListener('pointerdown', (e) => {
        if (lock) return;
        const b = r.getBoundingClientRect(), px = e.clientX - b.left - b.width / 2, py = e.clientY - b.top - b.height / 2;
        if (n < 6) { if (Math.abs(px - x) < 34 && Math.abs(py - y) < 24) { e.preventDefault(); dodge(px, py); } return; }
        if (Math.abs(px - x) < 34 && Math.abs(py - y) < 24) { lock = true; H('confirm'); q.textContent = '行，好好休息'; ok.style.transform = 'translate(-34px,18px) scale(0)'; x = 0; y = 14; put(); ok.style.transform = 'translate(-34px,18px) scale(0)'; setTimeout(reset, 1700); }
      });
      r.addEventListener('pointermove', (e) => {
        if (lock || n >= 6) return;
        const b = r.getBoundingClientRect(), px = e.clientX - b.left - b.width / 2, py = e.clientY - b.top - b.height / 2;
        if (Math.hypot(px - x, (py - y) * 1.3) < 32) dodge(px, py);
      });
      ok.addEventListener('click', () => { if (lock || performance.now() - busy < 400) return; lock = true; H('reject'); q.textContent = '就等你这句'; big = 1.25; put(); setTimeout(reset, 1500); });
      reset();
    } });

  /* ---------- 36 ---------- */
  D.push({ rank: 36, id: 'pixel-shatter', name: '像素碎裂重拼', cat: '趣味戏法', vibe: '像素落日',
    note: '戳哪里就从哪里炸开，像素落满一地，再点一下自己拼回去',
    mount(st) {
      const r = root(st, 36, ''); const N = 22, M = 15; let S = 5, c, broken = false, busy = false; const ps = [];
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
        const u = i / N, v = j / M; let k = 0;
        if (Math.hypot((i - 14) * 1, j - 5.4) < 3.7) k = 1;
        if (v > .74 - .3 * Math.sin(u * 2.7 + .25)) k = 2;
        if (v > .98 - .42 * Math.sin(u * 2.2 + 1.1) + (u < .5 ? .1 : 0) - u * .16) k = 3;
        if (k === 0 && j % 3 === 2 && i > 1 && i < 9 && j < 6) k = 4;
        ps.push({ i, j, k, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 });
      }
      const home = (p) => [c.w / 2 + (p.i - N / 2) * S, c.h / 2 + (p.j - M / 2) * S];
      c = canvas(r, (g) => {
        const pal = [col('--card'), col('--acc'), col('--dim'), col('--fg'), col('--card-2')];
        for (const p of ps) { g.fillStyle = pal[p.k]; if (p.a) { g.save(); g.translate(p.x + S / 2, p.y + S / 2); g.rotate(p.a); g.fillRect(-S / 2, -S / 2, S - .5, S - .5); g.restore(); } else g.fillRect(p.x, p.y, S - .5, S - .5); }
      }, (w, h) => { S = Math.floor(Math.min(w / 28, h / 18)); broken = false; busy = false; for (const p of ps) { p.x = w / 2 + (p.i - N / 2) * S; p.y = h / 2 + (p.j - M / 2) * S; p.a = 0; } });
      const fall = loop(r, (k) => {
        let mv = 0; const fl = c.h - S - 3;
        for (const p of ps) {
          if (p.rest) continue; mv++;
          p.vy += .34 * k; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k;
          if (p.x < 1 || p.x > c.w - S - 1) { p.vx *= -.5; p.x = clamp(p.x, 1, c.w - S - 1); }
          if (p.y > fl - p.pile) { p.y = fl - p.pile; if (p.vy > 1.4) { p.vy *= -.34; p.vx *= .6; p.va *= .5; } else p.rest = true; }
        }
        c.draw(); if (!mv) { busy = false; return false; }
      });
      r.addEventListener('click', (e) => {
        if (busy) return; busy = true;
        const b = r.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
        if (!broken) {
          broken = true; H('shatter');
          for (const p of ps) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) + 8, f = 130 / (d + 18); p.vx = dx / d * f + rnd(-.8, .8); p.vy = dy / d * f - rnd(.4, 2.4); p.va = rnd(-.25, .25); p.pile = Math.random() ** 2 * 13; p.rest = false; }
          fall.go();
        } else {
          for (const p of ps) { p.fx = p.x; p.fy = p.y; p.fa = p.a % 6.283; }
          H('zip');
          tween(r, 950, (_, t) => {
            for (const p of ps) { const q = eIO(clamp((t * 1.7) - (M - p.j) / M * .5 - p.i / N * .2, 0, 1)); const [hx, hy] = home(p); p.x = lerp(p.fx, hx, q); p.y = lerp(p.fy, hy, q) - Math.sin(q * 3.14) * 14; p.a = q >= 1 ? 0 : p.fa * (1 - q); }
            c.draw();
          }, () => { broken = false; busy = false; H('confirm'); }, (t) => t);
        }
      });
    } });

  /* ---------- 37 ---------- */
  D.push({ rank: 37, id: 'black-hole', name: '黑洞引力吞噬', cat: '光影空间', vibe: '天体物理',
    note: '拖着黑洞在桌面走一圈，路过的烦心事全被拉长吸进去',
    mount(st) {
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
    } });

  /* ---------- 38 ---------- */
  D.push({ rank: 38, id: 'dandelion-word', name: '吹散蒲公英字', cat: '文字实验', vibe: '轻盈诗意',
    note: '手指扫过去就是一阵风，「愿」字散成种子飘走，过会儿再长出来',
    mount(st) {
      const r = root(st, 38, '', true); let ps = [], stem = [], timer = 0; const g8 = gate(80);
      const c = canvas(r, (g, w, h) => {
        const fg = col('--fg'), ac = col('--acc');
        g.strokeStyle = col('--dim'); g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(stem[0], stem[1]); g.quadraticCurveTo(w / 2 + 7, h * .88, w / 2 - 5, h + 4); g.stroke();
        g.fillStyle = fg; g.beginPath();
        for (const p of ps) if (!p.free && !p.gone) { g.moveTo(p.x + 1.35 * p.s, p.y); g.arc(p.x, p.y, 1.35 * p.s, 0, 7); }
        g.fill();
        g.strokeStyle = ac; g.fillStyle = ac; g.lineWidth = .8;
        for (const p of ps) if (p.free) {
          const a = p.vx * .25; g.save(); g.translate(p.x, p.y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -6); g.moveTo(0, -6); g.lineTo(-3, -9); g.moveTo(0, -6); g.lineTo(3, -9); g.moveTo(0, -6); g.lineTo(0, -10); g.stroke(); g.fillRect(-.7, -1, 1.4, 2.4); g.restore();
        }
      }, (w, h) => {
        const o = document.createElement('canvas'), z = Math.round(Math.min(h * .76, 120)); o.width = o.height = z; const x = o.getContext('2d', { willReadFrequently: true });
        x.font = `900 ${z * .94}px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('愿', z / 2, z / 2 + 1);
        const d = x.getImageData(0, 0, z, z).data; ps = []; const step = z > 100 ? 3.4 : 2.7;
        for (let yy = 1; yy < z; yy += step) for (let xx = 1; xx < z; xx += step) if (d[((yy | 0) * z + (xx | 0)) * 4 + 3] > 110) { const px = w / 2 - z / 2 + xx, py = h * .44 - z / 2 + yy; ps.push({ hx: px, hy: py, x: px, y: py, vx: 0, vy: 0, s: 1, ph: rnd(0, 6) }); }
        stem = [w / 2, h * .44 + z * .42];
      });
      const lp = loop(r, (k, t) => {
        let live = 0;
        for (const p of ps) if (p.free) {
          live++; p.vx += .012 * k; p.vy -= .008 * k; p.vx *= .992; p.vy *= .985;
          p.x += (p.vx + Math.sin(t / 420 + p.ph) * .35) * k; p.y += (p.vy + Math.cos(t / 510 + p.ph) * .25) * k;
          if (p.x < -12 || p.x > c.w + 12 || p.y < -8 || p.y > c.h + 14) { p.free = false; p.gone = true; }
        }
        c.draw();
        if (!live) { clearTimeout(timer); timer = setTimeout(grow, 450); return false; }
      });
      const grow = () => {
        const g = ps.filter((p) => p.gone); if (!g.length || ps.some((p) => p.free)) return;
        g.forEach((p) => { p.gone = false; p.x = p.hx; p.y = p.hy; p.s = 0; p.dl = Math.hypot(p.hx - stem[0], p.hy - stem[1]) / 130; });
        H('pluck'); tween(r, 1000, (_, t) => { g.forEach((p) => { p.s = eBack(clamp(t * 2 - p.dl, 0, 1)); }); c.draw(); }, null, (t) => t);
      };
      const blow = (p, sp) => {
        let hit = 0; const f = clamp(16 / p.dt, .3, 2);
        for (const q of ps) if (!q.free && !q.gone && q.s > .6 && Math.hypot(q.x - p.x, q.y - p.y) < 19) { q.free = true; q.vx = clamp(p.dx * f * .22, -3.4, 3.4) + rnd(-.5, .9) * sp; q.vy = clamp(p.dy * f * .16, -2.4, 2) - rnd(.1, .9) * sp; hit++; }
        if (hit) { g8('tick'); lp.go(); }
      };
      drag(r, { down(p) { clearTimeout(timer); blow(p, 1.6); }, move(p) { blow(p, 1); }, up() { if (!ps.some((q) => q.free)) { timer = setTimeout(grow, 300); } } });
    } });

  /* ---------- 39 ---------- */
  D.push({ rank: 39, id: 'mood-thermometer', name: '情绪温度计', cat: '解压感官', vibe: '情绪可视化',
    note: '上下拖水银，脸色跟着变，拖到顶会气得整个发抖',
    mount(st) {
      const r = root(st, 39, `<div class="wc39-g"><div class="wc39-t"><div class="wc39-m"></div><div class="wc39-k"></div></div><div class="wc39-r"><svg viewBox="0 0 60 60"><circle class="f" cx="30" cy="30" r="27" stroke="var(--line)" stroke-width="1.5"/><g fill="var(--fg)"><ellipse class="e" cx="21" cy="27" rx="2.7" ry="3.4"/><ellipse class="e" cx="39" cy="27" rx="2.7" ry="3.4"/></g><g stroke="var(--fg)" stroke-width="2.4" stroke-linecap="round" fill="none"><path class="b1"/><path class="b2"/><path class="m"/></g></svg><b></b></div></div>`, true);
      const $ = (q) => r.querySelector(q), m = $('.wc39-m'), f = $('.f'), b1 = $('.b1'), b2 = $('.b2'), mo = $('.m'), es = r.querySelectorAll('.e'), tx = $('.wc39-r b');
      const W = ['冻住了', '有点丧', '还不错', '上头了', '要炸了']; let v = .5, lv = 2, tk = 25, stop = null;
      const set = (n) => {
        v = clamp(n, 0, 1); emit(v); m.style.transform = `scaleY(${.06 + v * .9})`;
        const good = 1 - Math.abs(v - .5) * 3.4, hot = clamp((v - .6) / .4, 0, 1), cold = clamp((.35 - v) / .35, 0, 1);
        f.setAttribute('fill', v > .5 ? `color-mix(in srgb,var(--red) ${hot * 85}%,var(--card))` : `color-mix(in srgb,var(--dim) ${cold * 55}%,var(--card))`);
        const y = 40 + hot * 2; mo.setAttribute('d', `M${20 + hot * 2} ${y}Q30 ${y + good * 9} ${40 - hot * 2} ${y}`);
        b1.setAttribute('d', `M16 ${18 - cold * -1 - hot}L25 ${18 + hot * 6 - cold * 4}`); b2.setAttribute('d', `M44 ${18 + cold - hot}L35 ${18 + hot * 6 - cold * 4}`);
        es.forEach((e) => e.setAttribute('ry', 3.4 - cold * 2.3 - hot * .9));
        const l = v < .14 ? 0 : v < .36 ? 1 : v < .64 ? 2 : v < .9 ? 3 : 4; tx.textContent = W[l];
        if (l !== lv) { lv = l; H(l === 4 ? 'reject' : 'tap'); r.classList.toggle('hot', l === 4); }
        const k = Math.round(v * 18); if (k !== tk) { tk = k; H('tick'); }
      };
      let base; drag(r, { down() { stop && stop(); base = v; }, move(p) { set(base - p.ty / 84); if (v === 0 || v === 1) { base = v + p.ty / 84; } },
        up() { const a = v; stop = tween(r, 1100, (_, t) => set(.5 + (a - .5) * Math.exp(-4.6 * t) * Math.cos(t * 13)), () => { set(.5); H('spring'); }, (t) => t); } });
      set(.5);
    } });

  /* ---------- 40 ---------- */
  D.push({ rank: 40, id: 'scissor-cut', name: '剪刀一刀两断', cat: '趣味戏法', vibe: '手工纸艺',
    note: '推着剪刀沿虚线往右剪，没做完的事整条掉下去',
    mount(st) {
      const blade = (c) => `<g class="${c}"><path d="M0 0L30 -3.2Q33 -1 30 0Z" fill="var(--fg)" transform="translate(14 16)"/><path d="M14 16L4 20" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/><circle cx="-1" cy="22" r="5.5" fill="none" stroke="var(--red)" stroke-width="3.6"/></g>`;
      const r = root(st, 40, `<div class="wc40-p"><div class="wc40-h wc40-a">今天</div><div class="wc40-h wc40-b">没做完的事</div><div class="wc40-d"></div><div class="wc40-s"><svg viewBox="0 0 44 32"><g class="u">${blade('')}</g><g class="d"><g transform="matrix(1 0 0 -1 0 32)">${blade('')}</g></g><circle cx="14" cy="16" r="1.8" fill="var(--card)"/></svg></div></div>`, true);
      const $ = (q) => r.querySelector(q), P = $('.wc40-p'), B = $('.wc40-b'), S = $('.wc40-s'), L = $('.wc40-d'), u = $('.u'), d = $('.d'), W = 126;
      let x = 26, base = 0, lock = false; const snip = every(15, 'tick');
      const draw = () => {
        emit(clamp((x - 26) / 100, 0, 1)); const a = 4 + 17 * Math.abs(Math.cos(x / 15 * Math.PI / 1)); S.style.transform = `translateX(${x}px)`;
        u.setAttribute('transform', `rotate(${-a} 14 16)`); d.setAttribute('transform', `rotate(${a} 14 16)`);
        L.style.clipPath = `inset(-2px 0 -2px ${x}px)`; B.style.transform = `rotate(${-x / W * 5}deg)`;
      };
      const reset = () => { P.style.transition = 'none'; P.style.opacity = 0; P.style.transform = 'translateY(-16px)'; B.classList.remove('fall'); B.style.opacity = 1; S.style.opacity = 1; x = 26; draw(); void P.offsetWidth; P.style.transition = ''; P.style.opacity = 1; P.style.transform = ''; lock = false; };
      drag(r, { down() { if (lock) return false; base = x; }, move(p) {
        if (lock) return; const n = clamp(base + p.tx, x, W + 6); if (n > x) { snip(n - x); x = n; draw(); }
        if (x >= W) { lock = true; H('zip'); S.style.opacity = 0; B.classList.add('fall'); B.style.transform = 'translateY(96px) rotate(-26deg)'; B.style.opacity = .2; setTimeout(() => H('thud'), 620); setTimeout(reset, 1500); }
      }, up() {} });
      draw();
    } });

  /* ---------- 41 ---------- */
  D.push({ rank: 41, id: 'mosaic-eraser', name: '橡皮擦马赛克', cat: '趣味戏法', vibe: '揭秘冲动',
    note: '拿橡皮蹭掉马赛克，看看年终奖到底发了什么',
    mount(st) {
      const N = 18, M = 10;
      const r = root(st, 41, `<div class="wc41-b"><div class="wc41-t"><small></small><b></b></div><div class="wc41-g"></div></div><div class="wc41-e"></div>`, true);
      const box = r.querySelector('.wc41-b'), g = r.querySelector('.wc41-g'), er = r.querySelector('.wc41-e'), sm = r.querySelector('small'), bb = r.querySelector('.wc41-t b');
      const say = [['今年年终奖', '两箱橘子'], ['老板的承诺', '下次一定'], ['体重真实值', '你别看了']]; let n = -1, cells = [], left = 0, done = false;
      g.innerHTML = '<i></i>'.repeat(N * M); cells = [...g.children];
      const park = () => { er.style.transition = 'transform .4s cubic-bezier(.2,1.3,.4,1)'; er.style.transform = `translate(${r.clientWidth / 2 + 54}px,${r.clientHeight / 2 + 38}px) rotate(-18deg)`; };
      const fill = () => {
        n = (n + 1) % say.length; sm.textContent = say[n][0]; bb.textContent = say[n][1]; left = N * M; done = false;
        cells.forEach((c, i) => { const x = i % N, y = i / N | 0, mid = Math.exp(-((x - 8.5) ** 2 / 34 + (y - 5.5) ** 2 / 5)); const v = clamp(mid * 70 + rnd(-14, 18), 4, 80); c.style.background = `color-mix(in srgb,${Math.random() < .5 ? 'var(--acc)' : 'var(--dim)'} ${v}%,var(--card-2))`; c.style.transitionDelay = (x + y) * 14 + 'ms'; c.className = ''; });
        setTimeout(() => cells.forEach((c) => { c.style.transitionDelay = ''; }), 620);
      };
      const g8 = gate(70);
      const rub = (p) => {
        er.style.transition = 'none'; er.style.transform = `translate(${p.x}px,${p.y}px) rotate(${-18 + clamp(p.dx, -8, 8) * 2}deg)`; if (done) return;
        const cx = (p.x - (p.w - 144) / 2) / 8, cy = (p.y - (p.h - 80) / 2) / 8; let hit = 0;
        for (let y = Math.floor(cy - 1.4); y <= cy + 1.4; y++) for (let x = Math.floor(cx - 2); x <= cx + 2; x++) { const c = x >= 0 && x < N && y >= 0 && y < M && cells[y * N + x]; if (c && !c.className) { c.className = 'off'; left--; hit++; } }
        if (hit) g8('tick');
        if (left < N * M * .36) { done = true; H('confirm'); cells.forEach((c) => { if (!c.className) { c.style.transitionDelay = rnd(0, 260) + 'ms'; c.className = 'off'; } }); }
      };
      let was; drag(r, { down(p) { was = done; if (was) { H('zip'); fill(); return false; } rub(p); }, move: rub, up: park });
      fill(); new ResizeObserver(park).observe(r);
    } });

  /* ---------- 42 ---------- */
  D.push({ rank: 42, id: 'code-lens', name: '代码放大镜', cat: '光影空间', vibe: '表里两层皮',
    note: '拖着镜片走，好看的卡片底下露出它的代码真身',
    mount(st) {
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
    } });

  /* ---------- 43 ---------- */
  D.push({ rank: 43, id: 'collapse-button', name: '重力坍塌按钮', cat: '物理玩具', vibe: '豆腐渣工程',
    note: '按钮写着别按，一按就碎成几块砸到地上，再点自己爬回来',
    mount(st) {
      const poly = ['0 0,28 0,20 46,0 58', '28 0,56 0,48 52,20 46', '56 0,82 0,70 40,48 52', '82 0,100 0,100 52,70 40', '0 58,20 46,34 100,0 100', '20 46,48 52,60 100,34 100', '48 52,70 40,84 100,60 100', '70 40,100 52,100 100,84 100'].map((p) => p.split(',').map((q) => q.split(' ').map(Number)));
      const r = root(st, 43, poly.map((p) => `<div class="wc43-p" style="clip-path:polygon(${p.map((q) => q[0] + '% ' + q[1] + '%').join(',')})">别按我</div>`).join(''));
      const ps = [...r.children].map((el, i) => { const p = poly[i], cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; el.style.transformOrigin = `${cx}% ${cy}%`; return { el, cx: (cx - 50) * 1.12, cy: (cy - 50) * .44, x: 0, y: 0, a: 0 }; });
      const show = (o) => { o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.a}deg)`; };
      let down = false, busy = false, T = 0; const g8 = gate(90);
      const lp = loop(r, (k) => {
        T += k; let mv = 0; const fl = r.clientHeight / 2 - 27, wl = r.clientWidth / 2 - 14;
        for (const o of ps) {
          if (o.rest) continue; mv++;
          if (T < o.wait) continue;
          o.vy += .42 * k; o.x += o.vx * k; o.y += o.vy * k; o.a += o.va * k;
          if (Math.abs(o.cx + o.x) > wl) { o.vx *= -.6; o.x = clamp(o.cx + o.x, -wl, wl) - o.cx; }
          if (o.cy + o.y > fl) { o.y = fl - o.cy; if (o.vy > 1.6) { g8('tap'); o.vy *= -.38; o.vx *= .7; o.va *= -.5; } else o.rest = true; }
          show(o);
        }
        if (!mv) { busy = false; return false; }
      });
      new ResizeObserver(() => { if (!busy) { down = false; ps.forEach((o) => { o.x = o.y = o.a = 0; show(o); }); } }).observe(r);
      r.addEventListener('click', () => {
        if (busy) return; busy = true;
        if (!down) {
          down = true; T = 0; H('thud');
          ps.forEach((o, i) => { o.el.classList.remove('back'); o.x = o.cx * .05; o.y = o.cy * .1; o.a = rnd(-2, 2); show(o); o.vx = o.cx * .03 + rnd(-.7, .7); o.vy = i < 4 ? -rnd(.4, 1.8) : 0; o.va = rnd(-5, 5); o.wait = 9 + (i < 4 ? rnd(4, 14) : rnd(0, 6)); o.rest = false; });
          setTimeout(() => H('shatter'), 200); lp.go();
        } else {
          H('zip'); ps.forEach((o, i) => { o.el.style.transitionDelay = (7 - i) * 40 + 'ms'; o.el.classList.add('back'); o.x = o.y = o.a = 0; show(o); });
          setTimeout(() => { ps.forEach((o) => { o.el.classList.remove('back'); o.el.style.transitionDelay = ''; }); down = false; busy = false; H('confirm'); }, 830);
        }
      });
    } });

  /* ---------- 44 ---------- */
  D.push({ rank: 44, id: 'word-domino', name: '文字多米诺倒', cat: '文字实验', vibe: '连锁反应',
    note: '往右推第一个字，推过头就一个砸一个全倒，再点扶起来',
    mount(st) {
      const T = '一推就全倒'; const r = root(st, 44, `<div class="wc44-b">${[...T].map((c, i) => `<div class="wc44-t" style="left:${8 + i * 24}px">${c}</div>`).join('')}</div>`, true);
      const el = [...r.querySelectorAll('.wc44-t')], a = el.map(() => 0), v = el.map(() => 0); let mode = 'up';
      const show = () => el.forEach((e, i) => { e.style.transform = `rotate(${a[i]}deg)`; });
      const lim = (i) => (i === el.length - 1 ? 90 : 51);
      // 前一块的角度碰到阈值，才把速度传给下一块，所以真的是一个撞一个
      const lp = loop(r, (k) => {
        let mv = false;
        for (let i = 0; i < el.length; i++) {
          if (v[i] === 0) continue; mv = true;
          v[i] += (.25 + a[i] * .022) * k; a[i] += v[i] * k;
          if (i < el.length - 1 && a[i] > 14 && a[i + 1] === 0) { v[i + 1] = Math.max(.9, v[i] * .75); a[i + 1] = .1; H('tick'); }
          if (a[i] >= lim(i)) { a[i] = lim(i); if (i === el.length - 1 && v[i] > 2) { v[i] *= -.18; H('thud'); if (v[i] > -1.0) v[i] = 0; } else v[i] = 0; }
        }
        show(); if (!mv) { mode = 'down'; return false; }
      });
      const kick = () => { mode = 'fall'; v[0] = .8; H('tap'); lp.go(); };
      drag(r, { down() {
        if (mode === 'down') { mode = 'busy'; H('zip'); const f = [...a]; tween(r, 800, (_, t) => { el.forEach((_, i) => { a[i] = f[i] * (1 - eBack(clamp(t * 2 - (4 - i) * .22, 0, 1))); }); show(); }, () => { a.fill(0); v.fill(0); show(); mode = 'up'; H('confirm'); }, (t) => t); return false; }
        if (mode !== 'up') return false;
      }, move(p) { if (mode !== 'up') return; a[0] = clamp(p.tx * .5, -5, 15); show(); if (a[0] >= 13) kick(); },
      up(p) { if (mode !== 'up') return; if (Math.abs(p.tx) < 5) return kick(); const f = a[0]; mode = 'busy'; H('spring'); tween(r, 420, (_, t) => { a[0] = f * Math.exp(-4 * t) * Math.cos(t * 15); show(); }, () => { a[0] = 0; show(); mode = 'up'; }, (t) => t); } });
    } });

  /* ---------- 45 ---------- */
  D.push({ rank: 45, id: 'slingshot-send', name: '弹弓发射消息', cat: '趣味戏法', vibe: '皮筋张力',
    note: '往后拉皮筋瞄准，松手把「在吗」弹进对方手机',
    mount(st) {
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
    } });

  /* ---------- 46 ---------- */
  D.push({ rank: 46, id: 'sticky-peel', name: '撕便利贴露密', cat: '解压感官', vibe: '真实卷角',
    note: '捏住右下角往左上撕，纸会真的折起来，底下藏着一句实话',
    mount(st) {
      const W = 112, Q = 86;
      const r = root(st, 46, `<div class="wc46-b"><div class="wc46-s">其实<b></b></div><div class="wc46-n"></div><svg><defs><linearGradient id="wc46g" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".35" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient></defs><polygon class="sh" fill="#000" opacity=".14"/><polygon class="a" fill="var(--acc)"/><polygon class="b" fill="url(#wc46g)"/></svg></div>`, true);
      const uid = 'wc46g' + Math.random().toString(36).slice(2, 7), $ = (q) => r.querySelector(q), N = $('.wc46-n'), A = $('.a'), B = $('.b'), SH = $('.sh'), G = $('linearGradient'), txt = $('.wc46-s b'); G.id = uid; B.setAttribute('fill', `url(#${uid})`);
      const say = [['我没事<br>不用管我', '快来哄我'], ['马上到<br>五分钟', '还没出门'], ['已读<br>收到', '根本没看']]; let i = 0, px, py, lock = false; const tk = every(11, 'tick');
      const cut = (poly, mx, my, nx, ny, s) => { const o = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], da = s * ((a[0] - mx) * nx + (a[1] - my) * ny), db = s * ((b[0] - mx) * nx + (b[1] - my) * ny); if (da <= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
      const draw = () => {
        const nx = W - px, ny = Q - py, mx = (W + px) / 2, my = (Q + py) / 2, nn = nx * nx + ny * ny || 1, R = [[0, 0], [W, 0], [W, Q], [0, Q]];
        const keep = cut(R, mx, my, nx, ny, 1), off = cut(R, mx, my, nx, ny, -1).map(([a, b]) => { const d = 2 * ((a - mx) * nx + (b - my) * ny) / nn; return [a - d * nx, b - d * ny]; });
        N.style.clipPath = keep.length > 2 ? `polygon(${keep.map((q) => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',')})` : 'polygon(0 0,0 0,0 0)';
        const s = off.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '); A.setAttribute('points', s); B.setAttribute('points', s); SH.setAttribute('points', s); SH.setAttribute('transform', 'translate(-3 4)');
        G.setAttribute('x1', mx); G.setAttribute('y1', my); G.setAttribute('x2', px); G.setAttribute('y2', py);
      };
      const lay = () => { N.innerHTML = say[i][0]; txt.textContent = say[i][1]; px = W - 15; py = Q - 13; draw(); };
      const to = (x, y, ms, fn, e) => { const a = px, b = py; tween(r, ms, (t) => { px = lerp(a, x, t); py = lerp(b, y, t); draw(); }, fn, e); };
      let bx, by, open = false;
      drag(r, { down() { if (lock) return false; if (open) { lock = true; H('thud'); i = (i + 1) % say.length; N.innerHTML = say[i][0]; to(W - 15, Q - 13, 360, () => { open = lock = false; txt.textContent = say[i][1]; }); return false; } bx = px; by = py; },
        move(p) { if (lock || open) return; px = clamp(bx + p.tx, -W, W - 6); py = clamp(by + p.ty, -Q, Q - 5); tk(Math.hypot(p.dx, p.dy)); draw(); },
        up() { if (lock || open) return; lock = true; if (Math.hypot(W - px, Q - py) > 72) { H('zip'); to(-W * 2.1, -Q * 1.1, 420, () => { open = true; lock = false; H('confirm'); }, (t) => t * t); } else { H('spring'); to(W - 15, Q - 13, 420, () => { lock = false; }, eBack); } } });
      lay();
    } });

  /* ---------- 47 ---------- */
  D.push({ rank: 47, id: 'heartbeat-press', name: '心跳按压加速', cat: '解压感官', vibe: '心电监护',
    note: '按住不放心跳越来越快，每一下都震到手心，松开慢慢平复',
    mount(st) {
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
    } });

  /* ---------- 48 ---------- */
  D.push({ rank: 48, id: 'breath-ring', name: '呼吸同步环', cat: '解压感官', vibe: '冥想节律',
    note: '按住吸气环就张开，松手呼气它慢慢收拢，跟着做 3 次',
    mount(st) {
      const N = 48, r = root(st, 48, `<svg viewBox="-56 -56 112 112"><g stroke="var(--acc)" stroke-linecap="round">${'<line/>'.repeat(N)}</g><circle class="c" fill="var(--acc)" opacity=".16"/><text y="6" text-anchor="middle" font-size="15" font-weight="700" fill="var(--fg)" style="font-family:${SERIF.replace(/"/g, "'")}">按住</text></svg>`, true);
      const ls = [...r.querySelectorAll('line')], c = r.querySelector('.c'), tx = r.querySelector('text'); let v = 0, on = false, q = 0, n = 0, full = false;
      const draw = (t = 0) => { const e = eIO(v); ls.forEach((l, i) => { const a = i / N * 6.2832 + e * .9, r0 = 24 + e * 12, w = Math.sin(i / N * 18.85 + t / 700) * 3 * e, r1 = r0 + 3 + e * 13 + w; l.setAttribute('x1', Math.cos(a) * r0); l.setAttribute('y1', Math.sin(a) * r0); l.setAttribute('x2', Math.cos(a) * r1); l.setAttribute('y2', Math.sin(a) * r1); l.setAttribute('stroke-width', 1.4 + e * 1); l.setAttribute('opacity', .4 + e * .6); }); c.setAttribute('r', 20 + e * 12); };
      const lp = loop(r, (k, t) => {
        v = clamp(v + (on ? 1 / 210 : -1 / 270) * k, 0, 1); draw(t);
        const z = Math.floor(v * 6); if (z !== q) { q = z; H('tick'); }
        if (v === 1 && !full) { full = true; H('spring'); tx.textContent = '松手'; }
        if (v === 0) { if (full) { full = false; n++; H('confirm'); tx.textContent = n % 3 ? `${n % 3} / 3` : '真好'; } else tx.textContent = '按住'; return false; }
        return !(on && v === 1); // 吸满就停在那里等松手，不空转
      });
      drag(r, { down() { on = true; tx.textContent = '吸'; H('tap'); lp.go(); }, up() { on = false; tx.textContent = '呼'; lp.go(); } }); draw();
    } });

  /* ---------- 49 ---------- */
  D.push({ rank: 49, id: 'gacha-idea', name: '扭蛋机出灵感', cat: '趣味戏法', vibe: '街角扭蛋',
    note: '点一下拧动旋钮，滚出一颗扭蛋，里面是今天的怪点子',
    mount(st) {
      const cs = ['var(--acc)', 'var(--fg)', 'var(--red)', 'var(--dim)', 'var(--ok)'], at = [[22, 45], [33, 48], [45, 48], [57, 45], [27, 35], [39, 37], [51, 36], [34, 26], [46, 26]];
      const r = root(st, 49, `<div class="wc49-b"><svg viewBox="0 0 80 104"><circle cx="40" cy="32" r="30" fill="var(--card)" stroke="var(--dim)" stroke-width="1.5"/>${at.map((p, i) => `<g class="wc49-ball" style="--jx:${(i % 3 - 1) * 5}px;--jy:${-4 - i % 4 * 2.4}px"><circle cx="${p[0]}" cy="${p[1]}" r="6.6" fill="${cs[i % 5]}"/><path d="M${p[0] - 6.6} ${p[1]}A6.6 6.6 0 0 1 ${p[0] + 6.6} ${p[1]}Z" fill="var(--card)" opacity=".42" transform="rotate(${i * 47} ${p[0]} ${p[1]})"/></g>`).join('')}<path d="M18 17A28 28 0 0 1 31 7" stroke="var(--fg)" stroke-width="2" stroke-linecap="round" fill="none" opacity=".4"/><path d="M12 56H68L72 102H8Z" fill="var(--red)"/><rect x="9" y="53" width="62" height="6" rx="3" fill="var(--fg)"/><circle cx="40" cy="76" r="11" fill="var(--card)"/><g class="wc49-knob"><circle cx="40" cy="76" r="9" fill="none"/><rect x="31" y="73.4" width="18" height="5.2" rx="2.6" fill="var(--fg)"/></g><rect x="28" y="91" width="28" height="11" rx="3" fill="#140D0A"/></svg><div class="wc49-e"><i></i><i></i></div><div class="wc49-p"></div></div>`);
      const $ = (q) => r.querySelector(q), kn = $('.wc49-knob'), eg = $('.wc49-e'), pa = $('.wc49-p'); kn.style.transformOrigin = '40px 76px';
      const say = ['给路灯<br>写情书', '倒着走<br>回家', '采访<br>一只猫', '用左手<br>画老板', '录下<br>雨的声', '给明天<br>留个座', '把云<br>编个号']; let n = 0, rot = 0, busy = false; pa.innerHTML = '拧一下<br>试试';
      r.addEventListener('click', () => {
        if (busy) return; busy = true; pa.classList.add('hide'); eg.className = 'wc49-e'; eg.style.opacity = 0; rot += 360; kn.style.transform = `rotate(${rot}deg)`; r.classList.add('run');
        [0, 150, 300, 450, 600].forEach((t) => setTimeout(() => H('tick'), t));
        setTimeout(() => {
          r.classList.remove('run'); H('thud'); eg.style.opacity = 1;
          tween(r, 700, (_, t) => { eg.style.transform = `translate(${eOut(t) * 80}px,${-Math.abs(Math.sin(t * 9.42)) * 13 * (1 - t)}px) rotate(${eOut(t) * 540}deg)`; }, () => { eg.classList.add('open'); H('bubble'); pa.innerHTML = say[n++ % say.length]; setTimeout(() => { pa.classList.remove('hide'); H('confirm'); setTimeout(() => { busy = false; }, 300); }, 120); }, (t) => t);
        }, 880);
      });
    } });

  /* ---------- 50 ---------- */
  D.push({ rank: 50, id: 'lever-slot', name: '拉杆老虎机', cat: '趣味戏法', vibe: '街机随机诗',
    note: '把红球拉杆往下拽到底，三个转轮给你凑一句今日指示',
    mount(st) {
      const A = [['今天', '明天', '周五', '半夜', '下雨'], ['适合', '必须', '偷偷', '不许', '一起'], ['早睡', '摸鱼', '吃面', '发呆', '看海']], N = 5, LAP = 6;
      const r = root(st, 50, `<div class="wc50-m">${A.map((l) => `<div class="wc50-r"><span class="wc50-s">${Array.from({ length: LAP * N }, (_, i) => `<i>${l[i % N]}</i>`).join('')}</span></div>`).join('')}<div class="wc50-l"><u></u><b></b></div></div>`, true);
      const ss = [...r.querySelectorAll('.wc50-s')], u = r.querySelector('u'), b = r.querySelector('.wc50-l b'), cur = [0, 1, 2]; let q = 0, busy = false;
      const put = (i, k) => { ss[i].style.transform = `translateY(${-k * 52}px)`; }; cur.forEach((c, i) => put(i, c));
      const lever = (v) => { q = v; b.style.transform = `translateY(${v * 44}px)`; const y = -22 + v * 44; u.style.transform = `scaleY(${-y / 30 || .01})`; }; lever(0);
      const tk = every(7, 'tick');
      const spin = () => {
        busy = true; let left = 3; emit(null);
        ss.forEach((s, i) => { const to = Math.random() * N | 0, d = 900 + i * 420; s.style.transition = 'none'; put(i, cur[i]); void s.offsetWidth; s.style.transition = `transform ${d}ms cubic-bezier(.3,.05,.25,1.06)`; put(i, N * (LAP - 2) + to); cur[i] = to; for (let t = 90; t < d - 200; t += 110 + i * 30) i === 2 && setTimeout(() => H('tick'), t); setTimeout(() => { H('thud'); s.style.transition = 'none'; put(i, to); if (!--left) { busy = false; emit(cur); setTimeout(() => H('confirm'), 140); } }, d + 20); });
      };
      drag(r, { down() { if (busy) return false; }, move(p) { if (busy) return; const v = clamp(p.ty / 50, 0, 1); if (v !== q) tk((v - q) * 50); lever(v); },
        up(p) { if (busy) return; const go = q > .6 || (Math.abs(p.ty) < 5 && Math.abs(p.tx) < 5), f = q; if (go) H('spring');
          if (go && f < .1) tween(r, 480, (_, t) => lever(Math.sin(t * 3.14)), spin, (t) => t); else { tween(r, 450, (_, t) => lever(clamp(f * Math.exp(-5 * t) * Math.cos(t * 9), -.1, 1)), () => lever(0), (t) => t); if (go) spin(); } } });
    } });

  /* ---------- 51 ---------- */
  D.push({ rank: 51, id: 'fruit-slice', name: '划开水果切片', cat: '趣味戏法', vibe: '清脆爽切',
    note: '手指当刀随便划，从哪个角度切就从哪个角度裂开，汁水会溅',
    mount(st) {
      const r = root(st, 51, '', true); let k = 0, mode = 'in', R = 34, trail = [], halves = [], drops = [], sc = 0, ent = null;
      const F = [
        { skin: '#E08A3C', rim: '#F4DDB8', meat: '#F0A24E', jus: '#F0A24E' }, { skin: '#4F7F4A', rim: '#D9E3BE', meat: '#D4574A', jus: '#D4574A' }, { skin: '#80623F', rim: '#8FAE4F', meat: '#A4C25E', jus: '#A4C25E' }];
      const whole = (g) => {
        const f = F[k]; g.fillStyle = f.skin; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
        if (k === 1) { g.save(); g.clip(); g.strokeStyle = '#2F5A35'; g.lineWidth = 5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(0, 0, Math.abs(i) * R * .42 + .1, R, 0, i < 0 ? 1.57 : -1.57, i < 0 ? 4.71 : 1.57); g.stroke(); } g.restore(); }
        else { g.fillStyle = 'rgba(40,20,5,.2)'; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * R * .9; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, .8, 0, 7); g.fill(); } }
        g.fillStyle = 'rgba(255,255,255,.26)'; g.beginPath(); g.ellipse(-R * .38, -R * .45, R * .26, R * .13, -.7, 0, 7); g.fill();
        if (k === 0) { g.fillStyle = '#4F7F4A'; g.beginPath(); g.moveTo(0, -R + 2); g.quadraticCurveTo(6, -R - 13, 19, -R - 7); g.quadraticCurveTo(13, -R + 4, 0, -R + 2); g.fill(); }
      };
      const inside = (g) => {
        const f = F[k]; g.fillStyle = f.skin; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = f.rim; g.beginPath(); g.arc(0, 0, R - 2.5, 0, 7); g.fill(); g.fillStyle = f.meat; g.beginPath(); g.arc(0, 0, R - 5.5, 0, 7); g.fill();
        if (k === 0) { g.strokeStyle = f.rim; g.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i * .6283 + .3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)); g.stroke(); } }
        if (k === 1) { g.fillStyle = '#2A1712'; for (let i = 0; i < 12; i++) { const a = i * .5236 + .2, d = R * (i % 2 ? .52 : .34); g.save(); g.rotate(a); g.beginPath(); g.ellipse(d, 0, 2.4, 1.4, 0, 0, 7); g.fill(); g.restore(); } }
        if (k === 2) { g.fillStyle = '#EDF0D2'; g.beginPath(); g.arc(0, 0, R * .22, 0, 7); g.fill(); g.fillStyle = '#2A2415'; for (let i = 0; i < 20; i++) { g.save(); g.rotate(i * .31416); g.beginPath(); g.ellipse(R * .4, 0, 2, 1, 0, 0, 7); g.fill(); g.restore(); } }
      };
      const c = canvas(r, (g, w, h) => {
        if (mode !== 'cut') { g.save(); g.translate(w / 2, h / 2 + 3); g.scale(sc, sc); whole(g); g.restore(); }
        for (const a of halves) { g.save(); g.translate(w / 2 + a.x, h / 2 + 3 + a.y); g.rotate(a.a); g.rotate(a.dir); g.beginPath(); if (a.s < 0) g.rect(-90, -90, 180, 90 + a.off); else g.rect(-90, a.off, 180, 90); g.clip(); g.rotate(-a.dir); inside(g); g.restore(); }
        g.fillStyle = F[k].jus; for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
        if (trail.length > 1) { g.strokeStyle = col('--fg'); g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { g.lineWidth = i / trail.length * 4; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); } }
      }, (w, h) => { R = h * .31; });
      const grow = () => { mode = 'in'; halves = []; drops = []; k = (k + 1) % 3; tween(r, 420, (t) => { sc = t; c.draw(); }, () => { sc = 1; mode = 'ok'; H('tap'); }, eBack); };
      const lp = loop(r, (q) => {
        const n = performance.now(); trail = trail.filter((t) => n - t.t < 110);
        for (const a of halves) { a.vy += .24 * q; a.x += a.vx * q; a.y += a.vy * q; a.a += a.va * q; }
        for (const d of drops) { d.vy += .22 * q; d.x += d.vx * q; d.y += d.vy * q; } drops = drops.filter((d) => d.y < c.h + 6);
        c.draw(); if (mode === 'cut' && halves.every((a) => a.y > c.h / 2 + R + 10)) { grow(); return trail.length > 0; }
        return trail.length > 0 || mode === 'cut';
      });
      const slice = (a, b) => {
        mode = 'cut'; H('zip'); setTimeout(() => H('bubble'), 70); const cx = c.w / 2, cy = c.h / 2 + 3, dir = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(dir), ny = Math.cos(dir), off = clamp((a.x - cx) * nx + (a.y - cy) * ny, -R * .6, R * .6);
        halves = [-1, 1].map((s) => ({ s, off, dir, x: 0, y: 0, a: 0, vx: nx * s * 1.5, vy: ny * s * 1.5 - 1.7, va: s * .022 }));
        for (let i = 0; i < 20; i++) { const t = rnd(-1, 1); drops.push({ x: cx + Math.cos(dir) * t * R + nx * off, y: cy + Math.sin(dir) * t * R + ny * off, vx: nx * rnd(-3, 3) + Math.cos(dir) * 1.4, vy: ny * rnd(-3, 3) - rnd(0, 2.6), r: rnd(1, 3) }); }
      };
      const isIn = (p) => Math.hypot(p.x - c.w / 2, p.y - c.h / 2 - 3) < R;
      const mv = (p) => {
        const pt = { x: p.x, y: p.y, t: performance.now() }, pv = trail[trail.length - 1]; trail.push(pt); lp.go(); if (mode !== 'ok') return;
        if (isIn(pt)) { if (!ent) ent = pv || pt; if (Math.hypot(pt.x - ent.x, pt.y - ent.y) > R * 1.25) { slice(ent, pt); ent = null; } }
        else if (ent) { if (Math.hypot(pt.x - ent.x, pt.y - ent.y) > R * .6) slice(ent, pt); ent = null; }
        else if (pv && isIn({ x: (pv.x + pt.x) / 2, y: (pv.y + pt.y) / 2 })) slice(pv, pt); // 划得太快时两次采样会直接跨过水果
      };
      drag(r, { down(p) { ent = null; trail = []; mv(p); }, move: mv, up() { ent = null; } });
      k = 2; grow();
    } });

  /* ---------- 52 ---------- */
  D.push({ rank: 52, id: 'water-ripple', name: '水面投石涟漪', cat: '光影空间', vibe: '禅意水影',
    note: '点一下投颗石子，拖一下划出水痕，水底的「静」字跟着晃',
    mount(st) {
      const r = root(st, 52, '', true); let W, Hh, a, b, src, img, off, ox, fa = 0; const g8 = gate(120);
      const c = canvas(r, (g, w, h) => { if (fa) { g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, w, h); } else scene(g, w, h); }, (w, h) => {
        const k = Math.min(1.5, Math.sqrt(52000 / (w * h))); W = Math.round(w * k); Hh = Math.round(h * k); a = new Float32Array(W * Hh); b = new Float32Array(W * Hh);
        off = document.createElement('canvas'); off.width = W; off.height = Hh; ox = off.getContext('2d', { willReadFrequently: true }); fa = 0; src = null;
      });
      function scene(g, w, h) {
        g.fillStyle = col('--card-2'); g.fillRect(0, 0, w, h); g.strokeStyle = col('--line'); g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(w / 2, h / 2, i * h * .16, 0, 7); g.stroke(); }
        g.fillStyle = col('--fg'); g.font = `700 ${h * .5}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('静', w / 2, h / 2 + 2); g.fillStyle = col('--acc'); g.beginPath(); g.arc(w / 2 + h * .36, h / 2 - h * .2, h * .032, 0, 7); g.fill();
      }
      themed.add(() => { src = null; });
      const lp = loop(r, () => {
        if (!src) { ox.clearRect(0, 0, W, Hh); scene(ox, W, Hh); src = new Uint32Array(ox.getImageData(0, 0, W, Hh).data.buffer); img = ox.createImageData(W, Hh); }
        let e = 0; const out = img.data, sp = new Uint8ClampedArray(src.buffer);
        for (let y = 1; y < Hh - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) { const v = ((a[i - 1] + a[i + 1] + a[i - W] + a[i + W]) * .5 - b[i]) * .978; b[i] = v; if (v > e) e = v; else if (-v > e) e = -v; }
        const t = a; a = b; b = t;
        for (let y = 0; y < Hh; y++) for (let x = 0, i = y * W; x < W; x++, i++) {
          const dx = x && x < W - 1 ? a[i - 1] - a[i + 1] : 0, dy = y && y < Hh - 1 ? a[i - W] - a[i + W] : 0;
          const sx = clamp(x + (dx * .9 | 0), 0, W - 1), sy = clamp(y + (dy * .9 | 0), 0, Hh - 1), q = (sy * W + sx) * 4, o = i * 4, l = clamp((dx + dy) * 5, -70, 70);
          out[o] = sp[q] + l; out[o + 1] = sp[q + 1] + l * .86; out[o + 2] = sp[q + 2] + l * .7; out[o + 3] = 255;
        }
        ox.putImageData(img, 0, 0); if (e < .22) { fa = 0; a.fill(0); b.fill(0); c.draw(); return false; } fa = 1; c.draw();
      });
      const drop = (px, py, rad, pow) => { const X = px / c.w * W, Y = py / c.h * Hh; for (let y = Math.max(1, Y - rad | 0); y < Math.min(Hh - 1, Y + rad); y++) for (let x = Math.max(1, X - rad | 0); x < Math.min(W - 1, X + rad); x++) { const d = Math.hypot(x - X, y - Y) / rad; if (d < 1) a[y * W + x] -= pow * (Math.cos(d * 3.14) + 1) / 2; } lp.go(); };
      drag(r, { down(p) { H('bubble'); setTimeout(() => H('pluck'), 130); drop(p.x, p.y, 8, 34); }, move(p) { drop(p.x, p.y, 5, 9); g8('tick'); } });
    } });

  /* ---------- 53 ---------- */
  D.push({ rank: 53, id: 'fading-marker', name: '荧光笔渐隐', cat: '光影空间', vibe: '转瞬即逝',
    note: '随手划重点，笔迹从尾巴开始慢慢蒸发，写什么都留不住',
    mount(st) {
      const r = root(st, 53, `<div class="wc53-t">重点不用背<br>划过就好<br>它自己会走</div>`, true); let ss = []; const LIFE = 1500, tk = every(16, 'tick');
      const c = canvas(r, (g) => {
        const n = performance.now(); g.strokeStyle = col('--acc'); g.lineCap = 'round';
        for (const q of ss) for (let i = 1; i < q.length; i++) { const l = 1 - (n - q[i].t) / LIFE; if (l <= 0) continue; g.lineWidth = 17 * Math.min(1, l * 2.2); g.beginPath(); g.moveTo(q[i - 1].x, q[i - 1].y); g.lineTo(q[i].x, q[i].y); g.stroke(); }
      });
      const lp = loop(r, () => { const n = performance.now(); ss.forEach((q) => { while (q.length && n - q[0].t > LIFE) q.shift(); }); ss = ss.filter((q) => q.length || q.on); c.draw(); if (!ss.some((q) => q.length)) return false; });
      let q; const add = (p) => { q.push({ x: p.x, y: p.y, t: performance.now() }); lp.go(); };
      drag(r, { down(p) { q = []; q.on = true; ss.push(q); add(p); p.x += .1; add(p); H('tap'); }, move(p) { add(p); tk(Math.hypot(p.dx, p.dy)); }, up() { q.on = false; H('pluck'); } });
    } });

  /* ---------- 54 ---------- */
  D.push({ rank: 54, id: 'origami-send', name: '折纸飞机飞发', cat: '趣味戏法', vibe: '折纸戏法',
    note: '点一下信纸，它自己折三折变成飞机，绕一圈飞走',
    mount(st) {
      const K = [
        [[-24, -7, -24, -32, 0, -32, 0, 32, -24, 32], [24, -7, 24, -32, 0, -32, 0, 32, 24, 32], [0, -32, -24, -7, -24, -32], [0, -32, 24, -7, 24, -32]],
        [[-24, -7, -12, -19, 0, -32, 0, 32, -24, 32], [24, -7, 12, -19, 0, -32, 0, 32, 24, 32], [0, -32, -24, -7, -1, -7], [0, -32, 24, -7, 1, -7]],
        [[-13, 22, -7, -5, 0, -34, 0, 32, -14, 32], [13, 22, 7, -5, 0, -34, 0, 32, 14, 32], [0, -34, -13, 26, -2, 24], [0, -34, 13, 26, 2, 24]],
        [[-28, -8, 1, -11, 30, -14, -9, 5, -18, -2], [-2, 23, 14, 4, 30, -14, -9, 5, -5, 14], [30, -14, -9, 5, -7, 18], [30, -14, -7, 18, 0, 10]]];
      const r = root(st, 54, `<svg><path class="tr" fill="none" stroke="var(--dim)" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><g class="g" stroke-linejoin="round"><polygon fill="var(--card)" stroke="var(--dim)" stroke-width="1"/><polygon fill="var(--card)" stroke="var(--dim)" stroke-width="1"/><g class="tx" stroke="var(--dim)" stroke-width="2.2" stroke-linecap="round"><path d="M-14 -12H14M-14 -2H14M-14 8H6"/><circle cx="12" cy="20" r="4.5" fill="var(--red)" stroke="none"/></g><polygon fill="var(--acc)"/><polygon fill="var(--acc)" /></g></svg><div class="wc35-tip">点一下寄出</div>`);
      const g = r.querySelector('.g'), ps = [...g.querySelectorAll('polygon')], tr = r.querySelector('.tr'), tx = r.querySelector('.tx'), tip = r.querySelector('.wc35-tip'); let busy = false;
      const pose = (i, t) => ps.forEach((p, n) => { const a = K[i][n], b = K[Math.min(3, i + 1)][n]; p.setAttribute('points', a.map((v, k) => lerp(v, b[k], t).toFixed(2)).join(' ')); });
      const at = (x, y, a = 0, s = 1) => g.setAttribute('transform', `translate(${x} ${y}) rotate(${a}) scale(${s})`);
      const flap = (o) => { ps[2].style.opacity = o; ps[3].style.opacity = o; ps[3].style.filter = 'brightness(.82)'; };
      const home = () => { const z = Math.min(1.35, r.clientHeight / 104); pose(0, 0); at(r.clientWidth / 2, r.clientHeight / 2 - 6, 0, z); flap(0); tx.style.opacity = 1; tr.setAttribute('d', ''); };
      new ResizeObserver(() => { if (!busy) home(); }).observe(r);
      r.addEventListener('click', async () => {
        if (busy) return; busy = true; tip.style.opacity = 0; const w = r.clientWidth, h = r.clientHeight, cx = w / 2, cy = h / 2 - 6, z = Math.min(1.35, h / 104);
        const seg = (i, ms) => new Promise((ok) => { H('tick'); tween(r, ms, (t) => { pose(i, t); if (i === 0) { flap(Math.min(1, t * 3)); tx.style.opacity = 1 - t * 2; } }, () => { H('tap'); setTimeout(ok, 90); }, eIO); });
        await seg(0, 300); await seg(1, 300); await seg(2, 340);
        const R = h * .24, pts = [];
        // 路线：先往右滑，画一个圈，再从右上角飞出去
        const pos = (t) => { if (t < .3) { const q = t / .3; return [cx + q * q * w * .14, cy + q * h * .16]; } if (t < .72) { const q = (t - .3) / .42 * 6.2832; return [cx + w * .14 + Math.sin(q) * R, cy + h * .16 - (1 - Math.cos(q)) * R]; } const q = (t - .72) / .28; return [cx + w * .14 + q * w * .55, cy + h * .16 - q * q * h * .8]; };
        H('zip'); let pa = 0;
        tween(r, 1500, (_, t) => { const [x, y] = pos(t), [x2, y2] = pos(Math.min(1, t + .012)); let a = Math.atan2(y2 - y, x2 - x); if (t > .985) a = pa; pa = a; while (pts.length <= t * 120) pts.push(pos(pts.length / 120).map((v) => v.toFixed(1)).join(' ')); at(x, y, a * 57.3 + 25, z * (1 - t * .42)); tr.setAttribute('d', 'M' + pts.join('L')); tr.style.opacity = t > .8 ? (1 - t) * 5 : 1; }, () => {
          H('confirm'); tip.textContent = '寄到了'; tip.style.opacity = 1;
          setTimeout(() => { home(); at(cx, h + 60, 0, z); tween(r, 460, (t) => at(cx, lerp(h + 60, cy, t), 0, z), () => { busy = false; tip.textContent = '点一下寄出'; }, eBack); }, 650);
        }, (t) => t);
      });
    } });

  /* ---------- 55 ---------- */
  D.push({ rank: 55, id: 'door-peek', name: '门缝滑动偷看', cat: '光影空间', vibe: '屏住呼吸',
    note: '慢慢往左推门，光一点点漏出来，推急了里面的家伙会摔门',
    mount(st) {
      const r = root(st, 55, `<div class="wc55-l"></div><div class="wc55-r"><div class="wc55-g"></div><svg viewBox="0 0 60 88"><path d="M16 88C13 66 17 58 21 54C17 47 17 38 18 31L25 38Q30 36.500 35 38L42 31C43 38 43 47 39 54C43 58 47 66 44 88Z" fill="#1D130E"/><path d="M44 84Q57 80 52 64" stroke="#1D130E" stroke-width="5" stroke-linecap="round" fill="none"/><g class="ey" fill="#FFE3B5"><ellipse cx="25" cy="45" rx="3.2" ry="3.8"/><ellipse cx="35" cy="45" rx="3.2" ry="3.8"/></g><g class="pu" fill="#1D130E"><ellipse cx="25" cy="45" rx="1.1" ry="2.8"/><ellipse cx="35" cy="45" rx="1.1" ry="2.8"/></g></svg></div><div class="wc55-d"></div><div class="wc55-m">慢点推</div>`, true);
      const $ = (q) => r.querySelector(q), L = $('.wc55-l'), G = $('.wc55-g'), Dd = $('.wc55-d'), M = $('.wc55-m'), ey = $('.ey'), pu = $('.pu'); let a = 16, lock = false, seen = false, fast = 0; ey.style.transformOrigin = pu.style.transformOrigin = '30px 45px'; const tk = every(9, 'tick');
      const draw = () => { emit(Math.round(a)); const q = clamp(a / 95, 0, 1); Dd.style.transform = `rotateY(${-a}deg)`; Dd.style.filter = `brightness(${1 - q * .35})`; G.style.opacity = q * q; L.style.opacity = q * .75; L.style.transform = `scale(${.25 + q * .75},${.5 + q * .5})`; pu.setAttribute('transform', `translate(${(1 - q) * 1.6} 0)`); };
      const to = (n, ms, fn, e = eOut) => { const f = a; tween(r, ms, (t) => { a = lerp(f, n, t); draw(); }, fn, e); };
      const blink = (v) => { ey.style.transform = pu.style.transform = `scaleY(${v})`; };
      const slam = () => { lock = true; M.textContent = '被发现了'; blink(.1); to(0, 130, () => { H('thud'); tween(r, 340, (_, t) => { const q = Math.exp(-5 * t) * Math.sin(t * 30) * 2.4; Dd.style.translate = q + 'px 0'; }, () => { Dd.style.translate = ''; setTimeout(() => { blink(1); H('tick'); to(16, 500, () => { M.textContent = '慢点推'; lock = seen = false; }); }, 550); }, (t) => t); }, (t) => t * t); };
      let base; drag(r, { down() { if (lock) return false; base = a; fast = 0; }, move(p) {
        if (lock) return; const n = clamp(base - p.tx * 1.05, 4, 98), sp = Math.abs(p.dx) / p.dt; fast = fast * .7 + sp * .3; tk(n - a); a = n; draw();
        if (fast > .75 && !seen && p.tx < 0) return slam();
        if (a > 80 && !seen) { seen = true; H('confirm'); M.textContent = '是只猫'; blink(.35); setTimeout(() => blink(1), 180); }
      }, up() { if (lock) return; lock = true; H('spring'); setTimeout(() => to(16, 700, () => { lock = seen = false; M.textContent = '慢点推'; H('tap'); }, eIO), seen ? 900 : 60); } });
      draw();
    } });

  /* ---------- 56 ---------- */
  D.push({ rank: 56, id: 'blinds-light', name: '百叶窗透光', cat: '光影空间', vibe: '午后斜阳',
    note: '上下拖动翻叶片，一片带一片转开，外面正好是落日',
    mount(st) {
      const N = 8, r = root(st, 56, `<div class="wc56-v"></div>${Array.from({ length: N }, (_, i) => `<div class="wc56-s" style="top:${i * 12.5}%;transition-delay:${i * 22}ms"></div>`).join('')}<div class="wc56-c"></div>`, true);
      const ss = [...r.querySelectorAll('.wc56-s')], cd = r.querySelector('.wc56-c'); let a = 34, b0, sn = 3;
      const set = (n) => { a = clamp(n, 0, 84); emit(Math.round(a)); ss.forEach((s) => { s.style.transform = `rotateX(${a}deg)`; }); cd.style.transform = `translateY(${a * .16 - 8}px)`; const k = Math.round(a / 9); if (k !== sn) { sn = k; H(k === 0 || k === 9 ? 'tap' : 'tick'); } };
      drag(r, { down() { b0 = a; }, move(p) { set(b0 + p.ty * 1.1); }, up(p) { if (Math.abs(p.ty) < 4) { H('zip'); set(a > 42 ? 0 : 84); } else H('tap'); } }); set(34);
    } });

  /* ---------- 57 ---------- */
  D.push({ rank: 57, id: 'snow-globe', name: '雪球摇晃飘雪', cat: '解压感官', vibe: '桌上冬天',
    note: '抓住玻璃球使劲晃，雪全扬起来，再安静看它落回屋顶',
    mount(st) {
      const r = root(st, 57, '', true); let gx = 0, gy = 0, vx = 0, vy = 0, tx = 0, ty = 0, on = false, ld = 0; const g8 = gate(110);
      const gnd = (x) => 23 - Math.cos(x / 22) * 4, fs = Array.from({ length: 95 }, () => { const x = rnd(-34, 34); return { x, y: gnd(x) - rnd(0, 1.5), vx: 0, vy: 0, r: rnd(.8, 1.9), z: true, p: rnd(0, 6) }; });
      const c = canvas(r, (g, w, h) => {
        const k = h / 116; g.save(); g.translate(w / 2 + gx, h / 2 - 7 * k + gy); g.rotate(gx * .012); g.scale(k, k);
        g.fillStyle = col('--red'); g.beginPath(); g.moveTo(-28, 33); g.lineTo(28, 33); g.lineTo(34, 52); g.quadraticCurveTo(0, 57, -34, 52); g.fill(); g.fillStyle = col('--acc'); g.fillRect(-12, 40, 24, 6);
        g.save(); g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fillStyle = '#2B221E'; g.fill(); g.clip();
        g.fillStyle = '#F0A35E'; g.globalAlpha = .9; g.beginPath(); g.arc(17, -20, 5, 0, 7); g.fill(); g.globalAlpha = 1;
        g.fillStyle = '#5E7A62'; for (const [x, s] of [[-22, 1], [22, .8]]) { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, 19 - 30 * s + i * 7 * s); g.lineTo(x - (5 + i * 2.4) * s, 19 - 17 * s + i * 7 * s); g.lineTo(x + (5 + i * 2.4) * s, 19 - 17 * s + i * 7 * s); g.fill(); } }
        g.fillStyle = '#B9512F'; g.fillRect(-10, 2, 20, 20); g.fillStyle = '#F6EBDD'; g.beginPath(); g.moveTo(-15, 4); g.lineTo(0, -11); g.lineTo(15, 4); g.fill(); g.fillStyle = '#FFD08A'; g.fillRect(-5.500, 8, 5, 5); g.fillRect(1.500, 8, 5, 5);
        g.fillStyle = '#F6EBDD'; g.beginPath(); g.moveTo(-44, 46); for (let x = -44; x <= 44; x += 4) g.lineTo(x, gnd(x)); g.lineTo(44, 46); g.fill();
        g.beginPath(); for (const f of fs) { g.moveTo(f.x + f.r, f.y); g.arc(f.x, f.y, f.r, 0, 7); } g.fill(); g.restore();
        g.strokeStyle = col('--dim'); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 36, 3.5, 4.3); g.stroke(); g.restore();
      });
      const lp = loop(r, (k, t) => {
        const ox = vx, oy = vy; if (on) { vx = (tx - gx) * .4; vy = (ty - gy) * .4; } else { vx = (vx - gx * .16) * .82; vy = (vy - gy * .16) * .82; } gx += vx * k; gy += vy * k;
        const ax = vx - ox, ay = vy - oy, pw = Math.hypot(ax, ay); let live = 0;
        for (const f of fs) {
          if (pw > 1.3) { f.z = false; const an = rnd(0, 6.283), po = Math.min(pw, 6) * rnd(.05, .42); f.vx = clamp(f.vx + Math.cos(an) * po, -2.6, 2.6); f.vy = clamp(f.vy + Math.sin(an) * po - po * .35, -2.4, 2.4); }
          if (f.z) continue; live++; f.vy += .016 * k; f.vx *= .965; f.vy *= .965; f.x += (f.vx + Math.sin(t / 600 + f.p) * .14) * k; f.y += f.vy * k;
          const d = Math.hypot(f.x, f.y); if (d > 40) { f.x *= 40 / d; f.y *= 40 / d; f.vx *= -.4; f.vy *= -.3; }
          if (f.y > gnd(f.x) && f.vy >= 0) { f.y = gnd(f.x) - rnd(0, 1.5); f.z = true; f.vx = f.vy = 0; }
        }
        c.draw(); return on || live > 0 || Math.hypot(vx, vy) + Math.hypot(gx, gy) > .08;
      });
      drag(r, { down() { on = true; H('tap'); lp.go(); }, move(p) { tx = clamp(p.tx, -22, 22); ty = clamp(p.ty, -9, 7); const d = Math.sign(p.dx); if (Math.abs(p.dx) > 1 && d !== ld) { ld = d; g8('spring'); } if (Math.abs(p.tx) > 40) { p.sx = p.x - Math.sign(p.tx) * 40; } }, up() { on = false; tx = ty = 0; H('tick'); } });
    } });

  /* ---------- 58 ---------- */
  D.push({ rank: 58, id: 'star-trails', name: '魔法星轨划过', cat: '光影空间', vibe: '长曝光夜空',
    note: '横着划一下转动整片星空，星星拉出长曝光的弧线再缩回去',
    mount(st) {
      const r = root(st, 58, '', true); let rot = 0, tr = 0, v = 0, on = false, sg = 1; const tk = every(.14, 'tick');
      const S = Array.from({ length: 74 }, (_, i) => ({ d: 6 + Math.sqrt(i / 74) * 1.02 * 100, a: i * 2.39996, w: i % 7 === 0 ? 1.9 : rnd(.7, 1.3), h: i % 5 === 0, k: rnd(.6, 1.15) }));
      const c = canvas(r, (g, w, h) => {
        const fg = col('--fg'), ac = col('--acc'), z = Math.max(w, h * 1.4) / 165, cx = w * .5, cy = h * .56; g.lineCap = 'round';
        for (const s of S) { const a = s.a + rot, l = Math.max(.001, tr * s.k); g.strokeStyle = s.h ? ac : fg; g.lineWidth = s.w * (tr > .02 ? 1 : 1.7); g.globalAlpha = s.h ? 1 : .45 + s.w * .22; g.beginPath(); sg > 0 ? g.arc(cx, cy, s.d * z, a - l, a) : g.arc(cx, cy, s.d * z, a, a + l); g.stroke(); }
        g.globalAlpha = 1; g.fillStyle = col('--card-2'); g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .82); g.lineTo(w * .2, h * .66); g.lineTo(w * .36, h * .8); g.lineTo(w * .56, h * .7); g.lineTo(w * .8, h * .86); g.lineTo(w, h * .76); g.lineTo(w, h); g.fill();
        g.fillStyle = fg; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .92); g.lineTo(w * .3, h * .84); g.lineTo(w * .62, h * .93); g.lineTo(w, h * .87); g.lineTo(w, h); g.fill();
        const X = w * .3, Y = h * .855; g.fillStyle = ac; g.beginPath(); g.moveTo(X - 9, Y + 1); g.lineTo(X, Y - 12); g.lineTo(X + 9, Y + 1); g.fill(); g.fillStyle = fg; g.beginPath(); g.moveTo(X - 2.5, Y + 1); g.lineTo(X, Y - 6); g.lineTo(X + 2.5, Y + 1); g.fill();
      });
      const turn = (d) => { if (Math.abs(d) > .0004) { if (Math.sign(d) !== sg) { sg = Math.sign(d); tr *= .3; } tr = Math.min(2.4, tr + Math.abs(d)); rot += d; tk(d); } };
      const lp = loop(r, (k) => { if (!on) { turn(v * k); v *= Math.pow(.95, k); if (Math.abs(v) < .004) tr *= Math.pow(.955, k); } c.draw(); if (!on && tr < .004) { tr = 0; v = 0; c.draw(); return false; } });
      drag(r, { down() { on = true; v = 0; H('tap'); lp.go(); }, move(p) { const d = p.dx * .013; turn(d); v = v * .5 + d * .5 * Math.min(1.5, 16 / p.dt); }, up() { on = false; v = clamp(v, -.14, .14); H('pluck'); lp.go(); } });
    } });

  /* ---------- 59 ---------- */
  D.push({ rank: 59, id: 'magnet-sentence', name: '磁铁重组句子', cat: '文字实验', vibe: '文字游戏',
    note: '拿磁铁把字吸乱再松手，「屡战屡败」就变成「屡败屡战」',
    mount(st) {
      const T = ['屡', '战', '屡', '败'], O = [[0, 1, 2, 3], [0, 3, 2, 1]];
      const r = root(st, 59, T.map((t) => `<div class="wc59-t">${t}</div>`).join('') + `<svg class="wc59-m" viewBox="0 0 36 40"><path d="M7 38V18A11 11 0 0 1 29 18V38" fill="none" stroke="var(--red)" stroke-width="9"/><path d="M7 38V29M29 38V29" stroke="var(--fg)" stroke-width="9"/></svg><div class="wc35-tip">按住，搅一搅</div>`, true);
      const ts = [...r.querySelectorAll('.wc59-t')].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0 })), m = r.querySelector('.wc59-m'), tip = r.querySelector('.wc35-tip'); ts[1].el.style.color = 'var(--acc)'; let n = 0, on = false, px, py, mix = 0, lock = false; const g8 = gate(140);
      const show = (o) => { o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.a}deg)`; };
      const line = () => { const cx = r.clientWidth / 2, cy = r.clientHeight / 2 + 13; O[n].forEach((id, i) => { const o = ts[id]; o.x = cx + (i - 1.5) * 34; o.y = cy; o.a = 0; o.vx = o.vy = 0; show(o); }); };
      const mag = () => { m.style.transform = on ? `translate(${px}px,${py}px)` : `translate(${r.clientWidth - 22}px,${43}px) rotate(12deg)`; };
      new ResizeObserver(() => { line(); mag(); }).observe(r);
      const lp = loop(r, (k) => {
        if (!on) return false;
        ts.forEach((o, i) => {
          const dx = px - o.x, dy = py + 6 - o.y, d = Math.hypot(dx, dy) || 1; if (d < 64) { const f = 26 / (d + 10); o.vx += dx / d * f * k; o.vy += dy / d * f * k; }
          ts.forEach((q, j) => { if (i === j) return; const ex = o.x - q.x || .1, ey = o.y - q.y || .1, e = Math.hypot(ex, ey); if (e < 29) { const f = (29 - e) * .1; o.vx += ex / e * f; o.vy += ey / e * f; if (d < 40) g8('tick'); } });
          o.vx *= .86; o.vy *= .86; o.x = clamp(o.x + o.vx * k, 15, r.clientWidth - 15); o.y = clamp(o.y + o.vy * k, 18, r.clientHeight - 18); o.a += (clamp(o.vx * 7, -34, 34) - o.a) * .2; mix += Math.hypot(o.vx, o.vy) * k; show(o);
        });
      });
      const mv = (p) => { px = clamp(p.x, 10, p.w - 10); py = clamp(p.y, 24, p.h); mag(); };
      drag(r, { down(p) { if (lock) return false; on = true; mix = 0; tip.style.opacity = 0; ts.forEach((o) => o.el.classList.remove('fly')); mv(p); H('tap'); lp.go(); }, move: mv,
        up() { on = false; lock = true; mag(); if (mix > 60) n = 1 - n; emit(O[n]); ts.forEach((o, i) => { o.el.classList.add('fly'); o.el.style.transitionDelay = O[n].indexOf(i) * 60 + 'ms'; }); H('zip'); line(); setTimeout(() => { H('confirm'); ts.forEach((o) => { o.el.classList.remove('fly'); o.el.style.transitionDelay = ''; }); tip.textContent = n ? '换个说法就赢了' : '再搅一次试试'; tip.style.opacity = 1; lock = false; }, 720); } });
    } });

  /* ---------- 60 ---------- */
  D.push({ rank: 60, id: 'time-rewind', name: '时光倒流回放', cat: '文字实验', vibe: '录像带倒带',
    note: '点一下「覆水难收」打翻在地，按住倒带，回来时字变了',
    mount(st) {
      const r = root(st, 60, [...'覆水难收'].map((t) => `<div class="wc60-c">${t}</div>`).join('') + '<i class="wc60-d"></i>'.repeat(16) + '<div class="wc60-v"></div><div class="wc35-tip">点一下打翻</div>', true);
      const cs = [...r.querySelectorAll('.wc60-c')], ds = [...r.querySelectorAll('.wc60-d')], tip = r.querySelector('.wc35-tip'), LEN = 95; let rec = null, t = 0, dir = 0, tm = 0, fixed = false, last = 0;
      const base = () => { cs.forEach((e, i) => { e.style.transform = `translate(${(i - 1.5) * 36}px,-6px)`; }); ds.forEach((e) => { e.style.opacity = 0; }); };
      // 先把整段坠落算好存成录像，倒带就是把同一段录像反着放
      const film = () => {
        const fl = r.clientHeight / 2 - 26, wl = r.clientWidth / 2 - 18, o = cs.map((_, i) => ({ x: (i - 1.5) * 36, y: -6, a: 0, vx: (i - 1.5) * .3 + rnd(-.25, .25), vy: -rnd(1.2, 3), va: rnd(-6, 6), d: i * 4 })).concat(ds.map((_, i) => ({ x: rnd(-60, 60), y: fl + 14, a: 0, vx: rnd(-2, 2), vy: -rnd(1.5, 4.6), va: 0, d: 22 + i % 4 * 4, p: 1 })));
        return Array.from({ length: LEN }, (_, f) => o.map((q) => { if (f >= q.d) { q.vy += .3; q.x += q.vx; q.y += q.vy; q.a += q.va; const g = q.p ? fl + 15 : fl; if (q.y > g) { q.y = g; q.vy *= q.p ? 0 : -.42; q.vx *= q.p ? 0 : .6; q.va *= .45; if (Math.abs(q.vy) < .7) q.vy = q.va = 0; } if (Math.abs(q.x) > wl) { q.x = clamp(q.x, -wl, wl); q.vx *= -.5; } } return [q.x, q.y, q.a, f >= q.d]; }));
      };
      const show = () => { const f = rec[clamp(Math.round(t), 0, LEN - 1)]; cs.forEach((e, i) => { const q = f[i]; e.style.transform = `translate(${q[0]}px,${q[1]}px) rotate(${q[2]}deg)`; }); ds.forEach((e, i) => { const q = f[i + 4]; e.style.opacity = q[3] ? 1 : 0; e.style.transform = `translate(${q[0]}px,${q[1]}px)`; }); };
      const lp = loop(r, (k) => {
        t += dir * k * (dir < 0 ? 1.15 : 1); const s = Math.floor(t / 8); if (s !== last) { last = s; if (dir < 0) H('tick'); else if (s === 3) H('shatter'); else if (s === 4) H('thud'); }
        if (dir < 0 && t < 40 && !fixed) { fixed = true; cs[2].textContent = '可'; cs[2].style.color = 'var(--acc)'; }
        if (t >= LEN - 1) { t = LEN - 1; dir = 0; show(); tip.textContent = '按住倒带'; tip.style.opacity = 1; return false; }
        if (t <= 0) { t = 0; dir = 0; rec = null; base(); r.classList.remove('rew'); H('confirm'); tip.textContent = '收回来了'; tip.style.opacity = 1; return false; }
        show();
      });
      drag(r, { down() {
        clearTimeout(tm);
        if (!rec) { cs[2].textContent = '难'; cs[2].style.color = ''; fixed = false; rec = film(); t = 0; dir = 1; tip.style.opacity = 0; H('tap'); lp.go(); return; }
        tm = setTimeout(() => { if (!rec) return; dir = -1; r.classList.add('rew'); tip.style.opacity = 0; H('zip'); lp.go(); }, t >= LEN - 1 ? 60 : 200);
      }, up() { clearTimeout(tm); if (rec && dir < 0) { dir = 1; r.classList.remove('rew'); lp.go(); } } });
      base(); new ResizeObserver(() => { if (!rec) base(); }).observe(r);
    } });

  /* ---------- 61 ---------- */
  D.push({ rank: 61, id: 'sulking-button', name: '越点越委屈钮', cat: '趣味戏法', vibe: '有情绪的控件',
    note: '一直戳它会越来越委屈，最后掉眼泪背过身，左右摸一摸能哄好',
    mount(st) {
      const r = root(st, 61, `<div class="wc61-b"><svg viewBox="0 0 64 36"><g fill="none" stroke="var(--bg)" stroke-width="2.8" stroke-linecap="round"><path class="e1"/><path class="e2"/><path class="m"/></g></svg><b></b></div><div class="wc35-tip"></div>`, true);
      const $ = (q) => r.querySelector(q), b = $('.wc61-b'), sv = $('svg'), e1 = $('.e1'), e2 = $('.e2'), m = $('.m'), tx = $('.wc61-b b'), tip = $('.wc35-tip'); let n = 0, pet = 0, tm = 0; const W = ['点我', '轻一点', '有点疼', '还点呀', '真要哭了', '不理你了'], tk = every(14, 'tick');
      const draw = () => {
        emit(n); const q = n / 5, up = 5 - n * 2.6; if (n === 0) { e1.setAttribute('d', 'M17 17Q21 11 25 17'); e2.setAttribute('d', 'M39 17Q43 11 47 17'); } else { e1.setAttribute('d', `M17 ${14 + q * 4}L25 ${15 - q * 3}`); e2.setAttribute('d', `M47 ${14 + q * 4}L39 ${15 - q * 3}`); }
        m.setAttribute('d', `M25 ${26 + (n > 2 ? 2 : 0)}Q32 ${26 + up} 39 ${26 + (n > 2 ? 2 : 0)}`); sv.style.opacity = n === 5 ? 0 : 1; tx.textContent = W[n]; tip.textContent = n === 5 ? '左右摸摸它' : ''; tx.style.transform = n === 5 ? 'translateY(-16px) scaleX(-1)' : '';
        b.style.borderRadius = `${20 + n * 3}px ${20 + n * 3}px ${20 - n}px ${20 - n}px`; b.style.transform = `scale(${1 + q * .08},${1 - q * .2})` + (n === 5 ? ' scaleX(-1)' : '');
      };
      const poke = () => {
        H(n >= 3 ? 'reject' : 'tap'); if (n < 5) n++; draw(); const f = b.style.transform; b.style.transition = 'none'; b.style.transform = f + ' scale(1.16,.74)'; void b.offsetWidth; b.style.transition = ''; b.style.transform = f;
        if (n >= 3 && n < 5) for (let i = 0; i < n - 1; i++) setTimeout(() => { const d = document.createElement('i'), s = i % 2 ? 1 : -1; d.className = 'wc61-d'; d.style.cssText = `left:${r.clientWidth / 2 + s * 14 - 2}px;top:${r.clientHeight / 2 - 16}px;--tx:${s * rnd(4, 14)}px`; r.append(d); setTimeout(() => d.remove(), 780); H('tick'); }, i * 130);
      };
      drag(r, { down() { clearTimeout(tm); pet = 0; }, move(p) { pet += Math.abs(p.dx); tk(p.dx); if (n && pet > 46) { pet = 0; n--; H(n ? 'spring' : 'confirm'); draw(); } const x = clamp(p.tx, -26, 26); b.style.translate = x * .2 + 'px 0'; }, up(p) { b.style.translate = ''; if (Math.abs(p.tx) < 8 && Math.abs(p.ty) < 8 && pet < 20) { if (n === 5) H('reject'); else poke(); } } }); draw();
    } });

  /* ---------- 62 ---------- */
  D.push({ rank: 62, id: 'bubble-wrap', name: '无限捏气泡膜', cat: '解压感官', vibe: '停不下来',
    note: '挨个按或者一路划过去都行，全捏爆就自动换一张新的',
    mount(st) {
      const N = 6, M = 4, r = root(st, 62, `<div class="wc62-g">${'<i></i>'.repeat(N * M)}</div><div class="wc62-n">0</div>`, true), g = r.firstElementChild, cs = [...g.children], nu = r.lastElementChild; let n = 0, left = N * M, lock = false;
      const hit = (p) => {
        if (lock) return; const x = Math.floor((p.x - (p.w - 147) / 2) / 25), y = Math.floor((p.y - (p.h - 109) / 2) / 25); if (x < 0 || x >= N || y < 0 || y >= M) return; const c = cs[y * N + x]; if (c.className) return;
        c.style.setProperty('--r', (Math.random() * 360 | 0) + 'deg'); c.className = 'x'; H('bubble'); nu.textContent = ++n; emit(n); if (--left) return;
        lock = true; setTimeout(() => { H('zip'); g.style.transform = 'translateY(-125%) rotate(-5deg)'; setTimeout(() => { cs.forEach((c) => { c.className = ''; }); g.style.transition = 'none'; g.style.transform = 'translateY(125%)'; void g.offsetWidth; g.style.transition = ''; g.style.transform = ''; left = N * M; setTimeout(() => { lock = false; H('tap'); }, 380); }, 400); }, 260);
      };
      drag(r, { down: (p) => { hit(p); }, move: hit });
    } });

  /* ---------- 63 ---------- */
  D.push({ rank: 63, id: 'pattern-lock', name: '九宫格连线锁', cat: '机械拟物', vibe: '黄铜锁芯',
    note: '照着虚线连，每连对一颗就顶起一根锁销，全对锁扣弹开',
    mount(st) {
      const P = [[0, 1, 2, 4, 6], [0, 3, 6, 7, 8], [2, 1, 4, 7, 6], [0, 4, 8, 5, 2]], xy = (i) => [15 + i % 3 * 33, 21 + (i / 3 | 0) * 33];
      const r = root(st, 63, `<svg viewBox="0 0 156 108"><path class="hint" fill="none" stroke="var(--dim)" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round" opacity=".8"/>${Array.from({ length: 9 }, (_, i) => { const [x, y] = xy(i); return `<circle cx="${x}" cy="${y}" r="9.500" fill="var(--card)" stroke="var(--line)"/><circle class="n" cx="${x}" cy="${y}" r="4" fill="var(--dim)"/>`; }).join('')}<path class="ln" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g class="wc63-k"><path d="M112 50V34A15 15 0 0 1 142 34V50" fill="none" stroke="var(--dim)" stroke-width="6"/></g><rect x="102" y="47" width="50" height="44" rx="7" fill="var(--acc)"/><rect x="107" y="54" width="40" height="30" rx="3" fill="#1A120D"/>${[0, 1, 2, 3, 4].map((i) => `<g class="wc63-p"><rect x="${109.6 + i * 7.400}" y="66" width="5" height="15" rx="1.4" fill="#C9A06C"/><rect x="${109.6 + i * 7.400}" y="66" width="5" height="4" rx="1.4" fill="#F4DDB8"/></g>`).join('')}<path d="M108 65H146" stroke="var(--ok)" stroke-width="1" stroke-dasharray="2 2"/></svg>`, true);
      const $ = (q) => r.querySelector(q), sv = $('svg'), hint = $('.hint'), ln = $('.ln'), kk = $('.wc63-k'), ns = [...r.querySelectorAll('.n')], pins = [...r.querySelectorAll('.wc63-p')]; let k = 0, path = [], lock = false;
      const draw = (c) => { emit(path); const q = path.map((i) => xy(i).join(' ')); if (c && q.length) q.push(c.join(' ')); ln.setAttribute('d', q.length > 1 ? 'M' + q.join('L') : ''); ns.forEach((n, i) => { const on = path.includes(i); n.setAttribute('fill', on ? 'var(--acc)' : 'var(--dim)'); n.setAttribute('r', on ? 6 : 4); }); pins.forEach((p, i) => { p.style.transform = path[i] === P[k][i] ? 'translateY(-10px)' : path[i] === undefined ? '' : `translateY(${i % 2 ? -4 : -6}px)`; }); };
      const next = () => { path = []; ln.setAttribute('stroke', 'var(--acc)'); kk.style.transform = ''; hint.setAttribute('d', 'M' + P[k].map((i) => xy(i).join(' ')).join('L')); hint.style.opacity = .8; draw(); lock = false; };
      const pt = (p) => [p.x - (p.w - 156) / 2, p.y - (p.h - 108) / 2];
      const mv = (p) => { if (lock) return; const c = pt(p); for (let i = 0; i < 9; i++) { const [x, y] = xy(i); if (!path.includes(i) && Math.hypot(c[0] - x, c[1] - y) < 13) { path.push(i); H('tap'); } } draw(c); };
      drag(r, { down(p) { if (lock) return false; path = []; mv(p); }, move: mv, up() {
        if (lock) return; if (!path.length) return draw(); lock = true; draw(); const ok = path.join() === P[k].join() || path.slice().reverse().join() === P[k].join();
        if (ok) { pins.forEach((p) => { p.style.transform = 'translateY(-10px)'; }); hint.style.opacity = 0; ln.setAttribute('stroke', 'var(--ok)'); H('confirm'); setTimeout(() => { kk.style.transformOrigin = '142px 50px'; kk.style.transform = 'translateY(-9px) rotate(9deg)'; H('spring'); }, 160); k = (k + 1) % P.length; setTimeout(next, 1500); }
        else { ln.setAttribute('stroke', 'var(--red)'); H('reject'); r.classList.add('no'); setTimeout(() => { r.classList.remove('no'); next(); }, 520); } } }); next();
    } });

  /* ---------- 64 ---------- */
  D.push({ rank: 64, id: 'loud-type', name: '越大声越抖', cat: '文字实验', vibe: '声音排版',
    note: '往上推音量，字从一声「嘘」胀成满屏吼叫，松手慢慢没声',
    mount(st) {
      const B = 18, r = root(st, 64, `<div class="wc64-t"></div><div class="wc64-b">${'<i></i>'.repeat(B)}</div>`, true), T = r.firstElementChild, bs = [...r.lastElementChild.children]; let v = .12, tg = .12, on = false, w = ''; const L = [[.2, '嘘'], [.42, '喂'], [.64, '听见没'], [.86, '大点声'], [2, '啊啊啊']], g8 = gate(170);
      const draw = (quiet) => {
        emit(Math.round(v * 100) / 100);
        const s = L.find((l) => v < l[0])[1]; if (s !== w) { w = s; T.innerHTML = [...s].map((c) => `<i>${c}</i>`).join(''); on && H('tap'); }
        const n = s.length, z = clamp(.28 + v * (n > 1 ? .62 : 1.5), .25, (r.clientWidth - 40) / (n * 60)), j = quiet ? 0 : Math.max(0, v - .4) * 17; T.style.transform = `scale(${z})`;
        T.style.textShadow = j > 1 ? `${-j * .45}px 0 var(--red),${j * .45}px 0 var(--acc)` : 'none'; [...T.children].forEach((e) => { e.style.transform = j ? `translate(${rnd(-j, j)}px,${rnd(-j, j)}px) rotate(${rnd(-j, j)}deg)` : ''; });
        bs.forEach((b, i) => { const q = 1 - Math.abs(i - (B - 1) / 2) / (B / 2), h = quiet ? .14 : clamp(v * (.35 + q * .8) * rnd(.5, 1.25), .1, 1); b.style.transform = `scaleY(${h})`; b.className = !quiet && h > .42 ? 'on' : ''; });
      };
      const lp = loop(r, (k) => { v += (tg - v) * (on ? .25 : .045) * k; draw(); if (on && v > .84) g8('thud'); else if (on && v > .55) g8('tick'); if (!on && Math.abs(v - tg) < .01) { v = tg; draw(true); return false; } });
      const mv = (p) => { tg = clamp(1.06 - p.y / p.h * 1.1, 0, 1); }; drag(r, { down(p) { on = true; mv(p); lp.go(); }, move: mv, up() { on = false; tg = .12; H('pluck'); } }); draw(true); new ResizeObserver(() => draw(true)).observe(r);
    } });

  /* ---------- 65 ---------- */
  D.push({ rank: 65, id: 'weather-drag', name: '晴雨拖动变天', cat: '光影空间', vibe: '小小气象剧场',
    note: '往右拖把天拖阴，云压过来下雨，小人自己撑伞，到头会打雷',
    mount(st) {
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
    } });

  /* ---------- 66 ---------- */
  D.push({ rank: 66, id: 'neon-loose', name: '霓虹接触不良', cat: '光影空间', vibe: '深夜招牌',
    note: '拍一下招牌，「不」字接触不良闪两下灭了，剩下「开心」',
    mount(st) {
      const r = root(st, 66, `<div class="wc66-b"><i class="on">不</i><i class="on">开</i><i class="on">心</i><svg class="wc66-k" viewBox="-7 -7 14 14" stroke="#FFE9D2" stroke-width="1.5" stroke-linecap="round"><path d="M0 -3V-9M3 -1L8 -4M-3 -1L-8 -4M2 2L5 7M-2 2L-5 7"/></svg></div>`), b = r.firstElementChild, [no, k1, k2, sp] = b.children; let lit = true, busy = false;
      r.addEventListener('click', () => {
        if (busy) return; busy = true; H('thud'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); lit = !lit; emit(lit); const end = lit;
        const seq = [[0, 40], [1, 70], [0, 50], [1, 130], [0, 90], [1, 40], [0, 240], [1, 60], [0, 60], [end ? 1 : 0, 0]]; let i = 0;
        const f = () => { const [o, d] = seq[i]; no.className = o ? 'on' : ''; sp.style.opacity = o ? 0 : 1; if (i === 1) { k2.className = ''; } if (i === 3) { k2.className = 'on'; k1.className = ''; } if (i === 4) k1.className = 'on'; if (!o) H('tick'); if (++i < seq.length) setTimeout(f, d); else { sp.style.opacity = 0; busy = false; H(end ? 'reject' : 'confirm'); } }; setTimeout(f, 90);
      });
    } });

  /* ---------- 67 ---------- */
  D.push({ rank: 67, id: 'crt-off', name: '老电视关机', cat: '光影空间', vibe: '显像管怀旧',
    note: '点屏幕换台会闪雪花，点右边旋钮关机，画面缩成一条白线',
    mount(st) {
      const r = root(st, 67, `<div class="wc67-b"><div class="wc67-s"><div class="wc67-p"><div class="wc67-c wc67-c0 on"></div><div class="wc67-c wc67-c1"></div><div class="wc67-c wc67-c2">明天<br>见</div><canvas width="44" height="38"></canvas></div></div><div class="wc67-k" style="top:10px"></div><div class="wc67-k" style="top:37px"></div><div class="wc67-g"></div></div>`), $ = (q) => r.querySelector(q), bd = $('.wc67-b'), p = $('.wc67-p'), cv = $('canvas'), g = cv.getContext('2d'), ch = [...r.querySelectorAll('.wc67-c')], [kp, kc] = r.querySelectorAll('.wc67-k'); let on = true, n = 0, rc = 0, busy = false;
      const noise = (ms, fn) => { cv.style.display = 'block'; const im = g.createImageData(44, 38), a = new Uint32Array(im.data.buffer); tween(r, ms, () => { for (let i = 0; i < a.length; i++) { const v = Math.random() * 230 | 0; a[i] = 0xff000000 | v * .86 << 16 | v * .94 << 8 | v; } g.putImageData(im, 0, 0); }, () => { cv.style.display = 'none'; fn && fn(); }); };
      const tune = (i) => ch.forEach((c, k) => c.classList.toggle('on', k === i));
      r.addEventListener('click', (e) => {
        if (busy) return; const b = bd.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, pw = x > 97 && y < 36; busy = true;
        if (on && !pw) { n = (n + 1) % 3; emit({ on, channel: n }); rc += 60; kc.style.transform = `rotate(${rc}deg)`; H('tap'); noise(260, () => { busy = false; H('tick'); }); tune(n); return; }
        on = !on; emit({ on, channel: n }); kp.style.transform = on ? '' : 'rotate(-120deg)'; H('tap');
        if (!on) { p.className = 'wc67-p off'; setTimeout(() => H('zip'), 60); setTimeout(() => { H('pluck'); busy = false; }, 620); } else { p.className = 'wc67-p in'; H('spring'); noise(420, () => { p.className = 'wc67-p'; busy = false; H('confirm'); }); }
      });
    } });

  D.forEach((d) => { d.maker = 'Claude'; window.WILD_DEMOS.push(d); });
})();
