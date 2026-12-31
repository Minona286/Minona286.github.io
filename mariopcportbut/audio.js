// ================= AUDIO ENGINE (Web Audio API) =================
const AudioSys = {
  ctx: null,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  tone(freq, type, dur, vol = 0.12, slide = 0) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slide) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freq + slide),
        this.ctx.currentTime + dur
      );
    }
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + dur);
  },

  jump() {
    this.tone(260, 'square', 0.18, 0.1, 340);
  },

  bump() {
    this.tone(140, 'triangle', 0.08, 0.12, -50);
  },

  oneUp() {
    const notes = [330, 392, 659, 523, 587, 784];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 'square', 0.08, 0.1), i * 65);
    });
  },

  glitch() {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        this.tone(60 + Math.random() * 520, 'sawtooth', 0.06, 0.16);
      }, i * 45);
    }
  },

  roar() {
    this.tone(95, 'sawtooth', 0.55, 0.22, -55);
  },

  gameOver() {
    const notes = [262, 196, 165, 220, 247, 220, 208, 233, 208, 196];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 'triangle', 0.16, 0.14), i * 150);
    });
  },

  whistleIndex: 0,
  whistleNotes: [659, 659, 0, 659, 0, 523, 659, 0, 784, 0, 0, 0, 392],

  whistleStep() {
    const f = this.whistleNotes[this.whistleIndex % this.whistleNotes.length];
    this.whistleIndex++;
    if (f > 0) {
      this.tone(f * 1.5, 'sine', 0.14, 0.12, 15);
    }
  },

  smash() {
    this.tone(120, 'sawtooth', 0.3, 0.25, -90);
    setTimeout(() => this.tone(80, 'square', 0.4, 0.22, -60), 80);
  }
};
