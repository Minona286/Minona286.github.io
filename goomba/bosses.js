const COSTUME_LIST = [
  { name: 'GOOMBA COSTUME', col: 6, row: 8, speed: 3.6, jump: -10.5 },
  { name: 'BOWSER COSTUME', col: 5, row: 8, speed: 2.5, jump: -9.5 },
  { name: 'PRINCESS PEACH', col: 4, row: 8, speed: 3.1, jump: -12.0 },
  { name: 'SONIC', col: 6, row: 14, speed: 5.5, jump: -11.0 },
  { name: 'PAC-MAN', col: 8, row: 14, speed: 4.0, jump: -10.0 },
  { name: 'KIRBY', col: 0, row: 11, speed: 3.2, jump: -12.8 },
  { name: 'PIKACHU', col: 4, row: 12, speed: 4.6, jump: -11.5 }
];

class BossEntity {
  constructor(type, x, y) {
    this.type = type; this.x = x; this.y = y; this.vx = -2.2; this.vy = 0;
    this.facing = -1; this.state = 'active'; this.timer = 0; this.invulnTimer = 0; this.onGround = false;

    if (type === 'small') { this.w = 28; this.h = 32; this.hp = 1; this.label = 'SMALL MARIO'; }
    else if (type === 'costume') {
      this.w = 32; this.h = 32; this.hp = 2; this.rouletteTimer = 75;
      this.costume = COSTUME_LIST[Math.floor(Math.random() * COSTUME_LIST.length)];
      this.label = 'MYSTERY ROULETTE...';
    } else if (type === 'balloon') {
      this.w = 56; this.h = 56; this.hp = 1; this.state = 'balloon'; this.balloonTimer = 600;
      this.label = 'P-BALLOON MARIO (ЖДИ!)';
    } else if (type === 'super') { this.w = 32; this.h = 60; this.hp = 2; this.label = 'SUPER MARIO'; }
    else if (type === 'mega') {
      this.w = 88; this.h = 120; this.hp = 3;
      this.isModernAmiibo = Math.random() < 0.5;
      this.label = this.isModernAmiibo ? 'MEGA MARIO (MODERN AMIIBO)' : 'MEGA MARIO (CLASSIC AMIIBO)';
      this.stompCooldown = 90;
    } else if (type === 'hyper3d') {
      this.w = 185; this.h = 255; this.hp = 4; this.survivalTimer = 960;
      this.label = '3D WORLD HYPER MARIO';
    }
  }

  update(goomba, level, game) {
    if (this.state === 'dead') return;
    this.timer++;
    if (this.invulnTimer > 0) this.invulnTimer--;
    const minX = level.arenaStartX + TILE_SIZE, maxX = level.arenaEndX - this.w;

    if (this.type === 'small') { this.aiChase(goomba, 3.0, -11.2, 65); this.physics(level, minX, maxX, false); }
    else if (this.type === 'costume') {
      if (this.rouletteTimer > 0) {
        if (--this.rouletteTimer % 5 === 0) this.costume = COSTUME_LIST[Math.floor(Math.random() * COSTUME_LIST.length)];
        if (this.rouletteTimer === 0) { this.label = this.costume.name; game.updateHud(); }
        return;
      }
      this.aiChase(goomba, this.costume.speed, this.costume.jump, 55); this.physics(level, minX, maxX, false);
    } else if (this.type === 'balloon') {
      if (this.state === 'balloon') {
        this.balloonTimer--;
        this.x += (goomba.x - 10 - this.x) * 0.025;
        this.y += (goomba.y - 70 + Math.sin(this.timer * 0.08) * 55 - this.y) * 0.04;
        this.facing = goomba.x < this.x ? -1 : 1;
        if (this.balloonTimer <= 0) {
          this.state = 'stunned'; this.w = 28; this.h = 32; this.vx = 0; this.vy = 2; this.stunTimer = 240;
          this.label = 'MARIO СДУЛСЯ — БЕЙ!'; game.updateHud();
        }
      } else if (this.state === 'stunned') {
        this.physics(level, minX, maxX, false);
        if (--this.stunTimer <= 0) {
          this.state = 'balloon'; this.w = 56; this.h = 56; this.balloonTimer = 500;
          this.label = 'P-BALLOON MARIO (ЖДИ!)'; game.updateHud();
        }
      }
    } else if (this.type === 'super') {
      this.aiChase(goomba, this.hp === 2 ? 3.4 : 4.1, -12.0, 58); this.physics(level, minX, maxX, this.hp === 2);
    } else if (this.type === 'mega') {
      const spd = this.isModernAmiibo ? 3.4 : 2.8;
      if (this.onGround) {
        this.facing = goomba.x < this.x ? -1 : 1; this.vx = this.facing * spd;
        if (--this.stompCooldown <= 0) { this.vy = -12.5; this.stompCooldown = this.isModernAmiibo ? 85 : 105; }
      }
      const air = !this.onGround; this.physics(level, minX, maxX, true);
      if (air && this.onGround) { game.shake = 14; if (this.timer % 2 === 0 && --this.hp <= 0) this.state = 'dead'; }
    } else if (this.type === 'hyper3d') {
      this.survivalTimer--; game.shake = Math.max(game.shake, 4);
      if (this.onGround) {
        this.facing = goomba.x < this.x + this.w / 2 ? -1 : 1; this.vx = this.facing * 3.9;
        if (this.timer % 80 === 0) this.vy = -13.5;
      }
      const air = !this.onGround; this.physics(level, minX, maxX, true);
      if (air && this.onGround) game.shake = 24;
      if (this.survivalTimer <= 0) { this.hp = 0; this.state = 'dead'; game.shake = 35; }
    }
  }

  aiChase(g, spd, jmp, intv) {
    if (this.state === 'stunned') { this.vx *= 0.8; return; }
    this.facing = g.x < this.x ? -1 : 1;
    this.vx += (this.facing * spd - this.vx) * 0.12;
    if (this.onGround && this.timer % intv === 0) this.vy = jmp;
  }

  physics(level, minX, maxX, breakBricks) {
    this.vy += 0.52; this.x = Math.max(minX, Math.min(maxX, this.x + this.vx)); this.y += this.vy; this.onGround = false;
    for (let i = level.blocks.length - 1; i >= 0; i--) {
      const b = level.blocks[i];
      if (this.x < b.x + b.w && this.x + this.w > b.x && this.y < b.y + b.h && this.y + this.h > b.y) {
        if (this.vy > 0 && this.y + this.h - this.vy <= b.y + 14) { this.y = b.y - this.h; this.vy = 0; this.onGround = true; }
        else if (this.vy < 0 && this.y - this.vy >= b.y + b.h - 14) {
          this.y = b.y + b.h; this.vy = 2;
          if (breakBricks && b.breakable) level.blocks.splice(i, 1);
          else if (this.type === 'small' || (this.type === 'super' && this.hp === 1) || this.type === 'costume') {
            this.state = 'stunned'; setTimeout(() => { if (this.state === 'stunned') this.state = 'active'; }, 2200);
          }
        }
      }
    }
  }

  draw(ctx) {
    if (this.state === 'dead' || (this.invulnTimer > 0 && Math.floor(this.invulnTimer / 3) % 2 === 0)) return;
    const flip = this.facing === -1;
    ctx.save();
    if (this.type === 'costume') {
      const sx = this.costume.col * 17, sy = 148 + this.costume.row * 17;
      if (!SpriteLoader.drawCut(ctx, 'mario', sx, sy, 16, 16, this.x, this.y, this.w, this.h, flip)) { ctx.fillStyle = '#ff9900'; ctx.fillRect(this.x, this.y, this.w, this.h); }
    } else if (this.type === 'mega') {
      SpriteLoader.drawSprite(ctx, 'mario_super', this.x, this.y, this.w, this.h, flip);
      if (!this.isModernAmiibo) { ctx.fillStyle = 'rgba(180,120,20,0.32)'; ctx.fillRect(this.x, this.y, this.w, this.h); }
    } else if (this.type === 'hyper3d') {
      ctx.shadowColor = '#ff007f'; ctx.shadowBlur = 25;
      SpriteLoader.drawSprite(ctx, 'mario_super', this.x, this.y, this.w, this.h, flip);
      const pct = Math.max(0, this.survivalTimer / 960);
      ctx.fillStyle = '#000'; ctx.fillRect(this.x, this.y - 16, this.w, 10);
      ctx.fillStyle = '#00ff88'; ctx.fillRect(this.x + 2, this.y - 14, (this.w - 4) * pct, 6);
    } else if (this.type === 'balloon') {
      SpriteLoader.drawSprite(ctx, 'mario_small', this.x, this.y, this.w, this.h, flip);
      if (this.state === 'balloon') { ctx.strokeStyle = '#ff3333'; ctx.lineWidth = 3; ctx.strokeRect(this.x, this.y, this.w, this.h); }
    } else {
      SpriteLoader.drawSprite(ctx, this.h > 40 ? 'mario_super' : 'mario_small', this.x, this.y, this.w, this.h, flip);
    }
    if (this.state === 'stunned') { ctx.fillStyle = '#ffde00'; ctx.font = 'bold 15px monospace'; ctx.fillText('★ STUNNED ★', this.x - 16, this.y - 8); }
    ctx.restore();
  }
          }
                                                      
