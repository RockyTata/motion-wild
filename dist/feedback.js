/* 可选的声音和震动引擎，零素材，全靠 Web Audio 现场合成。两样都默认关，用户自己打开才响。
   用法：const fb = createFeedback(); mount(el, { onFeedback: fb.play }) */
export function createFeedback({ onPlay, storage = 'mw' } = {}) {
  const STORE_H = storage + '-haptic';
  const STORE_S = storage + '-sound';
  let hapOn = false, sfxOn = false;
  try {
    hapOn = localStorage.getItem(STORE_H) === '1';
    sfxOn = localStorage.getItem(STORE_S) === '1';
  } catch {}

  /* ---- Web Audio 物理合成器（11 种定制器物音色） ---- */
  let actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
      }
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return actx;
    } catch { return null; }
  }
  window.addEventListener('pointerdown', () => { if (sfxOn) getCtx(); }, { passive: true, once: true });

  function tone(f1, f2, dur, type = 'sine', vol = 0.16, delay = 0) {
    const c = getCtx(); if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.008, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.01);
  }

  function clickNoise(freq = 2200, dur = 0.022, vol = 0.12, delay = 0) {
    const c = getCtx(); if (!c) return;
    const t = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = c.createBufferSource(); src.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq; flt.Q.value = 1.6;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(t);
  }

  const PENTA = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3];
  let pIdx = 0;

  const SFX = {
    tick: () => { clickNoise(2500 + Math.random() * 400, 0.016, 0.11); tone(900, 420, 0.022, 'triangle', 0.05); },
    tap: () => { tone(520, 210, 0.036, 'sine', 0.14); clickNoise(1800, 0.014, 0.06); },
    thud: () => { tone(185, 72, 0.11, 'sine', 0.26); tone(410, 190, 0.04, 'triangle', 0.11); },
    confirm: () => { tone(523.25, 523.25, 0.09, 'sine', 0.14, 0); tone(659.25, 659.25, 0.16, 'sine', 0.15, 0.065); },
    reject: () => { tone(195, 140, 0.075, 'triangle', 0.15, 0); tone(145, 98, 0.11, 'triangle', 0.15, 0.085); },
    spring: () => { tone(260, 460, 0.065, 'sine', 0.12, 0); tone(420, 340, 0.085, 'sine', 0.09, 0.07); },
    pluck: () => {
      const f = PENTA[pIdx++ % PENTA.length];
      tone(f, f * 0.995, 0.28, 'triangle', 0.16, 0);
      tone(f * 2, f * 1.99, 0.14, 'sine', 0.07, 0);
    },
    zip: () => { [0, 0.034, 0.068, 0.102].forEach((d, i) => clickNoise(1800 + i * 320, 0.016, 0.11, d)); },
    bubble: () => { tone(280, 880, 0.06, 'sine', 0.15); },
    shatter: () => {
      clickNoise(3400, 0.08, 0.14, 0);
      [0, 0.04, 0.085].forEach((d, i) => tone(1200 + i * 360 + Math.random() * 200, 700, 0.07, 'sine', 0.08, d));
    },
    heartbeat: () => {
      tone(76, 42, 0.095, 'sine', 0.25, 0);
      tone(68, 38, 0.12, 'sine', 0.22, 0.12);
    }
  };

  /* ---- 触觉马达 ---- */
  const lastTs = {};
  function pulse(kind) {
    if (!hapOn) return;
    try {
      if (navigator.vibrate) {
        const map = { tick: 5, tap: 10, confirm: [12, 55, 16], long: 24, reject: [26, 44, 26] };
        navigator.vibrate(map[kind] || 10);
      }
    } catch {}
  }

  function seq(steps) {
    if (!hapOn) return;
    let t = 0;
    for (const [wait, kind] of steps) {
      t += wait;
      if (t === 0) pulse(kind);
      else setTimeout(() => pulse(kind), t);
    }
  }

  const PATTERNS = {
    tick: () => pulse('tick'), tap: () => pulse('tap'), thud: () => pulse('long'),
    confirm: () => pulse('confirm'), reject: () => pulse('reject'),
    spring: () => seq([[0, 'tap'], [110, 'tick']]),
    pluck: () => seq([[0, 'tap'], [55, 'tick'], [65, 'tick'], [80, 'tick']]),
    zip: () => seq([[0, 'tick'], [34, 'tick'], [34, 'tick'], [34, 'tick'], [40, 'tap']]),
    bubble: () => seq([[0, 'tick'], [28, 'tap']]),
    shatter: () => seq([[0, 'long'], [45, 'tick'], [38, 'tick'], [45, 'tick']]),
    heartbeat: () => seq([[0, 'tap'], [115, 'long']])
  };

  function play(name = 'tap', throttleMs = 24) {
    if (!hapOn && !sfxOn) return;
    const now = performance.now();
    if (now - (lastTs[name] ?? -1e9) < throttleMs) return; // 按种类各算各的
    lastTs[name] = now;
    if (hapOn) (PATTERNS[name] || PATTERNS.tap)();
    if (sfxOn) { (SFX[name] || SFX.tap)(); heard(name); }
  }
  // 顶栏的声浪表靠这个回调跟着跳
  function heard(name) { onPlay?.(name); }

  const api = {
    isOn: () => hapOn,
    setOn(v) { hapOn = !!v; try { localStorage.setItem(STORE_H, hapOn ? '1' : '0'); } catch {} if (hapOn) pulse('confirm'); },
    isSoundOn: () => sfxOn,
    setSoundOn(v) { sfxOn = !!v; try { localStorage.setItem(STORE_S, sfxOn ? '1' : '0'); } catch {} if (sfxOn) { getCtx(); SFX.confirm(); heard('confirm'); } },
    // 让共用顶栏注册自己的专属音色和震动节奏
    define(name, make) { const m = make({ tone, noise: clickNoise, seq, pulse }); SFX[name] = m.sfx; PATTERNS[name] = m.hap; },
    canVibrate: () => !!navigator.vibrate,
    play
  };
  /* ---- motion-chrome 顶栏专属音色 ---- */
    api.define('mc-dusk', ({ tone, noise, seq }) => ({ // 重锁舌落下，音往下沉，远处三声虫鸣
      sfx() { noise(900, .05, .16); tone(150, 58, .22, 'sine', .26); tone(523, 262, .5, 'sine', .1, .05); tone(392, 196, .6, 'triangle', .06, .12); [.46, .53, .6].forEach((d) => tone(4300, 4500, .03, 'sine', .022, d)); },
      hap: () => seq([[0, 'long'], [90, 'tick'], [60, 'tick'], [160, 'tap']])
    }));
    api.define('mc-dawn', ({ tone, noise, seq }) => ({ // 锁舌弹开，三个音爬上去，两声鸟叫
      sfx() { noise(2400, .025, .13); [392, 523, 784].forEach((f, i) => tone(f, f * 1.004, .3, 'sine', .11, i * .075)); [.36, .47].forEach((d) => tone(1900, 2900, .06, 'sine', .035, d)); },
      hap: () => seq([[0, 'tap'], [70, 'tick'], [70, 'tick'], [70, 'confirm']])
    }));
    api.define('mc-flap', ({ noise, tone, seq }) => ({ // 车站翻牌机
      sfx() { [0, .05, .1, .15, .21].forEach((d, i) => { noise(1500 + i * 130, .014, .1, d); tone(300, 170, .02, 'triangle', .05, d); }); },
      hap: () => seq([[0, 'tick'], [55, 'tick'], [55, 'tick'], [70, 'tap']])
    }));
    api.define('mc-notch', ({ noise, pulse }) => ({ sfx() { noise(3100, .01, .09); }, hap: () => pulse('tick') }));
    api.define('mc-dial', ({ noise, tone, seq }) => ({ // 指针甩到位，来回晃两下
      sfx() { noise(2000, .016, .1); tone(330, 494, .07, 'triangle', .1); noise(2600, .01, .05, .13); noise(2600, .01, .03, .22); },
      hap: () => seq([[0, 'tap'], [120, 'tick']])
    }));
    api.define('mc-kick', ({ tone, noise, seq }) => ({ // 数字踢太阳，太阳撞月亮
      sfx() { noise(1200, .02, .12); tone(392, 390, .2, 'triangle', .15, .1); tone(587, 585, .26, 'triangle', .13, .2); },
      hap: () => seq([[0, 'tap'], [100, 'tap'], [100, 'tick']])
    }));
    api.define('mc-buzz', ({ tone, pulse }) => ({ sfx() { tone(92, 88, .3, 'triangle', .16); }, hap: () => pulse('confirm') }));
  return api;
}
