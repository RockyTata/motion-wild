/*! motion-wild v0.2.0 · motion-chrome · Eclipse toolbar · MIT */
const ID = 'motion-chrome@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.mw-chrome{--gut: var(--mw-gutter, 12px);--mc-spring: linear(0,0.09,0.295,0.535,0.756,0.929,1.045,1.107,1.126,1.117,1.092,1.062,1.033,1.011,0.996,0.987,0.984,0.985,0.988,0.992,0.995,0.998,1,1.002,1.002,1.002,1.002,1.001,1);--mc-settle: linear(0,0.079,0.249,0.438,0.61,0.749,0.852,0.923,0.969,0.996,1.009,1.014,1.015,1.013,1.01,1.008,1.005,1.003,1.002,1.001,1);--mc-well: #15131B;--mc-edge: inset 0 1px 2px rgba(0, 0, 0, .5), inset 0 0 0 1px rgba(255, 255, 255, .07);--mc-moon: #F3E6CF;--mc-crater: #D5C3A3}
.mw-chrome.mw-light{--mc-well: #E9E5DD;--mc-edge: inset 0 1px 2px rgba(60, 45, 30, .13), inset 0 0 0 1px rgba(60, 45, 30, .06)}
.mw-root.mw-chrome{display:contents}
.mc-hero{position:relative;display:grid;gap:6px;margin-bottom:2px}
.mc-hero button,.mc-bar button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation}
.mc-hero :focus-visible,.mc-bar :focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.mc-top{display:flex;align-items:center;gap:14px;min-height:48px}
.mc-num{display:flex;align-items:center;flex-shrink:0;margin-left:-3px}
.mc-digit{width:27px;height:48px;padding:0;display:grid;place-items:center}
.mc-digit svg{width:25px;height:44px;display:block;overflow:visible;transform-origin:50% 88%}
.mc-digit path{fill:none;stroke:var(--fg);stroke-width:7.5;stroke-linecap:round;stroke-linejoin:round}
.mc-sky{height:48px;padding:0;border-radius:24px;touch-action:pan-y!important;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.mc-sky svg{width:88px;height:44px;display:block;overflow:visible;pointer-events:none}
.mc-title{min-width:0;flex:1}
.mc-title h1{font-size:20px;font-weight:900;letter-spacing:-.01em;line-height:1.2;white-space:nowrap;perspective:220px}
.mc-title p{margin-top:3px;font-size:11.5px;line-height:1.35;color:var(--dim);white-space:nowrap}
.mc-title p a{display:inline-block;padding:5px 0;margin:-5px 0;color:var(--acc);font-weight:700;text-decoration:none}
.mc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.mc-cell{display:inline-block;position:relative;white-space:pre;transform-origin:50% 50%}
.mc-cell[data-g]{color:transparent}
.mc-cell[data-g]::after{content:attr(data-g);position:absolute;inset:0;text-align:center;color:var(--acc)}
.mc-stars{position:absolute;top:-4px;right:0;width:116px;height:46px;pointer-events:none}
.mc-stars i{position:absolute;width:3px;height:3px;border-radius:50%;background:var(--mc-moon);transform:scale(1);transition:transform .5s var(--mc-spring),opacity .3s;transition-delay:calc(var(--i)*70ms + 260ms);opacity:.75}
.mw-light .mc-stars i{transform:scale(0) translateY(-14px);opacity:0;transition-delay:0s}
.mc-tools{display:grid;grid-template-columns:minmax(0,1fr) 82px 52px 52px;gap:6px}
.mc-key{position:relative;height:38px;padding:0;display:flex;align-items:center;justify-content:center;gap:7px;border-radius:12px;background:var(--mc-well)!important;box-shadow:var(--mc-edge);color:var(--dim)!important;transition:transform .45s var(--mc-spring),color .2s}
.mc-key[aria-pressed="true"]{color:var(--acc)!important}
.mc-key:active{transform:scale(.91);transition-duration:.08s}
.mc-key svg{width:22px;height:22px;display:block;overflow:visible;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mc-spk .cone{fill:currentColor;transform-origin:6px 11px}
.mc-spk .cut{stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .32s cubic-bezier(.3,.7,.2,1)}
.mc-key[aria-pressed="false"] .cut{stroke-dashoffset:0}
.mc-meter{display:flex;align-items:center;gap:3px;height:20px}
.mc-meter i{width:3px;height:20px;border-radius:2px;background:currentColor;transform:scaleY(var(--r));transition:transform .5s var(--mc-spring);transition-delay:calc(var(--i)*28ms)}
.mc-key[aria-pressed="false"] .mc-meter i{transform:scaleY(.15)}
.mc-hap .arc{stroke-dasharray:10;stroke-dashoffset:0;transition:stroke-dashoffset .35s var(--mc-settle),opacity .2s}
.mc-hap .arc.far{transition-delay:.07s}
.mc-hap .body{transform-origin:11px 20px;transition:transform .6s var(--mc-spring)}
.mc-key[aria-pressed="false"] .mc-hap .arc{stroke-dashoffset:10;opacity:0}
.mc-key[aria-pressed="false"] .mc-hap .body{transform:rotate(-24deg)}
.mc-lay rect{fill:currentColor;stroke:none;transition:width .5s var(--mc-spring),x .5s var(--mc-spring),opacity .25s}
.mc-lay.one .a{width:20px}
.mc-lay.one .b{x:15px;width:6px;opacity:0}
.mc-seg{position:relative;height:38px;border-radius:12px;background:var(--mc-well);box-shadow:var(--mc-edge);touch-action:pan-y;user-select:none;-webkit-user-select:none;min-width:0}
.mc-seg-row{display:flex;height:100%;padding:3px}
.mc-seg-row>*{flex:1 1 auto;min-width:0;height:100%;padding:0 5px;display:flex;align-items:center;justify-content:center;font-size:13px!important;font-weight:700!important;white-space:nowrap;color:var(--dim)!important;border-radius:9px}
.mc-seg-top{position:absolute;inset:0;background:var(--mc-tint, var(--fg));pointer-events:none;clip-path:inset(3px 100% 3px 3px round 9px);transition:background .28s}
.mc-seg-top>*{color:var(--bg)!important}
.mw-light .mc-seg-top{background:color-mix(in srgb,var(--mc-tint, var(--fg)) 88%,#000)}
.mc-seg-row>*>span{display:block}
.mc-bar{position:sticky;top:0;z-index:20;margin:0 calc(var(--gut)*-1) 9px;padding:6px var(--gut)0;background:var(--bg);border-bottom:1px solid var(--line)}
.mc-find-row{position:relative;height:38px;display:flex;padding-right:46px}
.mc-find-row .mc-seg{flex:1;transform-origin:0 50%;transition:transform .42s var(--mc-settle),opacity .2s}
.mc-find-row.open .mc-seg{transform:scaleX(.86);opacity:0;pointer-events:none}
.mc-find{position:absolute;right:0;top:0;height:38px;width:38px;border-radius:19px;overflow:hidden;background:var(--mc-well);box-shadow:var(--mc-edge);transition:width .5s var(--mc-settle),box-shadow .25s}
.open .mc-find{width:100%;box-shadow:inset 0 0 0 2px var(--acc)}
.mc-find input{position:absolute;inset:0 40px 0 0;width:calc(100% - 40px);padding:0 4px 0 16px;border:0;outline:0!important;background:none;color:var(--fg);font-family:inherit;font-size:16px;font-weight:600;opacity:0;transition:opacity .2s .12s;-webkit-appearance:none;appearance:none}
.mc-find input::-webkit-search-cancel-button{display:none}
.mc-find input::placeholder{color:var(--dim);font-size:14px}
.open .mc-find input{opacity:1}
.mc-lens{position:absolute;right:0;top:0;width:38px;height:38px;padding:0;display:grid;place-items:center;color:var(--fg)!important}
.mc-lens svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;overflow:visible}
.mc-lens circle{transform-origin:10px 10px;transition:transform .4s var(--mc-settle),opacity .22s}
.mc-lens path{stroke-dasharray:17 40;transition:stroke-dashoffset .38s var(--mc-settle),stroke-dasharray .38s var(--mc-settle)}
.mc-lens .stem{stroke-dasharray:5.5 40;stroke-dashoffset:-12.5}
.mc-lens .bar{stroke-dashoffset:17.5;opacity:0}
.open .mc-lens circle{transform:scale(2.4);opacity:0}
.open .mc-lens .stem{stroke-dasharray:17 40;stroke-dashoffset:0}
.open .mc-lens .bar{stroke-dashoffset:0;opacity:1;transition-delay:.1s}
.mc-tuner{position:relative;margin:2px calc(var(--gut)*-1)0}
.mc-strip{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;-webkit-mask:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 30px),transparent);mask:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 30px),transparent)}
.mc-strip::-webkit-scrollbar{display:none}
.mc-tape{position:relative;display:inline-flex;min-width:100%;height:41px;padding:0 var(--gut)}
.mc-tape button{height:33px;padding:0 11px!important;display:flex;align-items:center;font-size:13px!important;font-weight:700!important;white-space:nowrap;color:var(--dim)!important}
.mc-tape button span{display:block;transition:color .2s}
.mc-tape button.on{color:var(--fg)!important}
.mc-ticks{position:absolute;left:0;right:0;bottom:0;height:12px;pointer-events:none;overflow:hidden}
.mc-ticks i{position:absolute;bottom:0;width:1.5px;height:12px;background:var(--dim);opacity:.5;transform-origin:50% 100%;transform:scaleY(.3)}
.mc-needle{position:absolute;left:-1.5px;bottom:0;width:3px;height:15px;border-radius:2px 2px 0 0;background:var(--acc);transform-origin:50% 100%;pointer-events:none}
@media (min-width:680px){.mc-hero{grid-template-columns:minmax(0,1fr) 380px;align-items:center}
.mc-stars{right:400px}}
.mc-ring{position:fixed;width:200px;height:200px;margin:-100px 0 0-100px;border-radius:50%;pointer-events:none;view-transition-name:mc-ring;background:radial-gradient(circle closest-side,transparent 88%,var(--acc) 96%,transparent 100%);opacity:0}
@media (prefers-reduced-motion:reduce){.mc-hero *,.mc-bar *{transition-duration:.01s!important;transition-delay:0s!important}}`;
let uid = 0;
let skin = null;
let running = null;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. */
export function mount(el, { onFeedback, ...options } = {}) {
  const $mw = $scope(el, onFeedback);
  const { setTimeout, requestAnimationFrame, cancelAnimationFrame, ResizeObserver, MutationObserver, addEventListener } = $mw;
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rubber = (over, dim) => (over * dim * .55) / (dim + .55 * Math.abs(over));
  const STR = {
      zh: { sky: '日夜切换：拖动或点一下日月', hint: '把月亮拖到太阳上，天就黑了', hintDay: '把月亮拖过太阳，天就亮了', open: '打开搜索', close: '关掉搜索', digit: '踢一脚数字' },
      en: { sky: 'Day / night: drag or tap the sun and moon', hint: 'Drag the moon over the sun', hintDay: 'Drag the moon back across the sun', open: 'Open search', close: 'Close search', digit: 'Kick the number' },
      ja: { sky: '昼夜切替：太陽と月をドラッグかタップ', hint: '月を太陽に重ねると夜になります', hintDay: '月を太陽の向こうへ動かすと朝になります', open: '検索を開く', close: '検索を閉じる', digit: '数字を蹴る' }
    };
  function spring(draw, k = 420, c = 26, eps = .05) {
      const s = { x: 0, v: 0, to: 0 };
      let id = 0, last = 0;
      const frame = (now) => {
        id = 0;
        let dt = Math.min(.034, (now - last) / 1000); last = now;
        for (; dt > 0; dt -= .004) { // 小步积分，掉帧时也不会炸开
          const h = Math.min(.004, dt);
          s.v += (k * (s.to - s.x) - c * s.v) * h; s.x += s.v * h;
        }
        if (Math.abs(s.to - s.x) < eps && Math.abs(s.v) < eps * 12) { s.x = s.to; s.v = 0; draw(s.x, 0); return; }
        draw(s.x, s.v);
        if (!id) id = requestAnimationFrame(frame);
      };
      s.go = (to, v) => {
        s.to = to; if (v !== undefined) s.v = v;
        if (calm.matches) return s.jump(to);
        if (!id) { last = performance.now(); id = requestAnimationFrame(frame); }
      };
      s.jump = (x) => { cancelAnimationFrame(id); id = 0; s.x = s.to = x; s.v = 0; draw(x, 0); };
      s.tune = (nk, nc) => { k = nk; c = nc; };
      return s;
    }
  const act = (el, frames, opt) => (calm.matches ? null : el.animate(frames, opt));
  const KEY = 'mw-theme';
  const ownTheme = {
      isDark: () => root.dataset.theme !== 'light',
      set(dark) { root.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.setItem(KEY, root.dataset.theme); } catch {} }
    };
  let theme = ownTheme;
  const isDark = () => theme.isDark();
  const VT = `::view-transition{pointer-events:none}
  ::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
  ::view-transition-old(root){z-index:0}::view-transition-new(root){z-index:1}
  ::view-transition-group(mc-ring){z-index:2}::view-transition-new(mc-ring){animation:none}`;
  function flip(dark, x, y, acc) {
      const go = () => { theme.set(dark); skin(); };
      if (calm.matches) return go();
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
      const ease = 'cubic-bezier(.45,.05,.35,1)', duration = 760;
      const circle = [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`];
      if (!document.startViewTransition) { // 老浏览器：新底色先铺成一个圆，盖满再换，然后淡掉
        const veil = document.createElement('div');
        veil.className = 'mc-veil'; veil.style.cssText = `position:fixed;inset:0;z-index:99;pointer-events:none;background:${dark ? '#0B0A0F' : '#F6F4F1'}`;
        document.body.append(veil);
        veil.animate({ clipPath: circle }, { duration: 420, easing: ease }).onfinish = () => {
          go(); veil.animate({ opacity: [1, 0] }, { duration: 220 }).onfinish = () => veil.remove();
        };
        return;
      }
      if (running) running.skipTransition();
      const vtCss = document.createElement('style'); vtCss.textContent = VT; document.head.append(vtCss);
      const ring = document.createElement('div');
      ring.className = 'mc-ring'; ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.style.opacity = 1;
      ring.style.setProperty('--acc', acc);
      const vt = running = document.startViewTransition(() => { go(); document.querySelectorAll('.mc-ring').forEach((r) => r.remove()); document.body.append(ring); });
      vt.ready.then(() => {
        root.animate({ clipPath: circle }, { duration, easing: ease, pseudoElement: '::view-transition-new(root)' });
        root.animate({ transform: ['scale(0)', `scale(${R / 96})`], opacity: [1, .9, .25] }, { duration, easing: ease, pseudoElement: '::view-transition-new(mc-ring)' });
      }).catch(() => {});
      vt.finished.catch(() => {}).then(() => { ring.remove(); vtCss.remove(); if (running === vt) running = null; });
    }
  function segment(el, items, attr, { onPick, haptic }) {
      el.classList.add('mc-seg');
      el.innerHTML = `<div class="mc-seg-row">${items.map(([v, t]) => `<button type="button" data-${attr}="${v}"><span>${t}</span></button>`).join('')}</div>
        <div class="mc-seg-row mc-seg-top" aria-hidden="true">${items.map(([, t]) => `<div><span>${t}</span></div>`).join('')}</div>`;
      const base = [...el.firstElementChild.children], top = el.lastElementChild, twins = [...top.children];
      let cur = 0, W = 0, L = 0, R = 0;
      const paint = () => { top.style.clipPath = `inset(3px ${(W - R).toFixed(1)}px 3px ${L.toFixed(1)}px round 9px)`; };
      const left = spring((x) => { L = x; paint(); }), right = spring((x) => { R = x; paint(); });
      const box = (i) => [base[i].offsetLeft, base[i].offsetLeft + base[i].offsetWidth];
      const settle = (jump) => {
        W = el.clientWidth; if (!W) return;
        const [l, r] = box(cur), rightward = l > left.x;
        left.tune(...(rightward ? [260, 25] : [620, 34])); right.tune(...(rightward ? [620, 34] : [260, 25]));
        if (jump) { left.jump(l); right.jump(r); } else { left.go(l); right.go(r); }
      };
      const mark = (i) => {
        cur = i;
        base.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); });
        const tint = items[i][2];
        if (tint) top.style.setProperty('--mc-tint', `var(--${tint})`); else top.style.removeProperty('--mc-tint');
      };
      const choose = (i, silent) => {
        const changed = i !== cur;
        mark(i);
        if (changed && !silent) { haptic(); onPick(items[i][0]); }
        settle();
        if (changed) act(twins[i].firstElementChild, { transform: ['scale(1)', 'scale(1.22,.8)', 'scale(.94,1.1)', 'scale(1)'] }, { duration: 420, easing: 'ease-out', delay: 90 });
      };
      base.forEach((b, i) => { b.onclick = () => choose(i); });
      // 按住能拖着滑块走，拖出边会越来越沉
      let grab = null;
      el.addEventListener('pointerdown', (e) => { if (e.isPrimary) grab = { id: e.pointerId, x: e.clientX, on: false, at: cur }; });
      el.addEventListener('pointermove', (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        if (!grab.on) {
          if (Math.abs(e.clientX - grab.x) < 7) return;
          grab.on = true; try { el.setPointerCapture(e.pointerId); } catch {}
        }
        const x = e.clientX - el.getBoundingClientRect().left;
        const near = base.reduce((m, b, i) => (Math.abs((box(i)[0] + box(i)[1]) / 2 - x) < Math.abs((box(m)[0] + box(m)[1]) / 2 - x) ? i : m), 0);
        const w = box(near)[1] - box(near)[0], lo = 3 + w / 2, hi = W - 3 - w / 2;
        const mid = clamp(x, lo, hi), pull = rubber(x - mid, 90);
        left.tune(700, 46); right.tune(700, 46);
        left.go(clamp(mid - w / 2 + Math.max(0, pull), 3, W)); right.go(clamp(mid + w / 2 + Math.min(0, pull), 0, W - 3)); // 顶到边就被压扁
        if (near !== grab.at) { grab.at = near; haptic('mc-notch'); }
      });
      const drop = (e) => { const g = grab; grab = null; if (g && g.on) (e.type === 'pointerup' ? choose(g.at) : settle()); };
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
      new ResizeObserver(() => settle(true)).observe(el);
      mark(0);
      return {
        get value() { return items[cur][0]; },
        set(v) { const i = items.findIndex((it) => it[0] === v); if (i >= 0 && i !== cur) choose(i, true); },
        label(map) {
          items.forEach(([v], i) => { if (map[v] === undefined) return; base[i].firstElementChild.textContent = map[v]; twins[i].firstElementChild.textContent = map[v]; });
          settle(!left.v && !right.v && Math.abs(left.to - left.x) < 1);
        }
      };
    }
  function flapText(el, text, animate) {
      const pool = [...text].filter((c) => c.trim());
      el.setAttribute('aria-label', text);
      el.replaceChildren(...[...text].map((ch, i) => {
        const c = document.createElement('span');
        c.className = 'mc-cell'; c.textContent = ch; c.setAttribute('aria-hidden', 'true');
        if (animate && !calm.matches && ch.trim()) {
          const turns = 2 + (i % 2);
          c.dataset.g = pool[(i * 3 + 1) % pool.length];
          const turn = (n) => {
            if (n === turns) delete c.dataset.g; else c.dataset.g = pool[(i * 5 + n * 2 + 1) % pool.length];
            c.animate({ transform: ['rotateX(-92deg)', 'rotateX(0)'] }, { duration: n === turns ? 260 : 85, easing: n === turns ? 'cubic-bezier(.3,1.7,.5,1)' : 'linear' })
              .onfinish = () => { if (n < turns) turn(n + 1); };
          };
          setTimeout(turn, i * 32, 0);
        }
        return c;
      }));
    }
  const DIGIT = { 3: 'M4.5 9.5H20L12.6 19a8.2 8.2 0 1 1-8.6 11', 1: 'M8.5 14.5 17 9.5V34.5' };
  const rays = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return `M${(c * 20).toFixed(2)} ${(s * 20).toFixed(2)}L${(c * 22.6).toFixed(2)} ${(s * 22.6).toFixed(2)}`; }).join('');
  function mountChrome(host, cfg) {
      cfg = { digit: 3, title: '', sub: '', filterAttr: 'filter', filters: [['ALL', 'All']], cats: [['ALL', 'All']], lang: 'en', sound: false, haptic: false, ...cfg };
      theme = cfg.theme || ownTheme;
      if (!cfg.theme) { try { const t = localStorage.getItem(KEY); if (t && !root.dataset.theme) root.dataset.theme = t; } catch {} }
      const glow = 'mc-glow-' + ++uid; // 同页放两条顶栏时渐变不能撞 id
      skin = () => { host.classList.add('mw-chrome'); host.classList.toggle('mw-light', !isDark()); };
      skin();
      host.innerHTML = `
  <header class="mc-hero">
    <div class="mc-stars" aria-hidden="true">${[[14, 4], [40, 13], [63, 2], [88, 20], [108, 7]].map(([x, y], i) => `<i style="left:${x}px;top:${y}px;--i:${i}"></i>`).join('')}</div>
    <div class="mc-top">
      <div class="mc-num">
        <button type="button" class="mc-digit"><svg viewBox="0 0 25 44" aria-hidden="true"><path d="${DIGIT[cfg.digit]}"/></svg></button>
        <button type="button" class="mc-sky" role="switch"><svg viewBox="0 0 88 44" aria-hidden="true">
          <defs><radialGradient id="${glow}"><stop offset=".45" stop-color="var(--acc)" stop-opacity=".95"/><stop offset=".62" stop-color="var(--acc)" stop-opacity=".38"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></radialGradient></defs>
          <g class="sun"><g class="hop"><circle class="corona" r="34" fill="url(#${glow})"/><path class="rays" d="${rays}" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/><circle class="disc" fill="none" stroke="var(--acc)"/></g></g>
          <g class="moon"><g class="hop"><circle class="disc" fill="none"/><g class="pits" fill="var(--mc-crater)"><circle cx="-5" cy="-5" r="3.6"/><circle cx="6" cy="2" r="2.4"/><circle cx="-3" cy="7.5" r="2"/></g><circle class="shade" r="16.6" fill="#17120E"/><path class="spark" d="M0-9 1.6-1.6 9 0 1.6 1.6 0 9-1.6 1.6-9 0-1.6-1.6Z" fill="#FFF6E4" transform="translate(11.5 -11.5) scale(0)"/></g></g>
        </svg></button>
      </div>
      <div class="mc-title"><h1><span class="mc-sr">${cfg.digit}00 </span><span class="mc-flap" role="text"></span></h1><p data-mc="sub">${cfg.sub}</p></div>
    </div>
    <div class="mc-tools">
      <div data-mc="lang" role="group" aria-label="Language"></div>
      <button type="button" class="mc-key" data-mc="sfx"><svg class="mc-spk" viewBox="0 0 22 22" aria-hidden="true"><path class="cone" d="M3 8.5v5h3.2L11 17.5v-13L6.2 8.5Z"/><path class="cut" d="M2.5 3 18 19.5"/></svg><span class="mc-meter" aria-hidden="true">${[.35, .7, .5, .9, .4].map((r, i) => `<i style="--r:${r};--i:${i}"></i>`).join('')}</span></button>
      <button type="button" class="mc-key" data-mc="hap"><svg class="mc-hap" viewBox="0 0 22 22" aria-hidden="true"><g class="body"><rect x="7" y="3" width="8" height="16" rx="2.2"/><path d="M10.4 16h1.2"/></g><path class="arc" d="M4 8q-1.6 3 0 6M18 8q1.6 3 0 6"/><path class="arc far" d="M.6 6q-2.6 5 0 10M21.4 6q2.6 5 0 10"/></svg></button>
      <button type="button" class="mc-key" data-mc="layout"><svg class="mc-lay" viewBox="0 0 22 22" aria-hidden="true">${[1, 12].map((y) => `<rect class="b" x="12" y="${y}" width="9" height="9" rx="2.4"/><rect class="a" x="1" y="${y}" width="9" height="9" rx="2.4"/>`).join('')}</svg></button>
    </div>
  </header>
  <div class="mc-bar">
    <div class="mc-find-row">
      <div data-mc="filter" role="group"></div>
      <div class="mc-find"><input type="search" data-mc="input" autocomplete="off" enterkeyhint="search" tabindex="-1"><button type="button" class="mc-lens" data-mc="lens"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path class="stem" d="M6 6 18 18"/><path class="bar" d="M18 6 6 18"/></svg></button></div>
    </div>
    <div class="mc-tuner"><div class="mc-strip"><div class="mc-tape"><div class="mc-ticks" aria-hidden="true"></div>${cfg.cats.map(([v, t]) => `<button type="button" data-cat="${v}"><span>${t}</span></button>`).join('')}<i class="mc-needle" aria-hidden="true"></i></div></div></div>
  </div>`;
      const $ = (s) => host.querySelector(s), $$ = (s) => [...host.querySelectorAll(s)];
      // 浏览器要等第一次触摸松手才许出声和震动。第一下就在拖的话，把最后那声留到松手补上
      const locked = () => navigator.userActivation && !navigator.userActivation.hasBeenActive;
      let owed = null;
      const play = (k, gap) => { if (locked()) { if (k !== 'mc-notch') owed = k; return; } $mw.play(k, gap); };
      addEventListener('pointerup', () => { if (owed) setTimeout(() => { const k = owed; owed = null; play(k, 0); }, 30); });
      let cb = {}, str = STR[cfg.lang] || STR.en, text = null;
      // 筛完列表可能变短，人在半腰会看到一片空：吸着顶的时候回到列表开头
      const pick = (kind, v) => {
        if (!cb[kind]) return;
        cb[kind](v);
        const top = $('.mc-hero').getBoundingClientRect().bottom + scrollY;
        if (scrollY > top) scrollTo(0, top);
      };
      const say = (m) => m && cb.toast && cb.toast(m);
      /* ===== 日月 ===== */
      const sky = $('.mc-sky'), sun = $('.sun'), moon = $('.moon');
      const el = { corona: sun.querySelector('.corona'), rays: sun.querySelector('.rays'), sd: sun.querySelector('.disc'), md: moon.querySelector('.disc'), pits: moon.querySelector('.pits'), shade: moon.querySelector('.shade'), spark: moon.querySelector('.spark') };
      const X1 = 23, X2 = 65, RAD = 16.5, HOLE = 9;
      const ringed = (c, hole) => { c.setAttribute('r', ((RAD + hole) / 2).toFixed(2)); c.setAttribute('stroke-width', (RAD - hole).toFixed(2)); };
      let dark = isDark(), follow = false;
      // p：0 是白天（太阳在左、月亮是空心的 0），1 是夜里（两个换位），正中间是日全食
      const draw = (p) => {
        const near = 1 - Math.min(1, Math.abs(p - .5) / .5), bell = step(.35, 1, near);
        sun.setAttribute('transform', `translate(${lerp(X1, X2, p).toFixed(2)} 22)`);
        moon.setAttribute('transform', `translate(${lerp(X2, X1, p).toFixed(2)} 22)`);
        ringed(el.sd, HOLE * step(.62, 1, p));
        ringed(el.md, HOLE * (1 - step(0, .3, p)));
        const day = 1 - step(.5, .85, p);
        el.rays.setAttribute('transform', `rotate(${(p * 180).toFixed(1)}) scale(${(.55 + .45 * day + bell * .12).toFixed(3)})`);
        el.rays.style.opacity = day;
        el.corona.style.opacity = bell;
        const lit = step(.6, .95, p);
        el.md.setAttribute('stroke', isDark() && p > .5 ? 'var(--mc-moon)' : 'var(--fg)');
        el.pits.style.opacity = lit;
        el.shade.style.opacity = step(.25, .42, p) * (1 - lit);
        if (Math.abs(p - .5) < .04) return;
        if (p > .5 === dark) follow = false; else if (!follow) turn(p > .5);
      };
      const orbit = spring(draw, 150, 19, .002);
      const turn = (d) => {
        dark = d;
        sky.setAttribute('aria-checked', d);
        play(d ? 'mc-dusk' : 'mc-dawn');
        const r = sky.getBoundingClientRect();
        if (isDark() !== d) flip(d, r.left + 44, r.top + r.height / 2, getComputedStyle(host).getPropertyValue('--acc'));
        act(el.spark, { transform: ['translate(11.5px,-11.5px) scale(0) rotate(0)', 'translate(11.5px,-11.5px) scale(1.5) rotate(40deg)', 'translate(11.5px,-11.5px) scale(0) rotate(90deg)'] }, { duration: 420, easing: 'ease-out' });
        try { localStorage.setItem('mw-sky-hint', '1'); } catch {}
      };
      sky.setAttribute('aria-checked', dark);
      orbit.jump(dark ? 1 : 0);
      // 别处改了主题，日月自己跟过去，不再放一遍波纹
      new MutationObserver(() => { skin(); const d = isDark(); if (d !== dark && !drag) { dark = d; follow = true; sky.setAttribute('aria-checked', d); orbit.go(d ? 1 : 0); } })
        .observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
      let drag = null, skip = false;
      sky.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary) return;
        skip = false;
        const left = e.clientX - sky.getBoundingClientRect().left < 44;
        drag = { x: e.clientX, p: orbit.x, dir: left === (orbit.to < .5) ? 1 : -1, // 抓着的那颗往对面拖，就是朝另一个时辰走
          on: false, v: 0, px: e.clientX, t: e.timeStamp };
        play('mc-notch');
      });
      sky.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!drag.on) { if (Math.abs(dx) < 5) return; drag.on = true; try { sky.setPointerCapture(e.pointerId); } catch {} }
        const dt = Math.max(4, e.timeStamp - drag.t);
        drag.v = lerp(drag.v, (e.clientX - drag.px) / dt * 1000, .5) ; drag.px = e.clientX; drag.t = e.timeStamp;
        const p = drag.p + drag.dir * dx / (X2 - X1), c = clamp(p, 0, 1);
        orbit.jump(c + rubber(p - c, .5));
      });
      const release = (e) => {
        const d = drag; drag = null;
        if (!d || !d.on) return;
        skip = e.type === 'pointerup';
        if (e.timeStamp - d.t > 80) d.v = 0; // 停住再松手就不算甩
        const v = clamp(d.dir * d.v / (X2 - X1), -9, 9);
        orbit.go(orbit.x + v * .12 > .5 ? 1 : 0, v);
      };
      sky.addEventListener('pointerup', release); sky.addEventListener('pointercancel', release);
      sky.addEventListener('click', () => {
        if (skip) { skip = false; return; }
        orbit.go(orbit.to > .5 ? 0 : 1);
      });
      /* 数字踢太阳，太阳撞月亮 */
      $('.mc-digit').onclick = () => {
        play('mc-kick');
        act($('.mc-digit svg'), { transform: ['none', 'rotate(-14deg) scaleY(.94)', 'rotate(16deg)', 'rotate(-4deg)', 'none'] }, { duration: 460, easing: 'ease-out' });
        const [a, b] = orbit.x < .5 ? [sun, moon] : [moon, sun];
        [a, b].forEach((g, i) => act(g.querySelector('.hop'), [
          { transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' },
          { transform: `translate(${3 + i * 2}px,${-9 - i * 3}px) scale(.94,1.07)`, offset: .36, easing: 'cubic-bezier(.6,0,.9,.5)' },
          { transform: 'translate(0,1.5px) scale(1.12,.86)', offset: .66 },
          { transform: 'translate(0,-2px) scale(.98,1.03)', offset: .83 }, { transform: 'none' }
        ], { duration: 560, delay: 95 + i * 100 }));
      };
      /* ===== 语言、作者/等级 ===== */
      const lang = segment($('[data-mc=lang]'), [['zh', '中'], ['en', 'EN'], ['ja', '日']], 'lang', { haptic: (k) => play(k || 'mc-flap'), onPick: (v) => cb.lang && cb.lang(v) });
      const filter = segment($('[data-mc=filter]'), cfg.filters, cfg.filterAttr, { haptic: (k) => play(k || 'tick'), onPick: (v) => pick('filter', v) });
      /* ===== 声浪表：页面里任何动效出声，它都跟着跳一下 ===== */
      const sfx = $('[data-mc=sfx]'), bars = $$('.mc-meter i'), rest = bars.map((b) => +b.style.getPropertyValue('--r'));
      let seed = 1;
      const meter = () => {
        if (sfx.getAttribute('aria-pressed') !== 'true') return;
        bars.forEach((b, i) => {
          const hi = .45 + .55 * Math.abs(Math.sin(++seed * 2.4)), r = rest[i];
          b.getAnimations().forEach((a) => a.constructor.name === 'Animation' && a.cancel());
          act(b, { transform: [r, hi, r * .4, lerp(r, hi, .5), r].map((s) => `scaleY(${s.toFixed(2)})`) }, { duration: 340 + i * 45, easing: 'ease-out' });
        });
      };
      sfx.onclick = () => {
        const next = sfx.getAttribute('aria-pressed') !== 'true';
        if (!next) play('tick');
        sfx.setAttribute('aria-pressed', next); cb.sound?.(next); label();
        if (next) act($('.mc-spk .cone'), { transform: ['scale(1)', 'scale(1.3)', 'scale(.92)', 'scale(1.1)', 'scale(1)'] }, { duration: 420 });
        say(next ? text?.sfxOn : text?.sfxOff);
      };
      const hap = $('[data-mc=hap]');
      hap.onclick = () => {
        const next = hap.getAttribute('aria-pressed') !== 'true';
        hap.setAttribute('aria-pressed', next); cb.haptic?.(next); label();
        if (next) { // 真手机跟着震，图标也用同样的节奏抖，慢慢停下来
          play('mc-buzz', 0);
          act($('.mc-hap'), { transform: [0, -3, 3, -3, 2.5, -2, 1.5, -1, .5, 0].map((x, i) => `translateX(${x}px) rotate(${x * (i % 2 ? 2 : 1.4)}deg)`) }, { duration: 430, easing: 'linear' });
        } else play('tick');
        say(next ? text?.hapOn : text?.hapOff);
      };
      /* ===== 一列 / 两列 ===== */
      const lay = $('[data-mc=layout]'), layIcon = $('.mc-lay');
      let single = false;
      lay.onclick = () => {
        single = !single; play('spring');
        layIcon.classList.toggle('one', single);
        act(layIcon, { transform: ['none', 'scale(1.18,.8)', 'scale(.92,1.12)', 'none'] }, { duration: 420, easing: 'ease-out' });
        label();
        const grid = typeof cfg.grid === 'string' ? document.querySelector(cfg.grid) : cfg.grid;
        const change = () => { grid?.classList.toggle('single', single); cb.layout?.(single); };
        grid ? reflow(grid, change, $('.mc-bar')) : change();
      };
      /* ===== 搜索 ===== */
      const row = $('.mc-find-row'), inp = $('[data-mc=input]'), lens = $('[data-mc=lens]'), fseg = $('[data-mc=filter]');
      const openSearch = (open) => {
        if (row.classList.contains('open') === open) return;
        row.classList.toggle('open', open); fseg.inert = open; inp.tabIndex = open ? 0 : -1; label();
        if (open) inp.focus({ preventScroll: true }); // 必须在点击里同步聚焦，手机键盘才会弹
        else { inp.blur(); if (inp.value) { inp.value = ''; pick('search', ''); } }
      };
      lens.onpointerdown = (e) => e.preventDefault(); // 不让输入框先失焦，免得关一次又被点开
      lens.onclick = () => { const o = !row.classList.contains('open'); play(o ? 'spring' : 'tick'); openSearch(o); };
      inp.oninput = () => pick('search', inp.value);
      inp.onkeydown = (e) => { if (e.isComposing) return; if (e.key === 'Escape') openSearch(false); if (e.key === 'Enter') inp.blur(); };
      inp.onblur = () => { if (!inp.value) openSearch(false); }; // 有字就一直开着，不藏着一个还在生效的筛选
      /* ===== 调频刻度尺 ===== */
      const strip = $('.mc-strip'), tape = $('.mc-tape'), needleEl = $('.mc-needle'), tickBox = $('.mc-ticks'), cats = $$('[data-cat]');
      let cat = 0, ticks = [], lastHot = [];
      const GAP = 7;
      const needle = spring((x, v) => {
        needleEl.style.transform = `translateX(${x.toFixed(1)}px) rotate(${clamp(v * .012, -16, 16).toFixed(1)}deg)`;
        const a = Math.max(0, Math.floor((x - 42) / GAP)), b = Math.min(ticks.length - 1, Math.ceil((x + 42) / GAP)), hot = [];
        for (let i = a; i <= b; i++) { const d = (i * GAP - x) / 17; ticks[i].style.transform = `scaleY(${(.3 + .6 * Math.exp(-d * d)).toFixed(3)})`; hot.push(i); }
        lastHot.forEach((i) => { if ((i < a || i > b) && ticks[i]) ticks[i].style.transform = ''; });
        lastHot = hot;
      }, 210, 13, .1);
      const mid = (i) => cats[i].offsetLeft + cats[i].offsetWidth / 2;
      const rule = () => {
        const n = Math.ceil(tape.offsetWidth / GAP);
        if (n !== ticks.length) { lastHot = []; tickBox.replaceChildren(...(ticks = Array.from({ length: n }, (_, i) => { const t = document.createElement('i'); t.style.left = i * GAP + 'px'; return t; }))); }
      };
      let userScroll = 0;
      const center = (smooth) => strip.scrollTo({ left: mid(cat) - strip.clientWidth / 2, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
      const markCat = () => cats.forEach((b, i) => { b.classList.toggle('on', i === cat); b.setAttribute('aria-pressed', i === cat); });
      cats.forEach((b, i) => b.onclick = () => {
        const changed = i !== cat; cat = i; userScroll = 0; markCat(); play('mc-dial');
        if (changed) pick('cat', b.dataset.cat);
        changed ? needle.go(mid(i)) : needle.go(mid(i), 420); // 点当前这格，指针也弹一下
        center(true);
        act(b.firstElementChild, { transform: ['none', 'translateY(2px) scale(1.1,.8)', 'translateY(-6px) scale(.96,1.1)', 'translateY(1px) scale(1.05,.95)', 'none'] }, { duration: 520, easing: 'ease-out' });
        [[cats[i - 1], -5], [cats[i + 1], 5]].forEach(([n, d]) => n && act(n.firstElementChild, { transform: ['none', `translateX(${d}px)`, `translateX(${-d * .3}px)`, 'none'] }, { duration: 480, delay: 60, easing: 'ease-out' }));
      });
      // 手指划刻度尺时一格一声；自动滚到中间那次不响
      let passed = 0;
      strip.addEventListener('touchmove', () => { userScroll = performance.now(); }, { passive: true });
      strip.addEventListener('scroll', () => {
        if (performance.now() - userScroll > 900) return;
        const n = Math.round(strip.scrollLeft / 42);
        if (n !== passed) { passed = n; play('mc-notch'); }
      }, { passive: true });
      new ResizeObserver(() => { rule(); needle.jump(mid(cat)); }).observe(tape);
      markCat();
      /* ===== 文案 ===== */
      const flapEl = $('.mc-flap');
      let shown = null;
      const name = (b, t) => { if (t) { b.setAttribute('aria-label', t); b.title = t; } };
      function label() {
        name(sky, str.sky); name($('.mc-digit'), str.digit);
        name(lens, row.classList.contains('open') ? str.close : str.open);
        if (!text) return;
        name(sfx, sfx.getAttribute('aria-pressed') === 'true' ? text.sfxOn : text.sfxOff);
        name(hap, hap.getAttribute('aria-pressed') === 'true' ? text.hapOn : text.hapOff);
        name(lay, single ? text.single : text.grid);
      }
      flapText(flapEl, cfg.title, false);
      sfx.setAttribute('aria-pressed', !!cfg.sound); hap.setAttribute('aria-pressed', !!cfg.haptic); label();
      return {
        meter,
        on(handlers) {
          cb = handlers;
          // 页面脚本还没到位时就点过筛选的，补发一次
          if (filter.value !== cfg.filters[0][0]) cb.filter?.(filter.value);
          if (cat) cb.cat?.(cats[cat].dataset.cat);
          // 头一回来：月亮自己往太阳那边探一下头，告诉人这两个 0 能拖
          let seen = 1; try { seen = localStorage.getItem('mw-sky-hint'); if (!seen) localStorage.setItem('mw-sky-hint', '1'); } catch {}
          if (!seen) setTimeout(() => { if (drag || orbit.v) return; orbit.go(orbit.to, dark ? -4.2 : 4.2); say(dark ? str.hintDay : str.hint); }, 1100);
        },
        setText(t) {
          text = t; str = STR[t.lang] || STR.en;
          lang.set(t.lang); filter.label(t.filters);
          if (t.title !== shown) { flapText(flapEl, t.title, shown !== null); shown = t.title; }
          $('[data-mc=sub]').innerHTML = t.sub;
          cats.forEach((b) => { b.firstElementChild.textContent = t.cats[b.dataset.cat] || b.dataset.cat; });
          inp.placeholder = t.searchPh;
          rule(); needle.jump(mid(cat)); center(false); label();
        }
      };
    }
  function reflow(grid, change, bar) {
      const seen = () => [...grid.children].filter((c) => c.offsetWidth).map((c) => [c, c.getBoundingClientRect()]).filter(([, r]) => r.bottom > 0 && r.top < innerHeight);
      const before = new Map(seen()), line = bar.getBoundingClientRect().bottom;
      const anchor = scrollY > 0 && [...before].find(([, r]) => r.bottom > line + 20);
      change();
      if (anchor) scrollBy(0, anchor[0].getBoundingClientRect().top - anchor[1].top);
      if (calm.matches) return;
      seen().forEach(([c, r], i) => {
        const o = before.get(c);
        const from = o ? `translate(${o.left - r.left}px,${o.top - r.top}px) scale(${o.width / r.width},${o.height / r.height})` : 'translateY(40px) scale(.94)';
        c.animate([{ transformOrigin: '0 0', transform: from, opacity: o ? 1 : 0 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.25,1.25,.4,1)', delay: o ? 0 : Math.min(i, 5) * 25, fill: 'backwards' });
      });
    }
  // 宿主容器也不能成为吸顶的边界，卸载时原样还回去
  const was = el.style.display;
  el.style.display = 'contents';
  const cleanup = () => { $mw.destroy(); el.style.display = was; };
  return Object.assign(cleanup, mountChrome($mw.root, options));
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
