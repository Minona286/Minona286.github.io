// ================= PNG SPRITE LOADER + AUTO BG REMOVAL =================
const Assets = {
  images: {},
  mxSheetClean: null,
  mxFrames: [],
  loaded: 0,
  total: 7,

  files: {
    luigi_idle: 'Luigi.png',
    luigi_walk1: 'Luigi - Walk1.png',
    luigi_walk2: 'Luigi - Walk2.png',
    luigi_walk3: 'Luigi - Walk3.png',
    luigi_jump: 'Luigi - Jump.png',
    luigi_dead: 'Luigi - Dead.png',
    mx_sheet: 'mx_run.png'
  },

  init() {
    for (const [key, src] of Object.entries(this.files)) {
      const img = new Image();
      img.onload = () => {
        this.loaded++;
        if (key === 'mx_sheet') {
          this.processMxSheet(img);
        }
      };
      img.onerror = () => {
        console.warn('Не найден файл спрайта:', src);
        this.loaded++;
      };
      img.src = encodeURI(src);
      this.images[key] = img;
    }
  },

  // Автоматическая очистка серого шахматного фона и нарезка кадров из mx_run.png
  processMxSheet(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);

    const imgData = octx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Определяем цвета шахматного фона по углам спрайт-листа
    const bgSamples = [
      [data[0], data[1], data[2]],
      [data[(w - 1) * 4], data[(w - 1) * 4 + 1], data[(w - 1) * 4 + 2]],
      [data[((h - 1) * w) * 4], data[((h - 1) * w) * 4 + 1], data[((h - 1) * w) * 4 + 2]]
    ];

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Проверяем совпадение с сэмплами фона или нейтральный серый шахматный фон (R≈G≈B в диапазоне 90..220)
      let isBg = false;
      for (const [br, bg, bb] of bgSamples) {
        if (Math.abs(r - br) < 14 && Math.abs(g - bg) < 14 && Math.abs(b - bb) < 14) {
          isBg = true;
          break;
        }
      }
      if (!isBg) {
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        // В палитре MX белые только зубы/глаза/перчатки (>235), а тело чёрное (<30)
        if (maxDiff <= 8 && r >= 85 && r <= 222) {
          isBg = true;
        }
      }

      if (isBg) {
        data[i + 3] = 0;
      }
    }

    octx.putImageData(imgData, 0, 0);
    this.mxSheetClean = off;

    // Нарезаем 2 ряда x 5 колонок по вашему листу mx_run.png
    const cols = 5;
    const rows = 2;
    const cw = Math.floor(w / cols);
    const ch = Math.floor(h / rows);

    this.mxFrames = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const sx = col * cw;
        const sy = row * ch;
        const sub = octx.getImageData(sx, sy, cw, ch).data;
        let minX = cw, minY = ch, maxX = 0, maxY = 0, hasPixels = false;

        for (let py = 0; py < ch; py++) {
          for (let px = 0; px < cw; px++) {
            const alpha = sub[(py * cw + px) * 4 + 3];
            if (alpha > 10) {
              hasPixels = true;
              if (px < minX) minX = px;
              if (px > maxX) maxX = px;
              if (py < minY) minY = py;
              if (py > maxY) maxY = py;
            }
          }
        }

        if (hasPixels) {
          this.mxFrames.push({
            sx: sx + minX,
            sy: sy + minY,
            sw: maxX - minX + 1,
            sh: maxY - minY + 1
          });
        }
      }
    }
  }
};

Assets.init();

// Запасные мини-спрайты только для второстепенных объектов (Гумба, 1-UP, Лукас в комнате)
const PAL = {
  '.': null,
  'G': '#189818', 'S': '#fca044', 'H': '#884400',
  'R': '#b81818', 'B': '#080808', 'W': '#fcfcfc',
  'Y': '#f8d820', 'K': '#383838', 'C': '#885828'
};

const MINI_SPRITES = {
  mario_small: [
    '.....RRRRRR.....',
    '....RRRRRRRRR...',
    '....HHHSSBS.....',
    '...HSHSSSBS.....',
    '...HSHHSSSSB....',
    '...HHSSSSBBBB...',
    '.....SSSSSSS....',
    '....RRBRRR......',
    '...RRRBRRBRRR...',
    '..RRRRBBBBBRRRR.',
    '..SSRRBYBYBRRSS.',
    '..SSSBBBBBBBSSS.',
    '..SSBBBBBBBBBSS.',
    '....BBB..BBB....',
    '...HHH....HHH...',
    '..HHHH....HHHH..'
  ],
  goomba: [
    '......CCCC......',
    '....CCCCCCCC....',
    '...CCCCCCCCCC...',
    '..CCCCCCCCCCCC..',
    '.CCCCBBCCBBCCCC.',
    '.CCCCBWCCWBCCCC.',
    '.CCCCBWCCWBCCCC.',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    '.CCCCCCCCCCCCCC.',
    '....SSSSSSSS....',
    '...SSSSSSSSSS...',
    '...SSSSSSSSSS...',
    '..BBBB....BBBB..',
    '.BBBBBB..BBBBBB.',
    '.BBBBBB..BBBBBB.'
  ],
  shroom_1up: [
    '.....GGGGGG.....',
    '...GGGGGGGGGG...',
    '..GGGGWWWWGGGG..',
    '.GGGGWWWWWWGGGG.',
    '.GGGGWWWWWWGGGG.',
    'GGGGGGWWWWGGGGGG',
    'GGGGGGGGGGGGGGGG',
    'WWGGGGGGGGGGGGWW',
    'WWWGGGGGGGGGGWWW',
    'WWWGGGGGGGGGGWWW',
    '.WWGGGGGGGGGGWW.',
    '....SSSSSSSS....',
    '...SSSBSSSBSS...',
    '...SSSBSSSBSS...',
    '....SSSSSSSS....',
    '.....SSSSSS.....'
  ],
  lucas_irl: [
    '....HHHHHHHH....',
    '...HHHHHHHHHH...',
    '...HHSSSSSSHH...',
    '...HSSBSBSBSH...',
    '...HSSSSSSSSH...',
    '....SSSSSSSS....',
    '...GGGGGGGGGG...',
    '..GGGGGGGGGGGG..',
    '..SSGGGGGGGGSS..',
    '..SSGGGGGGGGSS..',
    '...BBBBBBBBBB...',
    '...BBBBBBBBBB...',
    '...BBBB..BBBB...',
    '...BBBB..BBBB...',
    '..KKKK....KKKK..',
    '.KKKKK....KKKKK.'
  ]
};

// Универсальная функция отрисовки (использует реальные PNG для Луиджи и MX)
function drawSprite(ctx, name, x, y, scale = 1, flipX = false) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1. Луиджи из оригинальных PNG (Luigi.png, Luigi - Walk1..3.png, Jump, Dead)
  const luigiMap = {
    'luigi_idle': 'luigi_idle',
    'luigi_run1': 'luigi_walk1',
    'luigi_run2': 'luigi_walk2',
    'luigi_run3': 'luigi_walk3',
    'luigi_skid': 'luigi_walk3',
    'luigi_jump': 'luigi_jump',
    'luigi_dead': 'luigi_dead'
  };

  if (luigiMap[name]) {
    const img = Assets.images[luigiMap[name]];
    if (img && img.complete && img.naturalWidth > 0) {
      const dw = 16 * scale;
      const dh = 16 * scale;
      ctx.translate(Math.round(x), Math.round(y));
      if (flipX) {
        ctx.translate(dw, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, 0, 0, dw, dh);
      ctx.restore();
      return;
    }
  }

  // 2. MX из очищенного от фона mx_run.png
  if (name.startsWith('mx_') && Assets.mxSheetClean && Assets.mxFrames.length > 0) {
    let idx = 0;
    if (name === 'mx_idle_grab') idx = 0;
    else if (name === 'mx_idle') idx = Math.min(4, Assets.mxFrames.length - 1);
    else if (name === 'mx_run1') idx = Math.min(5, Assets.mxFrames.length - 1);
    else if (name === 'mx_run2') idx = Math.min(6, Assets.mxFrames.length - 1);
    else if (name === 'mx_run3') idx = Math.min(7, Assets.mxFrames.length - 1);

    const f = Assets.mxFrames[idx];
    const targetH = 24 * scale;
    const ratio = f.sw / f.sh;
    const targetW = Math.round(targetH * ratio);

    ctx.translate(Math.round(x), Math.round(y));
    if (flipX) {
      ctx.translate(targetW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(
      Assets.mxSheetClean,
      f.sx, f.sy, f.sw, f.sh,
      0, 0, targetW, targetH
    );
    ctx.restore();
    return;
  }

  // 3. Отрисовка мини-спрайтов (Гумба, 1-UP, Маленький Марио, Лукас)
  const data = MINI_SPRITES[name];
  if (data) {
    const h = data.length;
    const w = data[0].length;
    ctx.translate(Math.round(x), Math.round(y));
    if (flipX) {
      ctx.translate(w * scale, 0);
      ctx.scale(-1, 1);
    }
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        const col = PAL[data[r][c]];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(c * scale, r * scale, scale, scale);
        }
      }
    }
  }

  ctx.restore();
}
