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

  // Логотип Rovio (белый экран + арка справа) и полный логотип Angry Birds (155773.png, 1067x473)
  function drawRovioBootLogo() {
    const c = document.getElementById('rovio-canvas');
    const tabC = document.getElementById('rovio-tab-canvas');
    const menuLogo = document.getElementById('menu-logo');
    if (!data.logoHD) return;

    if (c) {
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(data.logoHD, 0, 0, 415, 390, 80, 10, 360, 300);
    }
    if (tabC) {
      const tctx = tabC.getContext('2d');
      tctx.clearRect(0, 0, tabC.width, tabC.height);
      // Красная комета Rovio для правой нижней арки v1.0
      tctx.drawImage(data.logoHD, 55, 20, 300, 275, 10, 10, 100, 95);
    }
    if (menuLogo) {
      const mctx = menuLogo.getContext('2d');
      mctx.clearRect(0, 0, menuLogo.width, menuLogo.height);
      // Берём всю ширину заголовка (418..1067) с масштабированием, чтобы буква S не обрезалась!
      mctx.drawImage(data.logoHD, 418, 4, 649, 150, 15, 5, 610, 142);
    }
  }

  let menuAnimId = null;
  let menuActors = [];

  // Отрисовка аутентичного фона v1.0 (солнечные лучи, облака, огромное жёлтое солнце, зелёные холмы с замками и летающие птички)
  function startMainMenuLoop() {
    const frame = document.getElementById('v1-screen-frame');
    const canvas = document.getElementById('menu-bg-canvas');
    if (!canvas || !frame) return;

    const rect = frame.getBoundingClientRect();
    canvas.width = Math.max(480, Math.floor(rect.width));
    canvas.height = Math.max(320, Math.floor(rect.height));
    const ctx = canvas.getContext('2d');

    const types = ['red', 'blues', 'chuck', 'bomb', 'matilda', 'hal', 'terence'];
    const loadedSprites = [];
    types.forEach(t => {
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
      x: -60 - idx * 130,
      y: canvas.height * (0.45 + Math.random() * 0.25),
      vx: 2.2 + Math.random() * 1.4,
      vy: -5 - Math.random() * 4,
      rot: 0
    }));

    let scrollX = 0;
    function loop() {
      const w = canvas.width, h = canvas.height;
      scrollX += 0.65;
      ctx.clearRect(0, 0, w, h);

      // 1. Голубое небо v1.0 с солнечными лучами из центра
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
      skyGrad.addColorStop(0, '#1c86b5');
      skyGrad.addColorStop(1, '#7fd3e8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const sunX = w * 0.5;
      const sunY = h * 0.64;
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = 0; i < 12; i++) {
        const a1 = (i * Math.PI) / 6;
        const a2 = a1 + Math.PI / 12;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a1) * w, Math.sin(a1) * w);
        ctx.lineTo(Math.cos(a2) * w, Math.sin(a2) * w);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Белые облака по бокам (как в v1.0)
      ctx.fillStyle = '#ffffff';
      const drawCloudCluster = (cx, baseY, dir) => {
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(cx + dir * (i % 2) * 18, baseY - i * 48, 38 + (i % 3) * 8, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawCloudCluster(24, h * 0.62, 1);
      drawCloudCluster(w - 24, h * 0.62, -1);

      // 3. Большое золотое солнце по центру за кнопкой PLAY
      const sunR = Math.min(w, h) * 0.34;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR);
      sunGrad.addColorStop(0, '#fff75e');
      sunGrad.addColorStop(0.85, '#ffd000');
      sunGrad.addColorStop(1, '#ffb703');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, Math.PI, 0);
      ctx.fill();

      // 4. Дальний светло-зелёный холм с замками (движется в параллаксе)
      const drawHillWave = (offsetX, baseY, amp, color, castleColor) => {
        const period = w * 1.1;
        let start = -(offsetX % period);
        if (start > 0) start -= period;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 20; x += 15) {
          const y = baseY + Math.sin(((x - start) / period) * Math.PI * 2) * amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Силуэты башенок на холмах
        ctx.fillStyle = castleColor;
        for (let cx = start + period * 0.3; cx < w + period; cx += period * 0.55) {
          const cy = baseY + Math.sin(((cx - start) / period) * Math.PI * 2) * amp;
          ctx.fillRect(cx - 10, cy - 16, 20, 18);
          ctx.fillRect(cx - 4, cy - 26, 8, 12);
        }
      };

      drawHillWave(scrollX * 0.35, h * 0.65, 16, '#b7e46c', '#98cc52');
      drawHillWave(scrollX * 0.75, h * 0.73, 18, '#6ab04c', '#539438');
      drawHillWave(scrollX * 1.25, h * 0.83, 14, '#2d7a3e', '#215e2e');

      // 5. Птички в меню (прыгают и пролетают над холмами, как на 2 и 3 скриншотах v1.0)
      const floorY = h * 0.76;
      menuActors.forEach(a => {
        a.x += a.vx;
        a.vy += 0.32;
        a.y += a.vy;
        a.rot += 0.04;

        if (a.y >= floorY) {
          a.y = floorY;
          a.vy = -7.5 - Math.random() * 5.5;
        }
        if (a.x > w + 70) {
          a.x = -70;
          a.y = h * (0.35 + Math.random() * 0.35);
        }

        if (a.img.complete && a.img.naturalWidth > 0) {
          const scale = Math.min(w, h) / 760;
          const dw = a.img.naturalWidth * scale;
          const dh = a.img.naturalHeight * scale;
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(Math.sin(a.rot) * 0.2);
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

  // Пасхалка: Ред рядом с кнопками слева снизу (155736.png)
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
