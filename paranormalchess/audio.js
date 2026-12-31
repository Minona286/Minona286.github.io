const SoundFX = (() => {
  let ctx = null;

  function init() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function tone(freq, type, duration, vol = 0.15, slideTo = null, delay = 0) {
    init();
    if (!ctx) return;
    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration);
    }
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  return {
    move() {
      tone(280, 'triangle', 0.08, 0.16, 180);
    },
    capture() {
      tone(190, 'sawtooth', 0.14, 0.2, 70);
    },
    mutate() {
      tone(420, 'sine', 0.18, 0.16, 840);
    },
    click() {
      tone(520, 'sine', 0.04, 0.08);
    },
    fuse() {
      // Шипение фитиля бомбы / крипера
      tone(700, 'sawtooth', 0.12, 0.08, 950);
    },
    explode() {
      tone(120, 'sawtooth', 0.35, 0.28, 30);
    },
    nuke() {
      tone(90, 'sawtooth', 0.65, 0.35, 22);
      tone(60, 'square', 0.55, 0.25, 18, 0.08);
    },
    snake() {
      // Скользящий звук змеи, съедающей линию
      tone(300, 'sine', 0.12, 0.14, 620, 0);
      tone(620, 'sine', 0.14, 0.14, 240, 0.1);
    },
    hammer() {
      // Стук молотка при восстановлении клетки
      tone(220, 'square', 0.07, 0.18, 110, 0);
      tone(320, 'triangle', 0.09, 0.16, 480, 0.07);
    },
    powerup() {
      // Звук гриба Марио (увеличение)
      const notes = [330, 392, 659, 523, 587, 784];
      notes.forEach((f, i) => tone(f, 'square', 0.07, 0.12, null, i * 0.055));
    },
    shrink() {
      // Звук мини-гриба (уменьшение)
      const notes = [659, 523, 392, 330, 262];
      notes.forEach((f, i) => tone(f, 'triangle', 0.07, 0.14, null, i * 0.05));
    },
    freeze() {
      tone(980, 'sine', 0.22, 0.15, 1480);
    },
    hook() {
      tone(180, 'triangle', 0.18, 0.18, 540);
    }
  };
})();
