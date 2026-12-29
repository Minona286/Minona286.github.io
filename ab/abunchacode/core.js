(function () {
  // Реестр оригинальных звуковых эффектов из ab/assets/sounds/
  const SOUND_GROUPS = {
    menu_select: ['menu select.wav'],
    menu_confirm: ['menu confirm.wav'],
    menu_back: ['menu back.wav'],
    button_radio: ['button_radio.wav'],
    goldenegg: ['goldenegg.wav'],
    star: ['star_collect.wav'],
    chainsaw: ['chainsaw.wav'],

    level_start: ['level start military a1.mp3', 'level start military a2.mp3'],
    level_clear: ['level clear military a1.mp3', 'level clear military a2.mp3'],
    level_failed: ['level failed piglets a1.mp3', 'level failed piglets a2.mp3'],

    sling_stretch: ['slingshot streched.wav'],
    sling_shot: ['bird shot-a1.wav', 'bird shot-a2.wav', 'bird shot-a3.wav'],
    bird_destroyed: ['bird destroyed.wav'],
    bird_misc: [
      'bird misc a1.wav', 'bird misc a2.wav', 'bird misc a3.wav',
      'bird misc a4.wav', 'bird misc a5.wav', 'bird misc a6.wav'
    ],

    // Голоса птиц
    red_select: ['bird 01 select.wav'],
    red_fly: ['bird 01 flying.wav', 'redbird_yell01.wav', 'redbird_yell02.wav', 'redbird_yell03.wav'],
    red_hit: ['bird 01 collision a1.wav', 'bird 01 collision a2.wav', 'bird 01 collision a3.wav', 'bird 01 collision a4.wav'],

    blue_select: ['bird 02 select.wav'],
    blue_fly: ['bird 02 flying.wav'],
    blue_special: ['special group.wav'],
    blue_hit: ['bird 02 collision a1.wav', 'bird 02 collision a2.wav', 'bird 02 collision a3.wav'],

    chuck_select: ['bird 03 select.wav'],
    chuck_fly: ['bird 03 flying.wav'],
    chuck_special: ['special boost.wav'],
    chuck_hit: ['bird 03 collision a1.wav', 'bird 03 collision a2.wav', 'bird 03 collision a3.wav'],

    bomb_select: ['bird 04 select.wav'],
    bomb_fly: ['bird 04 flying.wav'],
    bomb_special: ['special egg explosion.wav'],
    bomb_hit: ['bird 04 collision a1.wav', 'bird 04 collision a2.wav'],

    matilda_select: ['bird 05 select.wav'],
    matilda_fly: ['bird 05 flying.wav'],
    matilda_special: ['special egg.wav', 'bird pushing egg out.wav'],
    matilda_hit: ['bird 05 collision a1.wav', 'bird 05 collision a2.wav'],

    hal_select: ['boomerang_select.wav'],
    hal_fly: ['bird_06_flying.wav'],
    hal_special: ['boomerang_activate.wav'],
    hal_hit: ['boomerang_swish.wav'],

    // Теренс (оригинальные замедленные _low версии)
    terence_select: ['bird 01 select_low.wav'],
    terence_fly: ['bird 01 flying_low.wav', 'redbird_yell01_low.wav', 'redbird_yell02_low.wav'],
    terence_hit: ['bird 01 collision a1_low.wav', 'bird 01 collision a2_low.wav', 'bird 01 collision a3_low.wav'],

    // Свиньи и материалы
    pig_oink: ['piglette oink a1.wav', 'piglette oink a2.wav', 'piglette oink a3.wav', 'piglette oink a4.wav', 'piglette oink a5.wav'],
    pig_hit: ['piglette collision a1.wav', 'piglette collision a2.wav', 'piglette collision a3.wav'],
    pig_damage: ['piglette damage a1.wav', 'piglette damage a2.wav', 'piglette damage a3.wav'],
    pig_destroyed: ['piglette destroyed.wav'],

    wood_hit: ['wood collision a1.wav', 'wood collision a2.wav', 'wood collision a3.wav'],
    wood_damage: ['wood damage a1.wav', 'wood damage a2.wav', 'wood damage a3.wav'],
    wood_destroyed: ['wood destroyed a1.wav', 'wood destroyed a2.wav', 'wood destroyed a3.wav'],

    ice_hit: ['ice light collision a1.wav', 'ice light collision a2.wav', 'ice light collision a3.wav'],
    ice_damage: ['light damage a1.wav', 'light damage a2.wav', 'light damage a3.wav'],
    ice_destroyed: ['light destroyed a1.wav', 'light destroyed a2.wav', 'light destroyed a3.wav'],

    stone_hit: ['rock collision a1.wav', 'rock collision a2.wav', 'rock collision a3.wav'],
    stone_damage: ['rock damage a1.wav', 'rock damage a2.wav', 'rock damage a3.wav'],
    stone_destroyed: ['rock destroyed a1.wav', 'rock destroyed a2.wav', 'rock destroyed a3.wav'],

    tnt_explode: ['tnt box explodes.wav']
  };

  const AMBIENCE_MAP = {
    pe: 'Ambience/ambient_green_jungleish.mp3',
    forest: 'Ambience/ambient_white_dryforest.mp3',
    night: 'Ambience/ambient_city.mp3',
    desert: 'Ambience/ambient_red_savannah.mp3',
    cave: 'Ambience/ambient_construction.mp3'
  };

  let muted = false;
  let currentAmbience = null;
  let currentTheme = null;

  window.ABSound = {
    get muted() { return muted; },
    setMuted(val) {
      muted = !!val;
      if (currentAmbience) currentAmbience.muted = muted;
    },
    play(group, volume = 0.85) {
      if (muted) return;
      const list = SOUND_GROUPS[group];
      if (!list || !list.length) return;
      const file = list[Math.floor(Math.random() * list.length)];
      try {
        const audio = new Audio(`assets/sounds/${encodeURIComponent(file).replace(/%2F/g, '/')}`);
        audio.volume = Math.max(0, Math.min(1, volume));
        audio.play().catch(() => {});
      } catch (e) {}
    },
    setAmbience(theme) {
      const target = AMBIENCE_MAP[theme] || AMBIENCE_MAP.pe;
      if (currentTheme === target && currentAmbience) return;
      if (currentAmbience) {
        currentAmbience.pause();
        currentAmbience = null;
      }
      currentTheme = target;
      try {
        const bgm = new Audio(`assets/sounds/${target}`);
        bgm.loop = true;
        bgm.volume = 0.35;
        bgm.muted = muted;
        bgm.play().catch(() => {});
        currentAmbience = bgm;
      } catch (e) {}
    }
  };

    // Физический движок, частицы и цепные разрушения
  const GRAVITY = 680;

  window.ABPhysics = {
    GRAVITY,

    spawnParticles(state, x, y, color, count = 8, speed = 180) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.35 + Math.random() * 0.75);
        state.particles.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 60,
          size: 4 + Math.random() * 5,
          color,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9
        });
      }
    },

    igniteBlock(state, b) {
      if (!b || b.dead || b.type === 'soil' || b.burning) return;
      b.burning = true;
      b.burnTimer = 1.6;
      this.spawnParticles(state, b.x, b.y, '#ff6a00', 6, 120);
    },

    explode(state, x, y, radius = 140, power = 140, isFire = false) {
      window.ABSound.play('tnt_explode', 0.95);
      this.spawnParticles(state, x, y, '#ffae00', 18, 280);
      this.spawnParticles(state, x, y, '#444444', 12, 160);
      state.shake = Math.max(state.shake || 0, 12);

      // Урон и отбрасывание блоков
      state.blocks.forEach((b) => {
        if (b.dead) return;
        const dx = b.x - x;
        const dy = b.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          const factor = 1 - dist / radius;
          if (b.type !== 'soil') {
            if (isFire) this.igniteBlock(state, b);
            this.damageBlock(state, b, power * factor * 1.4);
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            b.vx += nx * 320 * factor;
            b.vy += (ny * 320 - 140) * factor;
          }
        }
      });

      // Урон свиньям / яйцам
      state.pigs.forEach((p) => {
        if (p.dead) return;
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < radius * 1.1) {
          const factor = 1 - dist / (radius * 1.1);
          this.damagePig(state, p, isFire ? 999 : power * factor * 1.6);
        }
      });
    },

    damageBlock(state, b, dmg) {
      if (b.dead || b.type === 'soil' || dmg < 4) return;
      b.hp -= dmg;
      if (b.hp <= 0) {
        b.dead = true;
        state.score += b.type === 'tnt' ? 500 : 250;
        const col = b.type === 'ice' ? '#9be7ff' : b.type === 'stone' ? '#8c969e' : '#c98236';
        this.spawnParticles(state, b.x, b.y, col, 10, 190);
        if (b.type === 'tnt') {
          this.explode(state, b.x, b.y, 175, 180, false);
        } else {
          window.ABSound.play(`${b.type}_destroyed`, 0.75);
        }
      } else {
        window.ABSound.play(`${b.type}_damage`, 0.55);
      }
    },

    damagePig(state, p, dmg) {
      if (p.dead || dmg < 3) return;
      p.hp -= dmg;
      if (p.hp <= 0) {
        p.dead = true;
        state.score += p.type === 'king' ? 5000 : 1500;
        window.ABSound.play('pig_destroyed', 0.9);
        this.spawnParticles(state, p.x, p.y, '#8ce84a', 14, 210);
        this.spawnParticles(state, p.x, p.y, '#ffffff', 8, 130);
      } else {
        window.ABSound.play('pig_damage', 0.7);
      }
    },
        activateAbility(state, bird) {
      if (!bird || bird.usedAbility) return;
      bird.usedAbility = true;

      if (bird.type === 'blue') {
        window.ABSound.play('blue_special', 0.9);
        [-0.22, 0.22].forEach((offsetAngle) => {
          const speed = Math.hypot(bird.vx, bird.vy);
          const baseA = Math.atan2(bird.vy, bird.vx) + offsetAngle;
          state.activeBirds.push({
            ...bird,
            vx: Math.cos(baseA) * speed,
            vy: Math.sin(baseA) * speed,
            usedAbility: true,
            trail: []
          });
        });
      } else if (bird.type === 'chuck') {
        window.ABSound.play('chuck_special', 0.95);
        bird.vx *= 1.85;
        bird.vy *= 1.35;
        this.spawnParticles(state, bird.x, bird.y, '#ffe600', 10, 150);
      } else if (bird.type === 'bomb') {
        window.ABSound.play('bomb_special', 1.0);
        this.explode(state, bird.x, bird.y, 175, 190, false);
        bird.dead = true;
      } else if (bird.type === 'matilda') {
        window.ABSound.play('matilda_special', 0.9);
        state.projectiles.push({
          type: 'matilda_egg',
          x: bird.x,
          y: bird.y + 18,
          vx: 0,
          vy: 520,
          r: 16
        });
        bird.vy = -340;
        bird.vx *= 1.25;
      } else if (bird.type === 'hal') {
        window.ABSound.play('hal_special', 0.95);
        bird.vx = -Math.abs(bird.vx) * 1.35 - 180;
        bird.vy -= 90;
      } else if (bird.type === 'puffer') {
        window.ABSound.play('bomb_special', 0.9);
        bird.r = 56;
        this.explode(state, bird.x, bird.y, 130, 110, false);
      }
    },

    step(state, dt) {
      if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

      // Частицы
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += GRAVITY * 0.6 * dt;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }

      // Яйца Матильды
      for (let i = state.projectiles.length - 1; i >= 0; i--) {
        const pr = state.projectiles[i];
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.vy += GRAVITY * dt;
        if (pr.y >= 0) {
          this.explode(state, pr.x, 0, 145, 155, false);
          state.projectiles.splice(i, 1);
        }
      }

      // Летящие птицы и банка сардин
      state.activeBirds.forEach((b) => {
        if (b.dead) return;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += GRAVITY * dt;
        b.angle = Math.atan2(b.vy, b.vx);

        if (b.isFirebird) {
          this.spawnParticles(state, b.x, b.y, '#ff5500', 2, 90);
        }

        // След траектории
        b.trailTimer = (b.trailTimer || 0) + dt;
        if (b.trailTimer > 0.045) {
          b.trailTimer = 0;
          b.trail.push({ x: b.x, y: b.y });
        }

        // Столкновение с землёй
        if (b.y + b.r >= 0) {
          b.y = -b.r;
          if (b.type === 'sardines' && !b.eagleCalled) {
            b.eagleCalled = true;
            if (window.ABModes) window.ABModes.triggerMightyEagle(state, b.x);
          }
          b.vy = -b.vy * 0.42;
          b.vx *= 0.72;
          if (Math.hypot(b.vx, b.vy) < 35) b.dead = true;
        }

        // Столкновения со свиньями
        state.pigs.forEach((p) => {
          if (p.dead) return;
          const dist = Math.hypot(b.x - p.x, b.y - p.y);
          if (dist < b.r + p.r) {
            if (b.isFirebird) {
              this.damagePig(state, p, 999);
            } else {
              const spd = Math.hypot(b.vx, b.vy);
              this.damagePig(state, p, spd * 0.28);
              b.vx *= 0.65;
              b.vy *= 0.65;
            }
          }
        });

        // Столкновения с блоками
        state.blocks.forEach((bl) => {
          if (bl.dead) return;
          if (Math.abs(b.x - bl.x) < b.r + bl.w / 2 && Math.abs(b.y - bl.y) < b.r + bl.h / 2) {
            if (b.isFirebird && bl.type !== 'soil') {
              this.igniteBlock(state, bl);
              this.damageBlock(state, bl, 45);
              b.vx *= 0.92;
              b.vy *= 0.92;
            } else {
              const spd = Math.hypot(b.vx, b.vy);
              window.ABSound.play(`${bl.type === 'soil' ? 'stone' : bl.type}_hit`, 0.65);
              this.damageBlock(state, bl, spd * (b.type === 'terence' ? 0.45 : 0.24));
              b.vx *= 0.55;
              b.vy *= 0.55;
            }
          }
        });
      });

      // Физика блоков и цепное горение Firebird
      state.blocks.forEach((bl) => {
        if (bl.dead || bl.type === 'soil') return;
        if (bl.burning) {
          bl.burnTimer -= dt;
          if (Math.random() < 0.35) this.spawnParticles(state, bl.x, bl.y, '#ff7700', 1, 70);
          // Горящий блок убивает свиней и поджигает соседние блоки
          state.pigs.forEach((p) => {
            if (!p.dead && Math.hypot(p.x - bl.x, p.y - bl.y) < p.r + Math.max(bl.w, bl.h) * 0.6) {
              this.damagePig(state, p, 999);
            }
          });
          state.blocks.forEach((other) => {
            if (!other.dead && !other.burning && other !== bl && other.type !== 'soil') {
              if (Math.abs(other.x - bl.x) < (bl.w + other.w) * 0.58 && Math.abs(other.y - bl.y) < (bl.h + other.h) * 0.58) {
                this.igniteBlock(state, other);
              }
            }
          });
          if (bl.burnTimer <= 0) {
            this.damageBlock(state, bl, 999);
          }
        }

        if (bl.vx || bl.vy) {
          bl.x += (bl.vx || 0) * dt;
          bl.y += (bl.vy || 0) * dt;
          bl.vy = (bl.vy || 0) + GRAVITY * dt;
          if (bl.y + bl.h / 2 >= 0) {
            bl.y = -bl.h / 2;
            bl.vx = 0;
            bl.vy = 0;
          }
        }
      });
    }
  };
})();
