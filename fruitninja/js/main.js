// --- ГЛАВНЫЙ ЦИКЛ ИГРЫ И ОБРАБОТКА ВВОДА (ПОДДЕРЖКА МУЛЬТИТАЧ ДЛЯ VERSUS) ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT' || GameState.screen === 'DOJO') {
    Menu.setupButtons(width, height);
  }
});

let splashTimer = 2.0;
const activePointers = new Map();

function lineCircleIntersect(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(cx - x1, cy - y1) <= r;
  let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(cx - (x1 + t * dx), cy - (y1 + t * dy)) <= r;
}

function handlePointerStart(id, x, y) {
  if (GameState.screen === 'SPLASH') {
    GameState.screen = 'MENU';
    Menu.setupButtons(width, height);
    return;
  }

  let player = 1;
  if (GameState.screen === 'PLAYING' && GameState.mode === 'VERSUS') {
    player = x < width / 2 ? 1 : 2;
  }

  activePointers.set(id, { lastX: x, lastY: y, player });
  Effects.addBladePoint(id, x, y, player);

  // Мгновенное срабатывание по тапу в меню (работает и тап, и свайп)
  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT' || GameState.screen === 'DOJO') {
    Menu.checkSlice(x - 1, y - 1, x + 1, y + 1, 0, width, height);
  } else if (GameState.screen === 'GAMEOVER') {
    UI.checkGameOverSlice(x - 1, y - 1, x + 1, y + 1, width, height);
  }
}

function handlePointerMove(id, x, y) {
  const ptr = activePointers.get(id);
  if (!ptr) return;

  const x1 = ptr.lastX;
  const y1 = ptr.lastY;
  const x2 = x;
  const y2 = y;

  ptr.lastX = x2;
  ptr.lastY = y2;

  Effects.addBladePoint(id, x2, y2, ptr.player);

  if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
  const sliceAngle = Math.atan2(y2 - y1, x2 - x1);

  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT' || GameState.screen === 'DOJO') {
    Menu.checkSlice(x1, y1, x2, y2, sliceAngle, width, height);
  } else if (GameState.screen === 'GAMEOVER') {
    UI.checkGameOverSlice(x1, y1, x2, y2, width, height);
  } else if (GameState.screen === 'PLAYING') {
    for (const ent of Entities.list) {
      if (!ent.sliced && lineCircleIntersect(x1, y1, x2, y2, ent.x, ent.y, ent.radius + 8)) {
        const activePlayer = GameState.mode === 'VERSUS' ? (ent.x < width / 2 ? 1 : 2) : 1;
        Entities.sliceEntity(ent, sliceAngle, activePlayer);
      }
    }
  }
}

function handlePointerEnd(id) {
  activePointers.delete(id);
}

canvas.addEventListener('pointerdown', e => {
  handlePointerStart(e.pointerId, e.clientX, e.clientY);
});

canvas.addEventListener('pointermove', e => {
  if (!activePointers.has(e.pointerId)) return;
  handlePointerMove(e.pointerId, e.clientX, e.clientY);
});

window.addEventListener('pointerup', e => {
  handlePointerEnd(e.pointerId);
});

window.addEventListener('pointercancel', e => {
  handlePointerEnd(e.pointerId);
});

// --- ОТРИСОВКА ФОНА (ОБРЕЗКА НИЖНЕЙ ЧАСТИ 226564.png) ---
function drawBackground() {
  const bg = textures.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const srcX = 0;
    const srcY = Math.floor(bg.naturalHeight * 0.42);
    const srcW = bg.naturalWidth;
    const srcH = bg.naturalHeight - srcY;

    const scale = Math.max(width / srcW, height / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    ctx.drawImage(bg, srcX, srcY, srcW, srcH, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
  } else {
    ctx.fillStyle = '#2b1810';
    ctx.fillRect(0, 0, width, height);
  }
}

// --- ОТРИСОВКА СПЛЕШ-ЭКРАНА HALFBRICK ---
function drawSplash(dt) {
  splashTimer -= dt;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const sp = textures.splash;
  if (sp && sp.complete && sp.naturalWidth > 0) {
    const scale = Math.min(width / sp.naturalWidth, height / sp.naturalHeight);
    const drawW = sp.naturalWidth * scale;
    const drawH = sp.naturalHeight * scale;
    ctx.drawImage(sp, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
  }

  if (splashTimer <= 0) {
    GameState.screen = 'MENU';
    Menu.setupButtons(width, height);
  }
}

// --- ГЛАВНЫЙ ЦИКЛ ---
let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  ctx.save();

  if (GameState.screen === 'SPLASH') {
    drawSplash(dt);
    ctx.restore();
    requestAnimationFrame(loop);
    return;
  }

  if (Effects.shakeTime > 0) {
    Effects.shakeTime -= dt;
    ctx.translate((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
  }

  drawBackground();
  Effects.updateAndDrawStains(ctx, dt);

  if (GameState.screen === 'MENU' || GameState.screen === 'MODE_SELECT' || GameState.screen === 'DOJO') {
    Menu.update(dt, width, height);
    Menu.draw(ctx, width, height);
    UI.drawTopCurrencies(ctx, width);
  } else if (GameState.screen === 'PLAYING') {
    Modes.update(dt, width, height);
    Entities.update(dt, width, height);
    Entities.draw(ctx);
    UI.drawPlayingHUD(ctx, width, height);
  } else if (GameState.screen === 'GAMEOVER') {
    Entities.update(dt, width, height);
    Entities.draw(ctx);
    UI.drawGameOver(ctx, width, height);
  }

  Effects.updateAndDrawForeground(ctx, dt, now, width, height);

  ctx.restore();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
