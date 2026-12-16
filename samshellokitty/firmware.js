// Прошивка Samsung GT-C3300i Champ Hello Kitty Edition (TouchWiz Lite 2.0)
export class C3300Firmware {
  constructor(hwState, onRedraw, drawKittyFn) {
    this.hw = hwState;
    this.onRedraw = onRedraw;
    this.drawKittyFn = drawKittyFn;

    this.mode = 'off'; // 'off' | 'boot1' | 'boot2' | 'boot3' | 'lock' | 'home' | 'menu'
    this.bootTimers = [];
    this.bootWaveProgress = 0;

    // Время и дата (сбрасываются на 01.01 Сб при потере питания без SIM)
    this.baseMinutes = 0;
    this.lastTick = Date.now();
    this.homePage = 0; // 0..4 (5 рабочих столов)
    this.menuPage = 0; // 0..2

    // Удержание замочка на экране блокировки
    this.lockHolding = false;
    this.lockProgress = 0;
    this.lockHoldStart = 0;

    setInterval(() => this.tick(), 200);
  }

  playBootMelody() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.16);
        osc.stop(ctx.currentTime + idx * 0.16 + 0.38);
      });
    } catch (e) {}
  }

  startBoot() {
    this.clearBootTimers();
    this.mode = 'boot1';
    this.bootWaveProgress = 0;
    this.onRedraw();

    // Этап 1 (0..2.2с): GT-C3300i -> Этап 2 (2.2..6.2с): Hello Kitty + звук
    this.bootTimers.push(setTimeout(() => {
      if (!this.hw.powerOn) return;
      this.mode = 'boot2';
      this.playBootMelody();
      this.onRedraw();
    }, 2200));

    // Этап 3 (6.2..9.5с): SAMSUNG mob!le
    this.bootTimers.push(setTimeout(() => {
      if (!this.hw.powerOn) return;
      this.mode = 'boot3';
      this.onRedraw();
    }, 6200));

    // Рабочий стол (после 9.5с)
    this.bootTimers.push(setTimeout(() => {
      if (!this.hw.powerOn) return;
      this.mode = 'home';
      this.onRedraw();
    }, 9500));
  }

  powerOff() {
    this.clearBootTimers();
    this.mode = 'off';
    this.lockHolding = false;
    this.lockProgress = 0;
    // Если нет SIM-карты, при выключении/вытаскивании батареи часы сбрасываются на 01.01 Сб
    if (!this.hw.simAttached) {
      this.baseMinutes = 0;
    }
    this.onRedraw();
  }

  toggleLockScreen() {
    if (this.mode === 'home' || this.mode === 'menu') {
      this.mode = 'lock';
      this.lockHolding = false;
      this.lockProgress = 0;
      this.onRedraw();
    } else if (this.mode === 'lock') {
      this.unlock();
    }
  }

  unlock() {
    this.lockHolding = false;
    this.lockProgress = 0;
    this.mode = 'home';
    this.onRedraw();
  }

  clearBootTimers() {
    this.bootTimers.forEach(t => clearTimeout(t));
    this.bootTimers = [];
  }

  tick() {
    if (!this.hw.powerOn || !this.hw.batteryAttached || !this.hw.screenAttached) {
      if (this.mode !== 'off') this.powerOff();
      return;
    }

    const now = Date.now();
    if (now - this.lastTick >= 60000) {
      this.baseMinutes += Math.floor((now - this.lastTick) / 60000);
      this.lastTick = now;
    }

    if (this.mode === 'boot2' && this.bootWaveProgress < 1) {
      this.bootWaveProgress = Math.min(1, this.bootWaveProgress + 0.18);
      this.onRedraw();
    }

    if (this.mode === 'lock' && this.lockHolding) {
      this.lockProgress = Math.min(1, (now - this.lockHoldStart) / 950);
      if (this.lockProgress >= 1) {
        this.unlock();
      } else {
        this.onRedraw();
      }
    }
  }

  getTimeStrings() {
    if (this.hw.simAttached) {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
      const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
      return {
        hh, mm,
        dotDate: `${dd}.${mo}`,
        shortDate: `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`,
        dayName: days[d.getDay()]
      };
    } else {
      const total = this.baseMinutes % 1440;
      const hh = String(Math.floor(total / 60)).padStart(2, '0');
      const mm = String(total % 60).padStart(2, '0');
      return { hh, mm, dotDate: '01.01', shortDate: 'Сб 1 Янв', dayName: 'Сб' };
    }
  }
    render(ctx, w, h) {
    if (this.mode === 'off' || !this.hw.powerOn || !this.hw.batteryAttached) {
      ctx.fillStyle = '#0c0d10';
      ctx.fillRect(0, 0, w, h);
      return;
    }

    // Этап 1: GT-C3300i / SAMSUNG
    if (this.mode === 'boot1') {
      ctx.fillStyle = '#08090c';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('GT-C3300i', w / 2, h * 0.48);
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SAMSUNG', w / 2, h - 42);
      ctx.textAlign = 'left';
      return;
    }

    // Этап 2: Hello Kitty + Sanrio License
    if (this.mode === 'boot2') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      if (this.bootWaveProgress < 1) {
        const g = ctx.createRadialGradient(w * 0.8, h * 0.2, 10, w * 0.5, h * 0.5, w * (1.2 - this.bootWaveProgress));
        g.addColorStop(0, '#ff85c0');
        g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      this.drawKittyFn(ctx, w / 2, h * 0.36, 1.85);

      ctx.fillStyle = '#5a5256';
      ctx.textAlign = 'center';
      ctx.font = 'italic bold 42px Georgia, serif';
      ctx.fillText('Hello Kitty', w / 2, h * 0.56);

      ctx.fillStyle = '#222222';
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.fillText('Sanrio', w / 2, h * 0.65);
      ctx.font = '13px sans-serif';
      ctx.fillText('License', w / 2, h * 0.68);
      ctx.font = '9px sans-serif';
      ctx.fillStyle = '#666666';
      ctx.fillText('© 1976, 2010 SANRIO CO., LTD.', w / 2, h * 0.72);
      ctx.textAlign = 'left';
      return;
    }

    // Этап 3: SAMSUNG mob!le
    if (this.mode === 'boot3') {
      ctx.fillStyle = '#08090c';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('SAMSUNG mob!le', w / 2, h * 0.48);
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#d0d0d0';
      ctx.fillText('https://samsungmobile.com', w / 2, h - 38);
      ctx.textAlign = 'left';
      return;
    }

    // Фирменные обои GT-C3300i (голубое небо + жёлто-зелёное поле)
    this.drawWallpaper(ctx, w, h);

    if (this.mode === 'lock') {
      this.drawLockScreen(ctx, w, h);
    } else if (this.mode === 'home') {
      this.drawHomeScreen(ctx, w, h);
    } else if (this.mode === 'menu') {
      this.drawMenuScreen(ctx, w, h);
    }
  }

  drawWallpaper(ctx, w, h) {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    sky.addColorStop(0, '#0072c6');
    sky.addColorStop(0.55, '#6ec6ff');
    sky.addColorStop(1, '#e8f7ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.56);

    const field = ctx.createLinearGradient(0, h * 0.54, 0, h);
    field.addColorStop(0, '#f5d428');
    field.addColorStop(0.28, '#95c926');
    field.addColorStop(1, '#3b7a17');
    ctx.fillStyle = field;
    ctx.fillRect(0, h * 0.54, w, h * 0.46);
  }

  drawStatusBar(ctx, w) {
    const t = this.getTimeStrings();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(0, 0, w, 34);

    // Иконка сети (перечёркнутая без SIM или 5 палочек с SIM)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, 10); ctx.lineTo(28, 10); ctx.lineTo(21, 18); ctx.closePath();
    ctx.moveTo(21, 18); ctx.lineTo(21, 27);
    ctx.stroke();

    if (!this.hw.simAttached) {
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, 26); ctx.lineTo(32, 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(30 + i * 5, 24 - i * 4, 3, 4 + i * 4);
      }
    }

    // Синий значок батареи + время справа
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(w - 112, 11, 26, 14);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(w - 112, 11, 26, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w - 86, 14, 3, 8);

    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`${t.hh}:${t.mm}`, w - 74, 25);
  }

  drawLockScreen(ctx, w, h) {
    const t = this.getTimeStrings();

    // Верхняя тёмная полупрозрачная плашка с датой 01.01 Сб и часами 00:25
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(0, 52, w, 130);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(t.dotDate, 24, 98);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(t.dayName, 24, 128);

    // Крупные часы с двумя кружочками-двоеточием
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText(t.hh, 195, 134);
    ctx.fillText(t.mm, 292, 134);

    [104, 124].forEach(cy => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(276, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Нижняя панель разблокировки с жёлтым замочком
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(0, h - 140, w, 140);

    const bx = 26, by = h - 114, bs = 84;
    ctx.fillStyle = '#e5b822';
    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bs, bs, 12);
    ctx.fill();
    ctx.stroke();

    // Прогресс удержания
    if (this.lockProgress > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(bx, by + bs * (1 - this.lockProgress), bs, bs * this.lockProgress);
    }

    // Дужка и корпус замочка
    ctx.strokeStyle = '#4a3500';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bx + bs / 2, by + 34, 12, Math.PI, 0);
    ctx.stroke();
    ctx.strokeRect(bx + 24, by + 34, 36, 28);

    // Текст подсказки справа от замка
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Нажмите и удерживайте', 126, h - 88);
    ctx.fillText('значок или боковую', 126, h - 64);
    ctx.fillText('клавишу блокировки', 126, h - 40);
  }

  drawHomeScreen(ctx, w, h) {
    const t = this.getTimeStrings();
    this.drawStatusBar(ctx, w);

    // Верхняя панель страниц рабочих столов (шестерёнка + 1 • • • •)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.roundRect(14, 46, w - 28, 36, 10);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('⚙', 26, 70);

    for (let i = 0; i < 5; i++) {
      const cx = w / 2 - 48 + i * 24;
      if (i === this.homePage) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, 64, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1b5e91';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), cx, 69);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(cx, 64, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Полупрозрачный виджет часов по центру (00:17 / Сб 1 Янв)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(42, 185, w - 84, 155, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText(`${t.hh}:${t.mm}`, w / 2, 268);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(t.shortDate, w / 2, 314);
    ctx.textAlign = 'left';

    // Нижний док: Набор / Контакты / Меню
    const labels = ['Набор', 'Контакты', 'Меню'];
    const icons = ['📞', '👤', '▦'];
    labels.forEach((lbl, idx) => {
      const bw = 136, bh = 88;
      const bx = 18 + idx * 154;
      const by = h - 104;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '32px sans-serif';
      ctx.fillText(icons[idx], bx + bw / 2, by + 44);
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(lbl, bx + bw / 2, by + 74);
    });
    ctx.textAlign = 'left';
  }

  drawMenuScreen(ctx, w, h) {
    this.drawStatusBar(ctx, w);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 34, w, h - 34);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Меню GT-C3300i', w / 2, 85);
    ctx.font = '18px sans-serif';
    ctx.fillText('Ждём фото иконок меню с телефона :)', w / 2, h / 2);
    ctx.textAlign = 'left';
  }

  onPointerDown(nx, ny) {
    const x = nx * 480;
    const y = ny * 800;

    if (this.mode === 'lock') {
      if (x >= 20 && x <= 120 && y >= 650 && y <= 780) {
        this.lockHolding = true;
        this.lockHoldStart = Date.now();
        this.onRedraw();
        return true;
      }
    } else if (this.mode === 'home') {
      if (y >= 40 && y <= 90) {
        this.homePage = (this.homePage + 1) % 5;
        this.onRedraw();
        return true;
      }
      if (y >= 690 && y <= 790) {
        if (x > 320) {
          this.mode = 'menu';
          this.onRedraw();
          return true;
        }
      }
    }
    return false;
  }

  onPointerUp() {
    if (this.lockHolding) {
      this.lockHolding = false;
      this.lockProgress = 0;
      this.onRedraw();
    }
  }
  }
                   
