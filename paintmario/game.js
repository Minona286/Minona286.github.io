const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Масштаб: 1 игровой пиксель = 3 экранных пикселя
const SCALE = 3;
const VIEW_W = canvas.width / SCALE;   // 256
const VIEW_H = canvas.height / SCALE;  // 144
const TILE = 16;

// --- ЗАГРУЗЧИК СПРАЙТОВ ---
const SPRITES = {};
const SPRITE_LIST = [
  "spawn_1", "spawn_2", "spawn_3", "spawn_4", "spawn_5", "spawn_6", "spawn_7",
  "player_idle", "player_run_1", "player_run_2", "player_run_3",
  "player_jump", "player_land",
  "player_crouch_1", "player_crouch_2", "player_crouch_3",
  "player_stare_1", "player_stare_2",
  "player_dead",
  "player_melt_1", "player_melt_2", "player_melt_3", "player_melt_4",
  "splat_arc_1", "splat_arc_2", "splat_arc_3",
  "splat_1", "splat_2", "splat_3", "splat_4",
  "goomba_1", "goomba_2", "goomba_3", "goomba_flat",
  "goomba_stained_1", "goomba_stained_2", "goomba_stained_3",
  "koopa_1", "koopa_2", "koopa_naked", "shell",
  "tile_ground", "tile_brick", "tile_question",
  "gameover_game", "gameover_over"
];

for (const name of SPRITE_LIST) {
  const img = new Image();
  img.src = `sprites/${name}.png`;
  img.loaded = false;
  img.onload = () => { img.loaded = true; };
  SPRITES[name] = img;
}

function drawSprite(name, x, y, w, h, flipX = false, angle = 0) {
  const img = SPRITES[name];
  ctx.save();
  ctx.translate(Math.round(x + w / 2), Math.round(y + h / 2));
  if (flipX) ctx.scale(-1, 1);
  if (angle !== 0) ctx.rotate(angle);

  if (img && img.loaded) {
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  } else {
    ctx.fillStyle = name.includes("tile") ? "#c84c0c" :
                    name.includes("goomba") ? "#8b4513" :
                    name.includes("koopa") || name.includes("shell") ? "#0044cc" : "#000000";
    ctx.fillRect(-w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

// --- УПРАВЛЕНИЕ (КЛАВИАТУРА + СЕНСОРНЫЕ КНОПКИ) ---
const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "KeyR" || (gameState === "gameover" && (e.code === "Space" || e.code === "Enter"))) {
    resetGame();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

function bindTouchButton(id, keyCode, onPressCallback = null) {
  const btn = document.getElementById(id);
  if (!btn) return;

  const press = (e) => {
    e.preventDefault();
    keys[keyCode] = true;
    btn.classList.add("pressed");
    if (onPressCallback) onPressCallback();
  };

  const release = (e) => {
    e.preventDefault();
    keys[keyCode] = false;
    btn.classList.remove("pressed");
  };

  btn.addEventListener("touchstart", press, { passive: false });
  btn.addEventListener("touchend", release, { passive: false });
  btn.addEventListener("touchcancel", release, { passive: false });
  btn.addEventListener("mousedown", press);
  btn.addEventListener("mouseup", release);
  btn.addEventListener("mouseleave", release);
}

bindTouchButton("btnLeft", "ArrowLeft");
bindTouchButton("btnRight", "ArrowRight");
bindTouchButton("btnDown", "ArrowDown");
bindTouchButton("btnJump", "Space", () => {
  if (gameState === "gameover") resetGame();
});
bindTouchButton("btnRestart", "KeyR", () => {
  resetGame();
});

canvas.addEventListener("touchstart", (e) => {
  if (gameState === "gameover") {
    e.preventDefault();
    resetGame();
  }
}, { passive: false });
canvas.addEventListener("mousedown", () => {
  if (gameState === "gameover") resetGame();
});

// --- КАРТА УРОВНЯ (1 символ = 16x16) ---
const LEVEL_MAP = [
  "                                                                                ",
  "                                                                                ",
  "                                                                                ",
  "            B?B                                      BBB                        ",
  "                                                                                ",
  "                                  BB?B                                          ",
  "                                                                                ",
  "GGGGGGGGGGGGGGGGGGGGGG   GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGGGGGGGGGG   GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"
];

let tiles = [];
let enemies = [];
let shells = [];
let particles = [];
let cameraX = 0;
let gameState = "spawning";
let stateTimer = 0;
let lastTime = performance.now();

// --- ИГРОК ---
const player = {
  x: 32,
  y: -32,
  vx: 0,
  vy: 0,
  w: 16,
  h: 28,
  spriteW: 32,
  spriteH: 32,
  facing: 1,
  onGround: false,
  crouching: false,
  landTimer: 0,
  idleTimer: 0,
  animTimer: 0,
  animFrame: 0,
  spawnFrame: 0,
  meltFrame: 0
};

function buildLevel() {
  tiles = [];
  for (let row = 0; row < LEVEL_MAP.length; row++) {
    for (let col = 0; col < LEVEL_MAP[row].length; col++) {
      const ch = LEVEL_MAP[row][col];
      if (ch === "G") tiles.push({ x: col * TILE, y: row * TILE, type: "tile_ground" });
      if (ch === "B") tiles.push({ x: col * TILE, y: row * TILE, type: "tile_brick" });
      if (ch === "?") tiles.push({ x: col * TILE, y: row * TILE, type: "tile_question" });
    }
  }
}

function resetGame() {
  buildLevel();
  cameraX = 0;
  gameState = "spawning";
  stateTimer = 0;

  Object.assign(player, {
    x: 40,
    y: -16,
    vx: 0,
    vy: 0,
    h: 28,
    facing: 1,
    onGround: false,
    crouching: false,
    landTimer: 0,
    idleTimer: 0,
    animTimer: 0,
    animFrame: 0,
    spawnFrame: 0,
    meltFrame: 0
  });

  enemies = [
    { type: "goomba", x: 180, y: 96, vx: -0.4, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 },
    { type: "goomba", x: 240, y: 96, vx: -0.4, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 },
    { type: "koopa",  x: 430, y: 96, vx: -0.35, vy: 0, w: 16, h: 16, hasShell: true, throwCooldown: 1.5, anim: 0 }
  ];
  shells = [];
  particles = [];
}

// --- СПАВН БРЫЗГ ---
function spawnLandingSplats(cx, cy) {
  particles.push({ kind: "arc", x: cx - 8, y: cy - 8, vx: -1.1, vy: -2.2, dir: -1, life: 1.5, stage: 0 });
  particles.push({ kind: "arc", x: cx + 8, y: cy - 8, vx:  1.2, vy: -2.0, dir:  1, life: 1.5, stage: 0 });
}

function spawnBurstSplats(cx, cy, count = 6) {
  const names = ["splat_1", "splat_2", "splat_3", "splat_4"];
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: "drop",
      sprite: names[i % names.length],
      x: cx,
      y: cy,
      vx: (Math.random() - 0.5) * 3.5,
      vy: -Math.random() * 3 - 0.5,
      life: 1.8
    });
  }
}

// --- КОЛЛИЗИИ ---
function rectOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function moveAndCollide(entity, dt) {
  entity.x += entity.vx;
  for (const t of tiles) {
    if (rectOverlap(entity, { x: t.x, y: t.y, w: TILE, h: TILE })) {
      if (entity.vx > 0) {
        entity.x = t.x - entity.w;
        if (entity !== player) entity.vx *= -1;
      } else if (entity.vx < 0) {
        entity.x = t.x + TILE;
        if (entity !== player) entity.vx *= -1;
      }
    }
  }

  const wasOnGround = entity.onGround;
  entity.onGround = false;
  entity.y += entity.vy;

  for (const t of tiles) {
    if (rectOverlap(entity, { x: t.x, y: t.y, w: TILE, h: TILE })) {
      if (entity.vy > 0) {
        entity.y = t.y - entity.h;
        if (entity === player && !wasOnGround && entity.vy > 1.5) {
          player.landTimer = 0.2;
          spawnLandingSplats(player.x + player.w / 2, player.y + player.h);
        }
        entity.vy = 0;
        entity.onGround = true;
      } else if (entity.vy < 0) {
        entity.y = t.y + TILE;
        entity.vy = 0;
        if (entity === player) {
          spawnBurstSplats(player.x + player.w / 2, entity.y, 4);
        }
      }
    }
  }
}

// --- ОБНОВЛЕНИЕ ЛОГИКИ ---
function update(dt) {
  if (gameState === "spawning") {
    stateTimer += dt;
    if (player.y < 84) {
      player.y += 140 * dt;
      player.spawnFrame = Math.min(3, Math.floor(stateTimer * 8));
    } else {
      player.y = 84;
      const groundTime = stateTimer - 0.7;
      if (groundTime < 0.25) {
        player.spawnFrame = 4;
      } else if (groundTime < 0.5) {
        player.spawnFrame = 5;
      } else if (groundTime < 0.75) {
        player.spawnFrame = 6;
      } else {
        gameState = "playing";
        player.onGround = true;
      }
    }
    return;
  }

  if (gameState === "dead_normal") {
    stateTimer += dt;
    if (stateTimer > 0.35) {
      player.vy += 0.22;
      player.y += player.vy;
    }
    if (player.y > VIEW_H + 40) {
      gameState = "gameover";
      stateTimer = 0;
    }
    return;
  }

  if (gameState === "dead_melt") {
    stateTimer += dt;
    if (stateTimer < 0.1) player.meltFrame = 0;
    else if (stateTimer < 0.22) player.meltFrame = 1;
    else if (stateTimer < 0.55) player.meltFrame = 2;
    else player.meltFrame = 3;

    if (stateTimer > 1.35) {
      gameState = "gameover";
      stateTimer = 0;
    }
    return;
  }

  if (gameState === "gameover") {
    stateTimer += dt;
    return;
  }

  const left = keys["ArrowLeft"] || keys["KeyA"];
  const right = keys["ArrowRight"] || keys["KeyD"];
  const jump = keys["Space"] || keys["ArrowUp"] || keys["KeyW"];
  const down = keys["ArrowDown"] || keys["KeyS"];

  player.crouching = Boolean(down && player.onGround);
  const targetH = player.crouching ? 18 : 28;
  if (player.h !== targetH) {
    player.y += (player.h - targetH);
    player.h = targetH;
  }

  const speed = player.crouching ? 0.8 : 1.7;
  if (left) {
    player.vx = -speed;
    player.facing = -1;
  } else if (right) {
    player.vx = speed;
    player.facing = 1;
  } else {
    player.vx = 0;
  }

  if (jump && player.onGround && !player.crouching) {
    player.vy = -4.6;
    player.onGround = false;
    player.landTimer = 0;
  }

  player.vy = Math.min(player.vy + 0.22, 5.5);
  moveAndCollide(player, dt);

  if (player.y > VIEW_H + 20) {
    triggerNormalDeath();
  }

  if (player.landTimer > 0) player.landTimer -= dt;

  if (!left && !right && !jump && !down && player.onGround) {
    player.idleTimer += dt;
  } else {
    player.idleTimer = 0;
  }

  if (Math.abs(player.vx) > 0.05) {
    player.animTimer += dt * (player.crouching ? 6 : 10);
    player.animFrame = Math.floor(player.animTimer) % 3;
  } else {
    player.animFrame = 0;
  }

  const targetCam = Math.max(0, player.x - VIEW_W * 0.35);
  cameraX += (targetCam - cameraX) * 0.15;

  // --- ОБНОВЛЕНИЕ ВРАГОВ ---
  for (const e of enemies) {
    if (e.dead) continue;

    if (e.type === "goomba") {
      if (e.state === "flat") {
        e.flatTimer -= dt;
        if (e.flatTimer <= 0) e.dead = true;
        continue;
      }

      e.vy = Math.min(e.vy + 0.22, 5);
      moveAndCollide(e, dt);
      e.anim += dt * 8;

      for (const other of enemies) {
        if (other !== e && other.type === "goomba" && other.state === "flat" && other.stainCharges > 0) {
          if (rectOverlap(e, other) && !e.stained) {
            e.stained = true;
            other.stainCharges--;
            spawnBurstSplats(e.x + 8, e.y + 14, 2);
          }
        }
      }

      if (rectOverlap(player, e)) {
        const stomp = player.vy > 0 && (player.y + player.h - player.vy) <= e.y + 6;
        if (stomp) {
          e.state = "flat";
          e.flatTimer = 5.0;
          player.vy = -3.4;
          spawnLandingSplats(e.x + 8, e.y + 16);
        } else {
          triggerNormalDeath();
        }
      }
    }

    if (e.type === "koopa") {
      e.vy = Math.min(e.vy + 0.22, 5);
      moveAndCollide(e, dt);
      e.anim += dt * 5;

      const dist = Math.abs(player.x - e.x);
      if (e.hasShell && dist < 160) {
        e.throwCooldown -= dt;
        if (e.throwCooldown <= 0) {
          e.hasShell = false;
          e.vx *= 1.6;
          const dir = player.x < e.x ? -1 : 1;
          shells.push({
            x: e.x,
            y: e.y - 2,
            vx: dir * 2.4,
            vy: -1.4,
            w: 16,
            h: 16,
            angle: 0,
            active: true
          });
        }
      }

      if (rectOverlap(player, e)) {
        const stomp = player.vy > 0 && (player.y + player.h - player.vy) <= e.y + 6;
        if (stomp) {
          e.dead = true;
          player.vy = -3.4;
          spawnBurstSplats(e.x + 8, e.y + 8, 5);
        } else {
          triggerNormalDeath();
        }
      }
    }
  }

  // --- ЛЕТЯЩИЕ СИНИЕ ПАНЦИРИ ---
  for (const s of shells) {
    if (!s.active) continue;
    s.vy = Math.min(s.vy + 0.14, 4);
    s.x += s.vx;
    s.y += s.vy;
    s.angle += 0.25;

    for (const t of tiles) {
      if (rectOverlap(s, { x: t.x, y: t.y, w: TILE, h: TILE })) {
        if (s.vy > 0) {
          s.y = t.y - s.h;
          s.vy = -1.6;
        } else {
          s.active = false;
        }
      }
    }

    if (rectOverlap(player, s)) {
      s.active = false;
      triggerMeltDeath();
    }
  }

  // --- ЧАСТИЦЫ БРЫЗГ ---
  for (const p of particles) {
    p.life -= dt;
    if (p.kind === "arc") {
      if (p.stage < 2) {
        p.vy += 0.18;
        p.x += p.vx;
        p.y += p.vy;
        p.stage = p.vy < 0 ? 0 : 1;
        for (const t of tiles) {
          if (p.y + 12 >= t.y && p.x + 8 >= t.x && p.x + 8 <= t.x + TILE) {
            p.y = t.y - 14;
            p.stage = 2;
          }
        }
      }
    } else {
      p.vy += 0.18;
      p.x += p.vx;
      p.y += p.vy;
    }
  }
  particles = particles.filter((p) => p.life > 0);
}

function triggerNormalDeath() {
  gameState = "dead_normal";
  stateTimer = 0;
  player.vy = -4.2;
  spawnBurstSplats(player.x + 8, player.y + 14, 5);
}

function triggerMeltDeath() {
  gameState = "dead_melt";
  stateTimer = 0;
  spawnBurstSplats(player.x + 8, player.y + 16, 10);
}

// --- ОТРИСОВКА ---
function render() {
  ctx.save();
  ctx.scale(SCALE, SCALE);
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = "#5c94fc";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.translate(-Math.floor(cameraX), 0);

  for (const t of tiles) {
    drawSprite(t.type, t.x, t.y, TILE, TILE);
  }

  for (const e of enemies) {
    if (e.dead) continue;
    if (e.type === "goomba") {
      if (e.state === "flat") {
        drawSprite("goomba_flat", e.x, e.y, 16, 16);
      } else {
        // 1 = правая нога, 2 = обе ноги, 3 = левая нога
        const walkCycle = [1, 2, 3, 2];
        const frame = walkCycle[Math.floor(e.anim) % 4];
        const spr = e.stained ? `goomba_stained_${frame}` : `goomba_${frame}`;
        const fallbackSpr = `goomba_${frame}`;
        drawSprite(SPRITES[spr] && SPRITES[spr].loaded ? spr : fallbackSpr, e.x, e.y, 16, 16);

        if (e.stained && (!SPRITES[spr] || !SPRITES[spr].loaded)) {
          ctx.fillStyle = "#000";
          ctx.fillRect(e.x + 2, e.y + 12, 5, 4);
          ctx.fillRect(e.x + 9, e.y + 12, 5, 4);
        }
      }
    } else if (e.type === "koopa") {
      const spr = e.hasShell ? `koopa_${(Math.floor(e.anim) % 2) + 1}` : "koopa_naked";
      drawSprite(spr, e.x, e.y, 16, 16, e.vx > 0);
    }
  }

  for (const s of shells) {
    if (s.active) drawSprite("shell", s.x, s.y, 16, 16, false, s.angle);
  }

  for (const p of particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.5);
    if (p.kind === "arc") {
      drawSprite(`splat_arc_${p.stage + 1}`, p.x, p.y, 16, 16, p.dir === 1);
    } else {
      drawSprite(p.sprite, p.x, p.y, 16, 16);
    }
    ctx.globalAlpha = 1;
  }

  const drawX = player.x - (player.spriteW - player.w) / 2;
  const drawY = player.y + player.h - player.spriteH;
  const flip = player.facing === -1;

  let pSprite = "player_idle";
  if (gameState === "spawning") {
    pSprite = `spawn_${player.spawnFrame + 1}`;
  } else if (gameState === "dead_normal") {
    pSprite = "player_dead";
  } else if (gameState === "dead_melt") {
    pSprite = `player_melt_${player.meltFrame + 1}`;
  } else if (player.landTimer > 0) {
    pSprite = "player_land";
  } else if (!player.onGround) {
    pSprite = "player_jump";
  } else if (player.crouching) {
    pSprite = `player_crouch_${player.animFrame + 1}`;
  } else if (Math.abs(player.vx) > 0.05) {
    pSprite = `player_run_${player.animFrame + 1}`;
  } else if (player.idleTimer > 4.5) {
    pSprite = "player_stare_2";
  } else if (player.idleTimer > 3.8) {
    pSprite = "player_stare_1";
  }

  drawSprite(pSprite, drawX, drawY, player.spriteW, player.spriteH, flip);

  ctx.restore();

  if (gameState === "gameover") {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const shakeX = Math.floor((Math.random() - 0.5) * 2);
    const shakeY = Math.floor((Math.random() - 0.5) * 2);

    const gImg = SPRITES["gameover_game"];
    const oImg = SPRITES["gameover_over"];

    const gw = gImg.loaded ? gImg.width : 80;
    const gh = gImg.loaded ? gImg.height : 32;
    const ow = oImg.loaded ? oImg.width : 80;
    const oh = oImg.loaded ? oImg.height : 32;

    drawSprite("gameover_game", VIEW_W / 2 - gw - 4 + shakeX, VIEW_H / 2 - gh / 2 - 10 + shakeY, gw, gh);
    drawSprite("gameover_over", VIEW_W / 2 + 4 - shakeX, VIEW_H / 2 - oh / 2 - 10 - shakeY, ow, oh);

    if (Math.floor(stateTimer * 2) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "8px monospace";
      ctx.textAlign = "center";
      ctx.fillText("TAP OR SPACE TO TRY AGAIN", VIEW_W / 2, VIEW_H - 22);
    }
  }

  ctx.restore();
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

resetGame();
requestAnimationFrame(loop);
