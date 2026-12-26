const SpriteLoader = (() => {
  const data = {
    birds: {},
    pigs: {},
    hatchery: {},
    blocks: {},
    bg: null,
    redGlobe: null,
    ready: false
  };

  const BIRD_ROWS = ['red', 'blues', 'chuck', 'bomb', 'matilda', 'hal', 'terence', 'eagle'];
  const PIG_ROWS = ['red_pig', 'blue_pig', 'yellow_pig', 'bomb_pig', 'egg_pig', 'green_pig', 'big_pig', 'puffer_pig', 'pink_pig'];
  const HATCHERY_ROWS = ['reporter', 'missy_goldcrest', 'lady_grant', 'headshot', 'senor_redshark'];

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function prepareSheet(img, cropLeft = 115, cropTop = 45) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const px = imgData.data;

    for (let y = 0; y < c.height; y++) {
      let darkPixels = 0;
      for (let x = cropLeft; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (px[i + 3] > 200 && px[i] < 30 && px[i + 1] < 30 && px[i + 2] < 30) darkPixels++;
      }
      const isDivider = darkPixels > (c.width - cropLeft) * 0.65;

      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
        if (x < cropLeft || y < cropTop || isDivider) {
          px[i + 3] = 0;
          continue;
        }
        if (a > 150 && r > 100 && r < 165 && g < 35 && b > 100 && b < 165) {
          px[i + 3] = 0;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return c;
  }

  function sliceSheet(cleanCanvas, rowNames) {
    const ctx = cleanCanvas.getContext('2d');
    const { width, height } = cleanCanvas;
    const px = ctx.getImageData(0, 0, width, height).data;

    const rowHasPixel = new Array(height).fill(false);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (px[(y * width + x) * 4 + 3] > 20) { rowHasPixel[y] = true; break; }
      }
    }

    const bands = [];
    let inBand = false, startY = 0;
    for (let y = 0; y < height; y++) {
      if (rowHasPixel[y] && !inBand) { inBand = true; startY = y; }
      else if (!rowHasPixel[y] && inBand) {
        if (y - startY > 24) bands.push({ y1: startY, y2: y });
        inBand = false;
      }
    }

    const result = {};
    bands.forEach((band, idx) => {
      const name = rowNames[idx] || `item_${idx}`;
      result[name] = [];

      const colHasPixel = new Array(width).fill(false);
      for (let x = 0; x < width; x++) {
        for (let y = band.y1; y < band.y2; y++) {
          if (px[(y * width + x) * 4 + 3] > 20) { colHasPixel[x] = true; break; }
        }
      }

      let inCol = false, startX = 0;
      for (let x = 0; x < width; x++) {
        if (colHasPixel[x] && !inCol) { inCol = true; startX = x; }
        else if (!colHasPixel[x] && inCol) {
          if (x - startX > 16) {
            const frame = document.createElement('canvas');
            frame.width = x - startX;
            frame.height = band.y2 - band.y1;
            frame.getContext('2d').drawImage(
              cleanCanvas, startX, band.y1, frame.width, frame.height, 0, 0, frame.width, frame.height
            );
            result[name].push(frame.toDataURL());
          }
          inCol = false;
        }
      }
    });
    return result;
  }

  function sliceBlocks(img) {
    const grab = (x, y, w, h) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
      return c.toDataURL();
    };
    return {
      woodPlank: grab(285, 628, 205, 22),
      woodSquare: grab(705, 10, 82, 82),
      glassPlank: grab(516, 628, 205, 22),
      glassSquare: grab(892, 200, 84, 84),
      stonePlank: grab(285, 672, 205, 22),
      stoneSquare: grab(2, 434, 84, 84),
      tnt: grab(476, 366, 68, 68),
      boulder: grab(175, 366, 72, 72),
      goldenEgg: grab(640, 8, 56, 76)
    };
  }

  // Пасхалка: Ред у глобуса с телефоном и меняющимися бровями (155736.png, 290x300)
  let easterEggTimer = null;
  function rollRedGlobeEasterEgg() {
    const box = document.getElementById('red-globe-easter-egg');
    const c = document.getElementById('red-globe-canvas');
    if (!box || !c || !data.redGlobe) return;

    clearInterval(easterEggTimer);
    // С шансом 65% Ред появляется в меню
    if (Math.random() > 0.65) {
      box.style.display = 'none';
      return;
    }

    box.style.display = 'block';
    const ctx = c.getContext('2d');
    const img = data.redGlobe;
    let tick = 0;
    let showNoSign = false;

    box.onclick = () => {
      showNoSign = !showNoSign;
      SoundManager.play('pigOink', 0.8);
    };

    easterEggTimer = setInterval(() => {
      tick++;
      ctx.clearRect(0, 0, c.width, c.height);
      const bob = Math.sin(tick * 0.3) * 3;

      // 1. Глобус (0, 62, 132, 134)
      ctx.drawImage(img, 0, 62, 132, 134, 10, 65, 105, 105);
      // 2. Тело Реда без бровей (142, 32, 144, 132)
      ctx.drawImage(img, 142, 32, 144, 132, 92, 52 + bob, 115, 106);

      // 3. Смена бровей (каждые 6 тиков меняет выражение лица)
      if (Math.floor(tick / 6) % 2 === 0) {
        // Нахмуренные брови (64, 215, 86, 30)
        ctx.drawImage(img, 64, 215, 86, 30, 125, 82 + bob, 56, 20);
      } else {
        // Удивлённые приподнятые брови (64, 250, 86, 32)
        ctx.drawImage(img, 64, 250, 86, 32, 125, 76 + bob, 56, 22);
      }

      // 4. Телефон в лапках/крыле (4, 216, 56, 80)
      ctx.save();
      ctx.translate(105, 128 - bob);
      ctx.rotate(Math.sin(tick * 0.25) * 0.08);
      ctx.drawImage(img, 4, 216, 56, 80, -20, -28, 42, 60);
      ctx.restore();

      // 5. Знак запрета при клике (156, 198, 96, 96)
      if (showNoSign) {
        ctx.drawImage(img, 156, 198, 96, 96, 82, 98, 46, 46);
      }
    }, 180);
  }

  async function init() {
    if (data.ready) return;
    const [birdsImg, pigsImg, hatchImg, blocksImg, bgImg, globeImg] = await Promise.all([
      loadImage(ASSETS.sheets.birds),
      loadImage(ASSETS.sheets.mattelPigs),
      loadImage(ASSETS.sheets.hatcheryBirds),
      loadImage(ASSETS.sheets.blocks),
      loadImage(ASSETS.sheets.bgPoached),
      loadImage(ASSETS.sheets.redGlobe)
    ]);

    if (birdsImg) data.birds = sliceSheet(prepareSheet(birdsImg, 115, 45), BIRD_ROWS);
    if (pigsImg) data.pigs = sliceSheet(prepareSheet(pigsImg, 135, 45), PIG_ROWS);
    if (hatchImg) data.hatchery = sliceSheet(prepareSheet(hatchImg, 10, 42), HATCHERY_ROWS);
    if (blocksImg) data.blocks = sliceBlocks(blocksImg);
    if (bgImg) data.bg = bgImg;
    if (globeImg) data.redGlobe = globeImg;

    data.ready = true;
  }

  return { init, data, rollRedGlobeEasterEgg };
})();
