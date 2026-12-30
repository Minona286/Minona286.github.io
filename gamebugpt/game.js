const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'menu',
  level: 1,
  xp: 35,
  coins: 0,
  gems: 0,
  giftClaimed: false,
  dailyClaimed: false,
  equippedHat: 'none',
  ownedHats: ['none'],
  roofLevelIndex: 0,
  slimeBounce: 0,
  blinkTimer: 0,
  isBlinking: false
};

const HATS = [
  { id: 'none', name: 'Без шапки', icon: '🚫', price: 0, currency: 'coins', desc: 'Классический Зелёный слизень' },
  { id: 'crown', name: 'Корона Блобополиса', icon: '👑', price: 50, currency: 'coins', desc: 'Для короля мультяшных крыш' },
  { id: 'tophat', name: 'Цилиндр джентльмена', icon: '🎩', price: 80, currency: 'coins', desc: 'Стильный головной убор' },
  { id: 'glasses', name: 'Крутые очки', icon: '🕶️', price: 5, currency: 'gems', desc: 'Защита от солнца на крышах' },
  { id: 'bow', name: 'Красный бантик', icon: '🎀', price: 30, currency: 'coins', desc: 'Милый аксессуар' }
];

const keys = { left: false, right: false, up: false };
window.addEventListener('keydown', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'ArrowUp' || e.code === 'Space' || e.code === 'KeyW') keys.up = true;
});
window.addEventListener('keyup', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  if (e.code === 'ArrowUp' || e.code === 'Space' || e.code === 'KeyW') keys.up = false;
});

function bindTouchBtn(id, keyName) {
  const el = document.getElementById(id);
  el.addEventListener('mousedown', () => keys[keyName] = true);
  el.addEventListener('mouseup', () => keys[keyName] = false);
  el.addEventListener('mouseleave', () => keys[keyName] = false);
  el.addEventListener('touchstart', e => { e.preventDefault(); keys[keyName] = true; });
  el.addEventListener('touchend', e => { e.preventDefault(); keys[keyName] = false; });
}
bindTouchBtn('btn-left', 'left');
bindTouchBtn('btn-right', 'right');
bindTouchBtn('btn-jump', 'up');

canvas.addEventListener('click', e => {
  if (state.screen !== 'menu') return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  if (Math.hypot(x - 455, y - 340) < 110) {
    state.slimeBounce = 18;
    gainXP(10);
    showToast('Зелёный слизень радуется! +10 опыта');
  }
});

function updateUI() {
  document.getElementById('ui-level').textContent = state.level;
  document.getElementById('ui-xp').style.width = state.xp + '%';
  document.getElementById('ui-coins').textContent = state.coins;
  document.getElementById('ui-gems').textContent = state.gems;
  document.getElementById('hud-gems').textContent = state.gems;
  document.getElementById('gift-badge').style.display = state.giftClaimed ? 'none' : 'flex';
}

function gainXP(amount) {
  state.xp += amount;
  if (state.xp >= 100) {
    state.xp -= 100;
    state.level++;
    state.coins += 25;
    showToast(`🎉 Новый уровень ${state.level}! +25 монет`);
  }
  updateUI();
}

function showToast(text) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.style.opacity = '1';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.style.opacity = '0'; }, 2400);
}

function addFreeCurrency(type) {
  if (type === 'coins') {
    state.coins += 50;
    showToast('+50 монет добавлено!');
  } else {
    state.gems += 5;
    showToast('+5 розовых кристаллов!');
  }
  updateUI();
}

function claimGift() {
  if (state.giftClaimed) {
    showToast('Подарок уже получен! Собирай кристаллы на крышах.');
    return;
  }
  state.giftClaimed = true;
  state.coins += 60;
  state.gems += 5;
  gainXP(30);
  updateUI();
  showToast('🎁 Подарок открыт: +60 🪙 и +5 💎!');
}

function claimDailyBonus() {
  if (state.dailyClaimed) {
    showToast('Бонус уже забран! Возвращайся через 12 ч. 34 мин.');
    return;
  }
  state.dailyClaimed = true;
  state.coins += 100;
  state.gems += 3;
  document.getElementById('daily-status').textContent = 'Через: 12 ч. 34 мин.';
  document.getElementById('daily-status').style.color = '#64748b';
  updateUI();
  showToast('📅 Ежедневный бонус: +100 🪙 и +3 💎!');
}

function openModal(type) {
  const overlay = document.getElementById('modal-overlay');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  body.innerHTML = '';

  if (type === 'shop' || type === 'wardrobe') {
    title.textContent = type === 'shop' ? '🏪 Магазин Блобополиса' : '👕 Гардероб Слизня';
    HATS.forEach(hat => {
      const owned = state.ownedHats.includes(hat.id);
      const equipped = state.equippedHat === hat.id;
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        <div class="item-icon">${hat.icon}</div>
        <div class="item-name">${hat.name}</div>
        <div class="item-desc">${hat.desc}</div>
      `;
      const btn = document.createElement('button');
      btn.className = 'action-btn' + (equipped ? ' equipped' : (hat.currency === 'gems' && !owned ? ' gem' : ''));
      if (equipped) {
        btn.textContent = 'Надето';
      } else if (owned) {
        btn.textContent = 'Надеть';
        btn.onclick = () => {
          state.equippedHat = hat.id;
          openModal(type);
          showToast(`Надето: ${hat.name}`);
        };
      } else {
        btn.textContent = `Купить: ${hat.price} ${hat.currency === 'coins' ? '🪙' : '💎'}`;
        btn.onclick = () => {
          if (state[hat.currency] >= hat.price) {
            state[hat.currency] -= hat.price;
            state.ownedHats.push(hat.id);
            state.equippedHat = hat.id;
            updateUI();
            openModal(type);
            showToast(`Куплено и надето: ${hat.name}!`);
          } else {
            showToast('Недостаточно монет или кристаллов!');
          }
        };
      }
      card.appendChild(btn);
      body.appendChild(card);
    });
  } else if (type === 'achievements') {
    title.textContent = '🏆 Достижения';
    const list = [
      { icon: '🏙️', name: 'Житель Блобополиса', desc: 'Запустить игру', done: true },
      { icon: '💎', name: 'Охотник за кристаллами', desc: 'Собрать хотя бы 5 кристаллов', done: state.gems >= 5 },
      { icon: '👑', name: 'Модный слизень', desc: 'Купить любую шапку в магазине', done: state.ownedHats.length > 1 },
      { icon: '🚀', name: 'Покоритель крыш', desc: 'Пройти 1-й уровень на крышах', done: state.roofLevelIndex > 0 }
    ];
    list.forEach(a => {
      body.innerHTML += `
        <div class="item-card" style="opacity:${a.done ? 1 : 0.55}">
          <div class="item-icon">${a.icon}</div>
          <div class="item-name">${a.name}</div>
          <div class="item-desc">${a.desc}</div>
          <div style="font-weight:800;color:${a.done ? '#16a34a' : '#64748b'};font-size:12px;">
            ${a.done ? '✅ Выполнено' : '🔒 В процессе'}
          </div>
        </div>
      `;
    });
  } else if (type === 'gallery') {
    title.textContent = '🖼️ Галерея Блобополиса';
    body.innerHTML = `
      <div class="item-card">
        <div class="item-icon">🌅</div>
        <div class="item-name">Главная площадь</div>
        <div class="item-desc">Зелёный слизень на солнечной лужайке</div>
      </div>
      <div class="item-card">
        <div class="item-icon">🏢</div>
        <div class="item-name">Крыши города</div>
        <div class="item-desc">Прыжки и головоломки с мостами</div>
      </div>
    `;
  } else if (type === 'settings') {
    title.textContent = '⚙️ Настройки';
    body.innerHTML = `
      <div class="item-card" style="grid-column: span 2;">
        <div class="item-name">Управление на ПК</div>
        <div class="item-desc">Стрелки ◀ ▶ или A/D — движение, Пробел / W / ▲ — прыжок</div>
        <button class="action-btn" onclick="addFreeCurrency('coins'); addFreeCurrency('gems');">🎁 Чит-код: +50 монет и +5 кристаллов</button>
      </div>
    `;
  }

  overlay.style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
}
function drawSlime(x, y, scale = 1, facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 56, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#53b822';
  ctx.strokeStyle = '#265c0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-30, 48, 16, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(30, 48, 16, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const grad = ctx.createRadialGradient(-15, -20, 10, 0, 0, 68);
  grad.addColorStop(0, '#9ef048');
  grad.addColorStop(0.65, '#68cf29');
  grad.addColorStop(1, '#489e16');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-54, 15);
  ctx.bezierCurveTo(-58, -32, -32, -55, 0, -55);
  ctx.bezierCurveTo(32, -55, 58, -32, 54, 15);
  ctx.bezierCurveTo(52, 46, 30, 52, 0, 52);
  ctx.bezierCurveTo(-30, 52, -52, 46, -54, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#68cf29';
  ctx.beginPath();
  ctx.moveTo(-6, -53);
  ctx.quadraticCurveTo(-18, -76, 4, -78);
  ctx.quadraticCurveTo(16, -76, 6, -53);
  ctx.fill();
  ctx.stroke();

  for (const ex of [-20, 20]) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ex, -16, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (state.isBlinking) {
      ctx.beginPath();
      ctx.moveTo(ex - 14, -16);
      ctx.lineTo(ex + 14, -16);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(ex + 3, -16, 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex + 5, -19, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#6b141a';
  ctx.beginPath();
  ctx.moveTo(-36, 10);
  ctx.quadraticCurveTo(0, 18, 36, 10);
  ctx.bezierCurveTo(34, 42, -34, 42, -36, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.ellipse(0, 31, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff';
  for (const tx of [-18, 18]) {
    ctx.beginPath();
    ctx.moveTo(tx - 6, 13);
    ctx.lineTo(tx, 22);
    ctx.lineTo(tx + 6, 13);
    ctx.fill();
  }
  for (const tx of [-12, 12]) {
    ctx.beginPath();
    ctx.moveTo(tx - 5, 34);
    ctx.lineTo(tx, 26);
    ctx.lineTo(tx + 5, 34);
    ctx.fill();
  }

  if (state.equippedHat === 'crown') {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#854d0e';
    ctx.beginPath();
    ctx.moveTo(-24, -52);
    ctx.lineTo(-28, -80);
    ctx.lineTo(-10, -66);
    ctx.lineTo(0, -86);
    ctx.lineTo(10, -66);
    ctx.lineTo(28, -80);
    ctx.lineTo(24, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (state.equippedHat === 'tophat') {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#000';
    ctx.fillRect(-34, -58, 68, 8);
    ctx.fillRect(-22, -96, 44, 38);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-22, -66, 44, 7);
  } else if (state.equippedHat === 'glasses') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-38, -26, 32, 18);
    ctx.fillRect(6, -26, 32, 18);
    ctx.fillRect(-6, -22, 12, 5);
  } else if (state.equippedHat === 'bow') {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.lineTo(-22, -68);
    ctx.lineTo(-22, -42);
    ctx.closePath();
    ctx.moveTo(0, -54);
    ctx.lineTo(22, -68);
    ctx.lineTo(22, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawCityBackground(isRoofMode = false) {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#4facfe');
  sky.addColorStop(1, '#a8edea');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const clouds = [[160, 90, 45], [520, 75, 55], [820, 110, 40]];
  for (const [cx, cy, r] of clouds) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.8, cy + 5, r * 0.75, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.8, cy + 8, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const buildings = [
    { x: 40, y: 220, w: 110, h: 250, c: '#7dd3fc' },
    { x: 140, y: 170, w: 130, h: 300, c: '#60a5fa' },
    { x: 260, y: 240, w: 100, h: 230, c: '#93c5fd' },
    { x: 640, y: 190, w: 120, h: 280, c: '#60a5fa' },
    { x: 750, y: 150, w: 140, h: 320, c: '#38bdf8' },
    { x: 880, y: 220, w: 110, h: 250, c: '#7dd3fc' }
  ];
  for (const b of buildings) {
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let wy = b.y + 20; wy < b.y + b.h - 40; wy += 34) {
      for (let wx = b.x + 16; wx < b.x + b.w - 24; wx += 32) {
        ctx.fillRect(wx, wy, 18, 22);
      }
    }
  }

  if (!isRoofMode) {
    ctx.fillStyle = '#84cc16';
    ctx.beginPath();
    ctx.ellipse(250, 440, 360, 110, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.ellipse(780, 450, 380, 120, 0, 0, Math.PI * 2);
    ctx.fill();

    const grass = ctx.createLinearGradient(0, 390, 0, canvas.height);
    grass.addColorStop(0, '#a3e635');
    grass.addColorStop(1, '#4d7c0f');
    ctx.fillStyle = grass;
    ctx.fillRect(0, 405, canvas.width, 160);

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(410, 415);
    ctx.lineTo(500, 415);
    ctx.lineTo(620, 562);
    ctx.lineTo(310, 562);
    ctx.closePath();
    ctx.fill();
  }
}
const ROOF_LEVELS = [
  {
    name: 'Крыши Блобополиса — Уровень 1 (Мост)',
    spawn: { x: 110, y: 320 },
    roofs: [
      { x: 40, y: 390, w: 230, h: 180, color: '#f97316' },
      { x: 470, y: 360, w: 210, h: 210, color: '#8b5cf6' },
      { x: 740, y: 310, w: 220, h: 260, color: '#06b6d4' }
    ],
    switchBtn: { x: 210, y: 376, pressed: false },
    bridge: { x: 270, y: 382, w: 200, h: 18 },
    gems: [
      { x: 160, y: 340, collected: false },
      { x: 370, y: 330, collected: false },
      { x: 575, y: 310, collected: false },
      { x: 780, y: 260, collected: false }
    ],
    portal: { x: 890, y: 255 }
  },
  {
    name: 'Крыши Блобополиса — Уровень 2 (Башни)',
    spawn: { x: 90, y: 380 },
    roofs: [
      { x: 30, y: 440, w: 180, h: 130, color: '#ec4899' },
      { x: 260, y: 360, w: 170, h: 210, color: '#eab308' },
      { x: 640, y: 280, w: 310, h: 290, color: '#10b981' }
    ],
    switchBtn: { x: 380, y: 346, pressed: false },
    bridge: { x: 430, y: 320, w: 210, h: 18 },
    gems: [
      { x: 140, y: 390, collected: false },
      { x: 310, y: 310, collected: false },
      { x: 535, y: 270, collected: false },
      { x: 730, y: 230, collected: false },
      { x: 810, y: 230, collected: false }
    ],
    portal: { x: 900, y: 225 }
  }
];

let player = { x: 110, y: 300, vx: 0, vy: 0, grounded: false, facing: 1 };
let activeLevel = null;

function startRoofGame() {
  state.screen = 'roofs';
  document.getElementById('main-menu-ui').style.display = 'none';
  document.getElementById('gameplay-hud').style.display = 'flex';
  document.getElementById('platformer-controls').style.display = 'flex';
  loadRoofLevel(state.roofLevelIndex % ROOF_LEVELS.length);
}

function loadRoofLevel(idx) {
  const template = ROOF_LEVELS[idx];
  activeLevel = JSON.parse(JSON.stringify(template));
  document.getElementById('hud-title').textContent = activeLevel.name;
  player = { x: activeLevel.spawn.x, y: activeLevel.spawn.y, vx: 0, vy: 0, grounded: false, facing: 1 };
}

function returnToMenu() {
  state.screen = 'menu';
  document.getElementById('main-menu-ui').style.display = 'flex';
  document.getElementById('gameplay-hud').style.display = 'none';
  updateUI();
}

function updateRoofGame() {
  if (keys.left) { player.vx = -4.6; player.facing = -1; }
  else if (keys.right) { player.vx = 4.6; player.facing = 1; }
  else { player.vx *= 0.78; }

  if (keys.up && player.grounded) {
    player.vy = -11.5;
    player.grounded = false;
  }

  player.vy += 0.55;
  player.x += player.vx;
  player.y += player.vy;

  if (player.x < 30) player.x = 30;
  if (player.x > canvas.width - 30) player.x = canvas.width - 30;

  player.grounded = false;

  const platforms = [...activeLevel.roofs];
  if (activeLevel.switchBtn.pressed) {
    platforms.push(activeLevel.bridge);
  }

  for (const p of platforms) {
    if (
      player.vy >= 0 &&
      player.x + 18 > p.x &&
      player.x - 18 < p.x + p.w &&
      player.y + 26 >= p.y &&
      player.y + 26 <= p.y + 24
    ) {
      player.y = p.y - 26;
      player.vy = 0;
      player.grounded = true;
    }
  }

  const sw = activeLevel.switchBtn;
  if (!sw.pressed && Math.hypot(player.x - sw.x, (player.y + 20) - sw.y) < 34) {
    sw.pressed = true;
    showToast('🔘 Кнопка нажата! Мост между крышами выдвинут!');
  }

  for (const g of activeLevel.gems) {
    if (!g.collected && Math.hypot(player.x - g.x, player.y - g.y) < 36) {
      g.collected = true;
      state.gems++;
      state.coins += 5;
      updateUI();
    }
  }

  if (Math.hypot(player.x - activeLevel.portal.x, player.y - activeLevel.portal.y) < 42) {
    state.roofLevelIndex++;
    gainXP(45);
    state.coins += 20;
    showToast('🎉 Уровень на крышах пройден! +20 монет!');
    loadRoofLevel(state.roofLevelIndex % ROOF_LEVELS.length);
  }

  if (player.y > canvas.height + 60) {
    player.x = activeLevel.spawn.x;
    player.y = activeLevel.spawn.y;
    player.vy = 0;
    showToast('Упс! Слизень упал с крыши, пробуем снова!');
  }
}

function drawRoofGame() {
  drawCityBackground(true);

  for (const r of activeLevel.roofs) {
    ctx.fillStyle = r.color;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(r.x - 4, r.y, r.w + 8, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let wy = r.y + 28; wy < canvas.height - 20; wy += 42) {
      for (let wx = r.x + 22; wx < r.x + r.w - 30; wx += 44) {
        ctx.fillRect(wx, wy, 24, 28);
      }
    }
  }

  const sw = activeLevel.switchBtn;
  ctx.fillStyle = '#334155';
  ctx.fillRect(sw.x - 20, sw.y + 6, 40, 8);
  ctx.fillStyle = sw.pressed ? '#22c55e' : '#ef4444';
  ctx.fillRect(sw.x - 14, sw.pressed ? sw.y + 2 : sw.y - 6, 28, sw.pressed ? 4 : 12);

  const br = activeLevel.bridge;
  if (sw.pressed) {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 3;
    ctx.fillRect(br.x, br.y, br.w, br.h);
    ctx.strokeRect(br.x, br.y, br.w, br.h);
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(br.x, br.y, br.w, br.h);
    ctx.setLineDash([]);
  }

  for (const g of activeLevel.gems) {
    if (g.collected) continue;
    ctx.save();
    ctx.translate(g.x, g.y + Math.sin(Date.now() / 220) * 4);
    ctx.fillStyle = '#ec4899';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const pt = activeLevel.portal;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.rotate(Date.now() / 400);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();

  drawSlime(player.x, player.y, 0.48, player.facing);
}

let miniItems = [];
let miniPlayerX = 500;

function startMiniGame() {
  state.screen = 'minigame';
  miniItems = [];
  miniPlayerX = 500;
  document.getElementById('main-menu-ui').style.display = 'none';
  document.getElementById('gameplay-hud').style.display = 'flex';
  document.getElementById('platformer-controls').style.display = 'flex';
  document.getElementById('hud-title').textContent = '🎮 Мини-игра: Лови сладости и кристаллы!';
}

function updateMiniGame() {
  if (keys.left) miniPlayerX -= 7;
  if (keys.right) miniPlayerX += 7;
  miniPlayerX = Math.max(70, Math.min(canvas.width - 70, miniPlayerX));

  if (Math.random() < 0.045) {
    miniItems.push({
      x: 80 + Math.random() * (canvas.width - 160),
      y: -20,
      speed: 3 + Math.random() * 2.5,
      type: Math.random() < 0.25 ? 'gem' : 'coin'
    });
  }

  for (let i = miniItems.length - 1; i >= 0; i--) {
    const it = miniItems[i];
    it.y += it.speed;
    if (Math.hypot(it.x - miniPlayerX, it.y - 440) < 55) {
      if (it.type === 'gem') {
        state.gems++;
        showToast('+1 💎');
      } else {
        state.coins += 5;
      }
      updateUI();
      miniItems.splice(i, 1);
    } else if (it.y > canvas.height + 30) {
      miniItems.splice(i, 1);
    }
  }
}

function drawMiniGame() {
  drawCityBackground(false);
  for (const it of miniItems) {
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(it.type === 'gem' ? '💎' : '🍬', it.x, it.y);
  }
  drawSlime(miniPlayerX, 445, 0.85, 1);
}

function gameLoop() {
  state.blinkTimer++;
  if (state.blinkTimer > 180) state.isBlinking = true;
  if (state.blinkTimer > 192) { state.isBlinking = false; state.blinkTimer = 0; }
  if (state.slimeBounce > 0) state.slimeBounce *= 0.85;

  if (state.screen === 'menu') {
    drawCityBackground(false);
    const bounceY = Math.abs(Math.sin(Date.now() / 320)) * 6 + state.slimeBounce;
    drawSlime(455, 355 - bounceY, 1.35, 1);
  } else if (state.screen === 'roofs') {
    updateRoofGame();
    drawRoofGame();
  } else if (state.screen === 'minigame') {
    updateMiniGame();
    drawMiniGame();
  }

  requestAnimationFrame(gameLoop);
}

updateUI();
gameLoop();
