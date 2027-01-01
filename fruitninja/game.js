const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let W = window.innerWidth;
let H = window.innerHeight;
function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const ASSETS_LIST = {
  bg: '226564.png',
  splash: 'Screenshot_2015-02-04-21-16-16.webp',
  logo: 'FruitNinja.webp',
  watermelon: 'Fruit_watermelon.webp',
  mango: 'Fruit_mango.webp',
  pineapple: 'Fruit_pineapple.webp',
  coconut: 'Fruit_coconut.webp',
  strawberry: 'Fruit_strawberry.webp',
  green_apple: 'Fruit_apple_green.webp',
  red_apple: 'Fruit_apple_red.webp',
  banana: 'Fruit_banana.webp',
  kiwi: 'Fruit_kiwi.webp',
  lemon: 'Fruit_lemon.webp',
  lime: 'Fruit_lime.webp',
  orange: 'Fruit_orange.webp',
  plum: 'Fruit_plum.webp',
  pear: 'Fruit_pear.webp',
  passionfruit: 'Fruit_passionfruit.webp',
  peach: 'Fruit_peach.webp',
  dragon: 'Fruit_dragon.webp',
  pomegranate: 'Fruit_pomegranate.webp',
  starfruit: 'Starfruit.webp',
  golden_dragon: 'Golden_Dragonfruit.webp',
  berries: 'Bonus_Berries.webp',
  frenzy_banana: 'Frenzy_Banana.webp',
  double_banana: 'Score_2x_Banana.webp',
  freeze_banana: 'Freeze_Banana.webp',
  golden_peach: 'Peachy_Times.webp',
  becoin: 'BeCoin.webp',
  golden_lemon: '%2B1_Second_Lemon.webp',
  berry_blast: 'Berry_Blast.webp',
  tiger_melon: 'Tiger_Melon.webp',
  cherry: 'Cherry.webp',
  vase: 'Fortune_Jars.webp',
  papaya: 'Papaya.webp',
  egg: 'Golden_Egg.webp',
  toy: 'Spin_Tokens.webp',
  present: 'Present_Box.webp',
  red_present: 'Red_Present.webp',
  bells: 'Holly_Bells.webp',
  coin: 'Image.webp',
  ghost_trap: 'Ghost_Trap.webp',
  bomb: 'Bomb.webp',
  bomb_10: '-10_Bomb.webp',
  red_bomb: 'Red_Bomb_Image.webp',
  blue_bomb: 'Skynet.webp',
  pixel_bomb: 'Pixel_bomb.webp',
  ninja_melon: 'Cnmnxcvmnmvxcnv.webp',
  openfeint: 'Nmnmnmnmnmnmnmnmnmnmnn.webp',
  lock_pineapple: 'Bnnmnb.webp',
  star_pear: 'Foto_%281%29_copy.webp',
  vs_strawberry: 'Jfvjdjfvv.webp',
  lock_bean: 'Hvdhvdhvdj.webp',
  mystery_banana: 'Ifufhuffhhj.webp',
  halfbrick_lock: 'Vfjdfjjdfjdfjffjfjfj.webp',
  mystery_box: 'Free_Powerup_Mystery_Box.webp',
  gutsu_crate: "Gutsu's_Crate_(Fruit).webp",
  gray_dragon: 'Coming_Soon_Dragonfruit.webp',
  tomato: 'Tomato.webp',
  balloon: 'Balloons_(Fruit).webp',
  magic_bean: 'Magic_Bean.webp'
};

const IMGS = {};
for (const [k, src] of Object.entries(ASSETS_LIST)) {
  const img = new Image();
  img.src = src;
  IMGS[k] = img;
}

const BASIC_FRUITS = [
  'watermelon', 'mango', 'pineapple', 'coconut', 'strawberry', 'green_apple',
  'red_apple', 'banana', 'kiwi', 'lemon', 'lime', 'orange', 'plum', 'pear',
  'passionfruit', 'peach'
];

const DECOR_FRUITS = [
  'tomato', 'balloon', 'magic_bean', 'bells', 'present',
  'red_present', 'toy', 'cherry', 'berry_blast', 'tiger_melon', 'vase',
  'egg', 'papaya', 'starfruit', 'golden_peach', 'golden_lemon', 'coin', 'dragon'
];

let state = 'SPLASH';
let splashTimer = 1.6;
let gameMode = 'CLASSIC';
let score = 0;
let scoreP2 = 0;
let lives = 3;
let timer = 60;
let bpPoints = Number(localStorage.getItem('fn_bp') || 0);
let coins = Number(localStorage.getItem('fn_coins') || 0);
let mysteryReadyAt = Number(localStorage.getItem('fn_mystery_ready') || 0);
let frenzyTimer = 0;
let doubleTimer = 0;
let freezeTimer = 0;
let waveCount = 0;
let spawnTimer = 0.5;
let mpSpeed = 1.0;
let mpTime = 90;
let newsExpanded = false;

const locks = {
  newGameBlocked: Math.random() < 0.12,
  arcadeMystery: Math.random() < 0.25,
  zenLocked: Math.random() < 0.15,
  comingSoon: Math.random() < 0.12
};

let entities = [];
let halves = [];
let particles = [];
let floatingTexts = [];
let bladePoints = [];
let isDragging = false;

function saveProgress() {
  localStorage.setItem('fn_bp', String(bpPoints));
  localStorage.setItem('fn_coins', String(coins));
  localStorage.setItem('fn_mystery_ready', String(mysteryReadyAt));
}

function addText(x, y, text, color = '#fff', size = 24) {
  floatingTexts.push({ x, y, text, color, size, life: 1.1 });
}

function spawnParticles(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 80 + Math.random() * 260;
    particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: 3 + Math.random() * 5,
      color,
      life: 0.7 + Math.random() * 0.4
    });
  }
}

function getMysteryRemainingSec() {
  return Math.max(0, Math.ceil((mysteryReadyAt - Date.now()) / 1000));
}

function formatMMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function getMenuButtons() {
  const s = Math.min(W, H);
  if (state === 'MENU') {
    return [
      { id: 'DOJO', label: 'DOJO', x: W * 0.22, y: H * 0.56, r: s * 0.125, ring: '#2980b9', img: 'mango' },
      {
        id: 'NEW_GAME',
        label: locks.newGameBlocked ? 'LOCKED' : 'NEW GAME',
        x: W * 0.45, y: H * 0.50, r: s * 0.155,
        ring: locks.newGameBlocked ? '#e67e22' : '#2ecc71',
        img: locks.newGameBlocked ? 'halfbrick_lock' : 'watermelon',
        blocked: locks.newGameBlocked
      },
      {
        id: 'MULTIPLAYER',
        label: 'MULTIPLAYER',
        x: W * 0.68, y: H * 0.56, r: s * 0.125,
        ring: '#e74c3c',
        img: 'vs_strawberry',
        clipCircle: true
      },
      {
        id: 'EXTRAS',
        label: 'EXTRAS',
        x: W * 0.87, y: H * 0.40, r: s * 0.095,
        ring: '#9b59b6',
        img: 'kiwi'
      },
      {
        id: 'GAMECENTER',
        label: 'GAME CENTER',
        x: W * 0.86, y: H * 0.76, r: s * 0.088,
        ring: '#27ae60',
        img: 'openfeint'
      }
    ];
  }
  if (state === 'MODE_SELECT') {
    return [
      {
        id: 'START_CLASSIC',
        label: 'CLASSIC',
        x: W * 0.25, y: H * 0.50, r: s * 0.145,
        ring: '#2980b9',
        img: 'watermelon'
      },
      {
        id: 'START_ARCADE',
        label: 'ARCADE MODE',
        x: W * 0.52, y: H * 0.35, r: s * 0.145,
        ring: '#f1c40f',
        img: locks.arcadeMystery ? 'mystery_banana' : 'banana'
      },
      {
        id: 'START_ZEN',
        label: locks.zenLocked ? 'LOCKED' : (locks.comingSoon ? 'SOON' : 'ZEN MODE'),
        x: W * 0.77, y: H * 0.53, r: s * 0.145,
        ring: '#27ae60',
        img: locks.comingSoon ? 'gray_dragon' : (locks.zenLocked ? 'lock_pineapple' : 'red_apple'),
        blocked: locks.zenLocked || locks.comingSoon
      },
      {
        id: 'START_PUSS',
        label: 'PUSS IN BOOTS',
        x: W * 0.50, y: H * 0.74, r: s * 0.11,
        ring: '#e67e22',
        img: 'magic_bean'
      },
      {
        id: 'BACK_MENU',
        label: 'BACK',
        x: W * 0.10, y: H * 0.82, r: s * 0.09,
        ring: '#c0392b',
        img: 'bomb'
      }
    ];
  }
  if (state === 'DOJO') {
    const rem = getMysteryRemainingSec();
    return [
      {
        id: 'FRUIT_STORE',
        label: 'FRUIT STORE',
        sub: 'CLOSED',
        x: W * 0.25, y: H * 0.48, r: s * 0.135,
        ring: '#8e44ad',
        img: 'ninja_melon',
        blocked: true
      },
      {
        id: 'MYSTERY_BOX',
        label: rem > 0 ? formatMMSS(rem) : 'DAILY BOX',
        sub: rem > 0 ? 'WAIT' : 'SLICE 1-5!',
        x: W * 0.51, y: H * 0.38, r: s * 0.135,
        ring: rem > 0 ? '#7f8c8d' : '#f1c40f',
        img: 'mystery_box',
        cooldown: rem > 0
      },
      {
        id: 'GUTSU_CART',
        label: "GUTSU'S CART",
        sub: 'COINS: ' + coins,
        x: W * 0.76, y: H * 0.50, r: s * 0.145,
        ring: '#2980b9',
        img: 'gutsu_crate'
      },
      {
        id: 'BACK_MENU',
        label: 'BACK',
        x: W * 0.10, y: H * 0.82, r: s * 0.09,
        ring: '#c0392b',
        img: 'bomb'
      }
    ];
  }
  if (state === 'EXTRAS') {
    return [
      { id: 'EX_ABOUT', label: 'ABOUT', x: W * 0.28, y: H * 0.48, r: s * 0.135, ring: '#e67e22', img: 'pomegranate' },
      { id: 'EX_REWARDS', label: 'REWARDS', sub: 'BP: ' + bpPoints, x: W * 0.52, y: H * 0.42, r: s * 0.135, ring: '#e74c3c', img: 'strawberry' },
      { id: 'EX_SOCIAL', label: 'SOCIAL', x: W * 0.75, y: H * 0.48, r: s * 0.135, ring: '#3498db', img: 'kiwi' },
      { id: 'BACK_MENU', label: 'BACK', x: W * 0.10, y: H * 0.82, r: s * 0.09, ring: '#c0392b', img: 'bomb' }
    ];
  }
  if (state === 'MULTIPLAYER') {
    return [
      { id: 'MP_CLASSIC', label: 'CLASSIC ATTACK', x: W * 0.32, y: H * 0.55, r: s * 0.135, ring: '#2980b9', img: 'watermelon' },
      { id: 'MP_ZEN', label: 'ZEN DUEL', sub: mpTime + 'S', x: W * 0.56, y: H * 0.48, r: s * 0.135, ring: '#e74c3c', img: 'red_apple' },
      { id: 'MP_ONLINE', label: 'ONLINE', x: W * 0.79, y: H * 0.55, r: s * 0.125, ring: '#f1c40f', img: 'vs_strawberry', clipCircle: true },
      { id: 'BACK_MENU', label: 'BACK', x: W * 0.10, y: H * 0.82, r: s * 0.09, ring: '#c0392b', img: 'bomb' }
    ];
  }
  return [];
}

function startGame(mode) {
  gameMode = mode;
  state = 'PLAYING';
  score = 0;
  scoreP2 = 0;
  lives = 3;
  timer = (mode === 'ARCADE') ? 60 : ((mode === 'MP') ? mpTime : 90);
  frenzyTimer = 0;
  doubleTimer = 0;
  freezeTimer = 0;
  waveCount = 0;
  spawnTimer = 0.4;
  entities = [];
  halves = [];
  particles = [];
  floatingTexts = [];
}

function pickEntityType() {
  if (gameMode === 'PUSS') {
    const r = Math.random();
    if (r < 0.65) return 'tomato';
    if (r < 0.85) return 'balloon';
    if (r < 0.96) return 'magic_bean';
    return 'bomb';
  }
  if (gameMode === 'MP') {
    const r = Math.random();
    if (r < 0.12) return 'red_bomb';
    if (r < 0.24) return 'blue_bomb';
    return BASIC_FRUITS[Math.floor(Math.random() * BASIC_FRUITS.length)];
  }
  const r = Math.random();
  if (gameMode !== 'ZEN' && frenzyTimer <= 0 && r < 0.14) {
    if (Math.random() < 0.015) return 'pixel_bomb';
    if (gameMode === 'ARCADE' && Math.random() < 0.45) return 'bomb_10';
    return 'bomb';
  }
  if (r < 0.16) return 'dragon';
  if (r < 0.185) return 'starfruit';
  if (r < 0.22) return 'pomegranate';
  if (r < 0.24) return 'golden_dragon';
  if (r < 0.26) return 'berries';
  if (gameMode === 'ARCADE' && r < 0.34) {
    const b = ['frenzy_banana', 'double_banana', 'freeze_banana'];
    return b[Math.floor(Math.random() * b.length)];
  }
  if (r < 0.38) {
    const t = ['golden_peach', 'becoin', 'golden_lemon'];
    return t[Math.floor(Math.random() * t.length)];
  }
  if (r < 0.46) {
    const sp = ['berry_blast', 'tiger_melon', 'cherry', 'vase', 'papaya', 'egg', 'present', 'red_present', 'bells', 'coin', 'ghost_trap'];
    return sp[Math.floor(Math.random() * sp.length)];
  }
  return BASIC_FRUITS[Math.floor(Math.random() * BASIC_FRUITS.length)];
}

function spawnEntity(forcedType = null, fromSide = false, customX = null, customY = null) {
  const type = forcedType || pickEntityType();
  const side = fromSide || ['pomegranate', 'starfruit', 'frenzy_banana', 'double_banana', 'freeze_banana', 'papaya'].includes(type);
  const baseSize = Math.min(W, H) * 0.115;
  let x, y, vx, vy;
  if (customX !== null && customY !== null) {
    x = customX;
    y = customY;
    vx = (Math.random() - 0.5) * 320;
    vy = -350 - Math.random() * 200;
  } else if (side) {
    const left = Math.random() < 0.5;
    x = left ? -30 : W + 30;
    y = H * (0.35 + Math.random() * 0.4);
    vx = (left ? 1 : -1) * (W * (0.45 + Math.random() * 0.25));
    vy = -H * (0.55 + Math.random() * 0.25);
  } else {
    x = W * (0.15 + Math.random() * 0.7);
    y = H + 40;
    vx = (W * 0.5 - x) * (0.4 + Math.random() * 0.5);
    vy = -H * (1.05 + Math.random() * 0.22);
  }
  if (waveCount < 10 && gameMode !== 'MP') {
    vx *= 0.75;
    vy *= 0.88;
  }
  let hp = 1;
  if (type === 'pomegranate') hp = 30;
  if (type === 'golden_dragon') hp = 10;

  entities.push({
    type,
    x, y, vx, vy,
    r: type === 'pomegranate' || type === 'golden_dragon' ? baseSize * 0.65 : baseSize * 0.5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 5,
    hp,
    hitCooldown: 0,
    isDecor: false
  });
}

function sliceEntity(ent, sliceAngle) {
  const mult = doubleTimer > 0 ? 2 : 1;
  if (ent.isDecor) {
    spawnHalves(ent, sliceAngle);
    spawnParticles(ent.x, ent.y, '#ff9f43', 10);
    ent.dead = true;
    return;
  }

  if (ent.type === 'bomb') {
    spawnParticles(ent.x, ent.y, '#ff4757', 35);
    state = 'GAMEOVER';
    return;
  }
  if (ent.type === 'pixel_bomb') {
    addText(ent.x, ent.y, 'SAFE PIXEL!', '#a29bfe', 22);
    ent.dead = true;
    return;
  }
  if (ent.type === 'bomb_10') {
    timer = Math.max(0, timer - 10);
    score = Math.max(0, score - 10);
    addText(ent.x, ent.y, '-10!', '#9b59b6', 32);
    spawnParticles(ent.x, ent.y, '#9b59b6', 25);
    ent.dead = true;
    return;
  }
  if (ent.type === 'red_bomb') {
    score = Math.max(0, score - 10);
    addText(ent.x, ent.y, '-10 P1', '#e74c3c', 26);
    ent.dead = true;
    return;
  }
  if (ent.type === 'blue_bomb') {
    scoreP2 = Math.max(0, scoreP2 - 10);
    addText(ent.x, ent.y, '-10 P2', '#3498db', 26);
    ent.dead = true;
    return;
  }

  if (ent.hp > 1) {
    if (ent.hitCooldown <= 0) {
      ent.hp--;
      ent.hitCooldown = 0.08;
      ent.vy = Math.min(ent.vy, -180);
      spawnParticles(ent.x, ent.y, '#ff6b81', 8);
      addText(ent.x, ent.y - 20, ent.hp + '', '#ffeaa7', 24);
      if (ent.hp <= 0) {
        const pts = (ent.type === 'golden_dragon' ? 50 : 30) * mult;
        score += pts;
        addText(ent.x, ent.y, '+' + pts, '#f1c40f', 36);
        spawnHalves(ent, sliceAngle);
        ent.dead = true;
      }
    }
    return;
  }

  let pts = 1;
  if (ent.type === 'dragon') pts = 50;
  else if (['berry_blast', 'tiger_melon', 'cherry'].includes(ent.type)) pts = 5;
  else if (ent.type === 'toy') pts = 2 + Math.floor(Math.random() * 6);
  else if (ent.type === 'starfruit') {
    bpPoints += 200;
    saveProgress();
    addText(ent.x, ent.y, '+200 BP', '#f1c40f', 28);
    pts = 0;
  } else if (ent.type === 'papaya') {
    bpPoints += 50;
    saveProgress();
    addText(ent.x, ent.y, 'PAPAYA STORM!', '#2ecc71', 26);
    entities.forEach(o => { if (o !== ent && !o.type.includes('bomb')) o.autoSlice = true; });
  } else if (ent.type === 'frenzy_banana') {
    frenzyTimer = 5;
    addText(ent.x, ent.y, 'FRENZY!', '#f39c12', 32);
  } else if (ent.type === 'double_banana') {
    doubleTimer = 8;
    addText(ent.x, ent.y, '2X SCORE!', '#3498db', 32);
  } else if (ent.type === 'freeze_banana') {
    freezeTimer = 6;
    addText(ent.x, ent.y, 'FREEZE!', '#74b9ff', 32);
  } else if (ent.type === 'golden_peach' || ent.type === 'becoin') {
    timer += 2;
    addText(ent.x, ent.y, '+2s', '#ff7675', 30);
  } else if (ent.type === 'golden_lemon') {
    timer += 1;
    addText(ent.x, ent.y, '+1s', '#ffeaa7', 30);
  } else if (ent.type === 'vase') {
    for (let i = 0; i < 3; i++) spawnEntity(BASIC_FRUITS[Math.floor(Math.random() * BASIC_FRUITS.length)], false, ent.x, ent.y);
  } else if (ent.type === 'egg') {
    if (Math.random() < 0.5) spawnEntity('toy', false, ent.x, ent.y);
  } else if (ent.type === 'present' || ent.type === 'red_present') {
    addText(ent.x, ent.y, Math.random() < 0.5 ? ':D' : '>:(', '#fd79a8', 32);
  } else if (ent.type === 'bells') {
    bpPoints += 25;
    saveProgress();
    addText(ent.x, ent.y, '+25 EVENT', '#ffeaa7', 26);
  } else if (ent.type === 'coin') {
    coins += 1;
    saveProgress();
    addText(ent.x, ent.y, '+1 COIN', '#f1c40f', 28);
  } else if (ent.type === 'ghost_trap') {
    addText(ent.x, ent.y, 'GHOSTS!', '#a29bfe', 28);
  }

  if (['berry_blast', 'tiger_melon'].includes(ent.type)) {
    entities.forEach(o => {
      if (o !== ent && !o.type.includes('bomb') && Math.hypot(o.x - ent.x, o.y - ent.y) < 180) {
        o.autoSlice = true;
      }
    });
  }

  if (pts > 0) {
    const gained = pts * mult;
    if (gameMode === 'MP' && ent.y < H * 0.5) scoreP2 += gained;
    else score += gained;
    addText(ent.x, ent.y, '+' + gained, mult > 1 ? '#3498db' : '#fff', 26);
  }

  spawnHalves(ent, sliceAngle);
  spawnParticles(ent.x, ent.y, '#ff4757', 12);
  ent.dead = true;
}

function spawnHalves(ent, angle) {
  for (let side of [-1, 1]) {
    halves.push({
      type: ent.type,
      x: ent.x,
      y: ent.y,
      vx: ent.vx + Math.cos(angle + Math.PI / 2) * side * 120,
      vy: ent.vy - 60,
      r: ent.r,
      rot: ent.rot,
      vrot: ent.vrot + side * 4,
      side,
      life: 1.2
    });
  }
}

function getNewsRect() {
  return { x: W * 0.04, y: H * 0.84, w: Math.min(260, W * 0.34), h: H * 0.12 };
}

function handleMenuCut(x, y) {
  if (state === 'MENU') {
    const nr = getNewsRect();
    if (x >= nr.x && x <= nr.x + nr.w && y >= nr.y && y <= nr.y + nr.h) {
      newsExpanded = !newsExpanded;
      return;
    }
  }
  const btns = getMenuButtons();
  for (const b of btns) {
    if (Math.hypot(x - b.x, y - b.y) <= b.r) {
      spawnParticles(b.x, b.y, b.ring, 18);
      if (b.blocked) {
        addText(b.x, b.y - 20, b.id === 'FRUIT_STORE' ? 'STORE CLOSED!' : 'LOCKED!', '#e74c3c', 24);
        return;
      }
      if (b.id === 'MYSTERY_BOX') {
        const rem = getMysteryRemainingSec();
        if (rem > 0) {
          addText(b.x, b.y - 20, 'WAIT ' + formatMMSS(rem), '#bdc3c7', 22);
        } else {
          const reward = 1 + Math.floor(Math.random() * 5);
          coins += reward;
          mysteryReadyAt = Date.now() + 5 * 60 * 1000;
          saveProgress();
          spawnParticles(b.x, b.y, '#f1c40f', 28);
          addText(b.x, b.y - 25, '+' + reward + ' COINS!', '#f1c40f', 28);
        }
        return;
      }
      if (b.id === 'NEW_GAME') state = 'MODE_SELECT';
      else if (b.id === 'DOJO') state = 'DOJO';
      else if (b.id === 'MULTIPLAYER') state = 'MULTIPLAYER';
      else if (b.id === 'EXTRAS') state = 'EXTRAS';
      else if (b.id === 'BACK_MENU') state = 'MENU';
      else if (b.id === 'START_CLASSIC') startGame('CLASSIC');
      else if (b.id === 'START_ARCADE') startGame('ARCADE');
      else if (b.id === 'START_ZEN') startGame('ZEN');
      else if (b.id === 'START_PUSS') startGame('PUSS');
      else if (b.id === 'MP_CLASSIC' || b.id === 'MP_ZEN' || b.id === 'MP_ONLINE') startGame('MP');
      else if (b.id === 'GUTSU_CART') {
        if (coins >= 5) {
          coins -= 5;
          bpPoints += 100;
          saveProgress();
          addText(b.x, b.y, '+100 BP!', '#2ecc71', 26);
        } else {
          addText(b.x, b.y, 'NEED 5 COINS', '#f1c40f', 22);
        }
      } else {
        addText(b.x, b.y, b.label, '#fff', 22);
      }
      return;
    }
  }
}

function pointerDown(x, y) {
  isDragging = true;
  bladePoints = [{ x, y, t: performance.now() }];
  if (state === 'GAMEOVER') state = 'MENU';
  else if (state !== 'PLAYING' && state !== 'SPLASH') handleMenuCut(x, y);
}

function pointerMove(x, y) {
  if (!isDragging) return;
  const prev = bladePoints[bladePoints.length - 1];
  bladePoints.push({ x, y, t: performance.now() });
  if (bladePoints.length > 14) bladePoints.shift();

  if (prev) {
    const angle = Math.atan2(y - prev.y, x - prev.x);
    if (state === 'PLAYING' || state === 'MENU') {
      for (const ent of entities) {
        if (!ent.dead && distToSegment(ent.x, ent.y, prev.x, prev.y, x, y) <= ent.r * 1.15) {
          sliceEntity(ent, angle);
        }
      }
    }
    if (state !== 'PLAYING' && state !== 'SPLASH' && state !== 'GAMEOVER') {
      handleMenuCut(x, y);
    }
  }
}

function pointerUp() {
  isDragging = false;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

canvas.addEventListener('pointerdown', e => pointerDown(e.clientX, e.clientY));
canvas.addEventListener('pointermove', e => pointerMove(e.clientX, e.clientY));
window.addEventListener('pointerup', pointerUp);

function drawBackground() {
  const bg = IMGS.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const srcY = bg.naturalHeight * 0.5;
    const srcH = bg.naturalHeight * 0.5;
    ctx.drawImage(bg, 0, srcY, bg.naturalWidth, srcH, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#3d2314';
    ctx.fillRect(0, 0, W, H);
  }
}

function drawLogoOneLine() {
  const logo = IMGS.logo;
  if (!logo || !logo.complete || logo.naturalWidth === 0) return;
  const lw = logo.naturalWidth;
  const lh = logo.naturalHeight;
  const targetH = Math.min(H * 0.16, 86);
  const scale = targetH / (lh * 0.45);
  const w1 = lw * scale;
  const w2 = lw * scale;
  const totalW = w1 + w2 * 0.88;
  const startX = (W - totalW) * 0.5;
  const topY = H * 0.035;
  ctx.drawImage(logo, 0, 0, lw, lh * 0.46, startX, topY, w1, targetH);
  ctx.drawImage(logo, 0, lh * 0.54, lw, lh * 0.46, startX + w1 * 0.90, topY + targetH * 0.05, w2, targetH);
}

function drawZodiacCircle() {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.15)';
  ctx.lineWidth = Math.min(W, H) * 0.06;
  ctx.beginPath();
  ctx.arc(W * 0.51, H * 0.50, Math.min(W, H) * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawNewsBoard() {
  const nr = getNewsRect();
  ctx.save();
  ctx.fillStyle = '#5c3317';
  ctx.strokeStyle = '#2d1608';
  ctx.lineWidth = 3;
  ctx.fillRect(nr.x, nr.y, nr.w, nr.h);
  ctx.strokeRect(nr.x, nr.y, nr.w, nr.h);
  ctx.fillStyle = '#f1c40f';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NEWS', nr.x + 10, nr.y + 18);
  ctx.fillStyle = '#fff';
  ctx.font = '11px sans-serif';
  ctx.fillText('COINS: ' + coins + ' | BP: ' + bpPoints, nr.x + 10, nr.y + 35);
  ctx.restore();
}

function drawRingButton(b) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fill();
  ctx.lineWidth = Math.max(5, b.r * 0.13);
  ctx.strokeStyle = b.ring;
  ctx.stroke();

  const img = IMGS[b.img];
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    if (b.clipCircle) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.82, 0, Math.PI * 2);
      ctx.clip();
    }
    if (b.cooldown) ctx.globalAlpha = 0.45;
    const ir = b.r * 0.68;
    ctx.drawImage(img, b.x - ir, b.y - ir, ir * 2, ir * 2);
    ctx.restore();
  }

  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.font = `bold ${Math.max(11, Math.round(b.r * 0.24))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.strokeText(b.label, b.x, b.y + b.r + 16);
  ctx.fillText(b.label, b.x, b.y + b.r + 16);

  if (b.sub) {
    ctx.fillStyle = b.cooldown ? '#bdc3c7' : '#f1c40f';
    ctx.font = `bold ${Math.max(10, Math.round(b.r * 0.19))}px sans-serif`;
    ctx.strokeText(b.sub, b.x, b.y + b.r + 31);
    ctx.fillText(b.sub, b.x, b.y + b.r + 31);
  }
  ctx.restore();
}

let lastTime = performance.now();
function loop(now) {
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state === 'SPLASH') {
    splashTimer -= rawDt;
    const sp = IMGS.splash;
    if (sp && sp.complete && sp.naturalWidth > 0) {
      ctx.drawImage(sp, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
    }
    if (splashTimer <= 0) state = 'MENU';
    requestAnimationFrame(loop);
    return;
  }

  drawBackground();

  const dt = (state === 'PLAYING' && freezeTimer > 0) ? rawDt * 0.45 : rawDt;
  if (frenzyTimer > 0) frenzyTimer -= rawDt;
  if (doubleTimer > 0) doubleTimer -= rawDt;
  if (freezeTimer > 0) freezeTimer -= rawDt;

  if (state === 'MENU') {
    spawnTimer -= rawDt;
    if (spawnTimer <= 0) {
      spawnTimer = 1.6;
      const d = DECOR_FRUITS[Math.floor(Math.random() * DECOR_FRUITS.length)];
      spawnEntity(d);
      entities[entities.length - 1].isDecor = true;
    }
  }

  if (state === 'PLAYING') {
    if (gameMode !== 'CLASSIC' && freezeTimer <= 0) {
      timer -= rawDt;
      if (timer <= 0) {
        timer = 0;
        state = 'GAMEOVER';
      }
    }
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      if (frenzyTimer > 0) {
        spawnTimer = 0.22;
        spawnEntity(BASIC_FRUITS[Math.floor(Math.random() * BASIC_FRUITS.length)], true);
      } else {
        waveCount++;
        const count = waveCount <= 10 ? 1 : Math.min(6, 1 + Math.floor((waveCount - 8) / 3));
        spawnTimer = waveCount <= 10 ? 1.55 : Math.max(0.9, 1.8 - waveCount * 0.02);
        for (let i = 0; i < count; i++) spawnEntity();
      }
    }
  }

  for (const ent of entities) {
    if (ent.autoSlice && !ent.dead) sliceEntity(ent, 0);
    if (ent.hitCooldown > 0) ent.hitCooldown -= rawDt;
    ent.x += ent.vx * dt;
    ent.y += ent.vy * dt;
    ent.vy += H * 0.85 * dt;
    ent.rot += ent.vrot * dt;

    if (ent.type === 'golden_dragon' && ent.y > H - ent.r && ent.vy > 0 && ent.hp > 0) {
      ent.y = H - ent.r;
      ent.vy = -H * 0.95;
    }

    if (ent.y > H + 90 && ent.vy > 0) {
      if (state === 'PLAYING' && gameMode === 'CLASSIC' && !ent.dead && !ent.type.includes('bomb')) {
        lives--;
        if (lives <= 0) state = 'GAMEOVER';
      }
      ent.dead = true;
    }

    if (!ent.dead) {
      ctx.save();
      ctx.translate(ent.x, ent.y);
      ctx.rotate(ent.rot);
      const img = IMGS[ent.type];
      if (img && img.complete && img.naturalWidth > 0) {
        if (ent.type === 'berries') {
          const fw = img.naturalWidth / 3;
          const frame = Math.floor((now / 120) % 3);
          ctx.drawImage(img, frame * fw, 0, fw, img.naturalHeight, -ent.r, -ent.r, ent.r * 2, ent.r * 2);
        } else {
          ctx.drawImage(img, -ent.r, -ent.r, ent.r * 2, ent.r * 2);
        }
      }
      ctx.restore();
    }
  }
  entities = entities.filter(e => !e.dead);

  for (const h of halves) {
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.vy += H * 0.9 * dt;
    h.rot += h.vrot * dt;
    h.life -= rawDt;
    const img = IMGS[h.type];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot);
      const sx = h.side < 0 ? 0 : img.naturalWidth * 0.5;
      ctx.drawImage(img, sx, 0, img.naturalWidth * 0.5, img.naturalHeight, h.side < 0 ? -h.r : 0, -h.r, h.r, h.r * 2);
      ctx.restore();
    }
  }
  halves = halves.filter(h => h.life > 0);

  for (const p of particles) {
    p.x += p.vx * rawDt;
    p.y += p.vy * rawDt;
    p.life -= rawDt;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  particles = particles.filter(p => p.life > 0);

  if (state === 'MENU') {
    drawLogoOneLine();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(14, 14, 155, 38);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SLICE FRUIT TO BEGIN', 22, 38);
    drawNewsBoard();
    getMenuButtons().forEach(drawRingButton);
  } else if (state !== 'PLAYING' && state !== 'GAMEOVER') {
    drawZodiacCircle();
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.replace('_', ' '), W * 0.5, 40);
    getMenuButtons().forEach(drawRingButton);
  }

  if (state === 'PLAYING') {
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(score, 20, 44);

    if (gameMode === 'CLASSIC') {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e74c3c';
      ctx.fillText('X '.repeat(Math.max(0, 3 - lives)) + 'O '.repeat(Math.max(0, lives)), W - 20, 44);
    } else {
      ctx.textAlign = 'right';
      ctx.fillStyle = freezeTimer > 0 ? '#74b9ff' : '#fff';
      ctx.fillText(Math.ceil(timer) + 's', W - 20, 44);
    }

    if (gameMode === 'MP') {
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.5);
      ctx.lineTo(W, H * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#3498db';
      ctx.textAlign = 'left';
      ctx.fillText('P2: ' + scoreP2, 20, H * 0.5 - 12);
    }
  }

  if (state === 'GAMEOVER') {
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', W * 0.5, H * 0.42);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('SCORE: ' + score, W * 0.5, H * 0.54);
    ctx.fillStyle = '#fff';
    ctx.font = '18px sans-serif';
    ctx.fillText('TAP ANYWHERE FOR MENU', W * 0.5, H * 0.66);
  }

  for (const ft of floatingTexts) {
    ft.y -= 45 * rawDt;
    ft.life -= rawDt;
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.fillStyle = ft.color;
    ctx.font = `bold ${ft.size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.globalAlpha = 1;
  }
  floatingTexts = floatingTexts.filter(ft => ft.life > 0);

  if (bladePoints.length > 1) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bladePoints[0].x, bladePoints[0].y);
    for (let i = 1; i < bladePoints.length; i++) {
      ctx.lineTo(bladePoints[i].x, bladePoints[i].y);
    }
    ctx.stroke();
    if (!isDragging) bladePoints.shift();
  }

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
