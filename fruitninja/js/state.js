// --- ГЛОБАЛЬНОЕ СОСТОЯНИЕ И СОХРАНЕНИЯ ---
const GameState = {
  screen: 'SPLASH', // SPLASH, MENU, MODE_SELECT, PLAYING, GAMEOVER
  mode: 'CLASSIC',  // CLASSIC, ZEN, ARCADE, VERSUS, PUSS_IN_BOOTS
  splashTimer: 2.2,

  // Счёт и таймер
  score: 0,
  scoreP2: 0, // Для режима Versus (игрок 2)
  lives: 3,
  timer: 60,

  // Эффекты бананов (Arcade / общие)
  frenzyTimer: 0,
  doubleScoreTimer: 0,
  freezeTimer: 0,

  // Прогресс Кота в сапогах (этап испытаний)
  pibStage: 1,
  pibBeansCollected: 0,
  pibTarget: 15,

  // Постоянные сохранения (localStorage)
  bestScores: JSON.parse(localStorage.getItem('fn_best_scores') || '{"CLASSIC":0,"ZEN":0,"ARCADE":0,"PUSS_IN_BOOTS":0}'),
  coins: parseInt(localStorage.getItem('fn_coins') || '0', 10),
  bpPoints: parseInt(localStorage.getItem('fn_bp') || '0', 10),
  eventPoints: parseInt(localStorage.getItem('fn_event_pts') || '0', 10),

  // Купленные предметы в магазине Гатсу
  ownedItems: JSON.parse(localStorage.getItem('fn_owned_items') || '["blade_classic"]'),
  equippedBlade: localStorage.getItem('fn_equipped_blade') || 'blade_classic',

  // Рандомные блокировки меню за текущую сессию
  locks: {
    halfbrickSinglePlayerLocked: false,
    dragonfruitLocked: false,
    pineappleLocked: false,
    bananaState: 'NORMAL', // NORMAL (50%), MYSTERY (25%), LOCKED (25%)
    shopNinjaWatermelon: false,
    socialAppleAlt: false
  },

  initSessionLocks() {
    // Логотип Halfbrick может случайно заблокировать одиночную игру до перезахода (но не Versus)
    this.locks.halfbrickSinglePlayerLocked = Math.random() < 0.12;
    // Серый драконий фрукт вместо обычного
    this.locks.dragonfruitLocked = Math.random() < 0.25;
    // Заблокированный ананас
    this.locks.pineappleLocked = Math.random() < 0.20;

    // Банан в меню: 25% вопрос, 25% замок, 50% обычный
    const bRoll = Math.random();
    if (bRoll < 0.25) this.locks.bananaState = 'MYSTERY';
    else if (bRoll < 0.50) this.locks.bananaState = 'LOCKED';
    else this.locks.bananaState = 'NORMAL';

    // Арбуз-ниндзя в магазине с 25% шансом
    this.locks.shopNinjaWatermelon = Math.random() < 0.25;
    // Альтернативное социальное яблоко
    this.locks.socialAppleAlt = Math.random() < 0.50;
  },

  addScore(pts, player = 1) {
    const mult = this.doubleScoreTimer > 0 ? 2 : 1;
    const total = pts * mult;
    if (player === 2) {
      this.scoreP2 = Math.max(0, this.scoreP2 + total);
      return total;
    }
    this.score = Math.max(0, this.score + total);
    if (this.bestScores[this.mode] !== undefined && this.score > this.bestScores[this.mode]) {
      this.bestScores[this.mode] = this.score;
      localStorage.setItem('fn_best_scores', JSON.stringify(this.bestScores));
    }
    return total;
  },

  addCoins(amount) {
    this.coins += amount;
    localStorage.setItem('fn_coins', this.coins);
  },

  addBP(amount) {
    this.bpPoints += amount;
    localStorage.setItem('fn_bp', this.bpPoints);
  },

  addEventPoints(amount) {
    this.eventPoints += amount;
    localStorage.setItem('fn_event_pts', this.eventPoints);
  },

  saveInventory() {
    localStorage.setItem('fn_owned_items', JSON.stringify(this.ownedItems));
    localStorage.setItem('fn_equipped_blade', this.equippedBlade);
  },

  resetRun(mode) {
    this.mode = mode;
    this.screen = 'PLAYING';
    this.score = 0;
    this.scoreP2 = 0;
    this.lives = 3;
    this.frenzyTimer = 0;
    this.doubleScoreTimer = 0;
    this.freezeTimer = 0;

    if (mode === 'ARCADE') this.timer = 60;
    else if (mode === 'ZEN') this.timer = 90;
    else if (mode === 'VERSUS') this.timer = 60;
    else if (mode === 'PUSS_IN_BOOTS') {
      this.timer = 45;
      this.pibStage = 1;
      this.pibBeansCollected = 0;
      this.pibTarget = 12;
    }
  }
};

GameState.initSessionLocks();
