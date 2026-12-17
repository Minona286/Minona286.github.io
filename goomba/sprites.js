const SpriteLoader = {
  sheets: {},
  loadedCount: 0,
  totalCount: 11,

  coords: {
    // === SMM1 ===
    ground_top: { sheet: 'tiles', x: 0, y: 0, w: 16, h: 16 },
    ground:     { sheet: 'tiles', x: 0, y: 17, w: 16, h: 16 },
    brick:      { sheet: 'tiles', x: 17, y: 0, w: 16, h: 16 },
    question:   { sheet: 'tiles', x: 34, y: 0, w: 16, h: 16 },
    hard:       { sheet: 'tiles', x: 0, y: 34, w: 16, h: 16 },
    pipe_top:   { sheet: 'tiles', x: 119, y: 0, w: 32, h: 16 },
    pipe_body:  { sheet: 'tiles', x: 119, y: 17, w: 32, h: 16 },
    goomba_0:   { sheet: 'enemies', x: 0, y: 524, w: 16, h: 16 },
    goomba_1:   { sheet: 'enemies', x: 17, y: 524, w: 16, h: 16 },
    shell_0:    { sheet: 'enemies', x: 136, y: 592, w: 16, h: 16 },
    piranha_0:  { sheet: 'enemies', x: 0, y: 694, w: 16, h: 24 },
    mario_small:{ sheet: 'mario', x: 0, y: 0, w: 16, h: 16 },
    mario_super:{ sheet: 'mario', x: 0, y: 34, w: 16, h: 32 },

    // === SMB3 ===
    smb3_goomba_0: { sheet: 'smb3_enemies', x: 8, y: 24, w: 16, h: 16 },
    smb3_goomba_1: { sheet: 'smb3_enemies', x: 26, y: 24, w: 16, h: 16 },
    smb3_shell_0:  { sheet: 'smb3_enemies', x: 132, y: 24, w: 16, h: 16 },
    smb3_mario:    { sheet: 'smb3_mario', x: 8, y: 24, w: 16, h: 16 },

    // === NSMBU ===
    nsmbu_goomba_0: { sheet: 'nsmbu_goomba', x: 0, y: 0, w: 96, h: 96 },
    nsmbu_goomba_1: { sheet: 'nsmbu_goomba', x: 97, y: 0, w: 96, h: 96 },
    nsmbu_ground_top:{ sheet: 'nsmbu_tiles', x: 290, y: 194, w: 48, h: 48 },
    nsmbu_ground:    { sheet: 'nsmbu_tiles', x: 290, y: 243, w: 48, h: 48 },
    nsmbu_brick:     { sheet: 'nsmbu_anim', x: 0, y: 0, w: 48, h: 48 },
    nsmbu_question:  { sheet: 'nsmbu_anim', x: 0, y: 146, w: 48, h: 48 },
    nsmbu_pipe_top:  { sheet: 'nsmbu_tiles', x: 388, y: 0, w: 96, h: 48 },
    nsmbu_pipe_body: { sheet: 'nsmbu_tiles', x: 388, y: 49, w: 96, h: 48 },

    // === SML1 (Game Boy) ===
    sml1_ground_top: { sheet: 'sml1_tiles', x: 120, y: 136, w: 16, h: 16 },
    sml1_ground:     { sheet: 'sml1_tiles', x: 120, y: 153, w: 16, h: 16 },
    sml1_brick:      { sheet: 'sml1_tiles', x: 137, y: 136, w: 16, h: 16 },
    sml1_question:   { sheet: 'sml1_tiles', x: 154, y: 136, w: 16, h: 16 },
    sml1_mario:      { sheet: 'sml1_mario', x: 4, y: 112, w: 16, h: 16 }
  },

  init(callback) {
    const files = {
      mario: 'mario.png',
      tiles: 'tileset.png',
      enemies: 'enemies.png',
      smb3_mario: 'smb3_mario.png',
      smb3_enemies: 'smb3_enemies.png',
      smb3_map11: 'smb3_map11.png',
      smb3_tiles: 'smb3_tiles.png',
      nsmbu_goomba: 'nsmbu_goomba.png',
      nsmbu_tiles: 'nsmbu_tiles.png',
      nsmbu_anim: 'nsmbu_anim.png',
      sml1_mario: 'sml1_mario.png',
      sml1_map11: 'sml1_map11.png',
      sml1_tiles: 'sml1_tiles.png'
    };

    this.totalCount = Object.keys(files).length;

    for (const [key, src] of Object.entries(files)) {
      const img = new Image();
      img.onload = () => {
        // Не удаляем фон только у фоновых карт уровней
        const isMap = key.includes('map11');
        this.sheets[key] = isMap ? img : this.cleanBg(img, key);
        if (++this.loadedCount >= this.totalCount && callback) callback();
      };
      img.onerror = () => {
        if (++this.loadedCount >= this.totalCount && callback) callback();
      };
      img.src = src;
    }
  },

  cleanBg(img, key) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);

    try {
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const d = imgData.data;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];

        // 1. Синий фон TSR (SMM1 и SMB3)
        const isBlue = (b > 100 && b > r + 35 && b > g + 15);
        // 2. Белый фон ячеек (NSMBU и SML1)
        const isWhite = (key.startsWith('nsmbu_tiles') || key.startsWith('nsmbu_anim')) && (r > 246 && g > 246 && b > 246);

        if (isBlue || isWhite) d[i + 3] = 0;
      }
      ctx.putImageData(imgData, 0, 0);
    } catch (e) {}
    return c;
  },

  drawSprite(ctx, name, dx, dy, dw, dh, flipX = false) {
    const sp = this.coords[name];
    if (!sp) return false;
    return this.drawCut(ctx, sp.sheet, sp.x, sp.y, sp.w, sp.h, dx, dy, dw, dh, flipX);
  },

  drawCut(ctx, sheetName, sx, sy, sw, sh, dx, dy, dw, dh, flipX = false) {
    const sheet = this.sheets[sheetName];
    if (!sheet) return false;
    ctx.save();
    if (flipX) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(sheet, sx, sy, sw, sh, 0, 0, dw, dh);
    } else {
      ctx.drawImage(sheet, sx, sy, sw, sh, dx, dy, dw, dh);
    }
    ctx.restore();
    return true;
  }
};
    
