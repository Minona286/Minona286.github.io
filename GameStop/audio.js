const AudioEngine = {
  ctx: null,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  playTone(freq, type, duration, vol = 0.15, slideTo = null) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },

  beep() {
    this.playTone(980, 'square', 0.12, 0.12);
  },

  cash() {
    this.playTone(587, 'triangle', 0.1, 0.2);
    setTimeout(() => this.playTone(880, 'triangle', 0.25, 0.2), 90);
  },

  boxDig() {
    this.playTone(135 + Math.random() * 35, 'sawtooth', 0.09, 0.15, 65);
  },

  miiTalk(pitch = 320) {
    this.playTone(pitch + Math.random() * 90, 'sine', 0.08, 0.1);
  },

  karenAngry() {
    this.playTone(220, 'sawtooth', 0.35, 0.22, 110);
  },

  beachVibe() {
    this.playTone(523, 'sine', 0.12, 0.15);
    setTimeout(() => this.playTone(659, 'sine', 0.12, 0.15), 110);
    setTimeout(() => this.playTone(784, 'sine', 0.2, 0.15), 220);
  },

  yoshiSqueak() {
    this.playTone(520, 'sine', 0.08, 0.22, 880);
    setTimeout(() => this.playTone(760, 'triangle', 0.12, 0.18, 1080), 65);
  },

  achievement() {
    this.playTone(523.25, 'triangle', 0.12, 0.2);
    setTimeout(() => this.playTone(659.25, 'triangle', 0.12, 0.2), 100);
    setTimeout(() => this.playTone(783.99, 'triangle', 0.12, 0.2), 200);
    setTimeout(() => this.playTone(1046.50, 'triangle', 0.35, 0.22), 300);
  },

  phoneDial() {
    this.playTone(440, 'sine', 0.16, 0.14);
    setTimeout(() => this.playTone(480, 'sine', 0.16, 0.14), 170);
  },

  begPlead() {
    this.playTone(330 + Math.random() * 140, 'triangle', 0.11, 0.16, 260);
  },

  nintendoShipped() {
    this.playTone(659.25, 'square', 0.1, 0.14);
    setTimeout(() => this.playTone(783.99, 'square', 0.1, 0.14), 100);
    setTimeout(() => this.playTone(1318.5, 'square', 0.28, 0.16), 200);
  }
};
