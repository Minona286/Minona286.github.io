(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const gameState = {
    screen: 'menu', // 'menu' | 'episodes' | 'levels' | 'playing'
    selectedEpisodeIdx: 0,
    currentEpisode: 'poached_eggs',
    currentLevelIdx: 0,
    pausePromoTab: 0,
    rovioUser: localStorage.getItem('ab_rovio_user') || null,
    hasMightyEagle: localStorage.getItem('ab_has_eagle') === '1',
    intelUnlocked: Number(localStorage.getItem('ab_intel_unlocked') || 1),
    rioEggUnlocked: localStorage.getItem('ab_rio_unlocked') === '1',
    eagleCleared: JSON.parse(localStorage.getItem('ab_eagle_cleared') || '{}')
  };

  let levelState = null;
  let hitboxes = [];
  let lastTime = performance.now();
  let easterTapCount = 0;

  const SLING = { x: 210, y: -115, maxPull: 105 };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function startLevel(epId, idx) {
    const list = window.ABLevels.LEVELS[epId] || window.ABLevels.LEVELS.poached_eggs;
    const data = list[idx] || list[0];
    gameState.currentEpisode = epId;
    gameState.currentLevelIdx = idx;
    gameState.screen = 'playing';

    window.ABSound.setAmbience(data.theme || 'pe');
    window.ABSound.play('level_start', 0.85);

    const queue = data.birds.map((t) => ({ type: t }));
    const first = queue.shift() || null;

    levelState = {
      levelData: data,
      paused: false,
      result: null, // 'win' | 'lose'
      score: 0,
      shake: 0,
      camX: 0,
      dragging: false,
      pullX: SLING.x,
      pullY: SLING.y,
      birdQueue: queue,
      currentBird: first ? { type: first.type, x: SLING.x, y: SLING.y, r: first.type === 'terence' ? 28 : 20 } : null,
      activeBirds: [],
      projectiles: [],
      particles: [],
      blocks: data.blocks.map((b) => ({
        ...b,
        hp: b.type === 'stone' ? 130 : b.type === 'wood' ? 75 : b.type === 'ice' ? 40 : b.type === 'tnt' ? 15 : 9999,
        dead: false,
        burning: false
      })),
      pigs: data.pigs.map((p) => ({ ...p, dead: false })),
      apptivityMode: null,
      apptivityBanner: null,
      isApptivityRun: false,
      modeTimer: 0,
      eagleAttack: null,
      settleTimer: 0
    };
  }

  function loadNextBird() {
    if (!levelState || levelState.currentBird) return;
    if (levelState.apptivityMode === 'destruction') return;
    const next = levelState.birdQueue.shift();
    if (!next) return;
    const isApig = levelState.apptivityMode === 'kingpig';
    levelState.currentBird = {
      type: next.type,
      x: SLING.x,
      y: SLING.y,
      r: next.type === 'terence' ? 28 : 20,
      isApig,
      apigSprite: isApig ? (window.ABModes.BIRD_TO_APIG[next.type] || 'apig_red') : null
    };
    levelState.pullX = SLING.x;
    levelState.pullY = SLING.y;
  }

  function handleMenuAction(id) {
    if (id === 'play') {
      window.ABSound.play('menu_confirm', 0.9);
      gameState.screen = 'episodes';
    } else if (id === 'back_to_menu') {
      window.ABSound.play('menu_back', 0.85);
      gameState.screen = 'menu';
    } else if (id === 'back_to_episodes') {
      window.ABSound.play('menu_back', 0.85);
      gameState.screen = 'episodes';
    } else if (id === 'rovio_account') {
      window.ABUI.showRovioAccount(gameState);
    } else if (id === 'mighty_eagle') {
      window.ABUI.showMightyEagleShop(gameState);
    } else if (id === 'intel_menu') {
      window.ABUI.showIntelAdventure(gameState, startLevel);
    } else if (id === 'open_golden_eggs') {
      window.ABSound.play('goldenegg', 0.9);
      gameState.currentEpisode = 'golden_eggs';
      gameState.screen = 'levels';
    } else if (id === 'buy_full') {
      window.ABModes.settings.isPremium = true;
      window.ABSound.play('menu_confirm', 0.9);
    } else if (id === 'settings') {
      easterTapCount++;
      if (easterTapCount >= 5) {
        easterTapCount = 0;
        window.ABUI.showDevTool(gameState, levelState);
      } else {
        window.ABSound.setMuted(!window.ABSound.muted);
      }
    } else if (id === 'toons_tv' || id === 'crystal' || id === 'red_phone_easter') {
      const promo = window.ABModes.getRandomPromo();
      if (promo) window.ABUI.showPromo(promo);
      else window.ABUI.showHelpDialog();
    } else if (id.startsWith('ep_shift_')) {
      const delta = Number(id.replace('ep_shift_', ''));
      gameState.selectedEpisodeIdx = Math.max(0, (gameState.selectedEpisodeIdx || 0) + delta);
      window.ABSound.play('menu_select', 0.8);
    } else if (id.startsWith('ep_open_')) {
      const epId = id.replace('ep_open_', '');
      window.ABSound.play('menu_confirm', 0.9);
      gameState.currentEpisode = epId;
      gameState.screen = 'levels';
    } else if (id.startsWith('start_lvl_')) {
      const idx = Number(id.replace('start_lvl_', ''));
      startLevel(gameState.currentEpisode, idx);
    } else if (id === 'hud_pause' && levelState) {
      levelState.paused = true;
      window.ABSound.play('menu_select', 0.85);
    } else if (id === 'pause_resume' && levelState) {
      levelState.paused = false;
      window.ABSound.play('menu_confirm', 0.85);
    } else if (id === 'pause_restart' && levelState) {
      startLevel(gameState.currentEpisode, gameState.currentLevelIdx);
    } else if (id === 'pause_levels') {
      gameState.screen = 'levels';
    } else if (id === 'pause_mute') {
      window.ABSound.setMuted(!window.ABSound.muted);
    } else if (id === 'pause_help') {
      window.ABUI.showHelpDialog();
    } else if (id === 'pause_apptivity' && levelState) {
      window.ABModes.triggerApptivity(levelState);
    } else if (id === 'pause_tab_0') {
      gameState.pausePromoTab = 0;
    } else if (id === 'pause_tab_1') {
      gameState.pausePromoTab = 1;
    } else if (id === 'hud_eagle' && levelState) {
      if (!gameState.hasMightyEagle) {
        window.ABUI.showMightyEagleShop(gameState);
      } else if (levelState.currentBird && !levelState.isApptivityRun) {
        levelState.currentBird = { type: 'sardines', x: SLING.x, y: SLING.y, r: 18 };
        window.ABSound.play('menu_confirm', 0.9);
      }
    } else if (id === 'hud_firebird' && levelState) {
      window.ABModes.activateFirebird(levelState);
    } else if (id === 'result_next') {
      const list = window.ABLevels.LEVELS[gameState.currentEpisode] || [];
      if (gameState.currentLevelIdx + 1 < list.length) {
        startLevel(gameState.currentEpisode, gameState.currentLevelIdx + 1);
      } else {
        gameState.screen = 'levels';
      }
    }
  }
    // Координаты указателя в мировом пространстве уровня
  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const groundY = canvas.height * 0.82;
    return { sx, sy, wx: sx + (levelState ? levelState.camX : 0), wy: sy - groundY };
  }

  function onPointerDown(e) {
    const pos = getPointerPos(e);
    for (let i = hitboxes.length - 1; i >= 0; i--) {
      const h = hitboxes[i];
      if (pos.sx >= h.x && pos.sx <= h.x + h.w && pos.sy >= h.y && pos.sy <= h.y + h.h) {
        handleMenuAction(h.id);
        return;
      }
    }

    if (gameState.screen !== 'playing' || !levelState || levelState.paused || levelState.result) return;

    // Режим Total Destruction: клик вызывает взрыв в точке нажатия
    if (levelState.apptivityMode === 'destruction' && levelState.modeTimer > 0) {
      window.ABPhysics.explode(levelState, pos.wx, pos.wy, 165, 190, false);
      return;
    }

    // Захват птицы в рогатке
    if (levelState.currentBird && Math.hypot(pos.wx - SLING.x, pos.wy - SLING.y) < 55) {
      levelState.dragging = true;
      window.ABSound.play('sling_stretch', 0.9);
      return;
    }

    // Повторный клик в полёте — активация способности птицы
    const flying = levelState.activeBirds.find((b) => !b.dead && !b.usedAbility);
    if (flying) window.ABPhysics.activateAbility(levelState, flying);
  }

  function onPointerMove(e) {
    if (!levelState || !levelState.dragging) return;
    const pos = getPointerPos(e);
    const dx = pos.wx - SLING.x;
    const dy = pos.wy - SLING.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, SLING.maxPull);
    const ang = Math.atan2(dy, dx);
    levelState.pullX = SLING.x + Math.cos(ang) * clamped;
    levelState.pullY = SLING.y + Math.sin(ang) * clamped;
    if (levelState.currentBird) {
      levelState.currentBird.x = levelState.pullX;
      levelState.currentBird.y = levelState.pullY;
    }
  }

  function onPointerUp() {
    if (!levelState || !levelState.dragging || !levelState.currentBird) return;
    levelState.dragging = false;
    const dx = SLING.x - levelState.pullX;
    const dy = SLING.y - levelState.pullY;
    if (Math.hypot(dx, dy) < 15) {
      levelState.currentBird.x = SLING.x;
      levelState.currentBird.y = SLING.y;
      return;
    }

    const b = levelState.currentBird;
    b.vx = dx * 8.4;
    b.vy = dy * 8.4;
    b.trail = [];
    levelState.activeBirds.push(b);
    levelState.currentBird = null;
    window.ABSound.play('sling_shot', 0.9);
    window.ABSound.play(`${b.type}_fly`, 0.85);
  }

  canvas.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); onPointerDown(e); }, { passive: false });
  window.addEventListener('touchmove', (e) => { if (levelState && levelState.dragging) e.preventDefault(); onPointerMove(e); }, { passive: false });
  window.addEventListener('touchend', onPointerUp);

  function renderGameplay(W, H) {
    const groundY = H * 0.82;
    window.ABSprites.draw(ctx, 'pe_sky', 0, 0, W, groundY + 10);
    window.ABSprites.draw(ctx, 'pe_trees', 0, groundY - 190, W, 195);
    window.ABSprites.draw(ctx, 'pe_ground', 0, groundY, W, H - groundY);

    ctx.save();
    const shakeX = levelState.shake ? (Math.random() - 0.5) * levelState.shake : 0;
    const shakeY = levelState.shake ? (Math.random() - 0.5) * levelState.shake : 0;
    ctx.translate(-levelState.camX + shakeX, groundY + shakeY);

    // Очередь птиц у рогатки
    levelState.birdQueue.slice(0, 5).forEach((qb, i) => {
      const sp = levelState.apptivityMode === 'kingpig'
        ? (window.ABModes.BIRD_TO_APIG[qb.type] || 'apig_red')
        : `bird_${qb.type}`;
      window.ABSprites.draw(ctx, sp, SLING.x - 52 - i * 38, -36, 36, 36);
    });

    // Задняя стойка рогатки и задняя резинка
    window.ABSprites.draw(ctx, 'slingshot_back', SLING.x - 8, SLING.y - 16, 26, 132);
    if (levelState.currentBird) {
      ctx.strokeStyle = '#301808';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(SLING.x + 12, SLING.y + 4);
      ctx.lineTo(levelState.currentBird.x, levelState.currentBird.y);
      ctx.stroke();

      // Пунктир прицеливания при натяжении
      if (levelState.dragging) {
        const vx = (SLING.x - levelState.pullX) * 8.4;
        const vy = (SLING.y - levelState.pullY) * 8.4;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let t = 0.08; t < 0.9; t += 0.08) {
          ctx.beginPath();
          ctx.arc(levelState.pullX + vx * t, levelState.pullY + vy * t + 0.5 * 680 * t * t, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Блоки
    levelState.blocks.forEach((b) => {
      if (b.dead) return;
      const key = b.burning ? 'fire_block_plank' : (b.type === 'tnt' ? 'tnt_box' : b.type === 'soil' ? 'pe_soil' : `${b.type}_${b.shape === 'box' ? 'box' : 'plank'}`);
      window.ABSprites.draw(ctx, key, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b.angle || 0);
    });

    // Свиньи / Картонные свиньи / Яйца в режиме King Pig
    levelState.pigs.forEach((p) => {
      if (p.dead) return;
      let key = `pig_${p.type}`;
      if (p.type.startsWith('cardboard_')) key = `cardboard_pig_${p.type.replace('cardboard_', '')}`;
      else if (p.isEggTarget) key = p.eggVariant || 'egg_white';
      window.ABSprites.draw(ctx, key, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    });

    // Птица в рогатке и летящие птицы
    const allBirds = [...levelState.activeBirds, ...(levelState.currentBird ? [levelState.currentBird] : [])];
    allBirds.forEach((b) => {
      if (b.dead) return;
      (b.trail || []).forEach((pt) => {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      const key = b.type === 'sardines' ? 'sardines' : b.isFirebird ? 'firebird_red_fly' : b.isApig ? b.apigSprite : `bird_${b.type}`;
      window.ABSprites.draw(ctx, key, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2, b.angle || 0);
    });

    // Передняя резинка и передняя стойка рогатки
    if (levelState.currentBird) {
      ctx.strokeStyle = '#4a250d';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(SLING.x - 10, SLING.y + 4);
      ctx.lineTo(levelState.currentBird.x, levelState.currentBird.y);
      ctx.stroke();
    }
    window.ABSprites.draw(ctx, 'slingshot_front', SLING.x - 20, SLING.y - 16, 26, 152);

    // Пикирование Могучего Орла
    if (levelState.eagleAttack) {
      window.ABSprites.draw(ctx, 'eagle_fly', levelState.eagleAttack.x, levelState.eagleAttack.y, 260, 190);
    }

    // Частицы
    levelState.particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    });
    ctx.restore();

    // Верхний HUD (пауза, рестарт, Могучий Орёл, Firebird, счёт)
    window.ABUI.drawHitBtn(ctx, hitboxes, 'hud_pause', 'btn_pause', 14, 14, 54, 54, 'II');
    window.ABUI.drawHitBtn(ctx, hitboxes, 'pause_restart', 'btn_restart', 76, 14, 54, 54, '↻');
    if (!levelState.isApptivityRun) {
      window.ABUI.drawHitBtn(ctx, hitboxes, 'hud_eagle', 'tme_button_sketch', 142, 14, 58, 54, 'TME');
    }
    if (levelState.currentBird && levelState.currentBird.type === 'red') {
      window.ABUI.drawHitBtn(ctx, hitboxes, 'hud_firebird', 'firebird_icon', 208, 14, 58, 54, '🔥');
    }

    ctx.fillStyle = '#fff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE: ${levelState.score}`, W - 20, 42);

    // Вылетающий сверху Король свиней и баннер режима Apptivity
    if (levelState.apptivityBanner) {
      const ab = levelState.apptivityBanner;
      const isCn = window.ABModes.settings.applyChinaRestictions;
      window.ABSprites.draw(ctx, 'apptivity_kp_happy_open', W / 2 - 90, 20, 180, 155);
      if (ab.phase === 'title') {
        const suffix = isCn ? 'cn' : 'en';
        window.ABSprites.draw(ctx, `mode_${ab.mode}_${suffix}`, W / 2 - 170, 175, 340, 140);
      }
    }

    if (levelState.paused) {
      window.ABUI.renderPauseOverlay(ctx, W, H, levelState, gameState, hitboxes);
    } else if (levelState.result) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = levelState.result === 'win' ? '#ffe45c' : '#ff6b57';
      ctx.font = '900 38px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(levelState.result === 'win' ? 'LEVEL CLEARED!' : 'LEVEL FAILED!', W / 2, H * 0.36);
      window.ABUI.drawHitBtn(ctx, hitboxes, 'pause_restart', 'btn_restart', W / 2 - 90, H * 0.48, 72, 72, '↻');
      if (levelState.result === 'win') {
        window.ABUI.drawHitBtn(ctx, hitboxes, 'result_next', 'btn_play', W / 2 + 18, H * 0.48, 72, 72, '▶');
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    hitboxes = [];
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (gameState.screen === 'menu') {
      window.ABUI.renderMainMenu(ctx, W, H, now / 1000, gameState, hitboxes);
    } else if (gameState.screen === 'episodes') {
      window.ABUI.renderEpisodeSelect(ctx, W, H, gameState, hitboxes);
    } else if (gameState.screen === 'levels') {
      window.ABUI.renderLevelSelect(ctx, W, H, gameState, hitboxes);
    } else if (gameState.screen === 'playing' && levelState) {
      if (!levelState.paused && !levelState.result) {
        window.ABPhysics.step(levelState, dt);
        window.ABModes.step(levelState, dt);

        const anyFlying = levelState.activeBirds.some((b) => !b.dead);
        if (!anyFlying && !levelState.currentBird && levelState.birdQueue.length > 0) {
          loadNextBird();
        }

        const alivePigs = levelState.pigs.filter((p) => !p.dead).length;
        if (alivePigs === 0) {
          levelState.result = 'win';
          window.ABSound.play('level_clear', 0.9);
          if (gameState.currentEpisode === 'intel') {
            gameState.intelUnlocked = Math.max(gameState.intelUnlocked, gameState.currentLevelIdx + 2);
            localStorage.setItem('ab_intel_unlocked', String(gameState.intelUnlocked));
          }
          if (levelState.eagleAttack && !levelState.isApptivityRun) {
            gameState.eagleCleared[levelState.levelData.id] = true;
            localStorage.setItem('ab_eagle_cleared', JSON.stringify(gameState.eagleCleared));
          }
        } else if (!anyFlying && !levelState.currentBird && levelState.birdQueue.length === 0 && !levelState.eagleAttack && levelState.modeTimer <= 0) {
          levelState.settleTimer += dt;
          if (levelState.settleTimer > 1.8) {
            levelState.result = 'lose';
            window.ABSound.play('level_failed', 0.9);
          }
        }
      }
      renderGameplay(W, H);
    }

    requestAnimationFrame(loop);
  }

  window.ABSprites.loadAll(
    (done, total, file) => {
      const fill = document.getElementById('loading-bar-fill');
      const st = document.getElementById('loading-status');
      if (fill) fill.style.width = `${Math.round((done / total) * 100)}%`;
      if (st) st.textContent = `Загрузка: ${file} (${done}/${total})`;
    },
    () => {
      const ov = document.getElementById('loading-overlay');
      if (ov) ov.classList.add('fade-out');
      window.ABSound.setAmbience('pe');
      if (new URLSearchParams(window.location.search).get('devtool') === '1') {
        window.ABUI.showDevTool(gameState, levelState);
      }
      requestAnimationFrame(loop);
    }
  );
})();
