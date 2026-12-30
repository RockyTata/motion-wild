window.WILD_DEMOS = window.WILD_DEMOS || [];
(() => {
  const style = document.createElement('style');
  style.textContent = Array.from({length:34}, (_,i)=>'.wa'+String(i+1).padStart(2,'0')+'-toy').join(',')+
    '{display:block;width:100%;height:100%;min-width:0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;-webkit-tap-highlight-color:transparent}';
  document.head.append(style);
  // 只报状态变成了什么，没人接就什么都不做
  const emit = (v) => window.WILD_HAPTIC?.change?.(v);
  const toys = [
    ['guitar-string','拨弦琴弦',0,'弦乐工坊','上下扫过六根弦，停在一根上拉紧再松手。'],
    ['film-advance','胶片过片扳手',1,'徕卡旁轴','往右扳到底换一格风景，松手看扳手弹回。'],
    ['iron-field','磁力铁屑阵',0,'磁场素描','拖着磁极穿过铁屑，看看哪儿会冒出尖刺。'],
    ['gravity-marble','重力弹珠碰壁',0,'包豪斯','捏住小球往上甩，球每撞一次墙就会轻震。'],
    ['soda-tab','拉环开易拉罐',1,'铝制品','把拉环往上提，等气泡冲出来再点一下换罐。'],
    ['cipher-drums','机械密码滚轮',1,'瑞士精工','逐个上下拨轮，把中间一排对到零七三。'],
    ['torch-search','手电筒探照灯',2,'暗房显影','拖动光斑照亮山谷，在夜色里找一只小鹿。'],
    ['hourglass-flip','沙漏翻转落沙',0,'细砂计时','点一下让沙漏翻身，砂子漏完会轻轻震一下。'],
    ['morse-paddle','莫尔斯电报键',1,'短波电台','短按发点，长按发划，试着敲出三短三长三短。'],
    ['vinyl-scratch','黑胶搓碟盘',1,'爵士唱片','贴着唱片绕圈搓，松手让它顺着刚才的方向滑。'],
    ['fm-vernier','复古调频刻度',1,'博朗收音机','左右推游标，找出信号最强的三个频率。'],
    ['bubble-level','水平仪气泡',0,'工程测量','上下拖动尺子一端，让气泡停在两条线之间。'],
    ['match-strike','划火柴燃火星',3,'火柴盒画','沿着砂纸横划一段，火星会追着火柴头跑。'],
    ['spring-scale','弹簧秤拉扯',0,'工业计量','往下拽秤钩看读数，突然松开看弹簧回跳。'],
    ['paper-crane','折纸千纸鹤展',4,'和纸折痕','左右拖动把菱形纸展开，松手让纸鹤拍翅。'],
    ['vault-dial','保险箱转盘锁',1,'黄铜密室','转动刻度盘让目标数对准顶针，连续解开三道锁。'],
    ['cradle-impact','牛顿摆撞击',0,'动量实验','拉起任意一头再放手，看力气怎么穿过中间三颗球。'],
    ['ink-bridge','墨滴流体融合',2,'水墨留白','拖着小墨珠绕过大墨滴，慢慢扯断中间的墨丝。'],
    ['flint-wheel','打火机滚轮火',1,'拉丝金属','向下擦动齿轮，按住留火，松开让火苗熄灭。'],
    ['peel-tape','胶带撕拉卷起',3,'文具标本','往右拉出一段胶带，松手撕下，看断头卷起来。'],
    ['secret-zip','拉链拉开秘境',4,'露营夜色','向下拉开拉链看月出，再往上拉把夜空藏好。'],
    ['balloon-pop','气球按爆解压',3,'节日丝印','按住气球给它打气，赶在爆掉前松开也能救回来。'],
    ['domino-run','多米诺推倒',0,'几何序列','点任意一块往右推，左边没倒的还可以接着推。'],
    ['pocket-cube','迷你魔方扭转',0,'等角构成','挑一层左右滑动，让相邻两面的颜色换个位置。'],
    ['iris-shutter','相机光圈快门',1,'镜头剖面','按住收小光圈，松手拍一张，看看叶片怎样合拢。'],
    ['north-finder','指南针追指',0,'航海图志','手指绕着表盘走，松开看指针晃几下再回北。'],
    ['tempo-arm','节拍器摇摆',1,'钢琴教室','上下移动摆锤选速度，松手听手心里的八拍。'],
    ['prism-bloom','万花筒对称转',2,'彩窗拼花','拖动一片碎玻璃，让十二面镜子拼出一朵花。'],
    ['seal-press','压感印章盖戳',3,'篆刻朱印','选个位置按下印章，按得越久留下的印泥越浓。'],
    ['tear-off-day','撕日历飞页',3,'活版日历','往下扯纸页，越过虚线就能撕走今天这一张。'],
    ['flip-dot','点阵翻牌屏',1,'车站翻牌','用手指刷过圆点逐个翻色，轻点一下换个图案。'],
    ['tape-reels','磁带双轴卷动',1,'随身听','按住右边快进，按左边倒带，看磁带绕向另一头。'],
    ['pull-lamp','拉绳台灯开关',2,'北欧照明','向下扯一下灯绳，放开让拉环在灯光里摇摆。'],
    ['escape-key','弹簧按键弹飞',4,'机械键盘','按住压紧弹簧再松手，看退出键真的飞出去。']
  ];
  const A='var(--acc)', B='var(--bg)', F='var(--fg)', D='var(--dim)', L='var(--line)', K='var(--card)', C='var(--card-2)', H='var(--acc-bg)', G='var(--ok)', R='var(--red)';
  const {sin,cos,abs,round,PI,atan2,hypot}=Math, rad=PI/180;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const group=(tr,body,o=1)=>`<g transform="${tr}" opacity="${o}">${body}</g>`;
  const rot=(a,body,x=80,y=56)=>group(`rotate(${a} ${x} ${y})`,body);
  const at=(x,y,body,o=1)=>group(`translate(${x} ${y})`,body,o);
  const paint=(f,s,w)=>`fill="${f}" stroke="${s}" stroke-width="${w}"`;
  const dot=(x,y,r,f=F,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" ${paint(f,s,w)}/>`;
  const box=(x,y,b,h,r=0,f=C,s='none',w=1)=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" ${paint(f,s,w)}/>`;
  const path=(d,f='none',s='none',w=1)=>`<path d="${d}" ${paint(f,s,w)}/>`;
  const line=(d,s=D,w=1)=>path(d,'none',s,w);
  const txt=(x,y,t,n=8,f=F)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="600" font-size="${n}" fill="${f}">${t}</text>`;
  const ticks=(n,r,step=5)=>many(n,i=>rot(i*360/n,line(`M80 ${56-r}v${i%step?3:7}`,i%step?D:F,i%step?.65:1.4)));
  const burst=(x,y,t,n=14,size=29)=>at(x,y,many(n,i=>rot(i*360/n,box(-1,-(5+size*t*(.6+i%4*.13)),2,5,1,[A,F,R][i%3]),0,0)),1-t);
  const buzz=k=>window.WILD_HAPTIC?.play(k);
  let uid=0;
  toys.forEach(([id,name,c,vibe,note],i)=>window.WILD_DEMOS.push({
    rank:i+1,id,name,maker:'Astra',cat:['物理玩具','机械拟物','光影空间','解压感官','趣味戏法'][c],vibe,note,
    mount(stage){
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
        switch(n){
          case 1:{
            idx=clamp(round((y-21)/14),0,5);hit(idx,'pluck');
            v=clamp(y-21-idx*14,-10,10)||5;
            if(end){const amp=v;run(630,t=>v=amp*cos(44*t)*(1-t)**3)}
            break;
          }
          case 2:
            v=clamp(dx/56);
            if(end){if(!drag||v>.68){idx=(idx+1)%36;buzz('confirm');v=1}else buzz('spring');
              const j=v;run(340,t=>v=j*(1-ease(t)))}
            else hit(Math.floor(v*6));break;
          case 3:case 7:case 18:case 28:
            hit(n===18?+(hypot(x-70,y-56)<38):Math.floor((x+y)/20),n===18?'bubble':'tick');v=1;break;
          case 4:
            a=clamp(x,20,140);b=clamp(y,18,94);balls=[];v=1;
            if(first)buzz('tap');
            if(end){
              let ux=drag?clamp(dx*.13,-8,8):4,uy=drag?clamp(dy*.19,-10,7):-7,count=0;
              run(2600,t=>{
                while(count<t*156){
                  count++;balls.push([a,b]);if(balls.length>7)balls.shift();
                  uy+=.32;a+=ux;b+=uy;ux*=.977;
                  if(a<20||a>140){a=clamp(a,20,140);ux*=-.82;buzz('tap')}
                  if(b<18||b>94){b=clamp(b,18,94);if(abs(uy)>1.3)buzz('thud');uy=abs(uy)<.5?0:-uy*.69}
                }
                if(t===1)balls=[];
              });
            }break;
          case 5:
            if(idx){if(end){v=idx=z=0;buzz('tap')}break}
            v=clamp(-dy/32);if(end){if(v>.55||!drag){idx=v=1;buzz('shatter');run(800,t=>z=t)}else v=0}break;
          case 6:
            if(first){idx=clamp(Math.floor((x-26)/36),0,2);base=digits[idx]}
            digits[idx]=(base-round(dy/12)+(end&&!drag?1:0)+20)%10;
            hit(digits[idx]);if(end&&digits.join('')==='073')buzz('confirm');break;
          case 8:
            if(first){buzz('spring');const old=v;run(2600,t=>{
              angle=t<1/6?180*ease(t*6):0;v=t<1/6?old:clamp((t-1/6)*1.2);
              if(t===1){angle=0;v=1;buzz('confirm')}
            })}break;
          case 9:
            if(first){buzz('tap');run(270,t=>{v=t;if(t===1)buzz('thud')})}
            if(end){cancelAnimationFrame(raf);seq.push(held>260?'—':'·');seq=seq.slice(-9);v=0;buzz(seq.join('')==='···———···'?'confirm':'tick')}break;
          case 10:
            angle+=delta;if(delta)a=delta;hit(Math.floor(angle/45),'pluck');
            if(end){const initial=angle,speed=drag?clamp(a*10,-240,240):145;run(780,t=>angle=initial+speed*ease(t))}break;
          case 11:
            v=clamp((x-18)/124);idx=round(880+200*v);if([923,981,1042].includes(idx))hit('fm','confirm');else hit(round(idx/5));break;
          case 12:
            v=clamp((y-56)/37,-1,1)*(sx<80?-1:1);hit(abs(v)<.09,'tap');
            if(end){const q=v;run(600,t=>{b=q*sin(13*t)*(1-t)*.25})}break;
          case 13:case 19:{
            const struck=n===13?abs(dx)>30:dy>17;
            if(first){v=z=0;buzz('tick')}
            if(!end&&!v&&struck){v=1;buzz('shatter');run(420,t=>z=t)}
            if(end&&v){run(n===13?1200:320,t=>{z=clamp(t*4);v=1-t**3})}break;
          }
          case 14:case 33:case 34:{
            v=n===34?clamp(.32+dy/30):clamp(dy/(n===14?42:21));
            if(first&&n===34)run(650,t=>v=.32+.68*t);
            if(!end){hit(Math.floor(v*5));break}
            const q=v||.6;
            if(n===33&&(v>.55||!drag))idx=1-idx;
            buzz(n===33?'tap':'spring');
            run(740,t=>{v=n===34?-q*sin(PI*t)*(1-t)*1.6:q*cos(15*t)*(1-t)**3;z=n===34?sin(PI*t)*q:0});break;
          }
          case 20:
            v=clamp(dx/66);z=0;hit(round(v*8));
            if(end){const q=drag?v:1;buzz('zip');run(490,t=>{v=q*(1-ease(t));z=t})}break;
          case 15:case 21:case 30:{
            v=clamp(base+(n===15?dx/76:dy/65));hit(Math.floor(v*9),n===21?'zip':'tick');
            if(end){const q=v,to=drag?+(v>.5):+(base<.5);
              buzz(to?'confirm':'spring');run(340,t=>{v=q+(to-q)*ease(t);if(n===30&&t===1&&to){idx++;v=0}})}
            break;
          }
          case 16:
            angle=(angle+delta+(end&&!drag?36:0)+360)%360;
            v=round((360-angle)/36)%10;hit(v);
            if(end){angle=-v*36;if(v===[3,7,1][idx]){idx++;buzz(idx===3?'confirm':'thud')}else if(idx===3)idx=0;else buzz('reject')}break;
          case 17:
            v=clamp((x-80)/65,-1,1);if(first)buzz('tap');
            if(end){const q=abs(v)<.15?-.94:v;run(3450,t=>{v=q*cos(PI*9*t)*(1-t)**1.3;hit(Math.floor(9*t+.5),'thud')})}break;
          case 22:
            if(first){z=0;run(1350,t=>{
              v=clamp(t*1.5);
              if(t<2/3)hit(Math.floor(v*4),'heartbeat');
              else {hit('pop','bubble');z=1+(t*3-2)}
            })}
            if(end){const q=v,pop=z;run(550,t=>{
              v=q*(1-t)**2;
              if(pop){z=pop+(2-pop)*clamp(t*2);if(t>=.5){z=0;v=0}}
            })}break;
          case 23:
            if(first){if(last===0)last=-1;
              idx=clamp(Math.floor((x-12)/13),0,9);const limit=last<0?10:last;
              if(idx>=limit){last=-1;v=0;buzz('spring');break}
              run((limit-idx)*94,t=>{v=t*(limit-idx);hit(Math.floor(v),'thud');if(t===1){last=idx;v=0}})
            }break;
          case 24:
            if(first){idx=clamp(Math.floor((y-31)/20),0,2);v=0}
            v=clamp(dx/44,-1,1);
            if(end){const sign=dx<0?-1:1,q=v;buzz('spring');run(240,t=>{
              v=q+(sign-q)*ease(t);if(t===1){const row=faces[idx];if(sign>0)row.unshift(row.pop());else row.push(row.shift());v=0;buzz('tick')}
            })}break;
          case 25:
            if(first){buzz('tick');run(650,t=>v=.8*t)}
            if(end){buzz('thud');const q=v;run(360,t=>{v=t<.2?q+(1-q)*5*t:1-ease((t-.2)/.8);z=sin(PI*t)**5})}break;
          case 26:
            angle=theta;hit(round(theta/30));if(end){const q=angle;run(1050,t=>angle=q*cos(13*t)*(1-t)**3)}break;
          case 27:
            v=clamp((y-22)/50);hit(round(v*10));
            if(end)run(480000/(60+round(120*v)),t=>{angle=26*sin(t*8*PI);hit(Math.floor(t*8),'tap')});break;
          case 29:
            if(first){a=clamp(x,30,130);b=clamp(y,29,83);buzz('thud');run(680,t=>v=t)}
            if(end){cancelAnimationFrame(raf);marks.push([a,b,.42+.58*v]);marks=marks.slice(-4);buzz('tap')}break;
          case 31:{
            if(first)seq=balls.slice();
            const k=clamp(round((x-17)/10.5),0,12)+13*clamp(round((y-26)/10),0,6);
            if(step!==k){balls[k]=!seq[k];hit(k)}
            if(end&&!drag){idx=(idx+1)%3;buzz('zip');run(460,t=>{v=t;for(let j=0;j<91;j++)if(j%13<13*t)balls[j]=pattern(j)})}break;
          }
          case 32:
            if(first){if(!v){a=.5;v=1}const q=a,to=x>80?1:0;
              run(2500*abs(to-q)+1,t=>{a=q+(to-q)*t;hit(round(a*16),'tick')})}
            if(end){cancelAnimationFrame(raf);buzz('tap')}break;
        }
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
      if(n===8)v=1;
      if(n===11)idx=981;
      if(n===31)balls=Array.from({length:91},(_,j)=>pattern(j));
      function draw(){
        let out='';
        const clip=(shape,body)=>`<clipPath id="${tag}">${shape}</clipPath><g clip-path="url(#${tag})">${body}</g>`;
        const mountain=path('M8 87L49 37 71 62 105 20 152 85V103H8Z',D)+path('M8 98L66 55 84 73 120 49 152 75V104H8Z',F);
        const flame=(xx,yy)=>at(xx,yy,group(`scale(${v})`,path('M0 0Q-15 -4 -5 -18L-3 -12Q4 -21 2 -30Q20 -4 0 0',R)+path('M0 0Q-8 -6 3 -15Q9 -2 0 0',A)));
        switch(n){
          case 1:
            out=box(15,12,130,88,9,B,L)+dot(103,56,31,K,H,4)+dot(103,56,27,B,D)+many(6,j=>{
              const h=21+j*14;
              return dot(16,h,3,D)+dot(144,h,3,D)+line(`M16 ${h} Q${clamp(x,25,135)} ${h+(idx===j?v*2:0)} 144 ${h}`,idx===j?A:F,2-j*.25)
            });break;
          case 2:
            out=box(10,17,140,80,9,B,D)+clip(box(18,25,72,64,4),dot(32+idx%4*12,47,12,A)+at(-10-idx%3*8,0,mountain)+many(8,j=>box(21+j*9,27,5,4,1,F)+box(21+j*9,82,5,4,1,B)))+
              dot(117,60,23,K,D)+rot(v*63,box(111,21,12,42,5,F)+box(108,17,18,15,4,A),117,60)+dot(117,60,10,B,F)+txt(117,92,String(idx+1).padStart(2,'0'),10,A);break;
          case 3:{
            const u=v?x:61,w=v?y:53;
            out=many(165,j=>{const xx=10+j%15*10,yy=11+10*Math.floor(j/15)-Math.floor(j/15);
              const d=hypot(xx-u,yy-w),r=atan2(yy-w,xx-u);
              return rot((2*r+.6)*57.3,line(`M${xx-3.4} ${yy}h6.8`,d<28?A:d<55?F:D,d<29?2:1.1),xx,yy)
            })+dot(clamp(u,7,153),clamp(w,7,105),5,R);break;
          }
          case 4:
            out=box(10,8,140,96,10,B,L)+many(12,j=>line(`M${20+j*11} 100v-3`))+balls.map(([u,w],j)=>at(u,w,dot(0,0,j,A),j*.08)).join('')+at(v?a:56,v?b:81,dot(0,0,9,A)+dot(-3,-3,2.6,F));break;
          case 5:
            out=dot(80,56,47,K,D,2)+dot(80,56,42,C,L,2)+path('M58 77Q80 100 102 77L95 58H65Z',v>.52?B:K,D,2)+
              at(80,55,group(`scale(1 ${1-1.68*v})`,box(-13,-31,26,43,11,F,D)+box(-8,-25,16,15,7,C)))+dot(80,55,5,D,B)+
              (idx?many(16,j=>at(60+j*17%41,72-z*(26+j*3),dot(0,0,1+j%3,'none',A),1-z)):'');break;
          case 6:
            out=box(18,14,124,84,10,B,D)+many(3,j=>box(28+j*36,21,32,70,5,K,L)+many(3,k=>txt(44+j*36,38+k*24,(digits[j]+k+9)%10,k===1?19:12,k===1?A:D)))+box(22,43,116,26,4,'none',digits.join('')==='073'?G:A,1.4);break;
          case 7:{
            const u=v?clamp(x,31,129):55,w=v?clamp(y,31,81):53;
            out=box(6,5,148,102,9,B)+many(26,j=>dot(13+j*37%134,12+j*17%81,.7,D))+
              clip(dot(u,w,30),box(0,0,160,112,0,H)+dot(57,34,11,A)+mountain+line('M101 83v-13h12v13m0 -13l5 -11m-3 1l6 -1m-4 0l-3 -6m4 6l4 -7M101 70l-4 -4',B,2.6))+dot(u,w,30,'none',A);break;
          }
          case 8:{
            const q=1-v;
            out=rot(angle,box(47,11,66,5,2,F)+box(47,96,66,5,2,F)+line('M54 16Q54 42 78 56Q54 70 54 96M106 16Q106 42 82 56Q106 70 106 96',D,1.6)+
              path(`M80 53l${-20*q} ${-28*q}h${40*q}Z M58 94L80 ${94-28*(1-q)} 102 94Z`,A)+
              (angle===0&&q>0?many(8,j=>dot(80,55+(j*4+q*125)%32,1,A)):''));break;
          }
          case 9:
            out=box(16,76,128,14,4,B,D)+box(33,60,14,17,2,F)+dot(117,72,6,A)+rot(down?7:-4,line('M40 60H117',F,6)+box(110,42,14,18,3,D)+box(94,34,46,12,6,A),40,60)+dot(40,60,7,K,F,2)+txt(80,23,seq.join(' ')||'· · ·   — — —   · · ·',12,seq.length?A:D);break;
          case 10:
            out=dot(69,56,48,B,D)+many(10,j=>dot(69,56,21+2.45*j,'none',L))+
              rot(angle,path('M69 56L30 32 44 17Z M69 56L108 80 94 95Z',H)+dot(69,56,18,A)+txt(69,50,'33⅓',7,B)+dot(69,56,3,B),69,56)+line('M137 28L123 74 107 86',F,3)+dot(137,28,9,K,D)+rot(-33,box(102,80,15,9,2,F),109,84);break;
          case 11:{
            const f=idx||981,signal=1-clamp(Math.min(...[923,981,1042].map(j=>abs(f-j)))/15);
            out=box(8,16,144,80,9,B,L)+txt(54,44,(f/10).toFixed(1),21,A)+txt(94,43,'FM',9,D)+many(5,j=>box(109+5*j,44-4*j,3,4+4*j,1,signal*5>j?G:D))+
              many(41,j=>line(`M${18+j*3.1} 57v${j%8?j%2?6:10:15}`,D)+(j%8?'':txt(18+j*3.1,84,88+j/2,7)))+line(`M${18+(f-880)*.62} 52v24`,A,2.5);break;
          }
          case 12:
            out=rot(v*27,box(14,39,132,34,6,F)+box(28,44,104,24,12,B)+box(31,47,98,18,9,H)+box(69-36*(v+b),48,22,16,8,abs(v)<.09?G:A)+line('M65 44v24M95 44v24',F,2)+dot(21,56,3,B)+dot(139,56,3,B));break;
          case 13:{
            const u=down||v?clamp(x,19,116):49;
            out=box(13,65,134,29,4,B,D)+many(60,j=>dot(19+j%20*6.4,71+Math.floor(j/20)*8,1,D))+line(`M${u} 63l36 -38`,F,5)+dot(u,63,6,R)+flame(u,61)+(v?burst(u,60,z,10,16):'');break;
          }
          case 14:{
            const q=clamp(v,-.3,1);
            out=box(57,10,46,10,3,F)+line('M80 20v6'+many(10,j=>`l${j===0?-11:j%2?22:-22} ${3+q*3.3}`)+`H80v9a7 7 0 1 1 -7 7`,A,2)+many(11,j=>line(`M115 ${25+6*j}h${j%5?4:10}`))+txt(35,60,Math.max(0,q*5).toFixed(1),14)+txt(35,72,'KG',8,D);break;
          }
          case 15:{
            const w=22+47*v,h=22+v*9+sin(v*PI*4)*5;
            out=at(80,55,path(`M0 40L${-w} ${-h} 2 1  ${w} ${-h}Z`,F)+path(`M0 40L${-w} ${-h} 0 8 ${w} ${-h}Z`,D)+path(`M-22 0L${-5-v*30} ${-40+v*12} -4 7 37 ${-30*v} 4 25Z`,A)+path('M-22 0L0 8 4 25Z',R)+path(`M${-5-v*30} ${-40+v*12}l-13 11 17 -3Z`,F));break;
          }
          case 16:
            out=dot(80,56,44,B,D)+rot(angle,ticks(50,41)+many(10,j=>rot(j*36,txt(80,30,j,9))))+dot(80,56,18,K,idx===3?G:A)+txt(80,61,idx===3?'OK':[3,7,1][idx],15,A)+path('M74 5H86L80 15Z',A)+many(3,j=>dot(139,44+12*j,3,j<idx?G:D));break;
          case 17:
            out=line('M23 18H137',F,4)+many(5,j=>{
              const u=44+18*j;
              return rot(j===0?Math.max(0,-v)*33:j===4?-Math.max(0,v)*33:0,line(`M${u} 20v60`)+dot(u,80,9,j===0||j===4?A:F,B)+dot(u-3,77,2,K),u,20)
            });break;
          case 18:{
            const u=v?clamp(x,16,144):106,w=v?clamp(y,16,96):46,d=hypot(u-70,w-56);
            out=dot(70,56,26,F)+(d<54?rot(atan2(w-56,u-70)/rad,path(`M85 35Q${70+d*.62} ${56-(54-d)*.5+10} ${70+d} 41v30Q${70+d*.62} ${56+(54-d)*.5-10} 85 77Z`,F),70,56):'')+dot(u,w,15,F)+dot(61,45,4,C)+dot(55,52,1.8,C);break;
          }
          case 19:
            out=box(54,58,52,44,6,F,D)+box(59,44,23,15,2,D)+many(3,j=>dot(63+7*j,51,2,B))+dot(94,48,11,B,D)+at(14,-8,rot(dy*5,ticks(12,10,3)))+box(58,68,44,26,3,B)+txt(80,84,'FLINT',9,A)+flame(70,44)+(v?burst(79,42,z):'');break;
          case 20:
            out=dot(46,56,32,A)+dot(46,56,18,K,F,3)+rot(v*180,line('M46 28v7',B,2),46,56)+
              path(`M46 79h${30+66*v}v9H46Z`,A)+at(77+66*v,82,line('M0 5q-10 -15 1 -17q10 0 5 9',F,3))+
              (z?at(82,78-z*51,rot(z*35,box(0,0,60,10,1,A),0,0),1-z):'');break;
          case 21:{
            const h=16+80*v;
            out=clip(path(`M${80-v*61} 9H${80+v*61}L80 ${h}Z`,F),box(0,0,160,112,0,B)+dot(84,27,12,A)+dot(90,23,10,B)+mountain)+
              many(16,j=>{const gap=Math.max(0,(h-13-5*j)*.73);return box(70-gap,11+5*j,10,3,1,D)+box(80+gap,13+5*j,10,3,1,F)})+
              box(72,h-9,16,17,4,A)+box(76,h-4,8,17,4,B,A,2);break;
          }
          case 22:
            out=z?burst(80,53,z-1,26,43):at(80,48,group(`scale(${.75+v*.51})`,path('M0 34C-39 18 -38 -33 0 -33S39 18 0 34L5 39H-5Z',R)+line('M-17 -10Q-15 -18 -9 -20',F,4)+line('M0 39q-3 4 0 9',D)));break;
          case 23:
            out=line('M8 85H153')+many(10,k=>{const j=9-k;
              return rot((last>=0&&j>=last?1:clamp(v-j+idx))*(j===9?89:67),box(10+j*12,57,7,27,1,j%3?F:A,B)+dot(13+j*12,64,1,B),14+j*12,84)
            });break;
          case 24:{
            const cols=[A,F,G,R];
            out=group('matrix(1 .46 -1 .46 80 12)',many(9,j=>box(1+j%3*14,1+Math.floor(j/3)*14,12,12,1,F)))+
              many(3,j=>at(j===idx?v*15:0,0,group('matrix(1 .46 0 1 38 31)',faceRow(0,j))+group('matrix(1 -.46 0 1 80 50.32)',faceRow(1,j))));
            function faceRow(side,j){return many(3,k=>box(1+k*14,1+j*15,12,13,1.6,cols[faces[j][side]]))}
            break;
          }
          case 25:
            out=dot(80,56,48,B,D)+ticks(60,46)+dot(80,56,37,K,L)+rot(v*72,many(8,j=>rot(j*45,path(`M80 20L105 31  ${80+21*(1-v)} ${56-9*(1-v)} 80 ${56-22*(1-v)}Z`,j%2?D:F,B,.6))))+dot(80,56,21*(1-v),B)+at(0,0,dot(80,56,46,F),z);break;
          case 26:
            out=dot(80,56,47,K,L)+ticks(72,44,9)+many(4,j=>rot(j*90,txt(80,28,'NESW'[j],8,j?D:A)))+rot(angle,path('M80 22L87 56H73Z',R)+path('M80 90L87 56H73Z',F)+dot(80,56,4,B,A));break;
          case 27:
            out=path('M39 96L62 12H98L121 96Z',K,D)+many(10,j=>line(`M69 ${21+j*6}h22`,L))+rot(angle,line('M80 86V15',F,3)+box(69,19+v*50,22,10,2,A),80,86)+dot(80,86,5,F,B)+box(36,90,88,13,3,B)+txt(80,100,(60+round(v*120))+' BPM',10,A);break;
          case 28:{
            const q=v?x/160:.45,w=v?y/112:.75;
            out=dot(80,56,49,B,L)+rot(q*120,many(12,j=>rot(j*30,group(`translate(80 56) scale(${j%2?-1:1} 1)`,path(`M0 0L-11 -39 0 ${-19-w*27} 11 -39Z`,j%2?A:F,B)+path(`M0 -4L-7 -27 0 ${-47+q*18} 3 -22Z`,j%2?R:K)+dot(0,-14-w*9,2.8,j%2?F:A)))))+dot(80,56,6,B,A);break;
          }
          case 29:{
            const seal=(u,w,o)=>at(u,w,rot(-12,box(-19,-19,38,38,2,'none',R,3)+txt(0,10,'印',27,R),0,0),o);
            out=box(17,9,126,94,3,K,L)+many(6,j=>line(`M29 ${26+12*j}h99`,L))+
              (marks.length?marks.map(m=>seal(...m)).join(''):seal(85,60,.75))+(down?at(a,b,dot(0,0,23+v*2,R)+dot(0,0,16,K)+dot(-3,-4,7,D)):'');break;
          }
          case 30:{
            const date=new Date();date.setDate(date.getDate()+idx);
            const page=()=>box(42,19,76,78,5,K,D)+box(42,19,76,20,4,R)+txt(80,33,(date.getMonth()+1)+' 月',10,B)+txt(80,78,date.getDate(),38)+many(10,j=>line(`M${47+7*j} 44h3`,L));
            const current=page();date.setDate(date.getDate()+1);
            out=page()+at(0,9*v,group(`translate(80 97) scale(1 ${1-v*.98}) translate(-80 -97)`,current),1-v**3)+dot(59,18,4,F,B)+dot(101,18,4,F,B);break;
          }
          case 31:
            out=box(8,14,144,84,6,B,L)+many(91,j=>dot(17+j%13*10.5,26+Math.floor(j/13)*10,3.9,balls[j]?A:C,L,.5));break;
          case 32:{
            const q=v?a:.5;
            out=box(10,14,140,84,8,K,D)+box(16,21,128,53,4,H)+txt(80,32,'A   •   C60',8)+box(26,35,108,38,16,B)+many(2,j=>{
              const u=49+62*j;
              return dot(u,54,11+7*(j?q:1-q),D)+dot(u,54,10,F)+rot(q*1080,many(6,k=>rot(k*60,box(u-1.5,46,3,4,1,B),u,54)),u,54)+dot(u,54,4,B)
            })+path('M36 97L43 80H117L124 97Z',C,L)+many(4,j=>dot(52+j*19,89,3,D));break;
          }
          case 33:
            out=(idx?path('M53 46L18 96H140L103 46Z',H)+dot(78,46,10,A):'')+line('M78 41V94',D,4)+box(48,93,60,6,3,F)+line(`M103 43v${27+v*19}`,F)+dot(103,73+v*19,4,'none',A,2)+path('M41 46L57 14H99L115 46Z',idx?A:F)+line('M44 46H112',D,2);break;
          case 34:{
            const h=57+v*12-z*24;
            out=box(45,85,70,11,4,B,D)+line('M80 86'+many(8,j=>`l${j===0?-15:j%2?30:-30} ${(h-86)/8}`),D,2)+at(80,h,rot(z*30,box(-28,-15,56,30,6,R,B)+box(-25,-20,50,28,6,A,B)+txt(0,-2,'esc',14,B),0,0));break;
          }
        }
        svg.innerHTML=out;
        switch(n){
          case 2:emit(idx+1);break;
          case 5:emit(!!idx);break;
          case 6:emit(digits);break;
          case 11:emit(idx/10);break;
          case 12:emit(v*27);break;
          case 15:case 21:emit(v);break;
          case 16:emit(v);break;
          case 27:emit(60+round(v*120));break;
          case 30:emit(idx);break;
          case 31:emit(balls);break;
          case 32:emit(v?a:.5);break;
          case 33:emit(!!idx);break;
        }
      }
      draw();
    }
  }));
})();
