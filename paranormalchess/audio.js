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

  function tone(freq, type, duration, vol = 0.15, slideTo = null) {
    init();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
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
    explode() {
      tone(120, 'sawtooth', 0.35, 0.28, 30);
    },
    click() {
      tone(520, 'sine', 0.04, 0.08);
    }
  };
})();
