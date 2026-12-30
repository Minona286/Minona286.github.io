(function () {
  // Оригинальные Build Settings (редактируются в реальном времени через AngryBirdsDevTool)
  const BUILD_SETTINGS = {
    releaseBuild: true,
    showEditor: false,
    cheatsEnabled: false,
    isPremium: false,
    applyChinaRestictions: false,
    isHDVersion: true,
    g_use_ingame_ads: true,
    gameVersionNumber: '2.2.0',
    svnRevisionNumber: 'r48912'
  };

  // Пул внутренней рекламы (заменяет внешнюю рекламу, пока isPremium === false)
  const PROMO_POOL = [
    { id: 'abspace_video', type: 'video', src: 'assets/abspace_ad.mp4', title: 'Angry Birds Space' },
    { id: 'kingpig_poster', type: 'image', src: 'assets/kingpig_ad.png', title: 'Apptivity King Pig' },
    { id: 'intel_poster', type: 'image', src: 'assets/intel_ad.png', title: 'Ultrabook Adventure' },
    { id: 'badpiggies_poster', type: 'image', src: 'assets/badpiggiesad.png', title: 'Bad Piggies' }
  ];

  // Соответствие птиц -> свиньи-снаряды и врагов -> яйца для режима King Pig
  const BIRD_TO_APIG = {
    red: 'apig_red',
    blue: 'apig_blue',
    chuck: 'apig_yellow',
    bomb: 'apig_bomb',
    matilda: 'apig_egg',
    hal: 'apig_green',
    terence: 'apig_big',
    puffer: 'apig_puffer',
    stella: 'apig_pink'
  };

  window.ABModes = {
    settings: BUILD_SETTINGS,
    BIRD_TO_APIG,

    getRandomPromo() {
      if (BUILD_SETTINGS.isPremium || !BUILD_SETTINGS.g_use_ingame_ads) return null;
      return PROMO_POOL[Math.floor(Math.random() * PROMO_POOL.length)];
    },

    // Отправка команды установки AngryBirdsDevTool в будущий Classic Launcher
    installDevToolToLauncher() {
      const payload = {
        type: 'CLASSIC_LAUNCHER_INSTALL',
        app: {
          id: 'apptivity_devtool',
          packageName: 'com.mattel.dpsd.apptivity.AngryBirdsDevTool',
          name: 'AngryBirdsDevTool',
          version: '0.2 (0.2.0.0) #2',
          icon: 'assets/King_Pig_Dev_Tool.webp',
          url: 'index.html?devtool=1',
          source: 'Angry Birds Easter Egg'
        }
      };

      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*');
      }
      try {
        const q = JSON.parse(localStorage.getItem('classic_launcher_pending_apps') || '[]');
        if (!q.some((item) => item.id === payload.app.id)) {
          q.push(payload.app);
          localStorage.setItem('classic_launcher_pending_apps', JSON.stringify(q));
        }
      } catch (e) {}
    },
        // Запуск Apptivity по кнопке короны в меню паузы
    triggerApptivity(state, forcedMode = null) {
      const modes = ['kingpig', 'mixtup', 'frenzy', 'destruction'];
      const chosen = forcedMode || modes[Math.floor(Math.random() * modes.length)];

      window.ABSound.play('pig_oink', 0.95);
      state.paused = false;
      state.apptivityBanner = {
        mode: chosen,
        timer: 2.6,
        phase: 'pig_drop'
      };

      // После пары секунд падения Короля свиней включается выбранный режим
      setTimeout(() => {
        if (!state.apptivityBanner) return;
        state.apptivityBanner.phase = 'title';
        window.ABSound.play('level_start', 0.9);
        this.applyApptivityEffect(state, chosen);
      }, 1300);
    },

    applyApptivityEffect(state, mode) {
      state.apptivityMode = mode;
      state.isApptivityRun = true; // в режиме Apptivity звёзды и Орёл отключаются

      if (mode === 'kingpig') {
        // Птицы -> свиньи-снаряды, враги-свиньи -> яйца
        state.birdQueue = state.birdQueue.map((b) => ({
          ...b,
          isApig: true,
          apigSprite: BIRD_TO_APIG[b.type] || 'apig_red'
        }));
        if (state.currentBird) {
          state.currentBird.isApig = true;
          state.currentBird.apigSprite = BIRD_TO_APIG[state.currentBird.type] || 'apig_red';
        }
        state.pigs.forEach((p) => {
          if (!p.dead) {
            p.isEggTarget = true;
            p.eggVariant = p.type === 'king' ? 'egg_gold' : (p.type === 'helmet' || p.type === 'mustache' ? 'egg_cream' : 'egg_white');
          }
        });
      } else if (mode === 'mixtup') {
        // Случайная перестановка материалов блоков (дерево, лёд, камень)
        const mats = ['wood', 'ice', 'stone'];
        state.blocks.forEach((b) => {
          if (!b.dead && b.type !== 'soil' && b.type !== 'tnt') {
            b.type = mats[Math.floor(Math.random() * mats.length)];
          }
        });
      } else if (mode === 'frenzy') {
        // 30 секунд бесконечного потока случайных птиц
        state.modeTimer = 30.0;
        const allTypes = ['red', 'blue', 'chuck', 'bomb', 'matilda', 'hal', 'terence'];
        state.birdQueue = Array.from({ length: 25 }, () => ({
          type: allTypes[Math.floor(Math.random() * allTypes.length)]
        }));
      } else if (mode === 'destruction') {
        // 10 секунд: птицы убираются, каждый клик по уровню вызывает мощный взрыв
        state.modeTimer = 10.0;
        state.birdQueue = [];
        state.currentBird = null;
      }
    },

    // Генерация чистой PNG-иконки DevTool без лишнего файла
    generateDevToolIconDataUrl() {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, '#2c5e8a');
      g.addColorStop(1, '#18334d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(6, 6, 116, 116, 22);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffd23f';
      ctx.stroke();

      window.ABSprites.draw(ctx, 'apptivity_kp_happy_open', 24, 14, 80, 68);
      ctx.fillStyle = '#ffe45c';
      ctx.font = '900 13px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DEV TOOL', 64, 98);
      ctx.fillStyle = '#8ce84a';
      ctx.font = 'bold 11px Arial, sans-serif';
      ctx.fillText('APPTIVITY', 64, 113);
      return c.toDataURL('image/png');
    },

    // Вызов Могучего Орла по приземлению банки сардин
    triggerMightyEagle(state, targetX) {
      if (state.eagleAttack) return;
      window.ABSound.play('chainsaw', 0.9);
      state.eagleAttack = {
        x: -260,
        targetX,
        y: -380,
        phase: 'dive',
        timer: 2.2
      };
    },

    // Активация платного бустера Firebird (только на Реда в рогатке)
    activateFirebird(state) {
      if (!state.currentBird || state.currentBird.type !== 'red' || state.currentBird.isFirebird) {
        return false;
      }
      state.currentBird.isFirebird = true;
      window.ABSound.play('chuck_special', 0.95);
      window.ABPhysics.spawnParticles(state, state.currentBird.x, state.currentBird.y, '#ff5500', 14, 160);
      return true;
    },

    // Обновление таймеров Apptivity и пикирования Орла каждый кадр
    step(state, dt) {
      if (state.apptivityBanner) {
        state.apptivityBanner.timer -= dt;
        if (state.apptivityBanner.timer <= 0) {
          state.apptivityBanner = null;
        }
      }

      if (state.modeTimer > 0) {
        state.modeTimer = Math.max(0, state.modeTimer - dt);
        if (state.modeTimer === 0 && state.apptivityMode === 'destruction') {
          state.apptivityMode = null;
        }
      }

      if (state.eagleAttack) {
        const ea = state.eagleAttack;
        ea.timer -= dt;
        ea.x += 1350 * dt;
        if (ea.phase === 'dive') {
          ea.y += 620 * dt;
          if (ea.y >= -40) {
            ea.y = -40;
            ea.phase = 'rise';
            state.shake = 22;
            window.ABPhysics.explode(state, ea.targetX, -20, 650, 999, false);
          }
        } else {
          ea.y -= 580 * dt;
        }
        if (ea.timer <= 0) state.eagleAttack = null;
      }
    }
  };
})();
