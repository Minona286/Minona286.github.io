// --- СПЛЕШ-ЭКРАН, ГЛАВНОЕ МЕНЮ ПО HD-РЕФЕРЕНСУ И ВЫБОР РЕЖИМОВ ---
const Menu = {
  buttons: [],
  decorObjects: [],
  decorHalves: [],
  decorTimer: 0.8,
  pulseAngle: 0,

  setupButtons(width, height) {
    this.buttons = [];
    const scale = Math.min(width / 1024, height / 768);
    const rMain = Math.max(46, 68 * scale);
    const rSide = Math.max(40, 56 * scale);

    if (GameState.screen === 'MENU') {
      // 1. DOJO (слева внизу, зелёное кольцо — открывает Магазин Гатсу / Клинки)
      this.buttons.push({
        id: 'dojo',
        label: 'DOJO',
        x: width * 0.17,
        y: height * 0.78,
        radius: rSide,
        ringColor: '#6a994e',
        sprite: GameState.locks.shopNinjaWatermelon ? 'btn_gutsu_crate' : 'peach',
        locked: false
      });

      // 2. NEW GAME (левее центра, синее кольцо — выбор режима или блокировка логотипом Halfbrick)
      const hbLocked = GameState.locks.halfbrickSinglePlayerLocked;
      this.buttons.push({
        id: 'new_game',
        label: hbLocked ? 'LOCKED' : 'NEW GAME',
        x: width * 0.38,
        y: height * 0.54,
        radius: rMain,
        ringColor: hbLocked ? '#f77f00' : '#1d6fa5',
        sprite: hbLocked ? 'btn_halfbrick_lock' : 'watermelon',
        locked: hbLocked
      });

      // 3. MULTIPLAYER / VERSUS (правее и ниже центра, красное кольцо — всегда доступен)
      this.buttons.push({
        id: 'versus',
        label: 'MULTIPLAYER',
        x: width * 0.62,
        y: height * 0.74,
        radius: rMain,
        ringColor: '#b5171e',
        sprite: 'btn_versus_strawberry',
        locked: false
      });

      // 4. EXTRAS / OPENFEINT (правее и выше центра, фиолетовое кольцо)
      this.buttons.push({
        id: 'extras',
        label: 'EXTRAS',
        x: width * 0.73,
        y: height * 0.42,
        radius: rSide,
        ringColor: '#7b2cbf',
        sprite: 'btn_openfeint_apple',
        locked: false
      });

      // 5. GAME CENTER (справа внизу, бежевое кольцо)
      this.buttons.push({
        id: 'game_center',
        label: 'GAME CENTER',
        x: width * 0.86,
        y: height * 0.72,
        radius: rSide,
        ringColor: '#b08968',
        sprite: GameState.locks.socialAppleAlt ? 'alt_apple_social' : 'btn_gamecenter_apple',
        locked: false
      });

      // 6. Ящик Гатсу (сверху справа рядом с валютой для быстрого входа в магазин)
      this.buttons.push({
        id: 'gutsu_shop',
        label: 'GUTSU SHOP',
        x: width * 0.90,
        y: height * 0.20,
        radius: rSide * 0.85,
        ringColor: '#d4a373',
        sprite: 'btn_gutsu_crate',
        locked: false
      });
    } else if (GameState.screen === 'MODE_SELECT') {
      // Экран выбора одиночного режима с учётом рандомных замен и замков
      const yRow = height * 0.56;

      // Classic (Яблоко)
      this.buttons.push({
        id: 'mode_classic',
        label: 'CLASSIC',
        x: width * 0.16,
        y: yRow,
        radius: rMain * 0.9,
        ringColor: '#d62828',
        sprite: 'red_apple',
        locked: false
      });

      // Zen (Ананас или заблокированный ананас)
      const zenLocked = GameState.locks.pineappleLocked;
      this.buttons.push({
        id: 'mode_zen',
        label: zenLocked ? 'LOCKED' : 'ZEN',
        x: width * 0.34,
        y: yRow,
        radius: rMain * 0.9,
        ringColor: zenLocked ? '#555555' : '#2b9348',
        sprite: zenLocked ? 'btn_locked_pineapple' : 'pineapple',
        locked: zenLocked
      });

      // Arcade (Банан: 50% обычный, 25% вопрос, 25% замок)
      const bState = GameState.locks.bananaState;
      let bSprite = 'banana';
      let bLabel = 'ARCADE';
      let bLocked = false;
      if (bState === 'MYSTERY') {
        bSprite = 'btn_mystery_banana';
        bLabel = 'ARCADE (?)';
      } else if (bState === 'LOCKED') {
        bSprite = 'btn_locked_banana';
        bLabel = 'LOCKED';
        bLocked = true;
      }
      this.buttons.push({
        id: 'mode_arcade',
        label: bLabel,
        x: width * 0.52,
        y: yRow,
        radius: rMain * 0.9,
        ringColor: bLocked ? '#555555' : '#f77f00',
        sprite: bSprite,
        locked: bLocked
      });

      // Puss in Boots / Dragonfruit slot (Серый драконий фрукт блокирует режим, иначе Кот в сапогах)
      const dfLocked = GameState.locks.dragonfruitLocked;
      this.buttons.push({
        id: 'mode_pib',
        label: dfLocked ? 'COMING SOON' : 'PUSS IN BOOTS',
        x: width * 0.70,
        y: yRow,
        radius: rMain * 0.9,
        ringColor: dfLocked ? '#495057' : '#9b5de5',
        sprite: dfLocked ? 'locked_dragonfruit' : 'pib_magic_bean',
        locked: dfLocked
      });

      // Звёздная груша (бонусный/звёздный режим или переход в Баттлпасс)
      this.buttons.push({
        id: 'mode_star_pear',
        label: 'STAR EVENT',
        x: width * 0.86,
        y: yRow,
        radius: rSide * 0.9,
        ringColor: '#ffbe0b',
        sprite: 'btn_star_pear',
        locked: false
      });

      // Кнопка Назад
      this.buttons.push({
        id: 'back_menu',
        label: 'НАЗАД',
        x: width * 0.12,
        y: height * 0.85,
        radius: rSide * 0.8,
        ringColor: '#e63946',
        sprite: 'strawberry',
        locked: false
      });
    }
  },

  spawnDecor(width, height) {
    const id = MENU_DECOR_IDS[Math.floor(Math.random() * MENU_DECOR_IDS.length)];
    const x = width * (0.1 + Math.random() * 0.8);
    const targetX = width * (0.15 + Math.random() * 0.7);
    const gravity = 650;
    const peakY = height * (0.15 + Math.random() * 0.35);
    const vy = -Math.sqrt(2 * gravity * (height + 50 - peakY));
    const vx = (targetX - x) / 1.6;

    this.decorObjects.push({
      id,
      x,
      y: height + 50,
      vx,
      vy,
      gravity,
      size: 76,
      radius: 34,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 4,
      sliced: false
    });
  },

  checkSlice(x1, y1, x2, y2, sliceAngle, width, height) {
    // 1. Разрезание фоновых декораций в меню (без начисления очков)
    for (const d of this.decorObjects) {
      if (!d.sliced && this.lineCircleIntersect(x1, y1, x2, y2, d.x, d.y, d.radius)) {
        d.sliced = true;
        Effects.spawnJuice(d.x, d.y, 26, 'rgba(255, 255, 255, 0.45)', 10);
        const perp = sliceAngle + Math.PI / 2;
        [-1, 1].forEach(side => {
          this.decorHalves.push({
            id: d.id,
            size: d.size,
            x: d.x + Math.cos(perp) * side * 5,
            y: d.y + Math.sin(perp) * side * 5,
            vx: d.vx + Math.cos(perp) * side * 80,
            vy: d.vy - 50,
            gravity: d.gravity,
            angle: d.angle,
            cutAngle: sliceAngle - d.angle,
            vAngle: side * 2.5,
            side
          });
        });
      }
    }

    // 2. Разрезание колец-кнопок меню
    for (const btn of this.buttons) {
      if (this.lineCircleIntersect(x1, y1, x2, y2, btn.x, btn.y, btn.radius)) {
        if (btn.locked) {
          // Заблокированные объекты не разрезаются!
          Effects.triggerShake(0.12);
          Effects.addText(btn.x, btn.y - btn.radius - 10, 'ЗАБЛОКИРОВАНО!', '#ff4d6d', 20, 0.9);
          return;
        }

        Effects.spawnJuice(btn.x, btn.y, btn.radius * 0.8, 'rgba(255, 200, 40, 0.75)', 18);
        this.handleButtonAction(btn.id, width, height);
        return;
      }
    }
  },

  handleButtonAction(id, width, height) {
    switch (id) {
      case 'new_game':
        GameState.screen = 'MODE_SELECT';
        this.setupButtons(width, height);
        break;
      case 'back_menu':
        GameState.screen = 'MENU';
        this.setupButtons(width, height);
        break;
      case 'versus':
        Modes.start('VERSUS', width, height);
        break;
      case 'mode_classic':
        Modes.start('CLASSIC', width, height);
        break;
      case 'mode_zen':
        Modes.start('ZEN', width, height);
        break;
      case 'mode_arcade':
        Modes.start('ARCADE', width, height);
        break;
      case 'mode_pib':
        Modes.start('PUSS_IN_BOOTS', width, height);
        break;
      case 'mode_star_pear':
        UI.openModal('BATTLEPASS');
        break;
      case 'dojo':
      case 'gutsu_shop':
        UI.openModal('GUTSU');
        break;
      case 'extras':
        UI.openModal('OPENFEINT');
        break;
      case 'game_center':
        UI.openModal('GAMECENTER');
        break;
    }
  },

  lineCircleIntersect(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(cx - x1, cy - y1) <= r;
    let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(cx - (x1 + t * dx), cy - (y1 + t * dy)) <= r;
  },

  update(dt, width, height) {
    this.pulseAngle += dt * 1.4;

    if (this.buttons.length === 0) this.setupButtons(width, height);

    // Фоновые декорации в меню
    this.decorTimer -= dt;
    if (this.decorTimer <= 0) {
      if (this.decorObjects.length < 3) this.spawnDecor(width, height);
      this.decorTimer = 1.6 + Math.random() * 1.4;
    }

    for (let i = this.decorObjects.length - 1; i >= 0; i--) {
      const d = this.decorObjects[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += d.gravity * dt;
      d.angle += d.vAngle * dt;
      if (d.sliced || d.y > height + 80) this.decorObjects.splice(i, 1);
    }

    for (let i = this.decorHalves.length - 1; i >= 0; i--) {
      const h = this.decorHalves[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += h.gravity * dt;
      h.angle += h.vAngle * dt;
      if (h.y > height + 90) this.decorHalves.splice(i, 1);
    }
  },

  // Отрисовка логотипа FruitNinja.webp с расстановкой слов FRUIT и NINJA в одну линию по HD-референсу
  drawAlignedLogo(ctx, width, height) {
    const logo = textures.logo;
    if (!logo || !logo.complete || logo.naturalWidth === 0) return;

    const w = logo.naturalWidth;
    const h = logo.naturalHeight;
    const splitY = Math.floor(h * 0.56); // Верхняя часть: FRUIT, нижняя часть: NINJA

    const scale = Math.min(width / 960, height / 680) * 1.35;
    const fruitW = w * scale;
    const fruitH = splitY * scale;
    const ninjaW = w * scale * 0.92;
    const ninjaH = (h - splitY) * scale * 0.92;

    const startX = width * 0.04;
    const topY = height * 0.04;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;

    // Слово FRUIT слева сверху
    ctx.drawImage(logo, 0, 0, w, splitY, startX, topY, fruitW, fruitH);

    // Слово NINJA ставим в одну линию справа от FRUIT
    const ninjaX = startX + fruitW * 0.94;
    const ninjaY = topY + fruitH * 0.26;
    ctx.drawImage(logo, 0, splitY, w, h - splitY, ninjaX, ninjaY, ninjaW, ninjaH);

    ctx.restore();
  },

  drawRingButton(ctx, btn) {
    ctx.save();
    ctx.translate(btn.x, btn.y);

    // Тень кольца
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;

    // Внешнее цветное кольцо (как в Fruit Ninja HD)
    ctx.strokeStyle = btn.ringColor;
    ctx.lineWidth = btn.radius * 0.34;
    ctx.beginPath();
    ctx.arc(0, 0, btn.radius * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    // Внутренняя подложка
    ctx.fillStyle = 'rgba(20, 10, 5, 0.38)';
    ctx.beginPath();
    ctx.arc(0, 0, btn.radius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Пунктирная линия разреза вокруг активных кнопок
    if (!btn.locked) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, btn.radius + 7, this.pulseAngle, this.pulseAngle + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Спрайт внутри кольца
    const img = textures[btn.sprite];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      if (!btn.locked) ctx.rotate(Math.sin(this.pulseAngle) * 0.25);
      const s = btn.radius * 1.15;
      const aspect = img.naturalWidth / img.naturalHeight;
      const drawW = aspect >= 1 ? s : s * aspect;
      const drawH = aspect >= 1 ? s / aspect : s;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    // Подпись режима на кольце
    ctx.font = `bold ${Math.max(11, Math.floor(btn.radius * 0.22))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(btn.label, 0, btn.radius + 18);
    ctx.fillText(btn.label, 0, btn.radius + 18);

    ctx.restore();
  },

  draw(ctx, width, height) {
    // Фоновые летающие декорации (позади колец меню)
    ctx.save();
    ctx.globalAlpha = 0.85;
    for (const d of this.decorObjects) {
      const img = textures[d.id];
      if (!img || !img.complete || img.naturalWidth === 0) continue;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      const aspect = img.naturalWidth / img.naturalHeight;
      const drawW = aspect >= 1 ? d.size : d.size * aspect;
      const drawH = aspect >= 1 ? d.size / aspect : d.size;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    for (const h of this.decorHalves) {
      const img = textures[h.id];
      if (!img || !img.complete || img.naturalWidth === 0) continue;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.angle);
      ctx.save();
      ctx.rotate(h.cutAngle);
      ctx.beginPath();
      if (h.side === 1) ctx.rect(-h.size, 0, h.size * 2, h.size);
      else ctx.rect(-h.size, -h.size, h.size * 2, h.size);
      ctx.clip();
      ctx.restore();
      const aspect = img.naturalWidth / img.naturalHeight;
      const drawW = aspect >= 1 ? h.size : h.size * aspect;
      const drawH = aspect >= 1 ? h.size / aspect : h.size;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }
    ctx.restore();

    // Логотип в одну линию
    this.drawAlignedLogo(ctx, width, height);

    // Табличка "SLICE FRUIT TO BEGIN" как на референсе HD
    if (GameState.screen === 'MENU') {
      ctx.save();
      const signW = Math.min(210, width * 0.24);
      const signH = 52;
      const signX = width * 0.05;
      const signY = height * 0.36;
      ctx.translate(signX + signW / 2, signY + signH / 2);
      ctx.rotate(-0.08);
      ctx.fillStyle = '#d4a373';
      ctx.strokeStyle = '#5c3a21';
      ctx.lineWidth = 4;
      ctx.fillRect(-signW / 2, -signH / 2, signW, signH);
      ctx.strokeRect(-signW / 2, -signH / 2, signW, signH);
      ctx.fillStyle = '#2b1810';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SLICE FRUIT', 0, -4);
      ctx.fillText('TO BEGIN', 0, 14);
      ctx.restore();
    }

    // Кольца-кнопки меню
    for (const btn of this.buttons) {
      this.drawRingButton(ctx, btn);
    }
  }
};
