// --- ЛОГИКА ИГРОВЫХ РЕЖИМОВ И СПАВН ВОЛН ---
// Основано на механиках Fruit Ninja Wiki (Classic, Zen, Arcade, Versus, Puss in Boots Bandito)
const Modes = {
  spawnTimer: 0,
  waveInterval: 2.1,
  frenzySpawnTimer: 0,
  comboCounts: { 1: 0, 2: 0 },
  comboTimers: { 1: 0, 2: 0 },
  lastSlicePos: { 1: { x: 0, y: 0 }, 2: { x: 0, y: 0 } },

  // Не-фрукты и спецпредметы без указанной редкости: получают такой же базовый вес, как каждый обычный фрукт
  COMMON_SPECIAL_POOL: [
    { id: 'banana_frenzy', kind: 'SPECIAL', size: 102, juice: 'rgba(255, 190, 11, 0.8)' },
    { id: 'banana_double', kind: 'SPECIAL', size: 102, juice: 'rgba(76, 201, 240, 0.8)' },
    { id: 'banana_freeze', kind: 'SPECIAL', size: 102, juice: 'rgba(144, 224, 239, 0.8)' },
    { id: 'golden_peach', kind: 'SPECIAL', size: 88, juice: 'rgba(255, 209, 102, 0.8)' },
    { id: 'alt_golden_peach_be', kind: 'SPECIAL', size: 88, juice: 'rgba(255, 209, 102, 0.8)' },
    { id: 'golden_lemon', kind: 'SPECIAL', size: 84, juice: 'rgba(255, 238, 50, 0.8)' },
    { id: 'berry_blast', kind: 'SPECIAL', size: 82, juice: 'rgba(255, 89, 94, 0.8)' },
    { id: 'cherry', kind: 'SPECIAL', size: 80, juice: 'rgba(255, 77, 109, 0.8)' },
    { id: 'mystery_pot', kind: 'SPECIAL', size: 94, juice: 'rgba(199, 125, 255, 0.8)' },
    { id: 'jingle_bell', kind: 'SPECIAL', size: 86, juice: 'rgba(255, 214, 102, 0.8)' },
    { id: 'gift_box', kind: 'SPECIAL', size: 92, juice: 'rgba(255, 180, 180, 0.7)' },
    { id: 'alt_red_gift_box', kind: 'SPECIAL', size: 92, juice: 'rgba(255, 100, 100, 0.7)' },
    { id: 'leafy_papaya', kind: 'SPECIAL', size: 96, juice: 'rgba(138, 201, 38, 0.8)' },
    { id: 'magic_egg', kind: 'SPECIAL', size: 88, juice: 'rgba(255, 190, 11, 0.8)' },
    { id: 'tiger_watermelon', kind: 'SPECIAL', size: 112, juice: 'rgba(255, 120, 40, 0.8)' },
    { id: 'coin', kind: 'SPECIAL', size: 78, juice: 'rgba(255, 215, 0, 0.85)' },
    { id: 'ghost_train', kind: 'SPECIAL', size: 104, juice: 'rgba(144, 224, 239, 0.8)' }
  ],

  start(mode, width, height) {
    GameState.resetRun(mode);
    Entities.clear();
    Effects.clear();
    this.spawnTimer = 0.6;
    this.waveInterval = mode === 'ZEN' ? 1.8 : 2.1;
    this.frenzySpawnTimer = 0;
    this.comboCounts = { 1: 0, 2: 0 };
    this.comboTimers = { 1: 0, 2: 0 };

    // В режиме Кота в сапогах (Bandito) сразу запускаем этап испытаний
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
    // Потеря жизни при падении неразрезанного обычного фрукта только в Classic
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
    // По правилам Wiki: в конце Arcade при 0:00 вылетает финальный гранат на 30 ударов (один раз за раунд)
    if (GameState.mode === 'ARCADE' && !this.arcadeFinaleSpawned) {
      this.arcadeFinaleSpawned = true;
      Effects.addText(window.innerWidth / 2, window.innerHeight * 0.32, 'ФИНАЛЬНЫЙ ГРАНАТ!', '#ff4d6d', 34, 1.5);
      Entities.spawnFruit('pomegranate', {
        kind: 'SPECIAL',
        size: 132,
        juice: 'rgba(210, 20, 55, 0.85)',
        maxHits: 30,
        x: window.innerWidth / 2,
        targetX: window.innerWidth / 2,
        peakY: window.innerHeight * 0.38,
        flightTime: 2.2
      });
      setTimeout(() => {
        GameState.screen = 'GAMEOVER';
      }, 3200);
      return;
    }

    this.arcadeFinaleSpawned = false;
    GameState.screen = 'GAMEOVER';
  },

  // Выбор одного объекта из общего пула (равный базовый вес для обычных фруктов и спецпредметов без заданной редкости)
  spawnSingleItem(width, height) {
    const mode = GameState.mode;

    // 1. Сначала проверяем предметы с явно заданной редкой вероятностью
    const rareRoll = Math.random();
    if (rareRoll < 0.008) {
      // Пиксельная бомба — супер редко, ничего не делает
      Entities.spawnFruit('bomb_pixel', { kind: 'BOMB', size: 84 });
      return;
    }
    if (rareRoll < 0.023) {
      // Золотой драконий фрукт (прыгает, 10 ударов -> +50 очков)
      Entities.spawnFruit('golden_dragonfruit', {
        kind: 'SPECIAL',
        size: 108,
        juice: 'rgba(255, 215, 0, 0.85)',
        maxHits: 10,
        bouncesLeft: 6
      });
      return;
    }
    if (rareRoll < 0.043) {
      // Драконий фрукт (очень редко -> +50 очков)
      Entities.spawnFruit('dragonfruit', {
        kind: 'SPECIAL',
        size: 108,
        juice: 'rgba(235, 35, 105, 0.85)'
      });
      return;
    }
    if (rareRoll < 0.063) {
      // Малина (3 вариации, очень редко)
      Entities.spawnFruit('raspberry', {
        kind: 'SPECIAL',
        size: 82,
        juice: 'rgba(215, 30, 80, 0.8)'
      });
      return;
    }
    if (rareRoll < 0.103) {
      // Карамбола (по редкости между драконьим и гранатом -> +200 BP)
      Entities.spawnFruit('starfruit', {
        kind: 'SPECIAL',
        size: 96,
        juice: 'rgba(215, 255, 65, 0.85)'
      });
      return;
    }
    if (rareRoll < 0.173 && mode !== 'ZEN') {
      // Гранат (редко, но намного чаще драконьего -> 30 ударов + 30 очков)
      Entities.spawnFruit('pomegranate', {
        kind: 'SPECIAL',
        size: 118,
        juice: 'rgba(210, 20, 55, 0.85)',
        maxHits: 30
      });
      return;
    }

    // 2. Специфика режимов для бомб и Кота в сапогах
    if (mode === 'VERSUS') {
      // В Versus летают красные и синие бомбы
      if (Math.random() < 0.22) {
        const isRed = Math.random() < 0.5;
        Entities.spawnFruit(isRed ? 'bomb_vs_red' : 'bomb_vs_blue', { kind: 'BOMB', size: 88 });
        return;
      }
    } else if (mode === 'ARCADE') {
      // В Arcade летают фиолетовые бомбы -10 сек
      if (Math.random() < 0.20) {
        Entities.spawnFruit('bomb_minus10', { kind: 'BOMB', size: 88 });
        return;
      }
    } else if (mode === 'CLASSIC') {
      // В Classic летают чёрные бомбы мгновенного проигрыша
      const bombChance = Math.min(0.28, 0.12 + GameState.score * 0.0025);
      if (Math.random() < bombChance) {
        Entities.spawnFruit('bomb_classic', { kind: 'BOMB', size: 86 });
        return;
      }
    } else if (mode === 'PUSS_IN_BOOTS') {
      // В режиме Кота в сапогах (Bandito): помидоры, синие шарики, волшебные бобы и классические бомбы
      const pibRoll = Math.random();
      if (pibRoll < 0.14) {
        Entities.spawnFruit('bomb_classic', { kind: 'BOMB', size: 84 });
        return;
      } else if (pibRoll < 0.44) {
        Entities.spawnFruit('pib_magic_bean', { kind: 'PIB', size: 84, juice: 'rgba(138, 201, 38, 0.82)' });
        return;
      } else if (pibRoll < 0.68) {
        Entities.spawnFruit('pib_tomato', { kind: 'PIB', size: 86, juice: 'rgba(230, 57, 70, 0.82)' });
        return;
      } else if (pibRoll < 0.86) {
        // Синий воздушный шарик медленно плывёт снизу вверх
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

    // 3. Общий пул с равным базовым шансом для каждого обычного фрукта и каждого не-фрукта без заданной редкости
    // В Zen по правилам Wiki нет бомб и бонусных бананов, но оставляем мирные спецпредметы и фрукты
    let pool = [...REGULAR_FRUITS.map(f => ({ ...f, kind: 'REGULAR' }))];
    if (mode !== 'ZEN') {
      pool = pool.concat(this.COMMON_SPECIAL_POOL);
    } else {
      const zenSpecials = this.COMMON_SPECIAL_POOL.filter(
        item => !item.id.startsWith('banana_') && item.id !== 'leafy_papaya'
      );
      pool = pool.concat(zenSpecials);
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    Entities.spawnFruit(chosen.id, {
      kind: chosen.kind,
      size: chosen.size,
      juice: chosen.juice
    });
  },

  spawnWave(width, height) {
    const baseCount = GameState.mode === 'ZEN' ? 3 : 2;
    const count = Math.min(5, baseCount + Math.floor(Math.random() * (2 + Math.floor(GameState.score / 20))));
    for (let i = 0; i < count; i++) {
      this.spawnSingleItem(width, height);
    }
  },

  update(dt, width, height) {
    // Таймеры эффектов бананов
    if (GameState.frenzyTimer > 0) {
      GameState.frenzyTimer = Math.max(0, GameState.frenzyTimer - dt);
      this.frenzySpawnTimer -= dt;
      if (this.frenzySpawnTimer <= 0) {
        // Шквал фруктов с левого и правого краёв экрана во время Бешенства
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
        this.frenzySpawnTimer = 0.14;
      }
    }

    if (GameState.doubleScoreTimer > 0) GameState.doubleScoreTimer = Math.max(0, GameState.doubleScoreTimer - dt);
    if (GameState.freezeTimer > 0) GameState.freezeTimer = Math.max(0, GameState.freezeTimer - dt);

    // Таймер в режимах на время (заморозка останавливает таймер!)
    if (['ZEN', 'ARCADE', 'VERSUS', 'PUSS_IN_BOOTS'].includes(GameState.mode)) {
      if (GameState.freezeTimer <= 0) {
        GameState.timer = Math.max(0, GameState.timer - dt);
      }

      // Проверка перехода на следующий этап в Коте в сапогах (Bandito)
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

    // Обычный спавн волн
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave(width, height);
      this.waveInterval = Math.max(1.15, 2.05 - GameState.score * 0.009);
      this.spawnTimer = this.waveInterval;
    }

    // Подсчёт комбо для обоих игроков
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
