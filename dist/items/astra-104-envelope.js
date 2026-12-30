/*! motion-wild v0.2.0 · astra-104-envelope · ADSR Envelope Shaper · MIT */
const ID = 'astra-104-envelope@0.2.0';
const CSS = `.mw-root{--bg:var(--mw-bg,#0B0A0F);--card:var(--mw-card,#17151E);--card-2:var(--mw-card-2,#1F1C28);--fg:var(--mw-fg,#F1EDF0);--dim:var(--mw-dim,#B9B2BD);--acc:var(--mw-acc,#F5B583);--acc-bg:var(--mw-acc-bg,rgba(245,181,131,.14));--line:var(--mw-line,rgba(255,255,255,.12));--ok:var(--mw-ok,#91D5A2);--red:var(--mw-red,#E8857A);position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:var(--mw-min-height,116px);overflow:hidden;color:var(--fg);font:400 16px/normal var(--mw-font,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif);letter-spacing:normal;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mw-root) :where(*,::before,::after){box-sizing:border-box;margin:0;padding:0}
.wam-device{display:block;width:100%;height:100%;min-width:0;max-width:100%;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.wam-device:active{cursor:grabbing}
.wam-device *{pointer-events:none}
.wam-device text{font-family:ui-monospace,Menlo,monospace;font-weight:600}`;
let serial = 0;

/** Mounts into `el` and returns a cleanup function. `onFeedback(kind)` fires on every tactile beat; nothing plays unless you pass it. `onChange(value)` fires when the state changes. value: `number[]`. Four fader levels, 0 to 1. */
export function mount(el, { onFeedback, onChange } = {}) {
  const $mw = $scope(el, onFeedback, onChange);
  const { requestAnimationFrame, cancelAnimationFrame } = $mw;
  const [B, K, C, F, D, A, H, L, G, R] = 'bg card card-2 fg dim acc acc-bg line ok red'
      .split(' ')
      .map((k) => 'var(--' + k + ')');
  const { sin, cos, hypot, atan2, round, abs, floor, PI, sqrt } = Math;
  const cap = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x));
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const g = (tr, body, o = 1) => `<g transform="${tr}" opacity="${cap(o)}">${body}</g>`;
  const at = (x, y, body, o = 1) => g(`translate(${x} ${y})`, body, o);
  const paint = (f, s, w) => `fill="${f}" stroke="${s}" stroke-width="${w}"`;
  const c = (x, y, r, f = F, s = 'none', w = 1) =>
      `<circle cx="${x}" cy="${y}" r="${r}" ${paint(f, s, w)}/>`;
  const b = (x, y, width, height, f = K, r = 2, s = 'none', w = 1) =>
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" ${paint(f, s, w)}/>`;
  const p = (d, f, s = 'none', w = 1) => `<path d="${d}" ${paint(f, s, w)}/>`;
  const l = (d, s = D, w = 1) => p(d, 'none', s, w);
  const t = (x, y, value, size = 9, f = F) =>
      `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle">${value}</text>`;
  const bolt = (x, y) => c(x, y, 3, D) + l(`M${x - 1} ${y + 1}l2 -2`, B);
  const panel = b(9, 12, 142, 88, K, 9, L) + bolt(17, 20) + bolt(143, 92);
  const haptic = (kind) => $mw.play(kind);
  const emit = (v) => $mw.change(v);
  const mode = 'slots';
  const sound = 'tick';
  const rank = 104;
  const render = ({ mem, j }) => {
        const curve = 'M17 81' + each(4, (i) => 'L' + (32 + 32 * i) + ' ' + (79 - 55 * mem[i])) + 'L145 81';
        return (
          panel +
          p(curve + 'Z', H) +
          l(curve, A, 2) +
          each(4, (i) =>
            at(
              32 + i * 32,
              0,
              l('M0 23V82', L) + c(0, 79 - 55 * mem[i], 4, i === j ? F : A) + t(0, 92, 'ADSR'[i]),
            ),
          )
        );
      };
  const options = { steps: 4, initial: { mem: [1, 0.44, 0.44, 0.1] } };
  const note = "Slide the four faders up and down to sculpt a note from attack to release.";
  const name = "ADSR Envelope Shaper";
  (function (stage) {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', '0 0 160 112');
          svg.setAttribute('class', 'wam-device');
          svg.setAttribute('aria-label', name + '。' + note);
          stage.replaceChildren(svg);
          const id = 'wam-' + ++serial;
          const clip = (mask, art) =>
            `<clipPath id="${id}">${mask}</clipPath><g clip-path="url(#${id})">${art}</g>`;
          const s = {
            x: 64,
            y: 45,
            u: 0.36,
            v: 0.38,
            a: 0,
            q: 1,
            k: 0,
            j: 0,
            down: false,
            dx: 0,
            dy: 0,
            mem: [],
            clip,
            ...JSON.parse(JSON.stringify(options.initial || {})),
          };
          let frame = 0,
            pointer,
            origin,
            ox,
            oy,
            prev,
            zone;
          const draw = () => {
            svg.innerHTML = render(s);
            report();
          };
          // 每个装置对外的那个值；演出类没有值，不在表里
          const report = () => {
            switch (rank) {
              case 104: case 152: emit(s.mem); break;
            }
          };
          // q 是本次动画进度，a 是装置的行程。新手势会接管上一段动画。
          function animate(ms, update) {
            cancelAnimationFrame(frame);
            const start = performance.now();
            function next(now) {
              if (!svg.isConnected) return;
              const q = (s.q = cap((now - start) / ms));
              update(q);
              draw();
              if (q < 1) frame = requestAnimationFrame(next);
            }
            next(start);
          }
          function mark(value, kind = sound) {
            if (zone !== value) {
              zone = value;
              haptic(kind);
            }
          }
          function move(e, phase) {
            const begin = phase === 0,
              end = phase === 2;
            if (begin) {
              if (s.down) return;
              pointer = e.pointerId;
              svg.setPointerCapture(pointer);
              s.down = true;
              cancelAnimationFrame(frame);
              origin = s.a;
              zone = null;
            } else if (!s.down || e.pointerId !== pointer) return;
            const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
            s.x = cap(pos.x, 8, 152);
            s.y = cap(pos.y, 8, 104);
            s.u = cap((s.x - 18) / 124);
            s.v = cap((s.y - 16) / 80);
            const angle = atan2(s.y - 56, s.x - 80);
            if (begin) {
              ox = s.x;
              oy = s.y;
              prev = angle;
              s.k++;
              s.j = cap(floor(s.u * (options.steps || 6)), 0, (options.steps || 6) - 1);
            }
            s.dx = s.x - ox;
            s.dy = s.y - oy;
            if (end) s.down = false;
            const steps = options.steps || 8;
            switch (mode) {
              case 'slots':
                if (options.verticalSlots) {
                  s.j = round(s.v * (steps - 1));
                  s.mem[s.j] = cap((abs(s.x - 80) - 13) / 33);
                  mark(s.j);
                  break;
                }
                s.j = cap(floor(s.u * steps), 0, steps - 1);
                if (zone !== s.j) {
                  s.mem[s.j] = options.binary ? !s.mem[s.j] : 1 - s.v;
                  mark(s.j);
                } else if (!options.binary) s.mem[s.j] = 1 - s.v;
                break;
            }
            if (options.change) options.change(s, begin, end, mark);
            draw();
          }
          ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'].forEach(
            (ev, i) => {
              svg.addEventListener(ev, (e) => {
                if (i > 2) {
                  if (pointer === e.pointerId && s.down) {
                    s.down = false;
                    cancelAnimationFrame(frame);
                    s.a = origin;
                    s.to = +(origin > 0.5);
                    draw();
                  }
                  return;
                }
                move(e, i);
              });
            },
          );
          draw();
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
