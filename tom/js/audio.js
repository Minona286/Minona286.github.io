class TomAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxBuffers = new Map();
    this.masterGain = null;
    this.mediaDest = null;

    this.micStream = null;
    this.micSource = null;
    this.analyser = null;
    this.scriptNode = null;

    this.isListening = false;
    this.isRecordingSpeech = false;
    this.speechChunks = [];
    this.speechSamples = 0;
    this.silenceStart = 0;
    this.listenLonger = false;

    this.lastSpeechBuffer = null;
    this.activeSources = new Set();

    this.onSpeechStart = null;
    this.onSpeechCaptured = null;
    this.onPlaybackEnd = null;

    this.soundFiles = [
      'angry.wav', 'cymbal.wav', 'fall.wav',
      'fart001_11025.wav', 'fart002_11025.wav', 'fart003_11025.wav',
      'p_belly1.wav', 'p_belly2.wav', 'p_drink_milk.wav',
      'p_eat.wav', 'p_foot3.wav', 'p_foot4.wav',
      'p_meuu.wav', 'p_noo.wav', 'p_sneeze.wav',
      'p_stars2s.wav', 'p_yawn2_11a.wav', 'p_yawn3_11a.wav',
      'pour_milk.wav', 'purr.wav', 'scratch_kratzen.wav',
      'slap1.wav', 'slap2.wav', 'slap3.wav',
      'slap4.wav', 'slap5.wav', 'slap6.wav',
      'splat_01.wav', 'splat_05.wav'
    ];
  }

  async init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;
      this.masterGain.connect(this.ctx.destination);

      this.mediaDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.mediaDest);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  async preloadAll(onProgress) {
    await this.init();
    let loaded = 0;
    const total = this.soundFiles.length;

    await Promise.all(this.soundFiles.map(async (file) => {
      try {
        const res = await fetch(`sfx/${file}`);
        if (res.ok) {
          const buf = await res.arrayBuffer();
          if (buf.byteLength > 44) {
            const decoded = await this.ctx.decodeAudioData(buf);
            this.sfxBuffers.set(file, decoded);
          }
        }
      } catch (e) {
        // Игнорируем отсутствующие/битые файлы
      } finally {
        loaded++;
        if (onProgress) onProgress(loaded, total);
      }
    }));
  }

  playSfx(filename, delaySec = 0) {
    if (!this.ctx || !this.sfxBuffers.has(filename)) return null;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const buffer = this.sfxBuffers.get(filename);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.masterGain);

    this.activeSources.add(src);
    src.onended = () => this.activeSources.delete(src);

    const startTime = this.ctx.currentTime + delaySec;
    src.start(startTime);
    return src;
  }

  playRandomSfx(list, delaySec = 0) {
    const valid = list.filter(f => this.sfxBuffers.has(f));
    if (!valid.length) return null;
    const pick = valid[Math.floor(Math.random() * valid.length)];
    return this.playSfx(pick, delaySec);
  }

  stopAllSfx() {
    for (const src of this.activeSources) {
      try { src.stop(); } catch (e) {}
    }
    this.activeSources.clear();
  }

  async enableMicrophone() {
    await this.init();
    if (this.micStream) {
      this.isListening = true;
      return true;
    }

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      this.micSource = this.ctx.createMediaStreamSource(this.micStream);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;

      const bufferSize = 4096;
      this.scriptNode = this.ctx.createScriptProcessor(bufferSize, 1, 1);

      this.scriptNode.onaudioprocess = (e) => {
        if (!this.isListening) return;
        const input = e.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < input.length; i++) {
          sum += input[i] * input[i];
        }
        const rms = Math.sqrt(sum / input.length);
        const now = performance.now();

        const threshold = 0.025;
        const maxSilenceMs = this.listenLonger ? 2600 : 1100;
        const maxRecordSec = 10;

        if (rms > threshold) {
          if (!this.isRecordingSpeech) {
            this.isRecordingSpeech = true;
            this.speechChunks = [];
            this.speechSamples = 0;
            if (this.onSpeechStart) this.onSpeechStart();
          }
          this.silenceStart = now;
        }

        if (this.isRecordingSpeech) {
          const copy = new Float32Array(input.length);
          copy.set(input);
          this.speechChunks.push(copy);
          this.speechSamples += copy.length;

          const durationSec = this.speechSamples / this.ctx.sampleRate;
          if ((now - this.silenceStart > maxSilenceMs && durationSec > 0.35) || durationSec >= maxRecordSec) {
            this.finishSpeechCapture();
          }
        }
      };

      this.micSource.connect(this.analyser);
      this.analyser.connect(this.scriptNode);
      this.scriptNode.connect(this.ctx.destination);

      this.isListening = true;
      return true;
    } catch (err) {
      console.warn('Микрофон недоступен:', err);
      return false;
    }
  }

  setListening(state) {
    this.isListening = state;
    if (!state) {
      this.isRecordingSpeech = false;
      this.speechChunks = [];
      this.speechSamples = 0;
    }
  }

  finishSpeechCapture() {
    this.isRecordingSpeech = false;
    this.isListening = false;

    if (this.speechSamples < this.ctx.sampleRate * 0.25) {
      this.speechChunks = [];
      this.speechSamples = 0;
      this.isListening = true;
      return;
    }

    const sampleRate = this.ctx.sampleRate;
    const merged = new Float32Array(this.speechSamples);
    let offset = 0;
    for (const chunk of this.speechChunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    this.speechChunks = [];
    this.speechSamples = 0;

    // Гранулярный питч-шифтинг без ускорения темпа (эффект Тома +6 полутонов)
    const pitched = this.pitchShiftPreserveTempo(merged, sampleRate, 1.42);
    const audioBuf = this.ctx.createBuffer(1, pitched.length, sampleRate);
    audioBuf.getChannelData(0).set(pitched);

    this.lastSpeechBuffer = audioBuf;
    if (this.onSpeechCaptured) {
      this.onSpeechCaptured(audioBuf);
    }
  }

  pitchShiftPreserveTempo(input, sampleRate, pitchFactor) {
    const grainSize = Math.floor(sampleRate * 0.045); // 45мс зерно
    const hopOut = Math.floor(grainSize / 4);
    const hopIn = hopOut;
    const output = new Float32Array(input.length);
    const windowFn = new Float32Array(grainSize);

    for (let i = 0; i < grainSize; i++) {
      windowFn[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (grainSize - 1)));
    }

    for (let pos = 0; pos + grainSize < input.length; pos += hopOut) {
      for (let i = 0; i < grainSize; i++) {
        const readIdx = pos + i * pitchFactor;
        const idx0 = Math.floor(readIdx);
        const frac = readIdx - idx0;
        if (idx0 + 1 < pos + grainSize && idx0 + 1 < input.length) {
          const sample = input[idx0] * (1 - frac) + input[idx0 + 1] * frac;
          output[pos + i] += sample * windowFn[i] * 0.5;
        }
      }
    }

    // Нормализация громкости
    let peak = 0;
    for (let i = 0; i < output.length; i++) {
      const abs = Math.abs(output[i]);
      if (abs > peak) peak = abs;
    }
    if (peak > 0.01) {
      const norm = 0.85 / peak;
      for (let i = 0; i < output.length; i++) {
        output[i] *= norm;
      }
    }
    return output;
  }

  playRepeatedSpeech(buffer = null) {
    const target = buffer || this.lastSpeechBuffer;
    if (!target || !this.ctx) {
      if (this.onPlaybackEnd) this.onPlaybackEnd();
      return;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = target;
    src.connect(this.masterGain);
    this.activeSources.add(src);

    src.onended = () => {
      this.activeSources.delete(src);
      if (this.onPlaybackEnd) this.onPlaybackEnd();
    };

    src.start();
  }
}

window.TomAudio = new TomAudioEngine();
