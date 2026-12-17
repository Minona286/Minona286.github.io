const TILE_SIZE = 32;

const STAGES = [
  { id: '1-1', name: 'SMALL MARIO', bossType: 'small', timeLimit: 190, skyColor: '#5c94fc', lengthTiles: 135, warps: ['smb3', 'smb1_title'] },
  { id: '1-2', name: 'MYSTERY COSTUME MARIO', bossType: 'costume', timeLimit: 200, skyColor: '#1b1e2b', lengthTiles: 150, warps: ['nsmbu'] },
  { id: '1-3', name: 'P-BALLOON MARIO', bossType: 'balloon', timeLimit: 210, skyColor: '#69b3ff', lengthTiles: 160, warps: ['sml1', 'smb3'] },
  { id: '1-4', name: 'SUPER MARIO', bossType: 'super', timeLimit: 210, skyColor: '#3a2218', lengthTiles: 170, warps: ['smb1_title'] },
  { id: '2-1', name: 'MEGA MARIO (SMM1)', bossType: 'mega', timeLimit: 230, skyColor: '#4c78d8', lengthTiles: 180, warps: ['nsmbu', 'sml1'] },
  { id: 'FINAL', name: '3D WORLD HYPER MARIO', bossType: 'hyper3d', timeLimit: 260, skyColor: '#22092c', lengthTiles: 195, warps: ['smb3', 'nsmbu'] }
];

class LevelBuilder {
  static build(idx) {
    const cfg = STAGES[idx];
    const blocks = [], hazards = [], warpPipes = [];
    let x = 0, wIdx = 0;

    while (x < cfg.lengthTiles) {
      if (x < 12 || x >= cfg.lengthTiles - 8) { this.addGround(blocks, x, 2); x++; continue; }

      if (wIdx < cfg.warps.length && ((wIdx === 0 && x > Math.floor(cfg.lengthTiles * 0.3)) || (wIdx === 1 && x > Math.floor(cfg.lengthTiles * 0.65)))) {
        const uni = cfg.warps[wIdx++];
        this.addGround(blocks, x, 2); this.addGround(blocks, x + 1, 2);
        const p = { x: x * TILE_SIZE, y: 450 - TILE_SIZE * 4.5, w: TILE_SIZE * 2, h: TILE_SIZE * 2.5, type: 'warp_pipe', universe: uni, used: false };
        blocks.push(p); warpPipes.push(p);
        x += 3; continue;
      }

      const r = Math.random();
      if (r < 0.16 && x > 16 && x < cfg.lengthTiles - 14) {
        const pw = Math.random() < 0.6 ? 2 : 3;
        if (pw === 3) blocks.push({ x: (x + 1) * TILE_SIZE, y: 450 - TILE_SIZE * 5, w: TILE_SIZE, h: TILE_SIZE, type: 'brick' });
        x += pw; continue;
      }
      if (r < 0.34) {
        const ph = Math.random() < 0.5 ? 2 : 3;
        this.addGround(blocks, x, 2); this.addGround(blocks, x + 1, 2);
        blocks.push({ x: x * TILE_SIZE, y: 450 - TILE_SIZE * (2 + ph), w: TILE_SIZE * 2, h: TILE_SIZE * ph, type: 'pipe' });
        if (idx >= 1 && Math.random() < 0.6) hazards.push({ type: 'piranha', x: x * TILE_SIZE + 16, baseY: 450 - TILE_SIZE * (2 + ph), y: 450 - TILE_SIZE * (2 + ph), w: 32, h: 40, timer: Math.random() * 100 });
        x += 2; continue;
      }
      this.addGround(blocks, x, 2);
      if (r > 0.72) blocks.push({ x: x * TILE_SIZE, y: 450 - TILE_SIZE * 5, w: TILE_SIZE, h: TILE_SIZE, type: Math.random() < 0.3 ? 'question' : 'brick' });
      if (r > 0.88 && x > 20) hazards.push({ type: 'shell', x: x * TILE_SIZE, y: 450 - TILE_SIZE * 3, w: 28, h: 28, vx: -2.2 - idx * 0.25 });
      x++;
    }

    const arenaStartX = cfg.lengthTiles * TILE_SIZE, arenaW = 26;
    for (let i = 0; i < arenaW; i++) this.addGround(blocks, cfg.lengthTiles + i, 2);
    for (let row = 0; row < 14; row++) blocks.push({ x: (cfg.lengthTiles + arenaW) * TILE_SIZE, y: row * TILE_SIZE, w: TILE_SIZE, h: TILE_SIZE, type: 'hard' });

    const py = 450 - TILE_SIZE * 4.5;
    for (let p = 5; p <= 9; p++) blocks.push({ x: arenaStartX + p * TILE_SIZE, y: py, w: TILE_SIZE, h: TILE_SIZE, type: 'brick', breakable: true });
    for (let p = 15; p <= 19; p++) blocks.push({ x: arenaStartX + p * TILE_SIZE, y: py, w: TILE_SIZE, h: TILE_SIZE, type: 'brick', breakable: true });

    return { isSubUniverse: false, universe: 'smm1', cfg, blocks, hazards, warpPipes, checkpointX: (cfg.lengthTiles - 4) * TILE_SIZE, arenaStartX, arenaEndX: (cfg.lengthTiles + arenaW) * TILE_SIZE, bossSpawnX: arenaStartX + 18 * TILE_SIZE };
  }

  static buildUniverse(uni, mainCfg) {
    const blocks = [], hazards = [], decor = [];
    let len = 80, sky = '#5c94fc', exitGoal = null;

    // 1. ВОССОЗДАННЫЙ WORLD 1-1 ИЗ SUPER MARIO BROS. 3 (по твоей карте)
    if (uni === 'smb3') {
      sky = '#b8f8f8'; len = 96;
      decor.push({ type: 'smb3_box', x: 6 * 32, y: 270, w: 96, h: 116, c: '#f8a888' },
                 { type: 'smb3_box', x: 14 * 32, y: 230, w: 64, h: 156, c: '#a8d8f8' },
                 { type: 'smb3_box', x: 35 * 32, y: 250, w: 128, h: 136, c: '#f8b8a8' },
                 { type: 'smb3_box', x: 68 * 32, y: 210, w: 80, h: 176, c: '#78d868' });

      for (let x = 0; x < len; x++) {
        // Пропасти как в SMB3 1-1 (на 28-29 и 44-45 тайлах)
        if (x === 28 || x === 29 || x === 44 || x === 45) continue;
        this.addGround(blocks, x, 2);
      }
      // ?-блоки на старте и кирпичи
      blocks.push({ x: 9 * 32, y: 450 - 5 * 32, w: 32, h: 32, type: 'question' },
                  { x: 10 * 32, y: 450 - 5 * 32, w: 32, h: 32, type: 'question' },
                  { x: 21 * 32, y: 450 - 5 * 32, w: 32, h: 32, type: 'brick' },
                  { x: 22 * 32, y: 450 - 5 * 32, w: 32, h: 32, type: 'question' });
      // Лестница перед пропастью (41-43)
      for (let s = 0; s < 3; s++) for (let h = 0; h <= s; h++) blocks.push({ x: (41 + s) * 32, y: 450 - (3 + h) * 32, w: 32, h: 32, type: 'hard' });
      // Высокая труба и ступеньки из кирпичей как на карте 1-1
      blocks.push({ x: 52 * 32, y: 450 - 4 * 32, w: 64, h: 64, type: 'pipe' },
                  { x: 74 * 32, y: 450 - 6 * 32, w: 64, h: 128, type: 'pipe' });
      hazards.push({ type: 'shell', x: 34 * 32, y: 450 - 3 * 32, w: 28, h: 28, vx: -2.6 },
                   { type: 'shell', x: 64 * 32, y: 450 - 3 * 32, w: 28, h: 28, vx: -2.8 });
    }

    // 2. АВТОРСКИЙ СЛОЖНЫЙ И ДЛИННЫЙ УРОВЕНЬ NSMBU (~120 тайлов)
    else if (uni === 'nsmbu') {
      sky = '#68b8ff'; len = 122;
      for (let x = 0; x < len; x++) {
        // Серия опасных пропастей и узких островков (проходимых с разбега!)
        const pits =;
        if (pits.includes(x)) continue;
        this.addGround(blocks, x, 2);
      }
      // Спасательные висячие блоки над широкими 3-тайловыми ямами + ритм-платформы
      [17, 37, 53, 83].forEach(px => {
        blocks.push({ x: px * 32, y: 450 - 5.2 * 32, w: 32, h: 32, type: 'question' });
      });
      // Высокие трубы с пираньями и скоростные панцири
      [22, 44, 61, 75, 90, 104].forEach((tx, i) => {
        const ph = (i % 2 === 0) ? 2.5 : 3.2;
        blocks.push({ x: tx * 32, y: 450 - (2 + ph) * 32, w: 64, h: ph * 32, type: 'pipe' });
        hazards.push({ type: 'piranha', x: tx * 32 + 16, baseY: 450 - (2 + ph) * 32, y: 450 - (2 + ph) * 32, w: 32, h: 40, timer: i * 40 });
      });
      // Узкие мостики из кирпичей наверху (альтернативный верхний путь!)
      for (let bx = 30; bx <= 35; bx++) blocks.push({ x: bx * 32, y: 450 - 5.5 * 32, w: 32, h: 32, type: 'brick' });
      for (let bx = 70; bx <= 74; bx++) blocks.push({ x: bx * 32, y: 450 - 5.5 * 32, w: 32, h: 32, type: 'brick' });
      [40, 58, 88, 100].forEach(sx => hazards.push({ type: 'shell', x: sx * 32, y: 450 - 3 * 32, w: 28, h: 28, vx: -3.5 }));
    }

    // 3. ВОССОЗДАННЫЙ WORLD 1-1 ИЗ SUPER MARIO LAND 1 (Бирабуто по твоей карте)
    else if (uni === 'sml1') {
      sky = '#c8d8b0'; len = 94;
      // Пирамиды Бирабуто на фоне
      [10, 24, 42, 58, 74].forEach(px => decor.push({ type: 'pyramid', x: px * 32, y: 450 - 2 * 32 }));
      for (let x = 0; x < len; x++) {
        if (x === 26 || x === 27 || x === 48 || x === 49 || x === 76 || x === 77) continue;
        this.addGround(blocks, x, 2);
      }
      // Платформы и пирамидка из блоков в центре SML1 1-1
      for (let b = 36; b <= 40; b++) blocks.push({ x: b * 32, y: 450 - 5 * 32, w: 32, h: 32, type: 'brick' });
      blocks.push({ x: 38 * 32, y: 450 - 7.5 * 32, w: 32, h: 32, type: 'question' });
      // Финальная лестница SML1 перед башней выхода
      for (let s = 0; s < 5; s++) for (let h = 0; h <= s; h++) blocks.push({ x: (80 + s) * 32, y: 450 - (3 + h) * 32, w: 32, h: 32, type: 'hard' });
      hazards.push({ type: 'shell', x: 32 * 32, y: 450 - 3 * 32, w: 28, h: 28, vx: -2.4 },
                   { type: 'shell', x: 66 * 32, y: 450 - 3 * 32, w: 28, h: 28, vx: -2.7 });
    }

    // 4. ГЛАВНОЕ МЕНЮ ОРИГИНАЛЬНОЙ SMB1 (погоня Марио до флага и замка)
    else if (uni === 'smb1_title') {
      sky = '#5c94fc'; len = 62;
      for (let x = 0; x < len; x++) {
        if (x === 22 || x === 23 || x === 40 || x === 41) continue;
        this.addGround(blocks, x, 2);
      }
      blocks.push({ x: 14 * 32, y: 450 - 5 * 32, w: 32, h: 32, type: 'question' },
                  { x: 18 * 32, y: 450 - 5 * 32, w: 96, h: 32, type: 'brick' });
      exitGoal = { type: 'flag_castle', flagX: (len - 10) * 32, castleX: (len - 5) * 32, y: 450 - 2 * 32 };
    }

    for (let r = 0; r < 14; r++) blocks.push({ x: len * 32, y: r * 32, w: 32, h: 32, type: 'hard' });

    if (uni !== 'smb1_title') {
      exitGoal = { type: 'exit_pipe', x: (len - 5) * 32, y: 450 - 4.5 * 32, w: 64, h: 80 };
      blocks.push({ x: exitGoal.x, y: exitGoal.y, w: exitGoal.w, h: exitGoal.h, type: 'exit_pipe' });
    }

    return {
      isSubUniverse: true, universe: uni, cfg: { ...mainCfg, skyColor: sky },
      blocks, hazards, decor, warpPipes: [], exitGoal,
      titleChaserMario: uni === 'smb1_title' ? { x: 24, y: 340, w: 28, h: 32, vx: 3.35, vy: 0 } : null
    };
  }

  static addGround(blocks, tx, hTiles) {
    for (let h = 0; h < hTiles; h++) {
      blocks.push({ x: tx * 32, y: 450 - (h + 1) * 32, w: 32, h: 32, type: h === hTiles - 1 ? 'ground_top' : 'ground' });
    }
  }
                                                    }
                   
