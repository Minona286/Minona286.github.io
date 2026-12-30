// --- ФЕЙКОВОЕ 3D В СТИЛЕ DOOM (RAYCASTING + ИНТЕРАКТИВНЫЕ ОБЪЕКТЫ) ---

const LOCATIONS = {
  home: {
    name: "📍 Моя комната",
    floorColor: "#1b1f2a",
    ceilColor: "#10131a",
    wallColor: [75, 85, 110],
    // 1 - стена, 2 - дверь на улицу, 3 - ПК (Авито), 4 - Стол зарядки, 5 - Стол починки, 6 - Выключатель света
    map: [
      [1, 1, 1, 2, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [3, 0, 0, 0, 0, 0, 0, 5],
      [1, 0, 0, 0, 0, 0, 0, 5],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [6, 0, 0, 0, 0, 0, 0, 4],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1]
    ],
    spawn: { x: 3.5, y: 4.5, angle: -Math.PI / 2 },
    objects: {
      2: { label: "🚪 Дверь (Выйти в город)", action: () => openOverlay("city_map") },
      3: { label: "🖥️ Компьютер (Открыть Авито)", action: () => openOverlay("avito") },
      4: { label: "⚡ Стол зарядки (Размножение)", action: () => openOverlay("charging") },
      5: { label: "🛠️ Стол починки (До 5 шт.)", action: () => openOverlay("repair") },
      6: { label: "💡 Выключатель света", action: () => toggleRoomLight() }
    }
  },
  grandma: {
    name: "👵 Дом бабушки",
    floorColor: "#3b281c",
    ceilColor: "#241911",
    wallColor: [135, 98, 72],
    // 2 - дверь домой, 7 - сервант/бабушка
    map: [
      [1, 1, 1, 2, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 7, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1]
    ],
    spawn: { x: 3.5, y: 3.2, angle: -Math.PI / 2 },
    objects: {
      2: { label: "🚪 Дверь (На карту города)", action: () => openOverlay("city_map") },
      7: { label: "👵 Бабушка и старый сервант", action: () => openOverlay("grandma_interact") }
    }
  },
  friend: {
    name: "🎮 Квартира друга",
    floorColor: "#1d2432",
    ceilColor: "#111620",
    wallColor: [64, 92, 128],
    // 2 - дверь, 8 - друг с коробкой техники
    map: [
      [1, 1, 1, 2, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 8, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1]
    ],
    spawn: { x: 3.5, y: 3.2, angle: -Math.PI / 2 },
    objects: {
      2: { label: "🚪 Дверь (На карту города)", action: () => openOverlay("city_map") },
      8: { label: "🧑‍💻 Друг (Коробка с телефонами)", action: () => openOverlay("friend_interact") }
    }
  },
  girlfriend: {
    name: "💖 Квартира девушки",
    floorColor: "#331d2c",
    ceilColor: "#1f111b",
    wallColor: [150, 88, 124],
    // 2 - дверь, 9 - девушка и её зарядка, 6 - выключатель
    map: [
      [1, 1, 1, 2, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 1],
      [6, 0, 0, 9, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1]
    ],
    spawn: { x: 3.5, y: 3.2, angle: -Math.PI / 2 },
    objects: {
      2: { label: "🚪 Дверь (На карту города)", action: () => openOverlay("city_map") },
      9: { label: "👩 Девушка и её iPhone (Зарядка)", action: () => openOverlay("gf_interact") },
      6: { label: "💡 Выключатель света у девушки", action: () => toggleRoomLight() }
    }
  }
};

let currentLocKey = "home";
let player = { x: 3.5, y: 4.5, angle: -Math.PI / 2 };
let keys = {};
let lookedAtTile = null;

function enterLocation(locKey) {
  const loc = LOCATIONS[locKey];
  if (!loc) return;
  currentLocKey = locKey;
  player.x = loc.spawn.x;
  player.y = loc.spawn.y;
  player.angle = loc.spawn.angle;
  document.getElementById("hud-location").textContent = loc.name;
  closeOverlay();
  showToast(`Вы перешли в локацию: <strong>${loc.name}</strong>`);
}

function toggleRoomLight() {
  state.lightOff = !state.lightOff;
  saveState();
  showToast(state.lightOff ? "🌑 Свет выключен! Самое время для сопряжения." : "💡 Свет включен.");
}

// Управление с клавиатуры
window.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (e.code === "KeyE" || e.code === "Space") {
    const overlayOpen = !document.getElementById("ui-overlay").classList.contains("hidden");
    if (!overlayOpen && lookedAtTile) {
      lookedAtTile.action();
    }
  }
  if (e.code === "Escape") {
    closeOverlay();
  }
});

window.addEventListener("keyup", e => {
  keys[e.code] = false;
});

// Привязка сенсорных кнопок
function bindHoldBtn(id, code) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const start = e => { e.preventDefault(); keys[code] = true; };
  const end = e => { e.preventDefault(); keys[code] = false; };
  btn.addEventListener("touchstart", start);
  btn.addEventListener("touchend", end);
  btn.addEventListener("mousedown", start);
  btn.addEventListener("mouseup", end);
  btn.addEventListener("mouseleave", end);
}

bindHoldBtn("btn-up", "KeyW");
bindHoldBtn("btn-down", "KeyS");
bindHoldBtn("btn-left", "KeyA");
bindHoldBtn("btn-right", "KeyD");

document.getElementById("btn-use").addEventListener("click", () => {
  if (lookedAtTile) lookedAtTile.action();
});

// Клик прямо по 3D-холсту
document.getElementById("doom-canvas").addEventListener("click", () => {
  const overlayOpen = !document.getElementById("ui-overlay").classList.contains("hidden");
  if (!overlayOpen && lookedAtTile) {
    lookedAtTile.action();
  }
});

function updatePlayer(dt) {
  const overlayOpen = !document.getElementById("ui-overlay").classList.contains("hidden");
  if (overlayOpen) return;

  const moveSpeed = 3.2 * dt;
  const rotSpeed = 2.4 * dt;

  if (keys["KeyA"] || keys["ArrowLeft"]) player.angle -= rotSpeed;
  if (keys["KeyD"] || keys["ArrowRight"]) player.angle += rotSpeed;

  let dx = 0;
  let dy = 0;
  if (keys["KeyW"] || keys["ArrowUp"]) {
    dx += Math.cos(player.angle) * moveSpeed;
    dy += Math.sin(player.angle) * moveSpeed;
  }
  if (keys["KeyS"] || keys["ArrowDown"]) {
    dx -= Math.cos(player.angle) * moveSpeed;
    dy -= Math.sin(player.angle) * moveSpeed;
  }

  const map = LOCATIONS[currentLocKey].map;
  const margin = 0.25;

  if (dx !== 0) {
    const nx = player.x + dx;
    if (map[Math.floor(player.y)][Math.floor(nx + Math.sign(dx) * margin)] === 0) {
      player.x = nx;
    }
  }
  if (dy !== 0) {
    const ny = player.y + dy;
    if (map[Math.floor(ny + Math.sign(dy) * margin)][Math.floor(player.x)] === 0) {
      player.y = ny;
    }
  }
}

function getTileColor(tileId, side, dist, baseRgb) {
  const nightMult = state.lightOff ? 0.35 : 1.0;
  const shade = (side === 1 ? 0.82 : 1.0) * Math.max(0.22, 1 - dist / 12) * nightMult;

  let r = baseRgb[0], g = baseRgb[1], b = baseRgb[2];
  if (tileId === 2) { r = 160; g = 110; b = 55; }       // Дверь
  else if (tileId === 3) { r = 40; g = 145; b = 230; }   // ПК (Авито)
  else if (tileId === 4) { r = 35; g = 195; b = 135; }   // Зарядка
  else if (tileId === 5) { r = 225; g = 155; b = 45; }   // Стол починки
  else if (tileId === 6) { r = 235; g = 235; b = 90; }   // Выключатель
  else if (tileId === 7) { r = 195; g = 130; b = 160; }  // Бабушка
  else if (tileId === 8) { r = 70; g = 165; b = 220; }   // Друг
  else if (tileId === 9) { r = 235; g = 95; b = 155; }   // Девушка

  return `rgb(${Math.floor(r * shade)}, ${Math.floor(g * shade)}, ${Math.floor(b * shade)})`;
}

function render3D() {
  const canvas = document.getElementById("doom-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const loc = LOCATIONS[currentLocKey];
  const map = loc.map;

  // Потолок и пол
  ctx.fillStyle = state.lightOff ? "#050608" : loc.ceilColor;
  ctx.fillRect(0, 0, w, h / 2);
  ctx.fillStyle = state.lightOff ? "#0a0c10" : loc.floorColor;
  ctx.fillRect(0, h / 2, w, h / 2);

  const fov = Math.PI / 3;
  const numRays = Math.min(w, 320);
  const stripWidth = w / numRays;

  let centerHitTile = 0;
  let centerHitDist = 999;

  for (let i = 0; i < numRays; i++) {
    const rayAngle = player.angle - fov / 2 + (i / numRays) * fov;
    const rayDirX = Math.cos(rayAngle);
    const rayDirY = Math.sin(rayAngle);

    let mapX = Math.floor(player.x);
    let mapY = Math.floor(player.y);

    const deltaDistX = Math.abs(1 / (rayDirX || 0.0001));
    const deltaDistY = Math.abs(1 / (rayDirY || 0.0001));

    let stepX, stepY, sideDistX, sideDistY;
    if (rayDirX < 0) {
      stepX = -1;
      sideDistX = (player.x - mapX) * deltaDistX;
    } else {
      stepX = 1;
      sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
    }
    if (rayDirY < 0) {
      stepY = -1;
      sideDistY = (player.y - mapY) * deltaDistY;
    } else {
      stepY = 1;
      sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
    }

    let hit = 0;
    let side = 0;
    while (hit === 0) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (mapY >= 0 && mapY < map.length && mapX >= 0 && mapX < map[0].length) {
        if (map[mapY][mapX] > 0) hit = map[mapY][mapX];
      } else {
        hit = 1;
      }
    }

    const perpWallDist = (side === 0)
      ? (sideDistX - deltaDistX)
      : (sideDistY - deltaDistY);

    if (i === Math.floor(numRays / 2)) {
      centerHitTile = hit;
      centerHitDist = perpWallDist;
    }

    const lineHeight = Math.floor(h / Math.max(0.1, perpWallDist));
    const drawStart = Math.max(0, Math.floor(-lineHeight / 2 + h / 2));
    const drawEnd = Math.min(h, Math.floor(lineHeight / 2 + h / 2));

    ctx.fillStyle = getTileColor(hit, side, perpWallDist, loc.wallColor);
    ctx.fillRect(i * stripWidth, drawStart, Math.ceil(stripWidth), drawEnd - drawStart);

    // Декоративные таблички/экраны на интерактивных блоках
    if (hit >= 2 && lineHeight > 30) {
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      const boxH = lineHeight * 0.35;
      ctx.fillRect(i * stripWidth, h / 2 - boxH / 2, Math.ceil(stripWidth), boxH);
    }
  }

  // Мини-карта в правом верхнем углу 3D-экрана
  const miniScale = 12;
  const padX = w - map[0].length * miniScale - 14;
  const padY = 14;
  ctx.fillStyle = "rgba(10, 14, 22, 0.75)";
  ctx.fillRect(padX - 4, padY - 4, map[0].length * miniScale + 8, map.length * miniScale + 8);

  for (let r = 0; r < map.length; r++) {
    for (let c = 0; c < map[0].length; c++) {
      const t = map[r][c];
      if (t === 0) continue;
      ctx.fillStyle = t === 1 ? "#475569" : (t === 2 ? "#f59e0b" : "#38bdf8");
      ctx.fillRect(padX + c * miniScale, padY + r * miniScale, miniScale - 1, miniScale - 1);
    }
  }
  ctx.fillStyle = "#10b981";
  ctx.beginPath();
  ctx.arc(padX + player.x * miniScale, padY + player.y * miniScale, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Проверка объекта перед прицелом
  const promptEl = document.getElementById("interact-prompt");
  const obj = loc.objects[centerHitTile];
  if (obj && centerHitDist < 2.6) {
    lookedAtTile = obj;
    promptEl.textContent = `[E / Тап] ${obj.label}`;
    promptEl.classList.remove("hidden");
  } else {
    lookedAtTile = null;
    promptEl.classList.add("hidden");
  }
}

let lastFrameTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  updatePlayer(dt);
  render3D();
  requestAnimationFrame(gameLoop);
}
