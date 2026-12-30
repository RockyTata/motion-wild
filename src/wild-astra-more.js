window.WILD_DEMOS = window.WILD_DEMOS || [];
(() => {
  const style = document.createElement('style');
  style.textContent = `
    .wam-device{display:block;width:100%;height:100%;min-width:0;max-width:100%;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
    .wam-device:active{cursor:grabbing}
    .wam-device *{pointer-events:none}
    .wam-device text{font-family:ui-monospace,Menlo,monospace;font-weight:600}
  `;
  document.head.append(style);
  const [B, K, C, F, D, A, H, L, G, R] = 'bg card card-2 fg dim acc acc-bg line ok red'
    .split(' ')
    .map((k) => 'var(--' + k + ')');
  const [P, M, T, O, S, W] = ['物理玩具', '机械拟物', '趣味戏法', '光影空间', '解压感官', '文字实验'];
  const { sin, cos, hypot, atan2, round, abs, floor, PI, sqrt } = Math,
    tau = 2 * PI;
  const cap = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x));
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const g = (tr, body, o = 1) => `<g transform="${tr}" opacity="${cap(o)}">${body}</g>`;
  const at = (x, y, body, o = 1) => g(`translate(${x} ${y})`, body, o);
  const rot = (x, y, a, body) => g(`rotate(${a} ${x} ${y})`, body);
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
  const polar = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
  const trace = (n, f) => each(n, (i) => (i ? 'L' : 'M') + f(i / (n - 1), i).join(' '));
  const ring = (x, y, r, n) =>
    each(n, (i) => rot(x, y, (i * 360) / n, l(`M${x} ${y - r}v${i % 4 ? 3 : 6}`, i % 4 ? D : F)));
  const haptic = (kind) => window.WILD_HAPTIC?.play(kind);
  // 只报状态变成了什么，没人接就什么都不做
  const emit = (v) => window.WILD_HAPTIC?.change?.(v);
  let serial = 0;
  function demo(rank, slug, name, cat, vibe, use, note, mode, sound, render, options = {}) {
    window.WILD_DEMOS.push({
      rank,
      id: 'astra-' + rank + '-' + slug,
      name,
      maker: 'Astra',
      cat,
      vibe,
      use,
      note,
      mount(stage) {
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
            case 101: emit({ phase: round(360 * (s.u - 0.5)), amplitude: s.v }); break;
            case 102: emit(s.mem[0] ?? 1); break;
            case 103: case 159: emit(Array.from({ length: options.steps }, (_, i) => !!s.mem[i])); break;
            case 104: case 152: emit(s.mem); break;
            case 105: emit({ pitch: 1 - s.u, volume: 1 - s.v }); break;
            case 107: emit(round(s.a * 8)); break;
            case 108: emit(1 + 6 * s.a); break;
            case 109: emit({ x: (s.x - 80) / 72, y: (56 - s.y) / 48 }); break;
            case 110: emit(s.k % 5); break;
            case 112: emit(1 + (s.k % 6)); break;
            case 113: case 118: emit(s.a); break;
            case 114: emit(Array.from({ length: 5 }, (_, i) => !!s.mem[i])); break;
            case 115: emit(round(s.a * 67)); break;
            case 116: case 121: case 132: case 161: emit(!!s.to); break;
            case 120: emit(s.k ? (s.j < 3 ? 'left' : 'right') : null); break;
            case 125: emit(s.a * 26 - 13); break;
            case 126: case 127: case 128: case 138: case 148: emit({ x: s.u, y: s.v }); break;
            case 130: emit({ x: 2 * s.u - 1, y: 2 * s.v - 1 }); break;
            case 140: case 142: emit(s.mem); break;
            case 145: emit({ roll: (s.u - 0.5) * 130, pitch: s.v - 0.5 }); break;
            case 156: emit(round(170 * s.a)); break;
            case 158: emit(round(4 * s.a)); break;
            case 163: emit(round(3 * s.a)); break;
            case 165: emit(round(6 * s.a)); break;
            case 119: case 123: case 124: case 129: case 131: case 133: case 134:
            case 144: case 147: case 154: case 157: case 164: case 166: emit(s.a); break;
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
            case 'fire':
              if (begin) {
                haptic(sound);
                let beat = 0;
                animate(options.ms || 1050, (q) => {
                  s.a = q;
                  if (options.beats && q >= options.beats[beat]) {
                    beat++;
                    haptic(options.accent || 'tap');
                  }
                });
              }
              return;
            case 'switch':
              if (begin) {
                const to = (s.to = +(origin < 0.5));
                haptic(sound);
                animate(options.ms || 520, (q) => {
                  s.a = origin + ((to - origin) * (1 - cos(q * PI))) / 2;
                  if (q === 1 && options.accent) haptic(options.accent);
                });
              }
              return;
            case 'hold':
              if (begin) {
                haptic(sound);
                animate(options.ms || 940, (q) => {
                  s.a = q;
                  if (q === 1) haptic(options.accent || 'confirm');
                });
              } else if (end) {
                const force = s.a;
                haptic(options.release || 'spring');
                animate(options.back || 720, (q) => {
                  s.a = force * (1 - q) ** 2;
                  s.force = force;
                });
              }
              return;
            case 'turn':
              s.a += atan2(sin(angle - prev), cos(angle - prev)) / tau;
              prev = angle;
              mark(round(s.a * steps));
              break;
            case 'spring':
              s.a = cap((options.vertical ? s.dy : s.dx) / 54, -1, 1);
              if (end) {
                const force = s.a || 0.55;
                haptic(sound);
                animate(980, (q) => (s.a = force * cos(q * 14) * (1 - q) ** 2));
                return;
              }
              mark(round(5 * s.a), 'tick');
              break;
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
            case 'xy':
              mark(options.zone ? options.zone(s) : floor(s.u * 6) + 7 * floor(s.v * 4));
              break;
            default: {
              const value = mode === 'y' ? s.v : s.u;
              s.a = options.snap ? round(value * steps) / steps : value;
              mark(round(s.a * steps));
            }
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
      },
    });
  }
  // 101–111 声音的形状
  demo(
    101,
    'scope',
    '双踪示波器',
    M,
    '实验室绿屏',
    '音频编辑器的相位校准',
    '左右移两条波的相位，上下改变振幅，试着让它们重合。',
    'xy',
    'tick',
    ({ u, v }) =>
      panel +
      b(19, 22, 122, 66, B, 4) +
      each(11, (i) => l('M' + (20 + i * 12) + ' 23v64', L)) +
      each(7, (i) => l('M20 ' + (25 + i * 10) + 'h120', L)) +
      l(
        trace(88, (r) => [21 + 118 * r, 55 + 19 * sin(tau * 2 * r)]),
        G,
        2,
      ) +
      l(
        trace(88, (r) => [21 + 118 * r, 55 + (8 + 22 * v) * sin(tau * (2 * r + u - 0.5))]),
        A,
        1.6,
      ) +
      t(80, 96, round(360 * (u - 0.5)) + '°', 8),
  );
  demo(
    102,
    'patch',
    '跳线接驳台',
    M,
    '模块合成器',
    '自动化工具的节点连线',
    '把橙色插头拖到右边任意插孔，松手吸进去，换一条线路。',
    'xy',
    'tap',
    ({ x, y, mem, down }) => {
      const j = mem[0] ?? 1,
        xx = down ? x : 124,
        yy = down ? y : 28 + j * 26;
      return (
        panel +
        each(
          3,
          (i) =>
            c(124, 28 + i * 26, 9, B, i === j ? A : D, 2) + t(100, 31 + i * 26, ['IN', 'CV', 'FX'][i], 8),
        ) +
        c(35, 33, 11, B, D) +
        l(`M35 33C35 110 ${xx} 100 ${xx} ${yy}`, A, 4) +
        c(xx, yy, 6, F, B, 2) +
        c(35, 33, 5, A)
      );
    },
    {
      zone: (s) => round((s.y - 28) / 26),
      change(s, _, end) {
        if (end) {
          if (s.x > 93) {
            s.mem[0] = cap(round((s.y - 28) / 26), 0, 2);
            haptic('confirm');
          } else haptic('reject');
        }
      },
    },
  );
  demo(
    103,
    'steps',
    '八步鼓机',
    M,
    '瑞典口袋机',
    '节奏练习器的节拍编排',
    '横扫方键开关每一拍，亮起的拍子会在谱线上冒尖。',
    'slots',
    'tap',
    ({ mem, j }) =>
      panel +
      t(44, 30, 'TRIG 08', 10, A) +
      each(8, (i) =>
        at(
          20 + i * 15,
          0,
          l(mem[i] ? 'M0 53h3v-14h6v14h6' : 'M0 53h15', mem[i] ? A : D, 1.6) +
            b(1, 64, 13, 20, mem[i] ? A : C, 3, j === i ? F : L) +
            t(7, 77, i + 1, 8, mem[i] ? B : D),
        ),
      ),
    { steps: 8, binary: true, initial: { mem: [1, 0, 0, 1, 1, 0, 1, 0] } },
  );
  demo(
    104,
    'envelope',
    '包络雕刻器',
    M,
    '模拟合成',
    '合成器的音色起落调节',
    '上下拖四段推子，雕出声音从冒头到消失的轮廓。',
    'slots',
    'tick',
    ({ mem, j }) => {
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
    },
    { steps: 4, initial: { mem: [1, 0.44, 0.44, 0.1] } },
  );
  demo(
    105,
    'theremin',
    '悬空电音棒',
    O,
    '太空时代',
    '手势乐器的音高预览',
    '靠近天线波峰会挤在一起，抬高手指让波峰长高。',
    'xy',
    'pluck',
    ({ u, v, x, y }) =>
      b(16, 84, 129, 13, F, 5) +
      b(24, 18, 4, 68, D) +
      c(26, 17, 5, A) +
      each(3, (i) => l(`M${32 + 6 * i} 28q${9 + i * 5} 16 0 34`, D)) +
      l(
        trace(110, (r) => [50 + 90 * r, 51 + (1 - v) * 29 * sin(r * tau * (1 + 9 * (1 - u)))]),
        A,
        2,
      ) +
      c(x, y, 6, 'none', F, 1.5) +
      c(125, 90, 3, B),
  );
  demo(
    106,
    'cabinet',
    '低音纸盆',
    S,
    '录音棚监听',
    '播放器的低频强度反馈',
    '按住把纸盆压进去，放手后看低频把外圈一层层推开。',
    'hold',
    'thud',
    ({ a, q, force = 0, down }) => {
      const k = down ? a : a * cos(q * 33);
      return (
        c(80, 56, 43, B, D) +
        each(6, (i) => c(80, 56, 17 + i * 4 - 6 * k, 'none', i === 5 ? F : D, 1.4)) +
        c(80, 56, 14 - k * 5, A) +
        (!down
          ? each(3, (i) => at(80, 56, c(0, 0, 41 + 13 * cap(q * 2 - i * 0.25), 'none', A), force * (1 - q)))
          : '')
      );
    },
    { back: 950, release: 'heartbeat' },
  );
  demo(
    107,
    'reeds',
    '风琴排管',
    M,
    '教堂管风琴',
    '音乐启蒙的音阶触键',
    '横着扫过长短管，停在哪根，哪根就升起一柱气流。',
    'x',
    'pluck',
    ({ a, down }) =>
      each(9, (i) => {
        const h = 65 - i * 5,
          on = round(a * 8) === i;
        return at(
          20 + i * 15,
          89,
          b(-5, -h, 10, h, on ? A : F, 4) +
            b(-4, 5 - h, 8, 4, B) +
            l('M-2 ' + (14 - h) + 'V-6', D) +
            (on && down ? l('M0 ' + (-h - 2) + 'q-6 -6 0 -12', A, 2) : ''),
        );
      }) + b(11, 86, 138, 10, K, 3, D),
    { snap: true },
  );
  demo(
    108,
    'beats',
    '差频拍浪',
    O,
    '声学实验',
    '调音工具的频差显示',
    '慢慢向右拉开两个频率，看一整条波长出几个纺锤。',
    'x',
    'tick',
    ({ a }) =>
      l('M10 55H150', D) +
      each(64, (i) => {
        const h = abs(cos((i / 63) * PI * (1 + a * 6))) * 31;
        return l(`M${17 + i * 2} ${55 - h}v${h * 2}`, i % 2 ? F : A, 1.45);
      }) +
      t(80, 101, 'Δ ' + (1 + 6 * a).toFixed(1) + ' Hz', 10, A),
    { initial: { a: 0.29 } },
  );
  demo(
    109,
    'pan',
    '立体声轨道',
    O,
    '监听室',
    '空间音频的声源定位',
    '把声源拖到头顶或耳后，左右耳旁的信号条会跟着变。',
    'xy',
    'tick',
    ({ x, y }) =>
      c(80, 56, 46, 'none', L) +
      c(80, 56, 29, 'none', L) +
      c(80, 56, 14, F) +
      p('M76 44L80 36 84 44Z', F) +
      each(2, (j) => {
        const u = 60 + 40 * j;
        return (
          b(u - 3, 48, 6, 17, D, 3) +
          each(5, (i) =>
            b(
              u - 2 + (j ? 1 : -1) * (9 + i * 5),
              49 - i,
              3,
              14 + i * 2,
              hypot(x - u, y - 56) < 86 - i * 15 ? A : L,
            ),
          )
        );
      }) +
      c(x, y, 6, A, B, 2),
  );
  demo(
    110,
    'resonance',
    '共振砂盘',
    P,
    '克拉尼图形',
    '科学展览的振动模式演示',
    '点一下换个振型，细砂先弹起再排成新的花纹。',
    'fire',
    'shatter',
    ({ k, q }) => {
      const pos = (j, m) => {
        const w = (tau * j) / 144;
        return polar(80, 56, 28 + 13 * sin(w * (3 + (m % 5))) + (j % 4), w);
      };
      return (
        c(80, 56, 48, B, L) +
        each(144, (i) => {
          const [x, y] = pos(i, Math.max(0, k - 1)),
            [u, v] = pos(i, k);
          return c(
            x + (u - x) * q + sin(PI * q) * sin(i * 3) * 7,
            y + (v - y) * q + sin(PI * q) * cos(i * 9) * 7,
            1.22,
            i % 4 ? A : F,
          );
        }) +
        c(80, 56, 4, D)
      );
    },
    { ms: 800, beats: [0.92], accent: 'confirm' },
  );
  demo(
    111,
    'meter',
    '峰值留针',
    M,
    '广播机房',
    '录音界面的过载警报',
    '按住送入信号，红针会记住最高处，松手才慢慢回落。',
    'hold',
    'tick',
    ({ a, down, force = 0, q }) => {
      const needle = (v, col, w) => rot(80, 89, -51 + 102 * v, l('M80 89V25', col, w));
      return (
        panel +
        each(25, (i) => rot(80, 89, -51 + i * 4.25, l('M80 18v' + (i % 4 ? 5 : 9), i > 19 ? R : D, 1.6))) +
        t(80, 59, 'VU', 14, D) +
        needle(down ? a : force * (1 - cap(2 * q - 1)), R, 2) +
        needle(a, A, 2.6) +
        c(80, 89, 6, F)
      );
    },
    { ms: 1200, accent: 'reject', back: 1300 },
  );
  // 112–122 工作台
  demo(
    112,
    'geneva',
    '槽轮分度器',
    M,
    '放映机芯',
    '轮播组件的分段换页演示',
    '点一下让拨销绕一圈，只有进槽的瞬间才会推动右轮。',
    'fire',
    'tick',
    ({ k, q }) => {
      const f = cap((q - 0.32) / 0.36),
        w = k - 1 + (1 - cos(PI * f)) / 2;
      return (
        c(43, 56, 26, K, D) +
        rot(43, 56, 360 * q, l('M43 56H21', F, 6) + c(21, 56, 5, A)) +
        bolt(43, 56) +
        rot(
          103,
          56,
          -60 * w,
          c(103, 56, 42, A) + each(6, (i) => rot(103, 56, i * 60, l('M62 56h21', C, 7) + c(77, 41, 4, B))),
        ) +
        c(103, 56, 13, B) +
        t(103, 60, 1 + (round(w) % 6), 11)
      );
    },
    { ms: 900, beats: [0.5], accent: 'thud' },
  );
  demo(
    113,
    'cam',
    '偏心凸轮',
    M,
    '机床剖面',
    '机械课程的往复运动演示',
    '转动偏心轮，观察顶杆在哪一段升得最快。',
    'turn',
    'tap',
    ({ a }) => {
      const x = 79 + 12 * sin(a * tau),
        y = 67 + 12 * cos(a * tau),
        h = y - sqrt(23 ** 2 - (79 - x) ** 2);
      return (
        b(75, 9, 8, h - 9, F) +
        b(62, 19, 34, 12, K, 2, D) +
        c(x, y, 22, A) +
        c(79, 67, 6, B, F) +
        c(79, h - 3, 4, K, D) +
        each(10, (i) => l('M115 ' + (20 + i * 7) + 'h' + (i % 3 ? 5 : 11)))
      );
    },
  );
  demo(
    114,
    'rivet',
    '铆钉压合',
    M,
    '飞机蒙皮',
    '表单工具的逐项确认',
    '按住压头把两片板铆在一起，松手抬起压头再选下一个孔。',
    'hold',
    'thud',
    (s) => {
      const j = cap(round((s.x - 30) / 25), 0, 4);
      if (s.down && s.a === 1) s.mem[j] = true;
      return (
        b(11, 61, 138, 28, D) +
        b(11, 52, 138, 24, F) +
        each(5, (i) => c(30 + i * 25, 64, 6, s.mem[i] ? A : B, K, 2)) +
        at(30 + j * 25, 7 + s.a * 29, b(-6, 0, 12, 20, D) + b(-11, 16, 22, 9, A)) +
        t(80, 101, s.mem.filter(Boolean).length + ' / 5', 9, A)
      );
    },
    { ms: 510, accent: 'thud' },
  );
  demo(
    115,
    'vise',
    '台钳挤压',
    S,
    '修理铺',
    '图片压缩工具的压缩率调节',
    '向中间推夹板，软块越挤越高，松手还能保留形状。',
    'x',
    'thud',
    ({ a }) => {
      const w = 78 - 52 * a,
        h = 1470 / w;
      return (
        b(12, 81, 136, 10, D) +
        l('M12 67H148', F, 6) +
        each(2, (i) =>
          at(80 + (i ? 1 : -1) * (w / 2 + 8), 0, b(-8, 27, 16, 54, K, 3, F) + b(-9, 27, 18, 15, F)),
        ) +
        b(80 - w / 2, 44 - h / 2, w, h, A, 8) +
        t(80, 48, round(a * 67) + '%', 9, B)
      );
    },
    { steps: 5 },
  );
  demo(
    116,
    'forkrail',
    '滑道分流器',
    M,
    '物流模型',
    '工作流的条件分支选择',
    '点一下扳动分流片，让小车沿另一条弯道开出去。',
    'switch',
    'thud',
    ({ a, q }) => {
      const f = cap((q - 0.5) * 2),
        side = a > 0.5 ? 1 : -1;
      return (
        each(2, (i) => l('M12 56H63Q98 56 142 ' + (i ? 88 : 24), D, 5)) +
        l('M32 56H63L100 ' + (43 + 26 * a), A, 4) +
        at(
          63 + 70 * f,
          56 + side * 25 * f * f,
          rot(0, 0, side * 30 * f, b(-12, -7, 24, 14, F, 4, B) + b(3, -5, 5, 10, R)),
        ) +
        bolt(63, 56)
      );
    },
    { ms: 990, accent: 'confirm' },
  );
  demo(
    117,
    'press',
    '冲孔纸带',
    M,
    '早期计算机',
    '开发工具的二进制输入',
    '点不同高度打一个孔，纸带会自动往左送一格。',
    'fire',
    'thud',
    (s) => {
      if (s.k && s.punched !== s.k) {
        s.punched = s.k;
        s.mem.push(round(s.v * 4));
        s.mem = s.mem.slice(-10);
      }
      const f = s.k ? cap((s.q - 0.45) * 2) : 1;
      return (
        b(10, 22, 140, 68, F, 3) +
        each(13, (i) => c(15 + i * 10 + 9 * (1 - f), 29, 2, B) + c(15 + i * 10 + 9 * (1 - f), 83, 2, B)) +
        s.mem
          .slice(-10)
          .map((v, i, arr) => c(117 - 10 * (arr.length - 1 - i + f), 36 + 10 * v, 3, B))
          .join('') +
        b(112, 13, 10, 86, H, 1, A) +
        c(117, 36 + 10 * round(s.v * 4), 4 + 3 * sin(s.q * PI), R)
      );
    },
    { ms: 430, beats: [0.65] },
  );
  demo(
    118,
    'piston',
    '双缸活塞',
    M,
    '引擎透视',
    '设备监控的双通道负载显示',
    '绕圈带动曲轴，两只活塞会一高一低地换位。',
    'turn',
    'thud',
    ({ a }) =>
      each(2, (j) => {
        const x = 52 + j * 56,
          [u, v] = polar(x, 77, 19, a * tau + j * PI),
          y = v - sqrt(44 ** 2 - (x - u) ** 2);
        return (
          b(x - 20, 8, 40, 58, B, 4, D) +
          c(x, 77, 23, K, L) +
          l(`M${x} ${y}L${u} ${v} ${x} 77`, D, 5) +
          b(x - 17, y - 6, 34, 16, j ? F : A) +
          l(`M${x - 16} ${y}h32`, B) +
          c(u, v, 5, A, B) +
          bolt(x, 77)
        );
      }),
    { steps: 2 },
  );
  demo(
    119,
    'pantograph',
    '剪式升降台',
    P,
    '工程蓝图',
    '布局工具的行高调节',
    '上下拖平台，交叉支架会一边收窄一边撑高。',
    'y',
    'tick',
    ({ a }) => {
      const h = 12 + 24 * a,
        w = sqrt(63 ** 2 - h * h);
      return (
        b(30, 91, 100, 7, D) +
        each(2, (i) =>
          at(
            80,
            91 - i * h,
            l(`M${-w / 2} 0l${w} -${h}M${w / 2} 0l-${w} -${h}`, F, 5) + c(0, -h / 2, 4, A, B),
          ),
        ) +
        b(34, 84 - h * 2, 92, 7, A) +
        b(67, 74 - h * 2, 26, 10, K, 1, D)
      );
    },
    { initial: { a: 0.6 } },
  );
  demo(
    120,
    'conveyor',
    '分拣传送带',
    M,
    '仓库控制室',
    '收件箱的左右分类操作',
    '点左边或右边，纸箱就沿滚筒送往对应出口。',
    'fire',
    'tap',
    ({ k, q, j }) => {
      const dir = j < 3 ? -1 : 1;
      return (
        b(10, 67, 140, 23, B, 10, D) +
        each(9, (i) => rot(20 + 15 * i, 78, dir * q * 360, bolt(20 + 15 * i, 78))) +
        at(
          80 + (k ? dir * 51 * q : 0),
          65,
          b(-16, -31, 32, 31, A) + b(-4, -31, 8, 14, F) + t(0, -5, String(k + 1), 8, B),
          1 - cap((q - 0.8) * 5) * (k ? 1 : 0),
        ) +
        t(22, 39, '‹', 22) +
        t(138, 39, '›', 22)
      );
    },
    { ms: 740, beats: [0.92], accent: 'confirm' },
  );
  demo(
    121,
    'clutch',
    '离合联轴器',
    M,
    '车间剖视',
    '同步工具的连接开关',
    '轻点让两排齿牙咬住，看看轴心的断线怎么接通。',
    'switch',
    'thud',
    ({ a }) =>
      l('M12 56H148', D, 10) +
      each(2, (i) =>
        at(
          80 + (i ? 1 : -1) * (28 - 20 * a),
          0,
          g(
            'scale(' + (i ? -1 : 1) + ' 1)',
            b(-26, 29, 26, 54, i ? F : A, 4) + each(3, (j) => b(-2, 32 + i * 8 + j * 16, 18, 8, i ? F : A)),
          ),
        ),
      ) +
      c(80, 97, 3, a === 1 ? G : R),
    { accent: 'confirm' },
  );
  demo(
    122,
    'jack',
    '吊钩移载',
    P,
    '港口机械',
    '文件管理器的跨栏移动',
    '拖动吊钩靠近货箱，吸住后把它放到另一边。',
    'xy',
    'tick',
    (s) => {
      const u = cap(s.x, 24, 136),
        v = cap(s.y, 32, 83),
        [x = 39, y = 81] = s.mem;
      return (
        l('M12 14H148M14 96H146', D, 3) +
        b(u - 13, 10, 26, 10, F) +
        l(`M${u} 20V${v - 8}`, F, 2) +
        c(u, v - 8, 6, A) +
        b(x - 14, y - 5, 28, 19, K, 2, A, 2) +
        each(4, (i) => b(x - 10 + i * 6, y - 2, 2, 13, A))
      );
    },
    {
      change(s, start, end) {
        if (start) s.grab = false;
        if (!s.grab && hypot(s.x - (s.mem[0] ?? 39), s.y - (s.mem[1] ?? 81)) < 24) {
          s.grab = true;
          haptic('thud');
        }
        if (s.grab) {
          s.mem = [cap(s.x, 24, 136), end ? 81 : cap(s.y, 32, 81)];
          if (end) haptic('confirm');
        }
      },
    },
  );
  // 123–133 光学暗室
  demo(
    123,
    'prism',
    '三棱镜分光',
    O,
    '光学教具',
    '配色工具的色谱展开',
    '上下移动入射光，观察棱镜另一侧分开的四束光。',
    'y',
    'tick',
    ({ a }) => {
      const y = 38 + 38 * a,
        x = 79 - (y - 14) * 0.55;
      return (
        p('M79 14L123 94H35Z', H, F, 1.5) +
        l(`M8 ${y}H${x}`, F, 3) +
        each(4, (i) =>
          l(`M${x} ${y}L${99 + i * 3} ${50 + i * 5} 151 ${19 + i * 19 + 14 * (1 - a)}`, [R, A, G, D][i], 2),
        )
      );
    },
    { initial: { a: 0.6 } },
  );
  demo(
    124,
    'pinhole',
    '针孔暗箱',
    O,
    '摄影原理',
    '摄影课程的倒像演示',
    '上下拉左边的箭头，右边屏幕里的像会反向移动。',
    'y',
    'tick',
    ({ a }) => {
      const y = 20 + a * 46;
      return (
        b(80, 11, 61, 90, B, 3, D) +
        l('M80 11V52M80 60V101', F, 3) +
        l(`M19 ${y}L141 ${112 - y}M19 84L141 28`, A) +
        l(`M19 84V${y}m-6 7 6 -7 6 7`, F, 3) +
        l(`M141 28V${112 - y}m-6 -7 6 7 6 -7`, R, 3) +
        c(80, 56, 2, F)
      );
    },
    { initial: { a: 0.24 } },
  );
  demo(
    125,
    'moire',
    '双网干涉',
    O,
    '欧普艺术',
    '海报工具的纹理密度预览',
    '轻轻左右滑动两层细网，找出忽然变宽的暗带。',
    'x',
    'tick',
    ({ a, clip }) => {
      const mesh = each(49, (i) => l('M' + (i * 4 - 16) + ' -20V132', F, 1.7));
      return clip(b(13, 10, 134, 92, B, 9), mesh + rot(80, 56, a * 26 - 13, mesh));
    },
    { initial: { a: 0.69 }, steps: 22 },
  );
  demo(
    126,
    'tunnel',
    '偏心透视廊',
    O,
    '构成主义',
    '三维看房的视角导览',
    '把消失点拖到角落，走廊的墙会朝手指方向延伸。',
    'xy',
    'tick',
    ({ x, y }) =>
      each(13, (i) => {
        const q = (i / 13) ** 0.72;
        return b(10 + (x - 10) * q, 9 + (y - 9) * q, 140 * (1 - q), 94 * (1 - q), 'none', 1, i % 4 ? D : A);
      }) +
      l(`M10 9L${x} ${y} 150 9M10 103L${x} ${y} 150 103`, L) +
      c(x, y, 3, A),
  );
  demo(
    127,
    'geodesic',
    '线框地球',
    O,
    '空间测绘',
    '全球站点的区域选择',
    '左右转动经线，上下改变地轴，寻找橙色的着陆点。',
    'xy',
    'tick',
    ({ u, v }) =>
      rot(
        80,
        56,
        (v - 0.5) * 78,
        c(80, 56, 44, K, F) +
          each(8, (i) =>
            l(
              trace(31, (r) => [80 + 44 * cos((u + i / 8) * tau) * sin(PI * r), 56 - 44 * cos(PI * r)]),
              i ? D : A,
              i ? 1 : 2,
            ),
          ) +
          each(7, (i) => {
            const y = (i - 3) * 11,
              w = sqrt(44 ** 2 - y * y);
            return l(`M${80 - w} ${56 + y}h${w * 2}`, D, 0.7);
          }) +
          c(80 + 44 * cos(u * tau), 56, 4, R),
      ),
  );
  demo(
    128,
    'shadow',
    '双灯投影',
    O,
    '舞台灯光',
    '布光工具的阴影方向预览',
    '拖动上方的灯，比较两个影子的长短和交叠。',
    'xy',
    'tap',
    ({ x, v }) => {
      const y = 12 + 26 * v;
      return (
        l('M10 92H150', D) +
        each(2, (i) => {
          const u = i ? 128 : x,
            w = i ? 18 : y,
            end = cap(80 + ((80 - u) * 31) / (61 - w), 10, 150);
          return (
            c(u, w, 6, i ? F : A) +
            p(`M${u} ${w}L${end} 91H80Z`, H) +
            l(`M80 ${90 + i * 4}H${end}`, i ? F : A, 3)
          );
        }) +
        b(74, 57, 12, 33, B, 2, D)
      );
    },
    { initial: { x: 24 } },
  );
  demo(
    129,
    'slit',
    '双缝明暗纹',
    O,
    '波动光学',
    '物理课堂的双缝间距实验',
    '上下拉开两条狭缝，右边的亮纹就会挤得更密。',
    'y',
    'tick',
    ({ a }) => {
      const d = 5 + 22 * a;
      return (
        each(5, (i) => l('M' + (13 + i * 7) + ' 22v68', D)) +
        l(`M49 12V${53 - d}m0 6V${53 + d}m0 6V100`, F, 3) +
        each(2, (j) =>
          each(6, (i) =>
            l(`M52 ${56 + (j ? d : -d) - 3 * i - 7}q${15 + i * 10} ${7 + i * 3} 0 ${14 + i * 6}`, D, 0.8),
          ),
        ) +
        each(45, (i) => at(117, 12 + i * 2, b(0, 0, 25, 2, A, 0), cos((i - 22) * d * 0.028) ** 2))
      );
    },
    { initial: { a: 0.37 } },
  );
  demo(
    130,
    'anaglyph',
    '双色立体字',
    W,
    '套色印刷',
    '海报标题的套色偏移调节',
    '把两个错位的字推回中心，重合时会变成清晰的白字。',
    'xy',
    'tick',
    ({ u, v }) => {
      const x = (u - 0.5) * 36,
        y = (v - 0.5) * 28;
      return (
        each(2, (i) => at(i ? x : -x, i ? y : -y, t(80, 80, '叠', 62, i ? G : R), 0.78)) +
        (hypot(x, y) < 3 ? t(80, 80, '叠', 62) : '') +
        l('M19 21h14m-7 -7v14M127 93h14m-7 -7v14', D)
      );
    },
    {
      zone: (s) => hypot(s.u - 0.5, s.v - 0.5) < 0.08,
      change(s, _, end) {
        if (end && hypot(s.u - 0.5, s.v - 0.5) < 0.08) haptic('confirm');
      },
    },
  );
  demo(
    131,
    'saturn',
    '土星环穿越',
    O,
    '太空图鉴',
    '天文应用的行星倾角预览',
    '上下翻转光环，分辨哪半圈绕到了星球背后。',
    'y',
    'tick',
    ({ a }) => {
      const h = 32 * (a - 0.5);
      const half = (sign) =>
        each(5, (i) =>
          l(
            trace(36, (r) => [
              80 + (46 + 4 * i) * cos(PI * r),
              56 + sign * h * (1 + i * 0.19) * sin(PI * r),
            ]),
            i === 2 ? D : A,
            1.7,
          ),
        );
      return rot(
        80,
        56,
        -16,
        half(-1) + c(80, 56, 31, F) + p('M80 25A31 31 0 0 1 80 87Q112 56 80 25', D) + half(1),
      );
    },
    { initial: { a: 0.86 } },
  );
  demo(
    132,
    'foldspace',
    '立方体展平',
    O,
    '建筑制图',
    '包装设计的刀模展开预览',
    '轻点立方体，六个面摊开后再点一次折回去。',
    'switch',
    'zip',
    ({ a }) => {
      const start = [
        [53, 42, 86, 55, 86, 86, 53, 73],
        [86, 55, 113, 39, 113, 70, 86, 86],
        [53, 42, 80, 26, 113, 39, 86, 55],
      ];
      return each(6, (i) => {
        const x = [50, 80, 50, 20, 110, 50][i],
          y = [41, 41, 11, 41, 41, 71][i],
          end = [x, y, x + 29, y, x + 29, y + 29, x, y + 29];
        return at(
          0,
          0,
          p(
            'M' + end.map((v, j) => v * a + start[i % 3][j] * (1 - a)).join(' ') + 'Z',
            [A, D, F, K, H, C][i],
            i < 3 ? B : D,
          ),
          i < 3 ? 1 : a,
        );
      });
    },
    { ms: 720, accent: 'thud' },
  );
  demo(
    133,
    'beam',
    '反射瞄准镜',
    O,
    '激光台',
    '解谜游戏的光路校准',
    '上下转动镜面，试着把反射光送进右边的小圆靶。',
    'y',
    'tick',
    ({ a }) => {
      const h = 13 + 86 * a,
        ok = abs(h - 31) < 6;
      return (
        c(143, 31, 11, K, ok ? G : D) +
        c(143, 31, 4, ok ? G : R) +
        l(`M16 23L80 82 143 ${h}`, A, 2) +
        rot(80, 82, (a - 0.25) * 34, l('M58 82h44', F, 5)) +
        b(10, 15, 15, 14, D)
      );
    },
    {
      initial: { a: 0.6 },
      change(s, _, end) {
        if (end) haptic(abs(13 + 86 * s.a - 31) < 6 ? 'confirm' : 'reject');
      },
    },
  );
  // 134–144 口袋玩具
  demo(
    134,
    'seesaw',
    '跷板配重',
    P,
    '儿童科学馆',
    '预算工具的两项占比调节',
    '左右移小砝码，用短臂的大砝码把木板压平。',
    'x',
    'tick',
    ({ a }) =>
      p('M63 88L80 61 97 88Z', D) +
      rot(
        80,
        61,
        28 * (a - 0.5),
        b(17, 56, 126, 8, F) +
          b(44, 32, 22, 24, K, 4, A) +
          t(55, 48, '2', 10, A) +
          c(116 + 28 * a, 47, 9, A) +
          t(116 + 28 * a, 50, '1', 9, B),
      ) +
      c(80, 61, 3, B),
    {
      snap: true,
      initial: { a: 0.87 },
      change(s, _, end) {
        if (end && s.a === 0.5) haptic('confirm');
      },
    },
  );
  demo(
    135,
    'bow',
    '蓄力弓箭',
    P,
    '野外器械',
    '运动游戏的力度教学',
    '按住把弦拉满再放，短按会让箭落在靶子前。',
    'hold',
    'pluck',
    ({ a, down, q, force = 0 }) => {
      const f = down || !force ? 0 : cap(2 * q),
        x = 36 - 24 * (down ? a : force * (1 - f)) + 75 * force * f,
        y = 56 + 34 * (1 - force) * f * f;
      return (
        l('M29 17Q79 56 29 95', F, 4) +
        l(`M29 17L${36 - 24 * a} 56 29 95`, D) +
        b(143, 36, 7, 40, R) +
        b(143, 49, 7, 14, F) +
        at(x, y, l('M0 0h32', A, 2) + p('M30 -4L38 0 30 4Z', A))
      );
    },
    { release: 'pluck', back: 760 },
  );
  demo(
    136,
    'buoy',
    '浮标回浪',
    P,
    '海洋研究站',
    '天气应用的潮位反馈',
    '把浮标往水下按，松开看水面把它托回来。',
    'spring',
    'bubble',
    ({ a }) =>
      p('M8 62Q44 53 80 62T152 62V97H8Z', H) +
      at(
        80,
        60 + a * 29,
        b(-9, -21, 18, 40, R, 9) + b(-9, -10, 18, 8, F) + l('M0 -21v-10', D, 2) + c(0, -31, 3, A),
      ) +
      l(
        trace(48, (r) => [8 + 144 * r, 62 + sin(r * PI * 5) * 4 + cos((r - 0.5) * 13) * a * 8]),
        F,
        2,
      ),
    { vertical: true },
  );
  demo(
    137,
    'pachinko',
    '落珠钉板',
    P,
    '游乐场',
    '抽签页面的随机分组',
    '从不同位置放手投珠，看它一层层撞向左右小格。',
    'fire',
    'tap',
    (s) => {
      if (!s.path || s.last !== s.k) {
        s.last = s.k;
        let x = cap(round((s.x - 20) / 20) * 20 + 20, 40, 120);
        s.path = [x];
        for (let j = 0; j < 6; j++) {
          x += x <= 20 ? 10 : x >= 140 ? -10 : Math.random() < 0.5 ? -10 : 10;
          s.path.push(x);
        }
      }
      const h = s.k ? s.q * 6 : 0,
        j = Math.min(5, floor(h)),
        r = h - j;
      return (
        each(6, (i) => each(7 - (i % 2), (m) => c(20 + m * 20 + (i % 2) * 10, 23 + i * 13, 2.5, D))) +
        each(8, (i) => l('M' + (10 + i * 20) + ' 93v10')) +
        c(s.path[j] * (1 - r) + s.path[j + 1] * r, 14 + h * 13 - 4 * sin(PI * r), 5, A)
      );
    },
    { ms: 1350, beats: [0.16, 0.33, 0.5, 0.66, 0.83, 0.99] },
  );
  demo(
    138,
    'wind',
    '风洞飘带',
    P,
    '流体实验',
    '天气地图的风向风力预览',
    '拖动圆球堵住风道，飘带会贴着球面分成两股。',
    'xy',
    'tick',
    ({ x, y }) => {
      const u = cap(x, 32, 128),
        v = cap(y, 26, 86);
      return (
        each(13, (i) =>
          l(
            trace(44, (r) => {
              const xx = 9 + 142 * r,
                yy = 20 + 6 * i,
                d = yy - v;
              return [
                xx,
                yy + Math.sign(d || 1) * Math.max(0, 22 - abs(d)) * Math.exp(-(((xx - u) / 24) ** 2)),
              ];
            }),
            i % 3 ? D : A,
            1.3,
          ),
        ) + c(u, v, 17, K, F, 2)
      );
    },
  );
  demo(
    139,
    'yoyo',
    '悠悠回线',
    P,
    '街头玩具',
    '刷新列表的下拉回弹',
    '点低一点放长线，轮子落到底会自己卷回来。',
    'fire',
    'pluck',
    ({ q, v }) => {
      const h = 14 + (16 + 42 * v) * sin(PI * q);
      return (
        c(80, 12, 4, F) +
        l('M80 12v' + h, A, 1.6) +
        rot(
          80,
          h + 12,
          h * 11,
          c(80, h + 12, 16, A) + c(80, h + 12, 11, B) + b(77, h + 2, 6, 20, F, 3) + c(80, h + 12, 4, R),
        )
      );
    },
    { beats: [0.5, 0.96], accent: 'spring' },
  );
  demo(
    140,
    'hanoi',
    '三柱搬塔',
    P,
    '木制益智',
    '逻辑课程的递归操作练习',
    '先点一根柱子拿起顶层，再点另一根落下，大圈不能压小圈。',
    'xy',
    'tick',
    (s) =>
      b(10, 88, 140, 7, D) +
      each(3, (i) =>
        at(
          34 + 46 * i,
          0,
          b(-2, 29, 4, 60, F) +
            s.mem[i]
              .map((r, j) =>
                b(
                  -6 * r,
                  76 - j * 13 - (s.pick === i && j === s.mem[i].length - 1 ? 37 : 0),
                  12 * r,
                  11,
                  [B, A, G, R][r],
                  4,
                ),
              )
              .join(''),
        ),
      ),
    {
      steps: 3,
      initial: { mem: [[3, 2, 1], [], []] },
      zone: (s) => s.j,
      change(s, first, end) {
        if (!end) return;
        const i = s.j,
          m = s.mem;
        if (s.pick == null) {
          if (m[i].length) s.pick = i;
          else haptic('reject');
        } else {
          const from = m[s.pick];
          if (!m[i].length || m[i].at(-1) > from.at(-1)) {
            m[i].push(from.pop());
            haptic(m[2].length === 3 ? 'confirm' : 'thud');
          } else if (i !== s.pick) haptic('reject');
          s.pick = null;
        }
      },
    },
  );
  demo(
    141,
    'bamboo',
    '竹蜻蜓起飞',
    T,
    '木作玩具',
    '创作工具的提交成功反馈',
    '按久一点再放手，竹蜻蜓转得更快也飞得更高。',
    'hold',
    'tick',
    ({ down, a, q, force = 0 }) => {
      const h = down ? 0 : force * sin(PI * q);
      return at(
        80,
        68 - 48 * h,
        l('M0 0v30', D, 4) +
          g(
            'scale(' + cos((down ? a : q + force) * PI * 14) + ' 1)',
            p('M0 0Q-46 -20 -54 1Q-26 9 0 0Q46 20 54 -1Q26 -9 0 0', A),
          ) +
          c(0, 0, 5, F),
      );
    },
    { back: 1550, release: 'zip' },
  );
  demo(
    142,
    'maze',
    '滑块华容道',
    P,
    '数字积木',
    '益智应用的滑块拼图',
    '点空位旁边的数字把它推过去，排成一到八。',
    'xy',
    'tick',
    ({ mem }) =>
      each(9, (i) =>
        at(
          31 + (i % 3) * 34,
          11 + floor(i / 3) * 30,
          b(0, 0, 31, 27, mem[i] ? (mem[i] === i + 1 ? H : F) : B, 4, L) +
            t(15, 18, mem[i] || '', 13, mem[i] === i + 1 ? A : B),
        ),
      ),
    {
      initial: { mem: [1, 2, 3, 4, 8, 5, 7, 6, 0] },
      zone: () => 0,
      change(s, _, end) {
        if (!end) return;
        const i = cap(floor((s.x - 30) / 34), 0, 2) + 3 * cap(floor((s.y - 10) / 30), 0, 2),
          j = s.mem.indexOf(0);
        if (abs((i % 3) - (j % 3)) + abs(floor(i / 3) - floor(j / 3)) === 1) {
          s.mem[j] = s.mem[i];
          s.mem[i] = 0;
          haptic(s.mem.join('') === '123456780' ? 'confirm' : 'tap');
        } else haptic('reject');
      },
    },
  );
  demo(
    143,
    'parachute',
    '小伞着陆',
    P,
    '航空模型',
    '配送进度的到达提示',
    '点一下投放小包裹，选的位置越靠边，风就越大。',
    'fire',
    'pluck',
    ({ q, j, k }) => {
      const f = k ? q : 0,
        h = 30 + f * 46;
      return (
        l('M15 98H145', D) +
        at(
          80 + (j - 2.5) * f * 13 + sin(f * PI * 4) * 7,
          h,
          g(
            'scale(' + (1 - 0.87 * cap((f - 0.74) * 4)) + ' 1)',
            p('M-32 0A32 22 0 0 1 32 0Q16 -7 0 0Q-16 -7 -32 0', A) + l('M-32 0L0 14 32 0M0 14V0'),
          ) + b(-8, 12, 16, 8, F),
        )
      );
    },
    { ms: 1420, beats: [0.97], accent: 'thud' },
  );
  demo(
    144,
    'rope',
    '绳桥过河',
    P,
    '山野速写',
    '旅行应用的徒步路线进度',
    '左右带着小人过桥，走到哪一块，哪一块就下沉。',
    'x',
    'tick',
    ({ a }) => {
      const h = (r) => 47 + sin(r * PI) * (18 + 12 * Math.exp(-(((r - a) * 7) ** 2)));
      return (
        l('M12 27V90M148 27V90', D, 4) +
        l(
          trace(43, (r) => [12 + 136 * r, h(r) - 16]),
          D,
        ) +
        each(15, (i) => at(12 + (i * 136) / 14, h(i / 14), b(-4, 0, 8, 5, F) + l('M0 0V-16', L))) +
        at(12 + 136 * a, h(a), c(0, -22, 5, A) + l('M0 -16v9l5 6M0 -7l-5 6M-6 -12H6', A, 2.6))
      );
    },
    { steps: 14, initial: { a: 0.42 } },
  );
  // 145–155 仪器与材料
  demo(
    145,
    'horizon',
    '飞行姿态仪',
    M,
    '航空仪表',
    '飞行模拟器的俯仰与倾斜控制',
    '横拖让地平线倾斜，竖拖改变高度，把两翼调到水平。',
    'xy',
    'tick',
    ({ u, v, clip }) =>
      c(80, 56, 49, B, L) +
      clip(
        c(80, 56, 42),
        rot(
          80,
          56,
          (u - 0.5) * 130,
          at(
            0,
            52 * (v - 0.5),
            b(0, -34, 160, 90, H) +
              b(0, 56, 160, 90, K) +
              l('M0 56H160', F, 2) +
              each(7, (i) => l('M69 ' + (26 + 10 * i) + 'h22')),
          ),
        ),
      ) +
      ring(80, 56, 47, 36) +
      l('M43 56H70L80 63 90 56H117', A, 3),
  );
  demo(
    146,
    'orbit',
    '变轨发射',
    P,
    '航天计划',
    '任务看板的周期进度展示',
    '点在不一样的高度，小卫星就会沿不同轨道飞一周。',
    'fire',
    'zip',
    ({ q, v }) => {
      const h = 16 + 24 * v,
        x = 80 + 61 * cos(tau * q),
        y = 56 + h * sin(tau * q);
      return (
        l(
          trace(81, (r) => [80 + 62 * cos(tau * r), 56 + h * sin(tau * r)]),
          D,
        ) +
        c(62, 56, 15, A) +
        rot(x, y, q * 360, b(x - 11, y - 3, 22, 6, F) + b(x - 4, y - 6, 8, 12, K, 1, D))
      );
    },
    { ms: 1900, beats: [0.5, 0.99], accent: 'confirm' },
  );
  demo(
    147,
    'periscope',
    '潜望搜寻',
    T,
    '潜艇目镜',
    '地图应用的地标搜寻彩蛋',
    '左右扫过海面，把小船套在十字中心。',
    'x',
    'tick',
    ({ a, clip }) => {
      const x = 166 - 130 * a,
        hit = abs(x - 80) < 7;
      return (
        clip(
          c(80, 56, 44),
          b(32, 10, 96, 92, B) +
            b(32, 58, 96, 45, H) +
            at(x, 56, p('M-18 0H18L11 8H-11Z', F) + p('M-12 -3L0 -24V-3Z', A) + l('M1 0V-26', F)) +
            l('M36 56H124M80 12V100', hit ? G : D) +
            each(15, (i) => l('M' + (38 + i * 6) + ' 58v4')),
        ) + c(80, 56, 45, 'none', F, 2)
      );
    },
    {
      initial: { a: 0.47 },
      change(s, _, end) {
        if (end && abs(86 - 130 * s.a) < 7) haptic('confirm');
      },
    },
  );
  demo(
    148,
    'constellation',
    '三点定位',
    O,
    '测量手册',
    '定位服务的卫星测距示意',
    '拖动接收点，三座基站同时画出到你的距离。',
    'xy',
    'tick',
    ({ x, y, clip }) =>
      clip(
        b(9, 9, 142, 94, K, 6),
        each(11, (i) => l('M' + (10 + i * 14) + ' 8v96', L)) +
          each(7, (i) => l('M8 ' + (13 + i * 14) + 'h145', L)) +
          [
            [28, 31],
            [128, 22],
            [91, 92],
          ]
            .map(
              ([u, v], j) =>
                c(u, v, hypot(x - u, y - v), 'none', [A, G, R][j], 1.4) + c(u, v, 4, [A, G, R][j]),
            )
            .join(''),
      ) + c(x, y, 5, F, B),
  );
  demo(
    149,
    'dye',
    '毛细吸色',
    S,
    '实验室玻璃',
    '习惯记录的连续达标反馈',
    '按住把细管浸进颜料，越细的管子爬得越高。',
    'hold',
    'bubble',
    ({ a }) =>
      p('M17 64H143V95H17Z', H) +
      l('M17 53V96H143V53', D, 2) +
      each(5, (i) => {
        const w = 4 + i * 4,
          h = 8 + a * (50 - i * 10);
        return at(
          32 + i * 23,
          0,
          b(-w / 2, 12, w, 73, 'none', 2, D) + b(1 - w / 2, 84 - h, w - 2, h, A, 1),
        );
      }) +
      l('M17 65H143', A, 2),
    { ms: 1380, back: 1050 },
  );
  demo(
    150,
    'loom',
    '经纬织布',
    S,
    '北欧纺织',
    '图案编辑器的双色编织',
    '每点一次梭子走一趟，点左边织橙线，右边织浅线。',
    'fire',
    'zip',
    (s) => {
      if (s.k && s.woven !== s.k) {
        s.woven = s.k;
        s.mem.push(s.j < 3 ? A : F);
        s.mem = s.mem.slice(-9);
      }
      return (
        b(17, 10, 126, 92, K, 4, L) +
        each(15, (i) => l('M' + (24 + i * 8) + ' 14v84', D, 3)) +
        s.mem
          .slice(-9)
          .map((col, i, arr) =>
            each(15, (j) => ((i + j + s.k) % 2 ? '' : b(19 + j * 8, 86 - i * 8, 11, 6, col, 2))),
          )
          .join('') +
        at(
          32 + 96 * (s.k % 2 ? s.q : 1 - s.q),
          Math.max(14, 82 - s.k * 8),
          p('M-16 0L0 -6 16 0 0 6Z', A) + c(0, 0, 2, B),
        )
      );
    },
    { ms: 390, beats: [0.94] },
  );
  demo(
    151,
    'bubblewrap',
    '蜂窝软垫',
    S,
    '工业硅胶',
    '触感测试页的按压反馈',
    '手指按过蜂窝，附近的小格会一起陷下去，松手复原。',
    'xy',
    'bubble',
    ({ x, y, down }) =>
      each(35, (i) => {
        const u = 22 + (i % 7) * 18 + (floor(i / 7) % 2) * 9,
          v = 22 + floor(i / 7) * 17,
          h = cap(1 - hypot(x - u, y - v) / 39) * (down ? 1 : 0.26);
        return p(
          trace(7, (r) => polar(u, v, 9 - 5 * h, r * tau + PI / 6)) + 'Z',
          h > 0.5 ? A : K,
          h ? A : D,
        );
      }),
  );
  demo(
    152,
    'clay',
    '拉坯陶瓶',
    S,
    '陶艺工作室',
    '手作商城的器型定制',
    '沿瓶身上下抹，向外拉宽瓶肚，向内收紧瓶口。',
    'slots',
    'tick',
    ({ mem }) => {
      const half = (i) => 13 + mem[i] * 33;
      return at(
        80,
        0,
        p(
          trace(10, (_, i) => [-half(i), 15 + 9 * i]) +
            each(10, (i) => 'L' + half(9 - i) + ' ' + (96 - i * 9)) +
            'Z',
          A,
        ) + each(10, (i) => l(`M${-half(i) + 2} ${15 + i * 9}h${half(i) * 2 - 4}`, K, i ? 1 : 4)),
      );
    },
    {
      steps: 10,
      initial: { mem: [0.4, 0.22, 0.2, 0.55, 0.79, 0.9, 0.86, 0.72, 0.5, 0.48] },
      verticalSlots: true,
    },
  );
  demo(
    153,
    'snow',
    '切面结晶',
    O,
    '矿物标本',
    '会员等级的成长徽章',
    '按住让晶体生出分叉，松手会从枝尖开始融化。',
    'hold',
    'tick',
    ({ a }) =>
      each(6, (i) =>
        rot(
          80,
          56,
          60 * i,
          l('M80 56v-' + (17 + 29 * a), F, 2) +
            each(4, (j) => {
              const q = cap((a - 0.17 * j) * 2.3);
              return at(80, 44 - 7 * j, l(`M${-9 * q} ${-8 * q}L0 0 ${9 * q} ${-8 * q}`, A, 2), q);
            }),
        ),
      ) + c(80, 56, 5, A),
    { ms: 1600, back: 1450 },
  );
  demo(
    154,
    'sealant',
    '滚筒铺色',
    S,
    '印刷作坊',
    '绘图工具的底色覆盖预览',
    '左右推滚筒铺上底色，回拉时会露出原来的方格。',
    'x',
    'zip',
    ({ a }) => {
      const x = 21 + 116 * a;
      return (
        each(70, (i) =>
          b(20 + (i % 10) * 12, 16 + floor(i / 10) * 11, 11, 10, (i + floor(i / 10)) % 2 ? K : L),
        ) +
        b(20, 16, x - 20, 77, A) +
        b(x - 7, 13, 14, 83, F, 6, B) +
        l(`M${x} 21h12v35h5`, D, 3)
      );
    },
    { initial: { a: 0.45 } },
  );
  demo(
    155,
    'comb',
    '细齿梳理',
    S,
    '线条装置',
    '冥想应用的触摸放松练习',
    '横着梳过一排软齿，靠近指尖的几根会向两侧让开。',
    'xy',
    'pluck',
    ({ x, y, down }) =>
      b(13, 84, 134, 10, F) +
      each(30, (i) => {
        const u = 17 + i * 4.3,
          d = u - x,
          f = cap(1 - abs(d) / 24) * (down ? 1 : 0.5),
          w = cap(u + Math.sign(d) * 21 * f, 6, 154);
        return l(`M${u} 84Q${u} 51 ${w} ${23 + f * (y - 23) * 0.42}`, f ? A : D, 2.6);
      }),
  );

  // 156–166 字形实验室
  demo(
    156,
    'tracking',
    '字距风箱',
    W,
    '瑞士排版',
    '字体工具的标题字距预览',
    '左右拖开字母，观察字间的空白如何像风箱一样撑开。',
    'x',
    'tick',
    ({ a }) =>
      each(5, (i) =>
        at(80 + (i - 2) * (13 + a * 17), 0, l('M0 27V80', L) + t(0, 64, 'SPACE'[i], 22, i === 2 ? A : F)),
      ) + t(80, 93, '+' + round(170 * a), 9, D),
    { initial: { a: 0.58 } },
  );
  demo(
    157,
    'ribbon',
    '弧形排字',
    W,
    '实验字体',
    '徽标设计的弧形文字编辑',
    '上下拱起基线，让一排文字沿弧线站稳。',
    'y',
    'tick',
    ({ a }) => {
      const h = 68 * (a - 0.5),
        y = (r) => 61 + h * sin(PI * r);
      return (
        l(
          trace(44, (r) => [15 + 130 * r, y(r) + 8]),
          D,
        ) +
        each(7, (i) =>
          rot(
            20 + i * 20,
            y(i / 6),
            (atan2(PI * h * cos((i * PI) / 6), 130) * 180) / PI,
            t(20 + i * 20, y(i / 6), '看见弯曲的风景'[i], 15, i === 3 ? A : F),
          ),
        )
      );
    },
    { initial: { a: 0.17 } },
  );
  demo(
    158,
    'radical',
    '偏旁换装',
    W,
    '汉字字帖',
    '儿童识字的偏旁组词练习',
    '横划换掉青字旁边的部件，看新字对应哪个词。',
    'x',
    'tick',
    ({ a }) => {
      const i = round(4 * a);
      return (
        t(49, 66, '氵忄讠日目'[i], 30, A) +
        t(90, 68, '青', 48) +
        t(80, 93, ['清水', '心情', '请坐', '晴天', '眼睛'][i], 12, D) +
        each(5, (j) => c(60 + 10 * j, 15, 2, j === i ? A : L))
      );
    },
    { steps: 4, snap: true },
  );
  demo(
    159,
    'redact',
    '机密涂黑',
    W,
    '档案印刷',
    '分享截图前的隐私遮挡',
    '逐栏点选需要藏起来的资料，再点一次就能还原。',
    'slots',
    'thud',
    ({ mem }) =>
      b(10, 16, 140, 80, K, 3, D) +
      t(80, 34, '访 客 登 记', 10, A) +
      each(3, (i) =>
        at(
          36 + 44 * i,
          0,
          t(0, 55, ['姓名', '座位', '时间'][i], 9, D) +
            t(0, 74, ['阿明', 'A16', '9点'][i], 12) +
            (mem[i] ? b(-19, 61, 38, 16, F, 1) : ''),
        ),
      ),
    { steps: 3, binary: true, initial: { mem: [1, 0, 0] } },
  );
  demo(
    160,
    'negative',
    '负形穿字',
    W,
    '黑白构成',
    '品牌首页的反白标题动效',
    '拖着圆形纸片穿过字面，黑白两色会在边缘互换。',
    'xy',
    'tap',
    ({ x, y, clip }) => {
      const word = (f) => t(80, 70, 'VOID', 41, f);
      return (
        b(8, 10, 144, 92, B, 4) +
        word(F) +
        clip(c(cap(x, 33, 127), cap(y, 33, 79), 32), b(0, 0, 160, 112, F) + word(B))
      );
    },
  );
  demo(
    161,
    'pleats',
    '折痕字条',
    W,
    '纸艺排版',
    '长标题的折叠展开预览',
    '点一下压出折痕，八个字会跟着纸面一正一斜。',
    'switch',
    'zip',
    ({ a }) =>
      each(8, (i) => {
        const w = 18 - 8 * a,
          h = 13 * a * (i % 2 ? 1 : -1);
        return g(
          `matrix(1 ${h / w} 0 1 ${80 + (i - 4) * w} ${35 - h / 2})`,
          b(0, 0, w, 42, i % 2 ? A : F, 0) + t(w / 2, 26, '一山一水一朝一夕'[i], w * 0.82, B),
        );
      }),
  );
  demo(
    162,
    'kerning',
    '铅字坠落',
    W,
    '木活字',
    '文章发布后的完成提示',
    '点一下让四个字依次落进字槽，最后一个会多跳两下。',
    'fire',
    'thud',
    ({ q }) =>
      each(4, (i) => {
        const f = cap((q - i * 0.17) * 2.2),
          h = 63 - 46 * (1 - f) ** 2 - abs(sin(4 * PI * f)) * (1 - f) * 17;
        return at(
          32 + i * 32,
          0,
          b(-15, 60, 30, 32, B, 3, L) +
            b(-14, h, 28, 27, i === 3 ? A : F, 2) +
            t(0, h + 20, '一字千金'[i], 18, B),
        );
      }),
    { ms: 1380, beats: [0.22, 0.39, 0.56, 0.73], accent: 'thud' },
  );
  demo(
    163,
    'punctuation',
    '标点变脸',
    W,
    '杂志标题',
    '聊天输入框的语气选择',
    '拖到不同标点上，眼神和嘴角会随着语气一起变。',
    'x',
    'tap',
    ({ a }) => {
      const i = round(a * 3);
      return (
        c(80, 48, 34, K, A) +
        each(2, (j) => t(66 + 28 * j, 49, '！？，。'[i], 21)) +
        l(`M67 62Q80 ${[79, 49, 64, 68][i]} 93 62`, A, 3) +
        each(4, (j) => t(35 + j * 30, 101, '！？，。'[j], 14, j === i ? A : D))
      );
    },
    { steps: 3, snap: true },
  );
  demo(
    164,
    'spacing',
    '段落呼吸',
    W,
    '书籍装帧',
    '电子书阅读器的行距设置',
    '上下滑动拉开段落，橙色批注会跟着第三行走。',
    'y',
    'tick',
    ({ a }) =>
      each(5, (i) =>
        at(
          80,
          36 + (i - 2) * a * 11 + i * 10,
          t(
            0,
            0,
            ['雨停在傍晚', '风过小巷', '一扇窗打开', '有人探头', '看看天色'][i],
            10,
            i === 2 ? A : F,
          ) + (i === 2 ? l('M-32 3H32', A) : ''),
        ),
      ) + l('M29 11V101', L),
    { initial: { a: 0.51 } },
  );
  demo(
    165,
    'decoder',
    '乱码译码',
    W,
    '电传终端',
    '解谜界面的线索揭示',
    '从左向右拖动译码头，符号会逐个变成一句暗号。',
    'x',
    'tick',
    ({ a }) =>
      panel +
      each(6, (i) =>
        t(
          30 + 20 * i,
          61,
          i < round(a * 6) ? '月亮正在回信'[i] : 'ΣΞΨΩΛΦ'[(i + floor(12 * a)) % 6],
          17,
          i < round(a * 6) ? F : D,
        ),
      ) +
      l('M' + (20 + 120 * a) + ' 34v42', A, 2) +
      t(80, 89, round(6 * a) + ' / 6', 9, A),
    {
      steps: 6,
      change(s, _, end) {
        if (end && s.a > 0.92) haptic('confirm');
      },
    },
  );
  demo(
    166,
    'perspective',
    '远近两句话',
    W,
    '空间诗歌',
    '故事网页的双视角转场',
    '拖动中线，一句话退到远处，另一句话迎面走来。',
    'x',
    'zip',
    ({ a }) =>
      each(2, (i) => {
        const f = i ? a : 1 - a;
        return at(
          80,
          54 + (i ? 1 : -1) * (12 + 14 * f),
          t(0, 6, i ? '我在路上' : '你到哪了', 9 + 17 * f, i ? A : F),
          0.3 + 0.7 * f,
        );
      }) +
      l('M18 55H142', D) +
      c(18 + 124 * a, 55, 4, A, B),
    { initial: { a: 0.27 } },
  );
})();
