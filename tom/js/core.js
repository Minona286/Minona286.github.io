class TomCoreEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = 640;
    this.height = 960;

    this.quality = 'anim_hd'; // 'anim_hd' или 'anim_low'
    this.violenceEnabled = true;
    this.kidMode = false;

    this.frameCache = new Map();
    this.uiSprites = new Map();

    // Точный реестр всех 18 оригинальных секвенций из архива
    this.sequences = {
      'angry-tail':   { dir: 'angry-tail',   prefix: 'cat_angry',        count: 26, fps: 18, loop: false },
      'blink':        { dir: 'blink',        prefix: 'cat_blink',        count: 3,  fps: 15, loop: false },
      'cymbal':       { dir: 'cymbal',       prefix: 'cat_cymbal',       count: 13, fps: 18, loop: false },
      'drink':        { dir: 'drink',        prefix: 'cat_drink',        count: 81, fps: 18, loop: false },
      'eat':          { dir: 'eat',          prefix: 'cat_eat',          count: 40, fps: 18, loop: false },
      'fart':         { dir: 'fart',         prefix: 'cat_fart',         count: 28, fps: 18, loop: false },
      'foot-left':    { dir: 'foot-left',    prefix: 'cat_foot_left',    count: 30, fps: 18, loop: false },
      'foot-right':   { dir: 'foot-right',   prefix: 'cat_foot_right',   count: 30, fps: 18, loop: false },
      'happy':        { dir: 'happy',        prefix: 'cat_happy',        count: 29, fps: 18, loop: false },
      'happy-simple': { dir: 'happy-simple', prefix: 'cat_happy_simple', count: 25, fps: 18, loop: false },
      'knockout':     { dir: 'knockout',     prefix: 'cat_knockout',     count: 81, fps: 18, loop: false },
      'listen':       { dir: 'listen',       prefix: 'cat_listen',       count: 12, fps: 14, loop: true  },
      'pie':          { dir: 'pie',          prefix: 'pie',              count: 23, fps: 18, loop: false },
      'scratch':      { dir: 'scratch',      prefix: 'cat_scratch',      count: 56, fps: 18, loop: false },
      'sneeze':       { dir: 'sneeze',       prefix: 'cat_sneeze',       count: 14, fps: 18, loop: false },
      'stomach':      { dir: 'stomach',      prefix: 'cat_stomach',      count: 34, fps: 18, loop: false },
      'talk':         { dir: 'talk',         prefix: 'cat_talk',         count: 16, fps: 16, loop: true  },
      'yawn':         { dir: 'yawn',         prefix: 'cat_yawn',         count: 31, fps: 16, loop: false }
    };

    this.state = 'IDLE'; // IDLE, LISTEN, TALK, ACTION
    this.currentAnim = 'blink';
    this.currentFrame = 0;
    this.lastFrameTime = 0;
    this.isPaused = false;

    // Счётчики комбо и таймеры
    this.headHitCount = 0;
    this.lastHeadHitTime = 0;
    this.bellyToggle = false;
    this.idleTimer = 0;
    this.nextIdleActionIn = 4000;

    // Эффекты поверх сцены (царапины, стакан молока)
    this.scratchMarks = [];
    this.showMilkGlass = false;
    this.milkGlassAlpha = 0;

    // Хитбоксы в координатах 640x960
    this.hitboxes = {
      head:      { x: 150, y: 120, w: 340, h: 290 },
      stomach:   { x: 205, y: 460, w: 230, h: 220 },
      footLeft:  { x: 180, y: 710, w: 135, h: 130 },
      footRight: { x: 325, y: 710, w: 135, h: 130 },
      tail:      { x: 425, y: 580, w: 130, h: 190 }
    };

    this.onStateChange = null;
  }

  pad4(num) {
    return String(num).padStart(4, '0');
  }

  getFrameUrl(animKey, index, qualityOverride = null) {
    const seq = this.sequences[animKey];
    const q = qualityOverride || this.quality;
    return `${q}/${seq.dir}/${seq.prefix}${this.pad4(index)}.jpg`;
  }

  async loadImageBitmap(url) {
    if (this.frameCache.has(url)) return this.frameCache.get(url);
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const blob = await res.blob();
      const bmp = await createImageBitmap(blob);
      this.frameCache.set(url, bmp);
      return bmp;
    } catch (e) {
      return null;
    }
  }

  async preloadUiOverlays() {
    const extras = ['ui/bigglass.png', 'ui/Glass.png'];
    await Promise.all(extras.map(async (path) => {
      const bmp = await this.loadImageBitmap(path);
      if (bmp) this.uiSprites.set(path, bmp);
    }));
  }

  // Этап 1: Мгновенная загрузка базовых анимаций для старта без фризов
  async preloadEssential(onProgress) {
    await this.preloadUiOverlays();
    const essentialKeys = ['blink', 'yawn', 'listen', 'talk'];
    let total = 0;
    essentialKeys.forEach(k => total += this.sequences[k].count);

    let done = 0;
    for (const key of essentialKeys) {
      const seq = this.sequences[key];
      const batch = [];
      for (let i = 0; i < seq.count; i++) {
        const url = this.getFrameUrl(key, i);
        batch.push(this.loadImageBitmap(url).then(() => {
          done++;
          if (onProgress) onProgress(done, total);
        }));
      }
      await Promise.all(batch);
    }
  }

  // Этап 2: Тихая фоновая подгрузка всех остальных 14 анимаций
  preloadBackground() {
    const allKeys = Object.keys(this.sequences);
    const queue = [];
    for (const key of allKeys) {
      const seq = this.sequences[key];
      for (let i = 0; i < seq.count; i++) {
        const url = this.getFrameUrl(key, i);
        if (!this.frameCache.has(url)) {
          queue.push(url);
        }
      }
    }

    let idx = 0;
    const step = () => {
      if (idx >= queue.length) return;
      const chunk = queue.slice(idx, idx + 6);
      idx += 6;
      Promise.all(chunk.map(u => this.loadImageBitmap(u))).then(() => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(step, { timeout: 500 });
        } else {
          setTimeout(step, 40);
        }
      });
    };
    step();
  }

  setQuality(isHd) {
    const target = isHd ? 'anim_hd' : 'anim_low';
    if (this.quality === target) return;
    this.quality = target;
    this.preloadBackground();
  }

  startLoop() {
    this.lastFrameTime = performance.now();
    this.idleTimer = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      if (this.isPaused) return;
      this.update(now);
      this.render();
    };
    requestAnimationFrame(tick);
  }

  update(now) {
    const seq = this.sequences[this.currentAnim];
    if (!seq) return;

    const frameInterval = 1000 / seq.fps;
    if (now - this.lastFrameTime >= frameInterval) {
      this.lastFrameTime = now;
      this.currentFrame++;

      // Триггеры привязанные к конкретным кадрам
      this.handleFrameTriggers(this.currentAnim, this.currentFrame);

      if (this.currentFrame >= seq.count) {
        if (seq.loop) {
          if (this.currentAnim === 'talk') {
            // Рандомный перебор кадров рта при разговоре как в оригинале
            this.currentFrame = Math.floor(Math.random() * seq.count);
          } else {
            this.currentFrame = 0;
          }
        } else {
          this.returnToIdle();
        }
      }
    }

    // Автоматические действия в режиме ожидания (моргание / зевок / чихание)
    if (this.state === 'IDLE' && this.currentAnim === 'blink' && this.currentFrame === 0) {
      if (now - this.idleTimer > this.nextIdleActionIn) {
        this.idleTimer = now;
        const r = Math.random();
        if (r < 0.65) {
          this.playIdleMicroAnim('blink');
          this.nextIdleActionIn = 2500 + Math.random() * 3500;
        } else if (r < 0.88) {
          this.playIdleMicroAnim('yawn');
          window.TomAudio.playRandomSfx(['p_yawn2_11a.wav', 'p_yawn3_11a.wav']);
          this.nextIdleActionIn = 7000 + Math.random() * 5000;
        } else {
          this.playIdleMicroAnim('sneeze');
          window.TomAudio.playSfx('p_sneeze.wav');
          this.nextIdleActionIn = 6000 + Math.random() * 5000;
        }
      }
    }

    // Плавное затухание следов от когтей на экране
    if (this.scratchMarks.length > 0) {
      this.scratchMarks = this.scratchMarks.filter(m => now - m.created < 5500);
    }
  }

  handleFrameTriggers(anim, frame) {
    if (anim === 'drink') {
      if (frame === 1) {
        this.showMilkGlass = true;
        this.milkGlassAlpha = 1;
        window.TomAudio.playSfx('pour_milk.wav');
      } else if (frame === 26) {
        window.TomAudio.playSfx('p_drink_milk.wav');
      } else if (frame === 62) {
        this.showMilkGlass = false;
      }
    } else if (anim === 'scratch') {
      if (frame === 18 || frame === 34) {
        this.addScratchMark(frame === 18 ? 0 : 1);
      }
    } else if (anim === 'knockout') {
      if (frame === 6) window.TomAudio.playSfx('fall.wav');
      if (frame === 20) window.TomAudio.playSfx('p_stars2s.wav');
    }
  }

  addScratchMark(side) {
    this.scratchMarks.push({
      side,
      created: performance.now()
    });
  }

  playIdleMicroAnim(animKey) {
    this.currentAnim = animKey;
    this.currentFrame = 0;
  }

  returnToIdle() {
    this.state = 'IDLE';
    this.currentAnim = 'blink';
    this.currentFrame = 0;
    this.showMilkGlass = false;
    this.idleTimer = performance.now();
    window.TomAudio.setListening(true);
    if (this.onStateChange) this.onStateChange('IDLE');
  }

  enterListenState() {
    if (this.state === 'ACTION') return;
    this.state = 'LISTEN';
    this.currentAnim = 'listen';
    this.currentFrame = 0;
    if (this.onStateChange) this.onStateChange('LISTEN');
  }

  enterTalkState() {
    this.state = 'TALK';
    this.currentAnim = 'talk';
    this.currentFrame = 0;
    if (this.onStateChange) this.onStateChange('TALK');
  }

  async triggerAction(actionKey, customSfx = null) {
    if (!this.sequences[actionKey]) return;

    // Подгружаем кадры, если действие нажали до окончания фоновой загрузки
    const seq = this.sequences[actionKey];
    const firstUrl = this.getFrameUrl(actionKey, 0);
    if (!this.frameCache.has(firstUrl)) {
      const promises = [];
      for (let i = 0; i < seq.count; i++) {
        promises.push(this.loadImageBitmap(this.getFrameUrl(actionKey, i)));
      }
      await Promise.all(promises);
    }

    window.TomAudio.setListening(false);
    window.TomAudio.stopAllSfx();

    this.state = 'ACTION';
    this.currentAnim = actionKey;
    this.currentFrame = 0;
    this.showMilkGlass = false;

    if (customSfx) {
      customSfx();
    } else {
      this.playDefaultActionSound(actionKey);
    }

    if (this.onStateChange) this.onStateChange('ACTION', actionKey);
  }

  playDefaultActionSound(actionKey) {
    switch (actionKey) {
      case 'cymbal':
        window.TomAudio.playSfx('cymbal.wav');
        break;
      case 'fart':
        window.TomAudio.playRandomSfx(['fart001_11025.wav', 'fart002_11025.wav', 'fart003_11025.wav']);
        break;
      case 'eat':
        window.TomAudio.playSfx('p_eat.wav');
        window.TomAudio.playSfx('p_meuu.wav', 1.45);
        break;
      case 'pie':
        window.TomAudio.playRandomSfx(['splat_01.wav', 'splat_05.wav'], 0.45);
        break;
      case 'scratch':
        window.TomAudio.playSfx('scratch_kratzen.wav', 0.4);
        break;
      case 'foot-left':
        window.TomAudio.playSfx('p_foot3.wav');
        break;
      case 'foot-right':
        window.TomAudio.playSfx('p_foot4.wav');
        break;
      case 'angry-tail':
        window.TomAudio.playSfx('angry.wav');
        break;
      case 'stomach':
        this.bellyToggle = !this.bellyToggle;
        window.TomAudio.playSfx(this.bellyToggle ? 'p_belly1.wav' : 'p_belly2.wav');
        break;
      case 'happy':
      case 'happy-simple':
        window.TomAudio.playSfx('purr.wav');
        break;
    }
  }

  handleTap(x, y) {
    if (this.isPaused) return;
    const now = performance.now();

    // Проверка попадания в хитбоксы (x, y в системе 640x960)
    if (this.inBox(x, y, this.hitboxes.head)) {
      if (!this.violenceEnabled || this.kidMode) {
        this.triggerAction('happy');
        return;
      }

      if (now - this.lastHeadHitTime < 2200) {
        this.headHitCount++;
      } else {
        this.headHitCount = 1;
      }
      this.lastHeadHitTime = now;

      if (this.headHitCount >= 3) {
        this.headHitCount = 0;
        this.triggerAction('knockout', () => {
          window.TomAudio.playRandomSfx(['slap1.wav', 'slap2.wav', 'slap3.wav']);
        });
      } else {
        // Удар по голове использует первые кадры knockout с резким отшатыванием
        this.triggerShortHeadSlap();
      }
      return;
    }

    if (this.inBox(x, y, this.hitboxes.stomach)) {
      if (!this.violenceEnabled || this.kidMode) {
        this.triggerAction('happy-simple');
      } else {
        this.triggerAction('stomach');
      }
      return;
    }

    if (this.inBox(x, y, this.hitboxes.footLeft)) {
      if (this.violenceEnabled && !this.kidMode) this.triggerAction('foot-left');
      return;
    }

    if (this.inBox(x, y, this.hitboxes.footRight)) {
      if (this.violenceEnabled && !this.kidMode) this.triggerAction('foot-right');
      return;
    }

    if (this.inBox(x, y, this.hitboxes.tail)) {
      if (this.violenceEnabled && !this.kidMode) this.triggerAction('angry-tail');
    }
  }

  async triggerShortHeadSlap() {
    window.TomAudio.setListening(false);
    window.TomAudio.stopAllSfx();
    this.state = 'ACTION';
    this.currentAnim = 'knockout';
    this.currentFrame = 0;

    window.TomAudio.playRandomSfx(['slap1.wav', 'slap2.wav', 'slap3.wav', 'slap4.wav', 'slap5.wav', 'slap6.wav']);
    window.TomAudio.playSfx('p_noo.wav', 0.12);

    // Обрываем knockout на 12-м кадре, чтобы получился резкий удар без падения
    setTimeout(() => {
      if (this.currentAnim === 'knockout' && this.currentFrame < 15) {
        this.returnToIdle();
      }
    }, 620);
  }

  handlePetting(x, y) {
    if (this.state === 'ACTION' && (this.currentAnim === 'happy' || this.currentAnim === 'happy-simple')) {
      return;
    }
    if (this.inBox(x, y, this.hitboxes.head)) {
      this.triggerAction('happy');
    } else if (this.inBox(x, y, this.hitboxes.stomach)) {
      this.triggerAction('happy-simple');
    }
  }

  inBox(x, y, box) {
    return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  }

  render() {
    const seq = this.sequences[this.currentAnim];
    if (!seq) return;

    const safeFrame = Math.min(this.currentFrame, seq.count - 1);
    const url = this.getFrameUrl(this.currentAnim, safeFrame);
    let bmp = this.frameCache.get(url);

    // Если HD кадр ещё не успел догрузиться в фоне — пробуем Low или первый кадр blink
    if (!bmp && this.quality === 'anim_hd') {
      bmp = this.frameCache.get(this.getFrameUrl(this.currentAnim, safeFrame, 'anim_low'));
    }
    if (!bmp) {
      bmp = this.frameCache.get(this.getFrameUrl('blink', 0));
    }

    if (bmp) {
      this.ctx.drawImage(bmp, 0, 0, this.width, this.height);
    }

    // Отрисовка стакана молока поверх Тома во время наливания
    if (this.showMilkGlass && this.uiSprites.has('ui/bigglass.png')) {
      const glass = this.uiSprites.get('ui/bigglass.png');
      this.ctx.save();
      this.ctx.globalAlpha = this.milkGlassAlpha;
      this.ctx.drawImage(glass, 145, 515, 130, 195);
      this.ctx.restore();
    }

    // Отрисовка следов царапин от когтей
    if (this.scratchMarks.length > 0) {
      const now = performance.now();
      this.ctx.save();
      for (const mark of this.scratchMarks) {
        const age = now - mark.created;
        const alpha = Math.max(0, 1 - age / 5500);
        this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
        this.ctx.lineWidth = 5;
        this.ctx.lineCap = 'round';

        const offsetX = mark.side === 0 ? 140 : 250;
        const offsetY = mark.side === 0 ? 230 : 320;
        for (let i = 0; i < 4; i++) {
          this.ctx.beginPath();
          this.ctx.moveTo(offsetX + i * 38, offsetY);
          this.ctx.quadraticCurveTo(
            offsetX + i * 38 - 18,
            offsetY + 140,
            offsetX + i * 38 - 42,
            offsetY + 290
          );
          this.ctx.stroke();
        }
      }
      this.ctx.restore();
    }
  }
}

window.TomCore = null;
