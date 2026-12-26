const SpriteLoader = (() => {
  const data = {
    birds: {},
    pigs: {},
    hatchery: {},
    blocks: {},
    bg: null,
    logoHD: null,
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

  // Логотип Rovio и логотип Angry Birds (обрезано точно без жёлтой полоски HD справа)
  function drawRovioBootLogo() {
    const c = document.getElementById('rovio-canvas');
    const menuLogo = document.getElementById('menu-logo');
    if (!data.logoHD) return;

    if (c) {
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(data.logoHD, 0, 0, 415, 390, 80, 10, 360, 300);
    }
    if (menuLogo) {
      const mctx = menuLogo.getContext('2d');
      mctx.clearRect(0, 0, menuLogo.width, menuLogo.height);
      // Берём только надпись Angry Birds (x: 422..965, y: 8..150), без жёлтого хвоста справа
      mctx.drawImage(data.logoHD, 422, 8, 540, 142, 70, 10, 540, 142);
    }
  }

  // Плиточная отрисовка параллакс-слоя БЕЗ растягивания в "блин"
  function drawTiledLayer(ctx, img, sx, sy, sw, sh, dstY, scale, scrollX) {
    const dw = sw * scale;
    const dh = sh * scale;
    let startX = -(scrollX % dw);
    if (startX > 0) startX -= dw;
    for (let x = startX; x < ctx.canvas.width + dw; x += dw) {
      ctx.drawImage(img, sx, sy, sw, sh, Math.floor(x), dstY, Math.ceil(dw), Math.ceil(dh));
    }
  }

  let menuAnimId = null;
  let menuActors = [];

  function startMainMenuLoop() {
    const canvas = document.getElementById('menu-bg-canvas');
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');

    const types = ['red', 'blues', 'chuck', 'bomb', 'matilda', 'hal', 'terence'];
    const loadedSprites = [];
    types.forEach(t => {
      // Берём боевой спрайт (индекс 1 — летящая/бодрая птица, если есть, иначе 0)
      const frames = data.birds[t] || [];
      const url = frames[1] || frames[0];
      if (url) {
        const im = new Image();
        im.src = url;
        loadedSprites.push(im);
      }
    });

    menuActors = loadedSprites.map((img, idx) => ({
      img,
      x: -70 - idx * 140,
      y: canvas.height - 90,
      vx: 2.4 + Math.random() * 1.5,
      vy: -9 - Math.random() * 5,
      rot: 0
    }));

    let scrollX = 0;
    function loop() {
      const w = canvas.width, h = canvas.height;
      scrollX += 0.8;
      ctx.clearRect(0, 0, w, h);

      if (data.bg) {
        // 1. Небо (растягиваем только градиент неба)
        ctx.drawImage(data.bg, 10, 420, 420, 220, 0, 0, w, h);

        // 2. Дальний слой холмов (тайлинг с сохранением пропорций 1:1!)
        drawTiledLayer(ctx, data.bg, 0, 215, 880, 95, h - 185, 1.15, scrollX * 0.35);

        // 3. Ближний слой холмов с замками (тайлинг 1:1, без сплющивания!)
        drawTiledLayer(ctx, data.bg, 0, 138, 880, 72, h - 125, 1.15, scrollX * 0.95);

        // 4. Земля с травой внизу
        ctx.fillStyle = '#3b240e';
        ctx.fillRect(0, h - 46, w, 46);
        ctx.fillStyle = '#558b2f';
        ctx.fillRect(0, h - 52, w, 9);
      }

      // Прыгающие птички с сохранением пропорций их кадра (без сплющивания!)
      const floorY = h - 76;
      menuActors.forEach(a => {
        a.x += a.vx;
        a.vy += 0.45;
        a.y += a.vy;
        a.rot += 0.05;

        if (a.y >= floorY) {
          a.y = floorY;
          a.vy = -8.5 - Math.random() * 6.5;
        }
        if (a.x > w + 80) {
          a.x = -80;
        }

        if (a.img.complete && a.img.naturalWidth > 0) {
          const scale = 0.52;
          const dw = a.img.naturalWidth * scale;
          const dh = a.img.naturalHeight * scale;
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(Math.sin(a.rot) * 0.22);
          ctx.drawImage(a.img, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
        }
      });

      menuAnimId = requestAnimationFrame(loop);
    }

    cancelAnimationFrame(menuAnimId);
    loop();
  }

  function stopMainMenuLoop() {
    cancelAnimationFrame(menuAnimId);
  }

  // Пасхалка: Ред рядом с настройками (155736.png)
  let easterEggTimer = null;
  function rollRedGlobeEasterEgg() {
    const box = document.getElementById('red-globe-easter-egg');
    const c = document.getElementById('red-globe-canvas');
    if (!box || !c || !data.redGlobe) return;

    clearInterval(easterEggTimer);
    if (Math.random() > 0.75) {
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
      if (window.SoundManager) SoundManager.play('pigOink', 0.8);
    };

    easterEggTimer = setInterval(() => {
      tick++;
      ctx.clearRect(0, 0, c.width, c.height);
      const bob = Math.sin(tick * 0.3) * 2.5;

      ctx.drawImage(img, 0, 62, 132, 134, 4, 42, 72, 72);
      ctx.drawImage(img, 142, 32, 144, 132, 58, 34 + bob, 80, 74);

      if (Math.floor(tick / 6) % 2 === 0) {
        ctx.drawImage(img, 64, 215, 86, 30, 82, 55 + bob, 38, 14);
      } else {
        ctx.drawImage(img, 64, 250, 86, 32, 82, 50 + bob, 38, 15);
      }

      ctx.save();
      ctx.translate(68, 86 - bob);
      ctx.rotate(Math.sin(tick * 0.25) * 0.08);
      ctx.drawImage(img, 4, 216, 56, 80, -14, -20, 28, 40);
      ctx.restore();

      if (showNoSign) {
        ctx.drawImage(img, 156, 198, 96, 96, 52, 64, 34, 34);
      }
    }, 180);
  }

  async function init() {
    if (data.ready) return;
    const [birdsImg, pigsImg, hatchImg, blocksImg, bgImg, globeImg, logoImg] = await Promise.all([
      loadImage(ASSETS.sheets.birds),
      loadImage(ASSETS.sheets.mattelPigs),
      loadImage(ASSETS.sheets.hatcheryBirds),
      loadImage(ASSETS.sheets.blocks),
      loadImage(ASSETS.sheets.bgPoached),
      loadImage(ASSETS.sheets.redGlobe),
      loadImage(ASSETS.splashes.logoHD)
    ]);

    if (birdsImg) data.birds = sliceSheet(prepareSheet(birdsImg, 115, 45), BIRD_ROWS);
    if (pigsImg) data.pigs = sliceSheet(prepareSheet(pigsImg, 135, 45), PIG_ROWS);
    if (hatchImg) data.hatchery = sliceSheet(prepareSheet(hatchImg, 10, 42), HATCHERY_ROWS);
    if (blocksImg) data.blocks = sliceBlocks(blocksImg);
    if (bgImg) data.bg = bgImg;
    if (globeImg) data.redGlobe = globeImg;
    if (logoImg) data.logoHD = logoImg;

    data.ready = true;
  }

  return { init, data, drawRovioBootLogo, startMainMenuLoop, stopMainMenuLoop, rollRedGlobeEasterEgg };
})();
