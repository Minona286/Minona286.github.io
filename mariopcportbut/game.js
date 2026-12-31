// ================= GAME LOGIC (3 ACTS + 1-1 FROM VIDEO) =================
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  if (typeof AudioSys !== 'undefined') AudioSys.init();
  if (!keys[e.code]) justPressed[e.code] = true;
  keys[e.code] = true;
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

document.querySelectorAll('.btn').forEach(btn => {
  const code = btn.dataset.key;
  const press = e => {
    e.preventDefault();
    if (typeof AudioSys !== 'undefined') AudioSys.init();
    if (!keys[code]) justPressed[code] = true;
    keys[code] = true;
    btn.classList.add('pressed');
  };
  const release = e => {
    e.preventDefault();
    keys[code] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('touchstart', press, { passive: false });
  btn.addEventListener('touchend', release, { passive: false });
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
});

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = 'TITLE'; // TITLE, ACT1, CUTSCENE_OVERFLOW, ACT2, ACT3, END
let frame = 0;
let shake = 0;
let msgTimer = 0;
let msgText = '';

// Уровень 1-1 максимально близок к вашему видео:
// 4 трубы, кирпичные платформы, лестницы, флагшток и MX спокойно ждёт у замка
const act1 = {
  lives: 125,
  coins: 0,
  camX: 0,
  luigi: { x: 40, y: 176, vx: 0, vy: 0, grounded: false, flip: false },
  mx: { x: 965, y: 144, active: true, state: 'WAIT_CASTLE', flip: true },
  pipes: [
    { x: 192, h: 32 },
    { x: 288, h: 48 },
    { x: 384, h: 64 },
    { x: 480, h: 64, isFourth: true }
  ],
  blocks: [
    // Начальная линия блоков (как в 1-1)
    { x: 112, y: 128, type: 'brick' },
    { x: 128, y: 128, type: 'qblock', used: false },
    { x: 144, y: 128, type: 'brick' },
    // Скрытый блок 1-UP возле 4-й трубы (можно бить много раз для переполнения 128)
    { x: 448, y: 128, type: 'hidden_1up', hitCount: 0 },
    // Высокие кирпичные платформы перед лестницами (как на видео)
    { x: 576, y: 128, type: 'brick' },
    { x: 592, y: 128, type: 'brick' },
    { x: 608, y: 128, type: 'brick' },
    { x: 640, y: 80, type: 'brick' },
    { x: 656, y: 80, type: 'brick' },
    { x: 672, y: 80, type: 'brick' },
    { x: 688, y: 80, type: 'brick' },
    { x: 704, y: 80, type: 'brick' }
  ],
  stairs: [
    // Две пирамиды-лестницы перед флагштоком (как в 1-1 и на видео)
    { x: 752, steps: 4, dir: 1 },
    { x: 832, steps: 4, dir: -1 },
    { x: 912, steps: 4, dir: 1 }
  ],
  flagX: 984,
  castleX: 1024,
  goombas: [
    { x: 165, y: 176, vx: -0.45, alive: true },
    { x: 335, y: 176, vx: -0.45, alive: true }
  ],
  shrooms: [],
  glitchMode: false,
  readyToDie: false
};

const act2 = {
  x: 36,
  y: 168,
  climbProgress: 0,
  whistleCooldown: 0,
  flip: false
};

const act3 = {
  lucasX: 40,
  marioX: 20,
  marioY: 112,
  marioVy: 0,
  mxDeaths: 0,
  tvSmashed: false,
  smashTimer: 0
};

function showBanner(txt, time = 130) {
  msgText = txt;
  msgTimer = time;
}

function resetAct1() {
  act1.lives = 125;
  act1.coins = 0;
  act1.camX = 0;
  act1.luigi = { x: 40, y: 176, vx: 0, vy: 0, grounded: false, flip: false };
  // MX не гонится сразу — спокойно стоит у замка в конце 1-1, как на вашем видео
  act1.mx = { x: 1002, y: 144, active: true, state: 'WAIT_CASTLE', flip: true };
  act1.blocks.forEach(b => {
    b.used = false;
    b.hitCount = 0;
  });
  act1.goombas = [
    { x: 165, y: 176, vx: -0.45, alive: true },
    { x: 335, y: 176, vx: -0.45, alive: true }
  ];
  act1.shrooms = [];
  act1.glitchMode = false;
  act1.readyToDie = false;
  showBanner('НАЙДИ 1-UP У 4-Й ТРУБЫ (128 ЖИЗНЕЙ)', 150);
}

function getSolidRects() {
  const rects = [];
  act1.pipes.forEach(pipe => {
    rects.push({ x: pipe.x, y: 192 - pipe.h, w: 32, h: pipe.h });
  });
  act1.blocks.forEach(b => {
    if (b.type === 'hidden_1up' && b.hitCount === 0) return;
    rects.push({ x: b.x, y: b.y, w: 16, h: 16, ref: b });
  });
  act1.stairs.forEach(st => {
    for (let i = 0; i < st.steps; i++) {
      const colH = (st.dir === 1 ? (i + 1) : (st.steps - i)) * 16;
      rects.push({ x: st.x + i * 16, y: 192 - colH, w: 16, h: colH });
    }
  });
  return rects;
}

function update() {
  frame++;
  if (shake > 0) shake--;
  if (msgTimer > 0) msgTimer--;

  const left = keys['ArrowLeft'] || keys['KeyA'];
  const right = keys['ArrowRight'] || keys['KeyD'];
  const jump = justPressed['KeyZ'] || justPressed['Space'] || justPressed['ArrowUp'] || justPressed['KeyW'];
  const actBtn = justPressed['KeyX'] || justPressed['Enter'];

  if (state === 'TITLE') {
    if (jump || actBtn) {
      if (typeof AudioSys !== 'undefined') AudioSys.init();
      state = 'ACT1';
      resetAct1();
    }
  }
  else if (state === 'ACT1') {
    const p = act1.luigi;

    if (left) {
      p.vx = Math.max(-2.3, p.vx - 0.35);
      p.flip = true;
    } else if (right) {
      p.vx = Math.min(2.3, p.vx + 0.35);
      p.flip = false;
    } else {
      p.vx *= 0.78;
      if (Math.abs(p.vx) < 0.08) p.vx = 0;
    }

    if (jump && p.grounded) {
      p.vy = -5.9;
      p.grounded = false;
      if (typeof AudioSys !== 'undefined') AudioSys.jump();
    }

    p.vy += 0.28;
    if (p.vy > 6) p.vy = 6;

    const solids = getSolidRects();

    // Движение по X и коллизии со стенами
    p.x += p.vx;
    if (p.x < act1.camX + 4) p.x = act1.camX + 4;
    if (p.x > 1060) p.x = 1060;

    solids.forEach(r => {
      if (p.x + 14 > r.x && p.x + 2 < r.x + r.w && p.y + 15 > r.y && p.y + 1 < r.y + r.h) {
        if (p.vx > 0) p.x = r.x - 14;
        else if (p.vx < 0) p.x = r.x + r.w - 2;
        p.vx = 0;
      }
    });

    // Движение по Y и коллизии с полом/потолком
    p.y += p.vy;
    p.grounded = false;

    if (p.y >= 176) {
      p.y = 176;
      p.vy = 0;
      p.grounded = true;
    }

    solids.forEach(r => {
      if (p.x + 14 > r.x && p.x + 2 < r.x + r.w && p.y + 16 > r.y && p.y < r.y + r.h) {
        if (p.vy >= 0) {
          p.y = r.y - 16;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy < 0) {
          p.y = r.y + r.h;
          p.vy = 1.2;
          if (typeof AudioSys !== 'undefined') AudioSys.bump();
          if (r.ref && r.ref.type === 'qblock' && !r.ref.used) {
            r.ref.used = true;
            act1.coins++;
          }
        }
      }
    });

    // Проверка удара головой по невидимому блоку 1-UP возле 4-й трубы
    act1.blocks.forEach(b => {
      if (b.type === 'hidden_1up' && p.vy < 0) {
        if (p.x + 12 > b.x && p.x + 4 < b.x + 16 && p.y <= b.y + 16 && p.y >= b.y + 6) {
          p.y = b.y + 16;
          p.vy = 1.4;
          b.hitCount++;
          act1.shrooms.push({ x: b.x, y: b.y - 16, vx: 0.85, vy: 0 });
          if (typeof AudioSys !== 'undefined') AudioSys.bump();
        }
      }
    });

    // Гумбы
    act1.goombas.forEach(g => {
      if (!g.alive) return;
      g.x += g.vx;
      if (g.x < 110 || g.x > 460) g.vx *= -1;
      if (Math.abs(p.x - g.x) < 13 && Math.abs(p.y - g.y) < 14) {
        if (p.vy > 0 && p.y < g.y - 4) {
          g.alive = false;
          p.vy = -4.2;
          if (typeof AudioSys !== 'undefined') AudioSys.bump();
        } else {
          // Отбрасывание без потери бага
          p.x = Math.max(act1.camX + 12, p.x - 24);
          p.vy = -3;
          if (typeof AudioSys !== 'undefined') AudioSys.bump();
        }
      }
    });

    // Грибы 1-UP
    act1.shrooms.forEach((s, idx) => {
      s.vy += 0.2;
      s.x += s.vx;
      s.y += s.vy;
      if (s.y >= 176) {
        s.y = 176;
        s.vy = 0;
      }
      if (Math.abs(p.x - s.x) < 15 && Math.abs(p.y - s.y) < 15) {
        act1.shrooms.splice(idx, 1);
        act1.lives++;
        if (typeof AudioSys !== 'undefined') AudioSys.oneUp();
        if (act1.lives >= 128 && !act1.readyToDie) {
          act1.readyToDie = true;
          act1.glitchMode = true;
          shake = 24;
          if (typeof AudioSys !== 'undefined') AudioSys.glitch();
          showBanner('ПЕРЕПОЛНЕНИЕ 128! ИДИ К MX У ЗАМКА!', 190);
        }
      }
    });

    // Плавная камера вперёд (как в оригинальном SMB 1-1)
    const targetCam = p.x - 104;
    if (targetCam > act1.camX) {
      act1.camX = Math.min(820, targetCam);
    }

    // Поведение MX у замка: стоит спокойно, как на вашем видео, пока Лукас не подойдёт вплотную
    const mxCenter = act1.mx.x + 24;
    const distToMx = Math.abs((p.x + 8) - mxCenter);

    if (distToMx < 85 && act1.mx.state === 'WAIT_CASTLE' && !act1.readyToDie) {
      act1.glitchMode = true;
      if (typeof AudioSys !== 'undefined') AudioSys.roar();
      showBanner('WORLD ?-? // ЖИЗНЕЙ < 128 — ТЫ ЕЩЁ В ЛОВУШКЕ!', 140);
    }

    // Столкновение с MX
    if (distToMx < 24 && p.y > 140) {
      if (act1.lives >= 128) {
        // Баг переполнения сработал — мгновенный GAME OVER для Луиджи!
        if (typeof AudioSys !== 'undefined') {
          AudioSys.glitch();
          setTimeout(() => AudioSys.gameOver(), 180);
        }
        state = 'CUTSCENE_OVERFLOW';
        msgTimer = 210;
      } else {
        // Если жизней меньше 128, MX не отпускает Лукаса и возвращает назад
        if (typeof AudioSys !== 'undefined') AudioSys.roar();
        shake = 22;
        p.x = 40;
        p.y = 176;
        act1.camX = 0;
        act1.glitchMode = false;
        showBanner('НУЖНО 128 ЖИЗНЕЙ У 4-Й ТРУБЫ!', 140);
      }
    }
  }
  else if (state === 'CUTSCENE_OVERFLOW') {
    if (msgTimer <= 0) {
      state = 'ACT2';
      act2.climbProgress = 0;
      act2.x = 42;
      showBanner('АКТ II: ВЫБЕРИСЬ И ИДИ ДОМОЙ (X - СВИСТ)', 170);
    }
  }
  else if (state === 'ACT2') {
    if (act2.climbProgress < 100) {
      if (right || jump || actBtn || frame % 4 === 0) {
        act2.climbProgress += 2;
      }
    } else {
      if (left) { act2.x -= 1.4; act2.flip = true; }
      if (right) { act2.x += 1.4; act2.flip = false; }
      if (act2.x < 12) act2.x = 12;

      if (actBtn) {
        if (typeof AudioSys !== 'undefined') AudioSys.whistleStep();
        act2.whistleCooldown = 25;
      }
      if (act2.whistleCooldown > 0) act2.whistleCooldown--;

      if (act2.x >= 215) {
        state = 'ACT3';
        showBanner('НАБЛЮДАЙ ЗА MX И РАЗБЕЙ КАРТРИДЖ [X]', 180);
      }
    }
  }
  else if (state === 'ACT3') {
    if (left) act3.lucasX = Math.max(16, act3.lucasX - 1.3);
    if (right) act3.lucasX = Math.min(115, act3.lucasX + 1.3);

    if (!act3.tvSmashed) {
      act3.marioX += 0.75;
      if (act3.marioX > 82 && act3.marioX < 85 && act3.marioVy === 0) {
        act3.marioVy = -2.6;
        if (typeof AudioSys !== 'undefined') AudioSys.tone(240, 'square', 0.1, 0.05, 120);
      }
      if (act3.marioX > 86 && act3.marioX < 112) {
        act3.marioVy += 0.25;
        act3.marioY += act3.marioVy;
        if (act3.marioY > 136) {
          act3.mxDeaths++;
          act3.marioX = 20;
          act3.marioY = 112;
          act3.marioVy = 0;
          if (typeof AudioSys !== 'undefined') AudioSys.tone(110, 'sawtooth', 0.15, 0.06, -50);
        }
      } else {
        act3.marioY = 112;
        act3.marioVy = 0;
      }

      if (actBtn && act3.lucasX > 85) {
        act3.tvSmashed = true;
        act3.smashTimer = 120;
        shake = 30;
        if (typeof AudioSys !== 'undefined') AudioSys.smash();
      }
    } else {
      act3.smashTimer--;
      if (act3.smashTimer <= 0) state = 'END';
    }
  }
  else if (state === 'END') {
    if (actBtn || jump) {
      state = 'TITLE';
    }
  }

  for (const k in justPressed) delete justPressed[k];
}

function draw() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  }

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 256, 224);

  if (state === 'TITLE') {
    ctx.fillStyle = '#fff';
    ctx.font = '8px monospace';
    ctx.fillText('LUCAS', 24, 16);
    ctx.fillText('000000', 24, 24);
    ctx.fillText('x00', 96, 24);
    ctx.fillText('WORLD', 148, 16);
    ctx.fillText('TIME', 202, 16);

    ctx.fillStyle = '#9c4a00';
    ctx.fillRect(36, 40, 184, 72);
    ctx.strokeStyle = '#fca044';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 40, 184, 72);

    ctx.fillStyle = '#fca044';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('MARIO', 52, 68);
    ctx.fillText('PC-PORT', 52, 94);

    ctx.fillStyle = '#ff3333';
    ctx.font = '8px monospace';
    ctx.fillText('OVERFLOW ESCAPE EDITION', 66, 126);

    ctx.fillStyle = '#fff';
    ctx.fillText(frame % 40 < 25 ? '> PLAY GAME <' : '  PLAY GAME  ', 88, 152);

    drawGround(0);
    drawSprite(ctx, 'luigi_idle', 48, 176, 1);
    drawSprite(ctx, 'mx_idle_grab', 172, 144, 2, false);
  }
  else if (state === 'ACT1') {
    // Классическое голубое небо SMB 1-1, темнеющее в WORLD ?-? у замка
    ctx.fillStyle = act1.glitchMode ? '#050505' : '#5c94fc';
    ctx.fillRect(0, 0, 256, 192);

    // HUD как на вашем видео
    ctx.fillStyle = '#fff';
    ctx.font = '8px monospace';
    ctx.fillText('LUCAS', 20, 16);
    const lifeStr = act1.lives >= 128 ? 'x' + (act1.lives - 256) + ' [ERR]' : 'x' + act1.lives;
    ctx.fillStyle = act1.lives >= 128 ? '#ff2222' : '#fff';
    ctx.fillText(lifeStr, 20, 25);

    ctx.fillStyle = '#fff';
    ctx.fillText('0000' + (act1.coins * 10), 68, 25);
    ctx.fillText('WORLD', 150, 16);
    ctx.fillText(act1.glitchMode ? '?-?' : '1-1', 156, 25);
    ctx.fillText('TIME', 204, 16);

    ctx.save();
    ctx.translate(-Math.floor(act1.camX), 0);

    // Облака и зелёные холмы (как в 1-1 на видео)
    for (let hx = 0; hx < 1100; hx += 192) {
      drawHill(hx + 16, 192);
      drawCloud(hx + 80, 44);
    }

    drawGround(act1.camX);

    // Трубы
    act1.pipes.forEach(pipe => {
      const py = 192 - pipe.h;
      ctx.fillStyle = act1.glitchMode ? '#145214' : '#00a800';
      ctx.fillRect(pipe.x + 2, py + 12, 28, pipe.h - 12);
      ctx.fillRect(pipe.x, py, 32, 12);
      ctx.strokeStyle = '#000';
      ctx.strokeRect(pipe.x, py, 32, 12);
      ctx.strokeRect(pipe.x + 2, py + 12, 28, pipe.h - 12);
      if (pipe.isFourth) {
        ctx.fillStyle = '#ffff55';
        ctx.fillText('4', pipe.x + 13, py + 9);
      }
    });

    // Блоки
    act1.blocks.forEach(b => {
      if (b.type === 'hidden_1up') {
        if (b.hitCount > 0) {
          ctx.fillStyle = '#885828';
          ctx.fillRect(b.x, b.y, 16, 16);
          ctx.strokeStyle = '#000';
          ctx.strokeRect(b.x, b.y, 16, 16);
        } else if (frame % 30 < 8) {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.strokeRect(b.x + 2, b.y + 2, 12, 12);
        }
        return;
      }
      ctx.fillStyle = b.type === 'qblock' ? (b.used ? '#664422' : '#fca044') : '#c84c0c';
      ctx.fillRect(b.x, b.y, 16, 16);
      ctx.strokeStyle = '#000';
      ctx.strokeRect(b.x, b.y, 16, 16);
      if (b.type === 'qblock' && !b.used) {
        ctx.fillStyle = '#000';
        ctx.fillText('?', b.x + 5, b.y + 12);
      }
    });

    // Лестницы из каменных блоков перед флагштоком
    act1.stairs.forEach(st => {
      for (let i = 0; i < st.steps; i++) {
        const count = st.dir === 1 ? (i + 1) : (st.steps - i);
        for (let h = 0; h < count; h++) {
          const bx = st.x + i * 16;
          const by = 192 - (h + 1) * 16;
          ctx.fillStyle = '#c84c0c';
          ctx.fillRect(bx, by, 16, 16);
          ctx.strokeStyle = '#000';
          ctx.strokeRect(bx, by, 16, 16);
        }
      }
    });

    // Флагшток и замок в конце 1-1
    ctx.fillStyle = '#888';
    ctx.fillRect(act1.flagX, 64, 2, 128);
    ctx.fillStyle = '#189818';
    ctx.beginPath();
    ctx.arc(act1.flagX + 1, 62, 4, 0, Math.PI * 2);
    ctx.fill();

    drawCastle(act1.castleX, 112);

    // Гумбы
    act1.goombas.forEach(g => {
      if (g.alive) drawSprite(ctx, 'goomba', g.x, g.y, 1, frame % 16 < 8);
    });

    // Грибы 1-UP
    act1.shrooms.forEach(s => drawSprite(ctx, 'shroom_1up', s.x, s.y, 1));

    // Луиджи (все кадры из ваших скриншотов)
    const p = act1.luigi;
    let spr = 'luigi_idle';
    if (!p.grounded) {
      spr = 'luigi_jump';
    } else if ((keys['ArrowLeft'] && p.vx > 0.3) || (keys['ArrowRight'] && p.vx < -0.3)) {
      spr = 'luigi_skid';
    } else if (Math.abs(p.vx) > 0.2) {
      spr = frame % 10 < 5 ? 'luigi_run1' : 'luigi_run2';
    }
    drawSprite(ctx, spr, p.x, p.y, 1, p.flip);

    // MX спокойно стоит у замка, как в вашем видео!
    if (act1.mx.active) {
      drawSprite(ctx, 'mx_idle', act1.mx.x, act1.mx.y, 2, act1.mx.flip);
    }

    ctx.restore();
  }
  else if (state === 'CUTSCENE_OVERFLOW') {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 256, 224);
    ctx.fillStyle = '#ff2222';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('FATAL OVERFLOW: LIVES = -128', 36, 76);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('GAME OVER (LUIGI)', 54, 108);
    ctx.fillStyle = '#88ff88';
    ctx.font = '8px monospace';
    ctx.fillText('SESSION 2 TERMINATED. SOUL RELEASED.', 34, 134);
    ctx.fillStyle = '#fca044';
    ctx.fillText('FORCING 1 PLAYER GAME: MARIO [MX]...', 34, 152);
  }
  else if (state === 'ACT2') {
    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, 256, 224);

    ctx.fillStyle = '#eee8aa';
    ctx.beginPath();
    ctx.arc(210, 36, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#141e14';
    ctx.fillRect(0, 184, 256, 40);

    ctx.fillStyle = '#555';
    ctx.fillRect(28, 156, 24, 28);
    ctx.fillStyle = '#222';
    ctx.font = '6px monospace';
    ctx.fillText('LUCAS', 31, 166);
    ctx.fillText('1985', 33, 174);

    ctx.fillStyle = '#2b1d14';
    ctx.fillRect(204, 114, 52, 70);
    ctx.fillStyle = '#1a110b';
    ctx.beginPath();
    ctx.moveTo(198, 114);
    ctx.lineTo(230, 86);
    ctx.lineTo(256, 114);
    ctx.fill();
    ctx.fillStyle = '#4a2e1b';
    ctx.fillRect(216, 152, 16, 32);
    ctx.fillStyle = frame % 12 < 6 ? '#3366cc' : '#5588ee';
    ctx.fillRect(236, 128, 14, 14);

    const offsetY = Math.max(0, (100 - act2.climbProgress) * 0.22);
    drawSprite(ctx, 'lucas_irl', act2.x, act2.y + offsetY, 1, act2.flip);

    if (act2.whistleCooldown > 0) {
      ctx.fillStyle = '#88ffcc';
      ctx.font = '10px monospace';
      ctx.fillText('♪ ♫', act2.x + 6, act2.y - 6 - (25 - act2.whistleCooldown) * 0.3);
    }
  }
  else if (state === 'ACT3') {
    ctx.fillStyle = '#121018';
    ctx.fillRect(0, 0, 256, 224);
    ctx.fillStyle = '#241c18';
    ctx.fillRect(0, 176, 256, 48);

    ctx.fillStyle = '#3b2416';
    ctx.fillRect(128, 136, 86, 40);
    ctx.fillStyle = '#2c2c2c';
    ctx.fillRect(132, 68, 78, 68);

    if (!act3.tvSmashed) {
      ctx.fillStyle = '#5c94fc';
      ctx.fillRect(138, 74, 66, 52);
      ctx.fillStyle = '#c84c0c';
      ctx.fillRect(138, 118, 36, 8);
      ctx.fillRect(188, 118, 16, 8);

      drawSprite(ctx, 'mario_small', 132 + act3.marioX * 0.55, act3.marioY - 8, 0.75);

      ctx.fillStyle = '#fff';
      ctx.font = '6px monospace';
      ctx.fillText('1P: MX  FAILS: ' + act3.mxDeaths, 140, 82);
    } else {
      ctx.fillStyle = '#080808';
      ctx.fillRect(138, 74, 66, 52);
      ctx.strokeStyle = '#888';
      ctx.beginPath();
      ctx.moveTo(145, 80); ctx.lineTo(175, 105); ctx.lineTo(195, 85);
      ctx.moveTo(175, 105); ctx.lineTo(160, 122);
      ctx.stroke();
    }

    ctx.fillStyle = '#aaa';
    ctx.fillRect(142, 130, 32, 6);
    if (!act3.tvSmashed) {
      ctx.fillStyle = '#444';
      ctx.fillRect(150, 125, 14, 6);
    }

    drawSprite(ctx, 'lucas_irl', act3.lucasX, 144, 2, false);
    if (act3.lucasX > 85 && !act3.tvSmashed) {
      ctx.fillStyle = '#ffff66';
      ctx.font = '7px monospace';
      ctx.fillText('[X] ВЫДЕРНУТЬ И РАЗБИТЬ', 86, 56);
    }
  }
  else if (state === 'END') {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 256, 224);
    ctx.fillStyle = '#88ff88';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('CARTRIDGE DESTROYED.', 54, 84);
    ctx.fillStyle = '#fff';
    ctx.font = '8px monospace';
    ctx.fillText('MX ПРОВАЛИЛ ' + act3.mxDeaths + ' ПОПЫТОК ПРОЙТИ 1-1', 42, 108);
    ctx.fillText('И ИСЧЕЗ ВМЕСТЕ С ОБЛОМКАМИ ПЛАТЫ.', 44, 122);
    ctx.fillStyle = '#888';
    ctx.fillText('НАЖМИТЕ [X] / [Z] ЧТОБЫ СЫГРАТЬ СНОВА', 36, 165);
  }

  if (msgTimer > 0 && msgText) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(10, 34, 236, 16);
    ctx.fillStyle = '#ffff66';
    ctx.font = '7px monospace';
    ctx.fillText(msgText, 16, 44);
  }

  ctx.restore();
}

function drawGround(camX) {
  const start = Math.floor(camX / 16) * 16;
  for (let x = start; x < start + 288; x += 16) {
    ctx.fillStyle = act1.glitchMode ? '#581800' : '#c84c0c';
    ctx.fillRect(x, 192, 16, 32);
    ctx.strokeStyle = '#000';
    ctx.strokeRect(x, 192, 16, 16);
    ctx.strokeRect(x, 208, 16, 16);
  }
}

function drawHill(x, baseY) {
  ctx.fillStyle = act1.glitchMode ? '#082808' : '#00a800';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x + 24, baseY - 24);
  ctx.lineTo(x + 48, baseY);
  ctx.fill();
}

function drawCloud(x, y) {
  ctx.fillStyle = act1.glitchMode ? '#444' : '#fcfcfc';
  ctx.fillRect(x, y, 28, 10);
  ctx.fillRect(x + 6, y - 4, 16, 4);
}

function drawCastle(x, y) {
  ctx.fillStyle = '#c84c0c';
  ctx.fillRect(x, y + 32, 64, 48);
  ctx.fillRect(x + 12, y + 12, 40, 20);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 24, y + 52, 16, 28);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
