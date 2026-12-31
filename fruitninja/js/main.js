// --- ГЛАВНЫЙ ИГРОВОЙ ЦИКЛ, СПЛЕШ-ЭКРАН И ОБРАБОТКА СВАЙПОВ ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT') {
    Menu.setupButtons(width, height);
  } else if (GameState.screen === 'GAMEOVER') {
    UI.setupGameOverButtons(width, height);
  }
});

UI.init();

// Поддержка мультитача (важно для дуэли Versus 1 на 1) и мыши
const activePointers = new Map();

function getPlayerForX(x) {
  if (GameState.mode === 'VERSUS' && GameState.screen === 'PLAYING') {
    return x < width / 2 ? 1 : 2;
  }
  return 1;
}

function handleSwipeSegment(x1, y1, x2, y2, player) {
  const sliceAngle = Math.atan2(y2 - y1, x2 - x1);

  if (GameState.screen === 'SPLASH') {
    GameState.screen = 'MENU';
    Menu.setupButtons(width, height);
    return;
  }

  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT') {
    Menu.checkSlice(x1, y1, x2, y2, sliceAngle, width, height);
    return;
  }

  if (GameState.screen === 'GAMEOVER') {
    UI.checkGameOverSlice(x1, y1, x2, y2, width, height);
    return;
  }

  if (GameState.screen === 'PLAYING') {
    for (const ent of Entities.list) {
      if (!ent.sliced && Menu.lineCircleIntersect(x1, y1, x2, y2, ent.x, ent.y, ent.radius + 6)) {
        Entities.sliceEntity(ent, sliceAngle, player, false);
      }
    }
  }
}

canvas.addEventListener('pointerdown', e => {
  if (UI.overlay && !UI.overlay.classList.contains('hidden')) return;

  if (GameState.screen === 'SPLASH') {
    GameState.screen = 'MENU';
    Menu.setupButtons(width, height);
    return;
  }

  const player = getPlayerForX(e.clientX);
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, player });
  Effects.bladeTrails[player] = [{ x: e.clientX, y: e.clientY, time: performance.now() }];
});

canvas.addEventListener('pointermove', e => {
  const prev = activePointers.get(e.pointerId);
  if (!prev) return;

  const nx = e.clientX;
  const ny = e.clientY;
  const player = GameState.mode === 'VERSUS' ? getPlayerForX(nx) : prev.player;

  Effects.addBladePoint(nx, ny, player);
  handleSwipeSegment(prev.x, prev.y, nx, ny, player);

  activePointers.set(e.pointerId, { x: nx, y: ny, player });
});

function releasePointer(e) {
  activePointers.delete(e.pointerId);
}

window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);

// --- ОТРИСОВКА ФОНА И СПЛЕШ-ЭКРАНА ---
function drawBackground() {
  const bg = textures.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    // 226564.png с TSR содержит верхнюю иконку и нижний деревянный фон додзе:
    // берем нижнюю половину текстуры как чистую деревянную доску
    const srcY = bg.naturalHeight > bg.naturalWidth ? Math.floor(bg.naturalHeight * 0.48) : 0;
    const srcH = bg.naturalHeight - srcY;
    const scale = Math.max(width / bg.naturalWidth, height / srcH);
    const drawW = bg.naturalWidth * scale;
    const drawH = srcH * scale;
    ctx.drawImage(
      bg,
      0, srcY, bg.naturalWidth, srcH,
      (width - drawW) / 2, (height - drawH) / 2, drawW, drawH
    );
  } else {
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(0, 0, width, height);
  }
}

function drawSplashScreen() {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const splash = textures.splash;
  if (splash && splash.complete && splash.naturalWidth > 0) {
    const scale = Math.min(width / splash.naturalWidth, height / splash.naturalHeight);
    const drawW = splash.naturalWidth * scale;
    const drawH = splash.naturalHeight * scale;
    const alpha = GameState.splashTimer < 0.4 ? Math.max(0, GameState.splashTimer / 0.4) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(splash, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
    ctx.restore();
  }
}

// --- ГЛАВНЫЙ ЦИКЛ ---
let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (GameState.screen === 'SPLASH') {
    GameState.splashTimer -= dt;
    drawSplashScreen();
    if (GameState.splashTimer <= 0) {
      GameState.screen = 'MENU';
      Menu.setupButtons(width, height);
    }
    requestAnimationFrame(loop);
    return;
  }

  ctx.save();
  if (Effects.shakeTime > 0) {
    ctx.translate((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
  }

  drawBackground();
  Effects.update(dt);
  Effects.drawBackgroundEffects(ctx);

  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT') {
    Menu.update(dt, width, height);
    Menu.draw(ctx, width, height);
    UI.drawCurrencyBar(ctx, width);
  } else if (GameState.screen === 'PLAYING') {
    Modes.update(dt, width, height);
    Entities.update(dt, width, height);
    Entities.draw(ctx);
    UI.drawHUD(ctx, width, height);
  } else if (GameState.screen === 'GAMEOVER') {
    Entities.update(dt, width, height);
    Entities.draw(ctx);
    UI.drawGameOver(ctx, width, height);
  }

  Effects.drawForegroundEffects(ctx, width, height);

  ctx.restore();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
