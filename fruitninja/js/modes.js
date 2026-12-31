// --- ЛОГИКА ИГРОВЫХ РЕЖИМОВ И СПАВН ВОЛН ---
const Modes = {
  spawnTimer: 0,
  waveInterval: 2.1,
  frenzySpawnTimer: 0,
  totalSpawnedInRun: 0,
  arcadeFinaleSpawned: false,
  comboCounts: { 1: 0, 2: 0 },
  comboTimers: { 1: 0, 2: 0 },
  lastSlicePos: { 1: { x: 0, y: 0 }, 2: { x: 0, y: 0 } },

  // Боковые спецпредметы (разноцветные бананы, гранат, зелёные штуки — летят со стороны)
  SIDE_SPECIAL_POOL: [
    { id: 'banana_frenzy', kind: 'SPECIAL', size: 102, juice: 'rgba(255, 190, 11, 0.8)' },
    { id: 'banana_double', kind: 'SPECIAL', size: 102, juice: 'rgba(76, 201, 240, 0.8)' },
    { id: 'banana_freeze', kind: 'SPECIAL', size: 102, juice: 'rgba(144, 224, 239, 0.8)' },
    { id: 'pomegranate',   kind: 'SPECIAL', size: 118, juice: 'rgba(210, 20, 55, 0.85)', maxHits: 30 },
    { id: 'leafy_papaya',  kind: 'SPECIAL', size: 96,  juice: 'rgba(138, 201, 38, 0.8)' },
    { id: 'starfruit',     kind: 'SPECIAL', size: 96,  juice: 'rgba(215, 255, 65, 0.85)' }
  ],

  // Обычные спецпредметы, вылетающие снизу
  BOTTOM_SPECIAL_POOL: [
    { id: 'golden_peach',        kind: 'SPECIAL', size: 88,  juice: 'rgba(255, 209, 102, 0.8)' },
    { id: 'alt_golden_peach_be', kind: 'SPECIAL', size: 88,  juice: 'rgba(255, 209, 102, 0.8)' },
    { id: 'golden_lemon',        kind: 'SPECIAL', size: 84,  juice: 'rgba(255, 238, 50, 0.8)' },
    { id: 'berry_blast',         kind: 'SPECIAL', size: 82,  juice: 'rgba(255, 89, 94, 0.8)' },
    { id: 'cherry',              kind: 'SPECIAL', size: 80,  juice: 'rgba(255, 77, 109, 0.8)' },
    { id: 'mystery_pot',         kind: 'SPECIAL', size: 94,  juice: 'rgba(199, 125, 255, 0.8)' },
    { id: 'jingle_bell',         kind: 'SPECIAL', size: 86,  juice: 'rgba(255, 214, 102, 0.8)' },
    { id: 'gift_box',            kind: 'SPECIAL', size: 92,  juice: 'rgba(255, 180, 180, 0.7)' },
    { id: 'alt_red_gift_box',    kind: 'SPECIAL', size: 92,  juice: 'rgba(255, 100, 100, 0.7)' },
    { id: 'magic_egg',           kind: 'SPECIAL', size: 88,  juice: 'rgba(255, 190, 11, 0.8)' },
    { id: 'tiger_watermelon',    kind: 'SPECIAL', size: 112, juice: 'rgba(255, 120, 40, 0.8)' },
    { id: 'coin',                kind: 'SPECIAL', size: 78,  juice: 'rgba(255, 215, 0, 0.85)' },
    { id: 'ghost_train',         kind: 'SPECIAL', size: 104, juice: 'rgba(144, 224, 239, 0.8)' }
  ],

  start(mode, width, height) {
    GameState.resetRun(mode);
    Entities.clear();
    Effects.clear();
    this.spawnTimer = 0.7;
    this.waveInterval = 1.9;
    this.frenzySpawnTimer = 0;
    this.totalSpawnedInRun = 0;
    this.arcadeFinaleSpawned = false;
    this.comboCounts = { 1: 0, 2: 0 };
    this.comboTimers = { 1: 0, 2: 0 };

    if (mode === 'PUSS_IN_BOOTS') {
      Effects.addText(width / 2, height * 0.35, `ЭТАП 1: СОБЕРИ ${GameState.pibTarget} ВОЛШЕБНЫХ БОБОВ!`, '#8ac926', 26, 2.0);
    }
  },

  registerCombo(x, y, player = 1) {
    this.comboCounts[player]++;
    this.comboTimers[player] = 0.16;
    this.lastSlicePos[player] = { x, y };
  },

  onClassicBombHit() {
    if (GameState.mode === 'CLASSIC' || GameState.mode === 'PUSS_IN_BOOTS') {
      this.endRun();
    } else {
      GameState.addScore(-10, 1);
      Effects.addText(window.innerWidth / 2, window.innerHeight / 2, 'БОМБА! -10 ОЧКОВ', '#ff4d6d', 30, 1.2);
    }
  },

  onEntityMissed(ent) {
    if (GameState.mode === 'CLASSIC' && ent.kind === 'REGULAR') {
      GameState.lives--;
      Effects.addText(
        Math.max(60, Math.min(window.innerWidth - 60, ent.x)),
        window.innerHeight - 50,
        'X',
        '#ff2a2a',
        42,
        0.9
      );
      if (GameState.lives <= 0) this.endRun();
    }
  },

  endRun() {
    if (GameState.mode === 'ARCADE' && !this.arcadeFinaleSpawned) {
      this.arcadeFinaleSpawned = true;
      Effects.addText(window.innerWidth / 2, window.innerHeight * 0.32, 'ФИНАЛЬНЫЙ ГРАНАТ!', '#ff4d6d', 34, 1.5);
      this.spawnFromSide('pomegranate', {
        kind: 'SPECIAL',
        size: 132,
        juice: 'rgba(210, 20, 55, 0.85)',
        maxHits: 30
      }, window.innerWidth, window.innerHeight);
      setTimeout(() => {
        GameState.screen = 'GAMEOVER';
      }, 3400);
      return;
    }

    this.arcadeFinaleSpawned = false;
    GameState.screen = 'GAMEOVER';
  },

  spawnFromSide(id, opts, width, height) {
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -45 : width + 45;
    const startY = height * (0.28 + Math.random() * 0.36);
    const vx = (fromLeft ? 1 : -1) * (width * (0.38 + Math.random() * 0.16));
    const vy = -230 - Math.random() * 110;

    Entities.spawnFruit(id, {
      ...opts,
      x: startX,
      y: startY,
      vx,
      vy,
      gravity: 460
    });
  },

  spawnSingleItem(width, height, slowIntro = false) {
    const mode = GameState.mode;
    this.totalSpawnedInRun++;

    // Первые 10 фруктов летят строго по одному и медленно
    if (slowIntro) {
      const rnd = REGULAR_FRUITS[Math.floor(Math.random() * REGULAR_FRUITS.length)];
      Entities.spawnFruit(rnd.id, {
        kind: 'REGULAR',
        size: rnd.size,
        juice: rnd.juice,
        gravity: 480,
        flightTime: 1.95,
        peakY: height * (0.24 + Math.random() * 0.18)
      });
      return;
    }

    // 1. Супер редкие события
    const rareRoll = Math.random();
    if (rareRoll < 0.006) {
      Entities.spawnFruit('bomb_pixel', { kind: 'BOMB', size: 84 });
      return;
    }
    if (rareRoll < 0.018) {
      Entities.spawnFruit('golden_dragonfruit', {
        kind: 'SPECIAL',
        size: 108,
        juice: 'rgba(255, 215, 0, 0.85)',
        maxHits: 10,
        bouncesLeft: 6
      });
      return;
    }
    if (rareRoll < 0.032) {
      Entities.spawnFruit('dragonfruit', {
        kind: 'SPECIAL',
        size: 108,
        juice: 'rgba(235, 35, 105, 0.85)'
      });
      return;
    }
    if (rareRoll < 0.048) {
      Entities.spawnFruit('raspberry', {
        kind: 'SPECIAL',
        size: 82,
        juice: 'rgba(215, 30, 80, 0.8)'
      });
      return;
    }

    // 2. Бомбы по режимам
    if (mode === 'VERSUS' && Math.random() < 0.18) {
      const isRed = Math.random() < 0.5;
      Entities.spawnFruit(isRed ? 'bomb_vs_red' : 'bomb_vs_blue', { kind: 'BOMB', size: 88 });
      return;
    }
    if (mode === 'ARCADE' && Math.random() < 0.18) {
      Entities.spawnFruit('bomb_minus10', { kind: 'BOMB', size: 88 });
      return;
    }
    if (mode === 'CLASSIC') {
      const bombChance = Math.min(0.26, 0.10 + GameState.score * 0.002);
      if (Math.random() < bombChance) {
        Entities.spawnFruit('bomb_classic', { kind: 'BOMB', size: 86 });
        return;
      }
    }

    // 3. Специфика Кота в сапогах (Bandito)
    if (mode === 'PUSS_IN_BOOTS') {
      const pibRoll = Math.random();
      if (pibRoll < 0.12) {
        Entities.spawnFruit('bomb_classic', { kind: 'BOMB', size: 84 });
        return;
      } else if (pibRoll < 0.42) {
        Entities.spawnFruit('pib_magic_bean', { kind: 'PIB', size: 84, juice: 'rgba(138, 201, 38, 0.82)' });
        return;
      } else if (pibRoll < 0.66) {
        Entities.spawnFruit('pib_tomato', { kind: 'PIB', size: 86, juice: 'rgba(230, 57, 70, 0.82)' });
        return;
      } else if (pibRoll < 0.84) {
        Entities.spawnFruit('pib_balloon', {
          kind: 'PIB',
          size: 90,
          juice: 'rgba(76, 201, 240, 0.75)',
          gravity: -60,
          vy: -190
        });
        return;
      }
    }

    // 4. Спецпредметы (~22% шанс; бананы, гранат и зелёные штуки летят сбоку)
    if (Math.random() < 0.22) {
      const useSidePool = Math.random() < 0.45 && mode !== 'ZEN';
      if (useSidePool) {
        const chosenSide = this.SIDE_SPECIAL_POOL[Math.floor(Math.random() * this.SIDE_SPECIAL_POOL.length)];
        this.spawnFromSide(chosenSide.id, chosenSide, width, height);
        return;
      } else {
        const pool = mode === 'ZEN'
          ? this.BOTTOM_SPECIAL_POOL.filter(i => i.id !== 'golden_peach' && i.id !== 'golden_lemon')
          : this.BOTTOM_SPECIAL_POOL;
        const chosenBottom = pool[Math.floor(Math.random() * pool.length)];
        Entities.spawnFruit(chosenBottom.id, {
          kind: chosenBottom.kind,
          size: chosenBottom.size,
          juice: chosenBottom.juice
        });
        return;
      }
    }

    // 5. Основной поток (~78%) — обычные фрукты
    const rnd = REGULAR_FRUITS[Math.floor(Math.random() * REGULAR_FRUITS.length)];
    Entities.spawnFruit(rnd.id, {
      kind: 'REGULAR',
      size: rnd.size,
      juice: rnd.juice
    });
  },

  spawnWave(width, height) {
    if (this.totalSpawnedInRun < 10) {
      this.spawnSingleItem(width, height, true);
      return;
    }

    const progress = Math.max(0, GameState.score - 10);
    const maxInWave = Math.min(5, 2 + Math.floor(progress / 18));
    const count = 1 + Math.floor(Math.random() * maxInWave);

    for (let i = 0; i < count; i++) {
      this.spawnSingleItem(width, height, false);
    }
  },

  update(dt, width, height) {
    if (GameState.frenzyTimer > 0) {
      GameState.frenzyTimer = Math.max(0, GameState.frenzyTimer - dt);
      this.frenzySpawnTimer -= dt;
      if (this.frenzySpawnTimer <= 0) {
        const fromLeft = Math.random() < 0.5;
        const rnd = REGULAR_FRUITS[Math.floor(Math.random() * REGULAR_FRUITS.length)];
        Entities.spawnFruit(rnd.id, {
          kind: 'REGULAR',
          size: rnd.size,
          juice: rnd.juice,
          x: fromLeft ? -30 : width + 30,
          y: height * (0.25 + Math.random() * 0.45),
          vx: (fromLeft ? 1 : -1) * (420 + Math.random() * 240),
          vy: -240 - Math.random() * 160,
          gravity: 540
        });
        this.frenzySpawnTimer = 0.16;
      }
    }

    if (GameState.doubleScoreTimer > 0) GameState.doubleScoreTimer = Math.max(0, GameState.doubleScoreTimer - dt);
    if (GameState.freezeTimer > 0) GameState.freezeTimer = Math.max(0, GameState.freezeTimer - dt);

    if (['ZEN', 'ARCADE', 'VERSUS', 'PUSS_IN_BOOTS'].includes(GameState.mode)) {
      if (GameState.freezeTimer <= 0) {
        GameState.timer = Math.max(0, GameState.timer - dt);
      }

      if (GameState.mode === 'PUSS_IN_BOOTS' && GameState.pibBeansCollected >= GameState.pibTarget) {
        GameState.pibStage++;
        GameState.pibBeansCollected = 0;
        GameState.pibTarget += 4;
        GameState.timer += 25;
        Effects.triggerFlash(0.4, '#8ac926');
        Effects.addText(width / 2, height * 0.35, `ЭТАП ${GameState.pibStage}! +25 СЕК!`, '#8ac926', 32, 1.6);
      }

      if (GameState.timer <= 0) {
        this.endRun();
        return;
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave(width, height);
      if (this.totalSpawnedInRun <= 10) {
        this.spawnTimer = 1.65;
      } else {
        this.waveInterval = Math.max(1.25, 2.25 - Math.max(0, GameState.score - 10) * 0.008);
        this.spawnTimer = this.waveInterval;
      }
    }

    [1, 2].forEach(player => {
      if (this.comboTimers[player] > 0) {
        this.comboTimers[player] -= dt;
        if (this.comboTimers[player] <= 0) {
          if (this.comboCounts[player] >= 3) {
            const bonus = GameState.addScore(this.comboCounts[player], player);
            const pos = this.lastSlicePos[player];
            Effects.addText(
              pos.x,
              pos.y - 24,
              `КОМБО x${this.comboCounts[player]}! +${bonus}`,
              player === 2 ? '#4cc9f0' : '#ffbe0b',
              28,
              1.15
            );
          }
          this.comboCounts[player] = 0;
        }
      }
    });
  }
};
