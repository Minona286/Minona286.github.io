// --- ВИЗУАЛЬНЫЕ ЭФФЕКТЫ, БРЫЗГИ, ЛИЦА, ПРИЗРАКИ И СЛЕД КЛИНКА ---
const Effects = {
  stains: [],
  particles: [],
  floatingTexts: [],
  ghosts: [],
  giftFaces: [],
  bladeTrails: { 1: [], 2: [] }, // 1 - основной/игрок 1, 2 - игрок 2 (Versus)
  shakeTime: 0,
  flashAlpha: 0,
  flashColor: '#ffffff',

  clear() {
    this.stains = [];
    this.particles = [];
    this.floatingTexts = [];
    this.ghosts = [];
    this.giftFaces = [];
    this.shakeTime = 0;
    this.flashAlpha = 0;
  },

  triggerShake(duration = 0.25) {
    this.shakeTime = Math.max(this.shakeTime, duration);
  },

  triggerFlash(alpha = 0.7, color = '#ffffff') {
    this.flashAlpha = alpha;
    this.flashColor = color;
  },

  addText(x, y, text, color = '#ffbe0b', size = 26, life = 1.1) {
    this.floatingTexts.push({ x, y, text, color, size, life, maxLife: life });
  },

  spawnJuice(x, y, radius, color, count = 16) {
    this.stains.push({
      x,
      y,
      radius: radius * (1.15 + Math.random() * 0.4),
      color,
      alpha: 0.72,
      blobs: Array.from({ length: 5 }, () => ({
        dx: (Math.random() - 0.5) * radius * 1.6,
        dy: (Math.random() - 0.5) * radius * 1.6,
        r: 5 + Math.random() * 12
      }))
    });
    if (this.stains.length > 30) this.stains.shift();

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 340;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        r: 3 + Math.random() * 5,
        color,
        life: 0.5 + Math.random() * 0.28
      });
    }
  },

  // Спавн весёлого или злого лица из подарка (декоративный эффект)
  spawnGiftFace(x, y) {
    const isHappy = Math.random() < 0.5;
    this.giftFaces.push({
      x,
      y,
      vy: -130,
      isHappy,
      scale: 0.4,
      life: 1.5,
      maxLife: 1.5
    });
  },

  // Спавн стайки призраков из призрачного поезда
  spawnGhosts(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 140 + Math.random() * 180;
      this.ghosts.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        waveOffset: Math.random() * Math.PI * 2,
        size: 28 + Math.random() * 14,
        life: 1.6 + Math.random() * 0.5,
        maxLife: 2.1
      });
    }
  },

  addBladePoint(x, y, player = 1) {
    const list = this.bladeTrails[player];
    list.push({ x, y, time: performance.now() });
  },

  getBladeColors(player = 1) {
    if (GameState.mode === 'VERSUS') {
      return player === 1
        ? { outer: 'rgba(255, 60, 80, 0.85)', core: '#fff0f3' }
        : { outer: 'rgba(50, 160, 255, 0.85)', core: '#f0f8ff' };
    }
    const blade = GameState.equippedBlade;
    if (blade === 'blade_fire') return { outer: 'rgba(255, 110, 20, 0.9)', core: '#fff3b0' };
    if (blade === 'blade_ice') return { outer: 'rgba(80, 220, 255, 0.9)', core: '#ffffff' };
    if (blade === 'blade_shadow') return { outer: 'rgba(170, 50, 255, 0.9)', core: '#f3d5ff' };
    if (blade === 'blade_golden') return { outer: 'rgba(255, 200, 30, 0.92)', core: '#ffffea' };
    return { outer: 'rgba(180, 235, 255, 0.8)', core: '#ffffff' };
  },

  update(dt) {
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.8);

    for (let i = this.stains.length - 1; i >= 0; i--) {
      this.stains[i].alpha -= dt * 0.05;
      if (this.stains[i].alpha <= 0) this.stains.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 520 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 48 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.giftFaces.length - 1; i >= 0; i--) {
      const gf = this.giftFaces[i];
      gf.y += gf.vy * dt;
      gf.vy *= 0.95;
      gf.scale = Math.min(1.15, gf.scale + dt * 3.5);
      gf.life -= dt;
      if (gf.life <= 0) this.giftFaces.splice(i, 1);
    }

    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.waveOffset += dt * 7;
      g.x += (g.vx + Math.sin(g.waveOffset) * 65) * dt;
      g.y += g.vy * dt;
      g.life -= dt;
      if (g.life <= 0) this.ghosts.splice(i, 1);
    }

    const now = performance.now();
    this.bladeTrails[1] = this.bladeTrails[1].filter(p => now - p.time < 140);
    this.bladeTrails[2] = this.bladeTrails[2].filter(p => now - p.time < 140);
  },

  drawBackgroundEffects(ctx) {
    // Пятна сока на доске
    for (const s of this.stains) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = s.alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      for (const b of s.blobs) {
        ctx.moveTo(s.x + b.dx + b.r, s.y + b.dy);
        ctx.arc(s.x + b.dx, s.y + b.dy, b.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  drawForegroundEffects(ctx, width, height) {
    // Брызги сока
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Призраки из призрачного поезда
    for (const g of this.ghosts) {
      const alpha = Math.min(1, g.life / 0.5) * 0.85;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = '#4cc9f0';
      ctx.shadowBlur = 16;

      // Тело призрака
      ctx.fillStyle = '#caf0f8';
      ctx.beginPath();
      ctx.arc(0, -g.size * 0.15, g.size * 0.45, Math.PI, 0);
      ctx.lineTo(g.size * 0.45, g.size * 0.45);
      ctx.lineTo(g.size * 0.15, g.size * 0.28);
      ctx.lineTo(0, g.size * 0.45);
      ctx.lineTo(-g.size * 0.15, g.size * 0.28);
      ctx.lineTo(-g.size * 0.45, g.size * 0.45);
      ctx.closePath();
      ctx.fill();

      // Глаза
      ctx.fillStyle = '#03045e';
      ctx.beginPath();
      ctx.arc(-g.size * 0.16, -g.size * 0.15, g.size * 0.08, 0, Math.PI * 2);
      ctx.arc(g.size * 0.16, -g.size * 0.15, g.size * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Весёлое или злое лицо из подарка
    for (const gf of this.giftFaces) {
      const alpha = Math.min(1, gf.life / 0.4);
      ctx.save();
      ctx.translate(gf.x, gf.y);
      ctx.scale(gf.scale, gf.scale);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = gf.isHappy ? '#ffbe0b' : '#e63946';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1b1b1e';
      if (gf.isHappy) {
        // Глаза и улыбка
        ctx.beginPath();
        ctx.arc(-11, -7, 4, 0, Math.PI * 2);
        ctx.arc(11, -7, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#1b1b1e';
        ctx.beginPath();
        ctx.arc(0, 2, 14, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else {
        // Хмурые брови, глаза и злой рот
        ctx.beginPath();
        ctx.arc(-11, -4, 4, 0, Math.PI * 2);
        ctx.arc(11, -4, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#1b1b1e';
        ctx.beginPath();
        ctx.moveTo(-18, -13); ctx.lineTo(-5, -8);
        ctx.moveTo(18, -13); ctx.lineTo(5, -8);
        ctx.arc(0, 16, 12, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Всплывающие надписи
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / 0.35);
      ctx.font = `bold ${ft.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Следы клинков
    [1, 2].forEach(player => {
      const trail = this.bladeTrails[player];
      if (trail.length < 2) return;
      const colors = this.getBladeColors(player);

      for (let i = 1; i < trail.length; i++) {
        const p1 = trail[i - 1];
        const p2 = trail[i];
        const ratio = i / trail.length;

        ctx.strokeStyle = colors.outer;
        ctx.lineWidth = ratio * 15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.strokeStyle = colors.core;
        ctx.lineWidth = ratio * 6;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    });

    // Аура заморозки по краям экрана
    if (GameState.freezeTimer > 0) {
      const grad = ctx.createRadialGradient(width / 2, height / 2, width * 0.32, width / 2, height / 2, width * 0.65);
      grad.addColorStop(0, 'rgba(144, 224, 239, 0)');
      grad.addColorStop(1, 'rgba(72, 202, 228, 0.38)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Вспышка взрыва
    if (this.flashAlpha > 0) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
  }
};
