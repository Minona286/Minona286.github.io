const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const SCALE = 3;
const VIEW_W = canvas.width / SCALE;   // 256
const VIEW_H = canvas.height / SCALE;  // 144
const TILE = 16;

// --- 8-БИТНЫЙ ЗВУКОВОЙ СИНТЕЗАТОР (WEB AUDIO API) ---
let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;

const NOTES = {
  REST: 0,
  G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77, C6: 1046.50
};

const SMB_MELODY = [
  "E5", "E5", "REST", "E5", "REST", "C5", "E5", "REST",
  "G5", "REST", "REST", "REST", "G4", "REST", "REST", "REST",
  "C5", "REST", "REST", "G4", "REST", "REST", "E4", "REST",
  "REST", "A4", "REST", "B4", "REST", "As4", "A4", "REST",
  "G4", "E5", "G5", "A5", "REST", "F5", "G5", "REST",
  "E5", "REST", "C5", "D5", "B4", "REST", "REST", "REST",

  "C5", "REST", "REST", "G4", "REST", "REST", "E4", "REST",
  "REST", "A4", "REST", "B4", "REST", "As4", "A4", "REST",
  "G4", "E5", "G5", "A5", "REST", "F5", "G5", "REST",
  "E5", "REST", "C5", "D5", "B4", "REST", "REST", "REST",

  "REST", "REST", "G5", "Fs5", "F5", "Ds5", "REST", "E5",
  "REST", "Gs4", "A4", "C5", "REST", "A4", "C5", "D5",
  "REST", "REST", "G5", "Fs5", "F5", "Ds5", "REST", "E5",
  "REST", "C5", "REST", "C5", "C5", "REST", "REST", "REST",

  "REST", "REST", "G5", "Fs5", "F5", "Ds5", "REST", "E5",
  "REST", "Gs4", "A4", "C5", "REST", "A4", "C5", "D5",
  "REST", "REST", "Ds5", "REST", "REST", "D5", "REST", "REST",
  "C5", "REST", "REST", "REST", "REST", "REST", "REST", "REST",

  "C5", "C5", "REST", "C5", "REST", "C5", "D5", "REST",
  "E5", "C5", "REST", "A4", "G4", "REST", "REST", "REST",
  "C5", "C5", "REST", "C5", "REST", "C5", "D5", "E5",
  "REST", "REST", "REST", "REST", "REST", "REST", "REST", "REST",
  "C5", "C5", "REST", "C5", "REST", "C5", "D5", "REST",
  "E5", "C5", "REST", "A4", "G4", "REST", "REST", "REST",
  "E5", "E5", "REST", "E5", "REST", "C5", "E5", "REST",
  "G5", "REST", "REST", "REST", "G4", "REST", "REST", "REST"
];

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (!bgmTimer) {
    bgmTimer = setInterval(playNextNote, 115);
  }
}

function playTone(freq, duration, type = "square", volume = 0.06, slideTo = null) {
  if (!audioCtx || freq <= 0) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playNextNote() {
  if (gameState !== "playing") return;
  const noteName = SMB_MELODY[bgmStep % SMB_MELODY.length];
  bgmStep++;
  if (noteName && noteName !== "REST") {
    let freq = NOTES[noteName];
    if (player.idleTimer > 3.8) {
      freq *= 0.94;
    }
    playTone(freq, 0.1, "square", 0.045);
  }
}

function playSfx(kind) {
  if (!audioCtx) return;
  if (kind === "jump") playTone(220, 0.16, "square", 0.07, 560);
  if (kind === "splat") playTone(160, 0.12, "triangle", 0.12, 55);
  if (kind === "throw") playTone(380, 0.14, "sawtooth", 0.07, 190);
  if (kind === "melt") playTone(300, 0.45, "sawtooth", 0.09, 45);
  if (kind === "flag") {
    const fanfare = ["G4", "C5", "E5", "G5", "C6", "G5", "Gs4", "C5", "Ds5", "Gs5", "C6", "Gs5", "As4", "D5", "F5", "As5", "D6", "As5", "C6"];
    fanfare.forEach((n, idx) => {
      if (NOTES[n]) setTimeout(() => playTone(NOTES[n], 0.14, "square", 0.06), idx * 105);
    });
  }
  if (kind === "dead") {
    playTone(493.88, 0.12, "square", 0.07);
    setTimeout(() => playTone(698.46, 0.12, "square", 0.07), 130);
    setTimeout(() => playTone(587.33, 0.12, "square", 0.07), 260);
    setTimeout(() => playTone(493.88, 0.18, "square", 0.07), 390);
  }
}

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
  "koopa_1", "koopa_2", "koopa_naked", "koopa_naked_2", "koopa_head", "shell",
  "tile_ground", "tile_brick", "tile_question",
  "pipe_top_left", "pipe_top_right", "pipe_body_left", "pipe_body_right",
  "flag_pole", "flag_top", "flag_banner",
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
  } else if (name.startsWith("pipe_")) {
    ctx.fillStyle = "#00a800";
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = "#80d010";
    if (name.endsWith("left")) ctx.fillRect(-w / 2 + 2, -h / 2, 4, h);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1;
    ctx.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
  } else {
    ctx.fillStyle = name.includes("tile") ? "#c84c0c" :
                    name.includes("goomba") ? "#8b4513" :
                    name.includes("koopa") || name.includes("shell") ? "#0044cc" : "#000000";
    ctx.fillRect(-w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

// --- УПРАВЛЕНИЕ ---
const keys = {};

window.addEventListener("keydown", (e) => {
  initAudio();
  keys[e.code] = true;
  if (e.code === "KeyR" || ((gameState === "gameover" || gameState === "win") && (e.code === "Space" || e.code === "Enter"))) {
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
    initAudio();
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
  if (gameState === "gameover" || gameState === "win") resetGame();
});
bindTouchButton("btnRestart", "KeyR", () => {
  resetGame();
});

canvas.addEventListener("touchstart", (e) => {
  initAudio();
  if (gameState === "gameover" || gameState === "win") {
    e.preventDefault();
    resetGame();
  }
}, { passive: false });
canvas.addEventListener("mousedown", () => {
  initAudio();
  if (gameState === "gameover" || gameState === "win") resetGame();
});

// --- КАРТА УРОВНЯ ---
const LEVEL_MAP = [
  "                                                                                                                                                                                                    ",
  "                                                                                                                                                                                                    ",
  "                                                                                                BBB                                                                                                 ",
  "            B?B                                        BBB               B                 B                                                                                                        ",
  "                                                                        BB                BB                                  B?B                        Pp                                         ",
  "                                  BB?B                                 BBB               BBB             BBBBBBB                                         |]                         Pp              ",
  "                        Pp                                            BBBB              BBBB                                                             |]                         |]         F    ",
  "GGGGGGGGGGGGGGGGGGGGGG  |] GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG   GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG   GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGGGGGGGGGG  |] GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG   GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG   GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG"
];

let tiles = [];
let movingPlatforms = [];
let enemies = [];
let shells = [];
let particles = [];
let flagObj = null;
let cameraX = 0;
let gameState = "spawning";
let stateTimer = 0;
let lastTime = performance.now();

// --- ИГРОК ---
const player = {
  x: 40,
  y: -16,
  vx: 0,
  vy: 0,
  w: 14,
  h: 26,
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
  flagObj = null;
  for (let row = 0; row < LEVEL_MAP.length; row++) {
    for (let col = 0; col < LEVEL_MAP[row].length; col++) {
      const ch = LEVEL_MAP[row][col];
      const tx = col * TILE;
      const ty = row * TILE;
      if (ch === "G") tiles.push({ x: tx, y: ty, type: "tile_ground" });
      if (ch === "B") tiles.push({ x: tx, y: ty, type: "tile_brick" });
      if (ch === "?") tiles.push({ x: tx, y: ty, type: "tile_question" });
      if (ch === "P") tiles.push({ x: tx, y: ty, type: "pipe_top_left" });
      if (ch === "p") tiles.push({ x: tx, y: ty, type: "pipe_top_right" });
      if (ch === "|") tiles.push({ x: tx, y: ty, type: "pipe_body_left" });
      if (ch === "]") tiles.push({ x: tx, y: ty, type: "pipe_body_right" });
      if (ch === "F") {
        tiles.push({ x: tx, y: ty, type: "tile_brick" });
        flagObj = {
          x: tx + 6,
          topY: 16,
          bottomY: ty,
          flagY: 22,
          bannerStained: false
        };
      }
    }
  }

  movingPlatforms = [
    { x: 640, y: 80, w: 48, h: 8, minX: 620, maxX: 730, vx: 0.7, minY: 80, maxY: 80, vy: 0 },
    { x: 800, y: 64, w: 48, h: 8, minX: 800, maxX: 800, vx: 0,   minY: 44, maxY: 96, vy: 0.55 },
    { x: 880, y: 56, w: 48, h: 8, minX: 865, maxX: 960, vx: -0.75, minY: 56, maxY: 56, vy: 0 }
  ];
}

function resetGame() {
  buildLevel();
  cameraX = 0;
  gameState = "spawning";
  stateTimer = 0;
  bgmStep = 0;

  Object.assign(player, {
    x: 40,
    y: -16,
    vx: 0,
    vy: 0,
    h: 26,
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
    { type: "goomba", x: 185, y: 96, vx: -0.4, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 },
    { type: "goomba", x: 245, y: 96, vx: -0.4, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 },
    { type: "koopa",  x: 1030, y: 96, vx: 0, vy: 0, w: 16, h: 16, state: "idle", windupTimer: 0, hasShell: true, anim: 0 },
    { type: "goomba", x: 1520, y: 96, vx: -0.45, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 },
    { type: "koopa",  x: 1810, y: 96, vx: 0, vy: 0, w: 16, h: 16, state: "idle", windupTimer: 0, hasShell: true, anim: 0 },
    { type: "goomba", x: 2260, y: 96, vx: -0.45, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 },
    { type: "koopa",  x: 2560, y: 96, vx: 0, vy: 0, w: 16, h: 16, state: "idle", windupTimer: 0, hasShell: true, anim: 0 },
    { type: "goomba", x: 2680, y: 96, vx: -0.5, vy: 0, w: 16, h: 16, state: "walk", flatTimer: 0, stainCharges: 2, stained: false, anim: 0 }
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

function canStandUp() {
  const standBox = { x: player.x, y: player.y - (26 - 13), w: player.w, h: 26 };
  for (const t of tiles) {
    if (rectOverlap(standBox, { x: t.x, y: t.y, w: TILE, h: TILE })) {
      return false;
    }
  }
  return true;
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
          playSfx("splat");
        }
        entity.vy = 0;
        entity.onGround = true;
      } else if (entity.vy < 0) {
        entity.y = t.y + TILE;
        entity.vy = 0;
        if (entity === player) {
          spawnBurstSplats(player.x + player.w / 2, entity.y, 4);
          playSfx("splat");
        }
      }
    }
  }

  if (entity === player && entity.vy >= 0) {
    for (const mp of movingPlatforms) {
      const prevBottom = entity.y + entity.h - entity.vy;
      if (
        entity.x + entity.w > mp.x &&
        entity.x < mp.x + mp.w &&
        prevBottom <= mp.y + 4 &&
        entity.y + entity.h >= mp.y
      ) {
        entity.y = mp.y - entity.h;
        if (!wasOnGround && entity.vy > 1.5) {
          player.landTimer = 0.2;
          spawnLandingSplats(player.x + player.w / 2, player.y + player.h);
          playSfx("splat");
        }
        entity.vy = 0;
        entity.onGround = true;
        entity.x += mp.vx;
      }
    }
  }
}

// --- ОБНОВЛЕНИЕ ЛОГИКИ ---
function update(dt) {
  if (gameState === "spawning") {
    stateTimer += dt;
    if (player.y < 86) {
      player.y += 140 * dt;
      player.spawnFrame = Math.min(3, Math.floor(stateTimer * 8));
    } else {
      player.y = 86;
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

  if (gameState === "flag_slide" && flagObj) {
    stateTimer += dt;
    player.x = flagObj.x - player.w + 4;
    if (player.y + player.h < flagObj.bottomY) {
      player.y += 55 * dt;
      flagObj.flagY = Math.min(flagObj.bottomY - 12, flagObj.flagY + 55 * dt);
      if (Math.random() < 0.25) spawnBurstSplats(flagObj.x + 2, player.y + 10, 1);
    } else {
      player.y = flagObj.bottomY - player.h;
      flagObj.bannerStained = true;
      gameState = "win";
      stateTimer = 0;
    }
    return;
  }

  if (gameState === "win") {
    stateTimer += dt;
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

  for (const mp of movingPlatforms) {
    mp.x += mp.vx;
    if (mp.x <= mp.minX || mp.x >= mp.maxX) mp.vx *= -1;
    mp.y += mp.vy;
    if (mp.y <= mp.minY || mp.y >= mp.maxY) mp.vy *= -1;
  }

  const left = keys["ArrowLeft"] || keys["KeyA"];
  const right = keys["ArrowRight"] || keys["KeyD"];
  const jump = keys["Space"] || keys["ArrowUp"] || keys["KeyW"];
  const down = keys["ArrowDown"] || keys["KeyS"];

  const wantsCrouch = Boolean(down && player.onGround);
  if (wantsCrouch) {
    player.crouching = true;
  } else if (player.crouching && canStandUp()) {
    player.crouching = false;
  }

  const targetH = player.crouching ? 13 : 26;
  if (player.h !== targetH) {
    player.y += (player.h - targetH);
    player.h = targetH;
  }

  const speed = player.crouching ? 1.05 : 1.75;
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
    player.vy = -4.65;
    player.onGround = false;
    player.landTimer = 0;
    playSfx("jump");
  }

  player.vy = Math.min(player.vy + 0.22, 5.5);
  moveAndCollide(player, dt);

  if (flagObj && player.x + player.w >= flagObj.x && player.y + player.h >= flagObj.topY) {
    gameState = "flag_slide";
    stateTimer = 0;
    player.crouching = false;
    player.h = 26;
    playSfx("flag");
    return;
  }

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
    player.animTimer += dt * (player.crouching ? 7 : 10);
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
          playSfx("splat");
        } else {
          triggerNormalDeath();
        }
      }
    }

    if (e.type === "koopa") {
      e.vy = Math.min(e.vy + 0.22, 5);
      moveAndCollide(e, dt);

      const dist = Math.abs(player.x - e.x);

      if (e.state === "idle") {
        e.vx = 0;
        if (dist < 145) {
          e.state = "windup";
          e.windupTimer = 0.45;
        }
      } else if (e.state === "windup") {
        e.vx = 0;
        e.windupTimer -= dt;
        if (e.windupTimer <= 0) {
          e.state = "naked";
          e.hasShell = false;
          const dir = player.x < e.x ? -1 : 1;
          e.vx = dir * 0.65;
          playSfx("throw");
          shells.push({
            x: e.x,
            y: e.y - 4,
            vx: dir * 2.3,
            vy: -1.1,
            w: 16,
            h: 16,
            angle: 0,
            active: true
          });
        }
      } else if (e.state === "naked") {
        e.anim += dt * 10;
      }

      if (rectOverlap(player, e)) {
        const stomp = player.vy > 0 && (player.y + player.h - player.vy) <= e.y + 6;
        if (stomp) {
          e.dead = true;
          player.vy = -3.4;
          spawnBurstSplats(e.x + 8, e.y + 8, 5);
          playSfx("splat");
        } else {
          triggerNormalDeath();
        }
      }
    }
  }

  // --- ЛЕТЯЩИЕ СИНИЕ ПАНЦИРИ ---
  for (const s of shells) {
    if (!s.active) continue;
    s.vy = Math.min(s.vy + 0.12, 3.8);
    s.x += s.vx;
    s.y += s.vy;
    s.angle += 0.25;

    for (const t of tiles) {
      if (rectOverlap(s, { x: t.x, y: t.y, w: TILE, h: TILE })) {
        if (s.vy > 0) {
          s.y = t.y - s.h;
          s.vy = -1.7;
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
  spawnBurstSplats(player.x + 7, player.y + 14, 5);
  playSfx("dead");
}

function triggerMeltDeath() {
  gameState = "dead_melt";
  stateTimer = 0;
  spawnBurstSplats(player.x + 7, player.y + 16, 10);
  playSfx("melt");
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

  if (flagObj) {
    ctx.fillStyle = "#d8f878";
    ctx.fillRect(flagObj.x, flagObj.topY, 2, flagObj.bottomY - flagObj.topY);
    ctx.fillStyle = "#00a800";
    ctx.fillRect(flagObj.x - 2, flagObj.topY - 4, 6, 6);
    ctx.fillStyle = flagObj.bannerStained ? "#111111" : "#ffffff";
    ctx.fillRect(flagObj.x - 14, flagObj.flagY, 14, 10);
    if (flagObj.bannerStained) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(flagObj.x - 11, flagObj.flagY + 3, 2, 3);
      ctx.fillRect(flagObj.x - 7, flagObj.flagY + 3, 2, 3);
    }
  }

  for (const mp of movingPlatforms) {
    for (let px = 0; px < mp.w; px += 16) {
      drawSprite("tile_brick", mp.x + px, mp.y, 16, 8);
    }
  }

  for (const e of enemies) {
    if (e.dead) continue;
    if (e.type === "goomba") {
      if (e.state === "flat") {
        drawSprite("goomba_flat", e.x, e.y, 16, 16);
      } else {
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
      let spr = "koopa_1";
      let stepBob = 0;
      if (e.state === "windup") {
        spr = "koopa_2";
        stepBob = 1;
      } else if (e.state === "naked") {
        const isStep2 = Math.floor(e.anim) % 2 === 1;
        spr = isStep2 && SPRITES["koopa_naked_2"].loaded ? "koopa_naked_2" : "koopa_naked";
        stepBob = isStep2 ? 1 : 0;
      }
      const lookRight = e.state === "naked" ? e.vx > 0 : player.x > e.x;

      // 1) Рисуем туловище Купы (16x16)
      drawSprite(spr, e.x, e.y, 16, 16, lookRight);

      // 2) Пришиваем голову выше, чтобы она не наползала на глаз туловища
      if (SPRITES["koopa_head"] && SPRITES["koopa_head"].loaded) {
        const hImg = SPRITES["koopa_head"];
        const hw = hImg.width || 16;
        const hh = hImg.height || 16;
        const headOffsetX = lookRight ? 2 : -2;
        // Подняли голову на 6 пикселей выше (было e.y - hh + 4, стало e.y - hh - 2)
        const headY = e.y - hh - 2 + stepBob;
        drawSprite("koopa_head", e.x + headOffsetX, headY, hw, hh, lookRight);
      }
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

  if (gameState === "win") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText("COURSE CLEAR!", VIEW_W / 2, VIEW_H / 2 - 14);

    ctx.fillStyle = "#aaaaaa";
    ctx.font = "8px monospace";
    ctx.fillText("DISGUISE HELD... FOR NOW", VIEW_W / 2, VIEW_H / 2 + 2);

    if (Math.floor(stateTimer * 2) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillText("TAP OR SPACE TO PLAY AGAIN", VIEW_W / 2, VIEW_H - 22);
    }
  }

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
