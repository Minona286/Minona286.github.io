// --- ФИЗИКА СУЩНОСТЕЙ, ФРУКТОВ, БОМБ И ИХ СПОСОБНОСТЕЙ ---
const Entities = {
  list: [],
  halves: [],
  flyingPapayas: [],

  clear() {
    this.list = [];
    this.halves = [];
    this.flyingPapayas = [];
  },

  spawnFruit(id, opts = {}) {
    const reg = REGULAR_FRUITS.find(f => f.id === id);
    const size = opts.size || (reg ? reg.size : 92);
    const juice = opts.juice || (reg ? reg.juice : 'rgba(255, 200, 50, 0.78)');

    const width = window.innerWidth;
    const height = window.innerHeight;

    const x = opts.x !== undefined ? opts.x : width * (0.16 + Math.random() * 0.68);
    const y = opts.y !== undefined ? opts.y : height + 55;
    const targetX = opts.targetX !== undefined ? opts.targetX : width * (0.22 + Math.random() * 0.56);
    const flightTime = opts.flightTime || (1.35 + Math.random() * 0.28);
    const gravity = opts.gravity !== undefined ? opts.gravity : 820;
    const peakY = opts.peakY !== undefined ? opts.peakY : height * (0.14 + Math.random() * 0.24);

    const vy = opts.vy !== undefined ? opts.vy : -Math.sqrt(2 * gravity * Math.max(80, y - peakY));
    const vx = opts.vx !== undefined ? opts.vx : (targetX - x) / flightTime;

    // 3 вариации поворота для малины (из листа Bonus_Berries.webp — верхний, средний, нижний)
    const berryVariant = id === 'raspberry' ? Math.floor(Math.random() * 3) : 0;

    this.list.push({
      id,
      kind: opts.kind || 'REGULAR',
      x,
      y,
      vx,
      vy,
      gravity,
      size,
      radius: size * 0.43,
      juice,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 5.5,
      sliced: false,
      enteredScreen: y < height,
      hits: 0,
      maxHits: opts.maxHits || 1,
      hitCooldown: 0,
      bouncesLeft: opts.bouncesLeft || 0,
      berryVariant,
      ownerPlayer: opts.ownerPlayer || 0
    });
  },

  spawnHalves(ent, sliceAngle) {
    const perp = sliceAngle + Math.PI / 2;
    const push = 95;
    [-1, 1].forEach(side => {
      this.halves.push({
        id: ent.id,
        size: ent.size,
        x: ent.x + Math.cos(perp) * side * 6,
        y: ent.y + Math.sin(perp) * side * 6,
        vx: ent.vx + Math.cos(perp) * side * push,
        vy: ent.vy + Math.sin(perp) * side * push - 60,
        gravity: ent.gravity,
        angle: ent.angle,
        cutAngle: sliceAngle - ent.angle,
        vAngle: side * (2.4 + Math.random() * 2),
        side,
        berryVariant: ent.berryVariant || 0
      });
    });
  },

  sliceNearbyFruits(cx, cy, radius = 260, player = 1) {
    let bonusCount = 0;
    for (const other of this.list) {
      if (other.sliced || other.kind === 'BOMB') continue;
      if (Math.hypot(other.x - cx, other.y - cy) <= radius) {
        this.sliceEntity(other, Math.random() * Math.PI, player, true);
        bonusCount++;
      }
    }
    if (bonusCount > 0) {
      Effects.addText(cx, cy - 55, `ЦЕПНОЙ РАЗРЕЗ x${bonusCount}!`, '#ff9f1c', 24, 1.1);
    }
  },

  sliceEntity(ent, sliceAngle, player = 1, fromChain = false) {
    if (ent.sliced) return;

    if (ent.kind === 'BOMB') {
      if (ent.id === 'bomb_pixel') {
        ent.sliced = true;
        Effects.addText(ent.x, ent.y - 20, '...', '#90e0ef', 24, 0.8);
        return;
      }

      ent.sliced = true;
      Effects.triggerShake(0.45);
      Effects.triggerFlash(0.85, '#ffffff');

      if (ent.id === 'bomb_classic') {
        Modes.onClassicBombHit();
        return;
      }
      if (ent.id === 'bomb_minus10') {
        GameState.timer = Math.max(0, GameState.timer - 10);
        GameState.addScore(-10, player);
        Effects.addText(ent.x, ent.y - 20, '-10 СЕК / -10 ОЧКОВ!', '#e0aaff', 28, 1.3);
        return;
      }
      if (ent.id === 'bomb_vs_red') {
        GameState.addScore(-10, 1);
        Effects.addText(ent.x, ent.y - 20, 'ИГРОК 1: -10!', '#ff4d6d', 28, 1.2);
        return;
      }
      if (ent.id === 'bomb_vs_blue') {
        GameState.addScore(-10, 2);
        Effects.addText(ent.x, ent.y - 20, 'ИГРОК 2: -10!', '#4cc9f0', 28, 1.2);
        return;
      }
      return;
    }

    if (ent.id === 'pomegranate' || ent.id === 'golden_dragonfruit') {
      if (ent.hitCooldown > 0) return;
      ent.hits++;
      ent.hitCooldown = 0.04;
      ent.vy = Math.min(ent.vy, -110);
      ent.vx *= 0.75;
      ent.vAngle = (Math.random() - 0.5) * 14;
      Effects.triggerShake(0.06);

      GameState.addScore(1, player);
      Effects.spawnJuice(ent.x, ent.y, ent.radius * 0.8, ent.juice, 8);
      Effects.addText(
        ent.x + (Math.random() - 0.5) * 28,
        ent.y - 24,
        `${ent.hits}/${ent.maxHits}`,
        ent.id === 'pomegranate' ? '#ff4d6d' : '#ffbe0b',
        22,
        0.55
      );

      if (ent.hits >= ent.maxHits) {
        ent.sliced = true;
        Effects.triggerShake(0.35);
        Effects.triggerFlash(0.45, '#fff3b0');
        const bonus = ent.id === 'pomegranate' ? 30 : 50;
        const pts = GameState.addScore(bonus, player);
        Effects.spawnJuice(ent.x, ent.y, ent.radius * 1.7, ent.juice, 32);
        this.spawnHalves(ent, sliceAngle);
        Effects.addText(ent.x, ent.y - 30, `+${pts}!`, '#ffbe0b', 32, 1.3);
      }
      return;
    }

    ent.sliced = true;
    Effects.spawnJuice(ent.x, ent.y, ent.radius, ent.juice, 16);
    this.spawnHalves(ent, sliceAngle);

    switch (ent.id) {
      case 'dragonfruit': {
        const pts = GameState.addScore(50, player);
        Effects.triggerShake(0.22);
        Effects.addText(ent.x, ent.y - 25, `ДРАКОНИЙ ФРУКТ! +${pts}`, '#ff70a6', 28, 1.3);
        break;
      }
      case 'starfruit': {
        GameState.addBP(200);
        Effects.triggerShake(0.18);
        Effects.addText(ent.x, ent.y - 25, '+200 БАТТЛПАСС!', '#b5e48c', 26, 1.3);
        break;
      }
      case 'banana_frenzy': {
        GameState.frenzyTimer = 5.0;
        Effects.triggerFlash(0.35, '#ffbe0b');
        Effects.addText(ent.x, ent.y - 25, 'БЕШЕНСТВО!', '#ffbe0b', 30, 1.2);
        break;
      }
      case 'banana_double': {
        GameState.doubleScoreTimer = 7.0;
        Effects.triggerFlash(0.35, '#4cc9f0');
        Effects.addText(ent.x, ent.y - 25, 'ДВОЙНЫЕ ОЧКИ x2!', '#4cc9f0', 30, 1.2);
        break;
      }
      case 'banana_freeze': {
        GameState.freezeTimer = 5.0;
        Effects.triggerFlash(0.4, '#caf0f8');
        Effects.addText(ent.x, ent.y - 25, 'ЗАМОРОЗКА!', '#90e0ef', 30, 1.2);
        break;
      }
      case 'golden_peach':
      case 'alt_golden_peach_be': {
        GameState.timer += 2;
        const pts = GameState.addScore(2, player);
        Effects.addText(ent.x, ent.y - 25, `+2 СЕК! (+${pts})`, '#ffd166', 26, 1.2);
        break;
      }
      case 'golden_lemon': {
        GameState.timer += 1;
        const pts = GameState.addScore(1, player);
        Effects.addText(ent.x, ent.y - 25, `+1 СЕК! (+${pts})`, '#ffee32', 26, 1.2);
        break;
      }
      case 'berry_blast':
      case 'tiger_watermelon': {
        const pts = GameState.addScore(5, player);
        Effects.triggerShake(0.25);
        Effects.addText(ent.x, ent.y - 25, `+${pts}!`, '#ff595e', 28, 1.1);
        if (!fromChain) this.sliceNearbyFruits(ent.x, ent.y, 270, player);
        break;
      }
      case 'cherry': {
        const pts = GameState.addScore(5, player);
        Effects.addText(ent.x, ent.y - 20, `+${pts}`, '#ff4d6d', 26, 1.0);
        break;
      }
      case 'mystery_pot': {
        Effects.triggerShake(0.2);
        Effects.addText(ent.x, ent.y - 25, '3 ФРУКТА!', '#c77dff', 26, 1.1);
        for (let k = 0; k < 3; k++) {
          const rnd = REGULAR_FRUITS[Math.floor(Math.random() * REGULAR_FRUITS.length)];
          this.spawnFruit(rnd.id, {
            x: ent.x,
            y: ent.y,
            vx: (k - 1) * 160 + (Math.random() - 0.5) * 60,
            vy: -420 - Math.random() * 120,
            gravity: 820
          });
        }
        break;
      }
      case 'jingle_bell': {
        GameState.addEventPoints(15);
        Effects.addText(ent.x, ent.y - 25, '+15 ОЧКОВ СОБЫТИЯ!', '#ffd166', 25, 1.2);
        break;
      }
      case 'gift_box':
      case 'alt_red_gift_box': {
        Effects.spawnGiftFace(ent.x, ent.y);
        GameState.addScore(2, player);
        break;
      }
      case 'leafy_papaya': {
        GameState.addBP(50);
        Effects.addText(ent.x, ent.y - 25, '+50 BP! ПАПАЙЯ В АТАКЕ!', '#8ac926', 25, 1.2);
        this.flyingPapayas.push({
          x: ent.x,
          y: ent.y,
          vx: (Math.random() < 0.5 ? -1 : 1) * 520,
          vy: -360,
          angle: 0,
          life: 3.5,
          player
        });
        break;
      }
      case 'magic_egg': {
        if (Math.random() < 0.5) {
          Effects.addText(ent.x, ent.y - 25, 'ЁЛОЧНАЯ ИГРУШКА!', '#ff9f1c', 25, 1.1);
          this.spawnFruit('ornament', {
            kind: 'SPECIAL',
            x: ent.x,
            y: ent.y,
            vx: (Math.random() - 0.5) * 180,
            vy: -430,
            size: 86,
            juice: 'rgba(255, 180, 40, 0.8)'
          });
        } else {
          const pts = GameState.addScore(3, player);
          Effects.addText(ent.x, ent.y - 20, `ПУСТО (+${pts})`, '#adb5bd', 22, 1.0);
        }
        break;
      }
      case 'ornament': {
        const rndPts = 2 + Math.floor(Math.random() * 6);
        const pts = GameState.addScore(rndPts, player);
        Effects.addText(ent.x, ent.y - 25, `+${pts} ОЧКОВ!`, '#ffbe0b', 28, 1.2);
        break;
      }
      case 'coin': {
        GameState.addCoins(1);
        Effects.addText(ent.x, ent.y - 25, '+1 МОНЕТА ГАТСУ!', '#ffd700', 25, 1.1);
        break;
      }
      case 'ghost_train': {
        Effects.triggerShake(0.2);
        Effects.spawnGhosts(ent.x, ent.y, 7);
        const pts = GameState.addScore(5, player);
        Effects.addText(ent.x, ent.y - 25, `ПРИЗРАКИ! +${pts}`, '#90e0ef', 26, 1.2);
        break;
      }
      case 'pib_magic_bean': {
        GameState.pibBeansCollected++;
        const pts = GameState.addScore(5, player);
        Effects.addText(
          ent.x,
          ent.y - 25,
          `БОБ ${GameState.pibBeansCollected}/${GameState.pibTarget}! (+${pts})`,
          '#8ac926',
          26,
          1.2
        );
        break;
      }
      case 'pib_balloon': {
        const pts = GameState.addScore(3, player);
        Effects.addText(ent.x, ent.y - 20, `БАХ! +${pts}`, '#4cc9f0', 24, 1.0);
        break;
      }
      default: {
        const pts = GameState.addScore(1, player);
        if (!fromChain) {
          Modes.registerCombo(ent.x, ent.y, player);
        } else {
          Effects.addText(ent.x, ent.y - 15, `+${pts}`, '#ffffff', 20, 0.7);
        }
        break;
      }
    }
  },

  update(dt, width, height) {
    const timeScale = GameState.freezeTimer > 0 ? 0.42 : 1.0;
    const step = dt * timeScale;

    for (let i = this.flyingPapayas.length - 1; i >= 0; i--) {
      const fp = this.flyingPapayas[i];
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      fp.angle += dt * 14;
      fp.life -= dt;

      if (fp.x < 40 || fp.x > width - 40) fp.vx *= -1;
      if (fp.y < 40 || fp.y > height - 40) fp.vy *= -1;

      for (const other of this.list) {
        if (!other.sliced && other.kind !== 'BOMB' && Math.hypot(other.x - fp.x, other.y - fp.y) < 75) {
          this.sliceEntity(other, Math.atan2(fp.vy, fp.vx), fp.player, true);
        }
      }

      if (fp.life <= 0) this.flyingPapayas.splice(i, 1);
    }

    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      if (e.hitCooldown > 0) e.hitCooldown = Math.max(0, e.hitCooldown - dt);

      e.x += e.vx * step;
      e.y += e.vy * step;
      e.vy += e.gravity * step;
      e.angle += e.vAngle * step;

      if (e.id === 'golden_dragonfruit' && e.bouncesLeft > 0) {
        if (e.x < e.radius && e.vx < 0) { e.x = e.radius; e.vx *= -1; e.bouncesLeft--; }
        else if (e.x > width - e.radius && e.vx > 0) { e.x = width - e.radius; e.vx *= -1; e.bouncesLeft--; }
        if (e.y < e.radius + 40 && e.vy < 0) { e.y = e.radius + 40; e.vy *= -0.9; e.bouncesLeft--; }
        else if (e.y > height - e.radius && e.vy > 0) { e.y = height - e.radius; e.vy = -Math.max(680, Math.abs(e.vy) * 0.92); e.bouncesLeft--; }
      }

      if (e.y < height) e.enteredScreen = true;

      if (e.sliced) {
        this.list.splice(i, 1);
        continue;
      }

      if (e.enteredScreen && e.y > height + 90) {
        Modes.onEntityMissed(e);
        this.list.splice(i, 1);
      }
    }

    for (let i = this.halves.length - 1; i >= 0; i--) {
      const h = this.halves[i];
      h.x += h.vx * step;
      h.y += h.vy * step;
      h.vy += h.gravity * step;
      h.angle += h.vAngle * step;
      if (h.y > height + 110) this.halves.splice(i, 1);
    }
  },

  // Вспомогательная отрисовка малины (3 ягоды расположены вертикально столбиком в Bonus_Berries.webp!)
  drawRaspberrySprite(ctx, img, size, variant) {
    const isVertical = img.naturalHeight >= img.naturalWidth;
    if (isVertical) {
      const sliceH = img.naturalHeight / 3;
      const sy = sliceH * variant;
      const aspect = img.naturalWidth / sliceH;
      const drawW = aspect >= 1 ? size : size * aspect;
      const drawH = aspect >= 1 ? size / aspect : size;
      ctx.drawImage(img, 0, sy, img.naturalWidth, sliceH, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      const sliceW = img.naturalWidth / 3;
      const sx = sliceW * variant;
      const aspect = sliceW / img.naturalHeight;
      const drawW = aspect >= 1 ? size : size * aspect;
      const drawH = aspect >= 1 ? size / aspect : size;
      ctx.drawImage(img, sx, 0, sliceW, img.naturalHeight, -drawW / 2, -drawH / 2, drawW, drawH);
    }
  },

  draw(ctx) {
    // Целые объекты
    for (const e of this.list) {
      const img = textures[e.id];
      if (!img || !img.complete || img.naturalWidth === 0) continue;

      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);

      if (e.kind === 'SPECIAL') {
        ctx.shadowColor = 'rgba(255, 220, 90, 0.85)';
        ctx.shadowBlur = 18;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetX = 6;
        ctx.shadowOffsetY = 8;
      }

      if (e.id === 'raspberry') {
        this.drawRaspberrySprite(ctx, img, e.size, e.berryVariant);
      } else {
        const aspect = img.naturalWidth / img.naturalHeight;
        const drawW = aspect >= 1 ? e.size : e.size * aspect;
        const drawH = aspect >= 1 ? e.size / aspect : e.size;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
    }

    // Летающие папайи в листьях
    for (const fp of this.flyingPapayas) {
      const img = textures.leafy_papaya;
      if (!img || !img.complete || img.naturalWidth === 0) continue;
      ctx.save();
      ctx.translate(fp.x, fp.y);
      ctx.rotate(fp.angle);
      ctx.shadowColor = '#8ac926';
      ctx.shadowBlur = 20;
      ctx.drawImage(img, -46, -46, 92, 92);
      ctx.restore();
    }

    // Половинки (исправлен clip: применяем обрезку в текущей системе координат без преждевременного restore!)
    for (const h of this.halves) {
      const img = textures[h.id];
      if (!img || !img.complete || img.naturalWidth === 0) continue;

      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.angle);

      // Поворачиваем ось на угол разреза и обрезаем строго половину холста
      ctx.rotate(h.cutAngle);
      ctx.beginPath();
      if (h.side === 1) {
        ctx.rect(-h.size * 1.5, 0, h.size * 3, h.size * 1.5);
      } else {
        ctx.rect(-h.size * 1.5, -h.size * 1.5, h.size * 3, h.size * 1.5);
      }
      ctx.clip();
      // Возвращаем угол обратно для отрисовки самой текстуры
      ctx.rotate(-h.cutAngle);

      if (h.id === 'raspberry') {
        this.drawRaspberrySprite(ctx, img, h.size, h.berryVariant || 0);
      } else {
        const aspect = img.naturalWidth / img.naturalHeight;
        const drawW = aspect >= 1 ? h.size : h.size * aspect;
        const drawH = aspect >= 1 ? h.size / aspect : h.size;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
    }
  }
};
