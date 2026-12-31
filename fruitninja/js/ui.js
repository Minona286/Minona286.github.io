// --- ИНТЕРФЕЙС HUD, ЭКРАН GAME OVER И МОДАЛЬНЫЕ ОКНА (ГАТСУ, OPENFEINT, GAME CENTER, БАТТЛПАСС) ---
const UI = {
  overlay: null,
  gameoverButtons: [],
  shopNinjaSliced: false,

  init() {
    this.overlay = document.getElementById('modal-overlay');
    if (this.overlay) {
      this.overlay.addEventListener('click', e => {
        if (e.target === this.overlay) this.closeModal();
      });
    }
  },

  openModal(type) {
    if (!this.overlay) return;
    this.overlay.classList.remove('hidden');

    if (type === 'GUTSU') {
      const blades = [
        { id: 'blade_classic', name: 'Стальной клинок', price: 0, desc: 'Классический серебристый след' },
        { id: 'blade_fire',    name: 'Огненный клинок',   price: 15, desc: 'Пылающий оранжевый след' },
        { id: 'blade_ice',     name: 'Ледяной клинок',    price: 25, desc: 'Морозный голубой след' },
        { id: 'blade_shadow',  name: 'Теневой клинок',    price: 40, desc: 'Фиолетовый след ниндзя' },
        { id: 'blade_golden',  name: 'Золотой клинок',    price: 60, desc: 'Императорский золотой след' }
      ];

      let ninjaHtml = '';
      if (GameState.locks.shopNinjaWatermelon && !this.shopNinjaSliced) {
        ninjaHtml = `
          <div id="ninja-melon-box" style="background:rgba(255,190,11,0.15);border:2px dashed #ffbe0b;border-radius:12px;padding:10px;margin-bottom:14px;text-align:center;cursor:pointer;">
            <img src="${ASSET_PATH}${ASSET_FILES.shop_ninja_watermelon}" style="width:68px;height:68px;object-fit:contain;vertical-align:middle;">
            <div style="color:#ffbe0b;font-weight:bold;margin-top:4px;">Арбуз-ниндзя! Нажми, чтобы разрезать (+5 очков сезона)</div>
          </div>
        `;
      }

      const itemsHtml = blades.map(b => {
        const owned = GameState.ownedItems.includes(b.id);
        const equipped = GameState.equippedBlade === b.id;
        let btnText = `${b.price} монет`;
        let btnStyle = 'background:#f77f00;color:#fff;';
        if (equipped) {
          btnText = 'ВЫБРАНО';
          btnStyle = 'background:#2b9348;color:#fff;';
        } else if (owned) {
          btnText = 'ВЫБРАТЬ';
          btnStyle = 'background:#1d6fa5;color:#fff;';
        }
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(0,0,0,0.35);padding:10px 14px;border-radius:10px;margin-bottom:8px;">
            <div>
              <div style="font-weight:bold;color:#fff;">${b.name}</div>
              <div style="font-size:12px;color:#ccc;">${b.desc}</div>
            </div>
            <button data-blade="${b.id}" data-price="${b.price}" style="border:none;border-radius:8px;padding:8px 14px;font-weight:bold;cursor:pointer;${btnStyle}">${btnText}</button>
          </div>
        `;
      }).join('');

      this.overlay.innerHTML = `
        <div class="modal-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
            <img src="${ASSET_PATH}${ASSET_FILES.btn_gutsu_crate}" style="width:54px;height:54px;object-fit:contain;">
            <div>
              <h2 style="color:#ffbe0b;margin:0;">Лавка Гатсу</h2>
              <div style="color:#ffd700;font-weight:bold;">Монеты Гатсу: ${GameState.coins}</div>
            </div>
          </div>
          ${ninjaHtml}
          <div>${itemsHtml}</div>
          <button id="close-modal-btn" class="modal-close">Закрыть</button>
        </div>
      `;

      const ninjaBox = document.getElementById('ninja-melon-box');
      if (ninjaBox) {
        ninjaBox.onclick = () => {
          this.shopNinjaSliced = true;
          GameState.addBP(5);
          this.openModal('GUTSU');
        };
      }

      this.overlay.querySelectorAll('button[data-blade]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-blade');
          const price = parseInt(btn.getAttribute('data-price'), 10);
          if (GameState.ownedItems.includes(id)) {
            GameState.equippedBlade = id;
            GameState.saveInventory();
            this.openModal('GUTSU');
          } else if (GameState.coins >= price) {
            GameState.addCoins(-price);
            GameState.ownedItems.push(id);
            GameState.equippedBlade = id;
            GameState.saveInventory();
            this.openModal('GUTSU');
          }
        };
      });
    } else if (type === 'OPENFEINT') {
      this.overlay.innerHTML = `
        <div class="modal-card" style="border-color:#52b788;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            <img src="${ASSET_PATH}${ASSET_FILES.btn_openfeint_apple}" style="width:52px;height:52px;object-fit:contain;">
            <div>
              <h2 style="color:#74c69d;margin:0;">OpenFeint</h2>
              <div style="font-size:13px;color:#ccc;">Ретро-достижения и рекорды</div>
            </div>
          </div>
          <div style="background:rgba(0,0,0,0.35);padding:12px;border-radius:10px;margin-bottom:12px;color:#fff;font-size:14px;line-height:1.6;">
            <div>Classic Рекорд: <b>${GameState.bestScores.CLASSIC || 0}</b></div>
            <div>Zen Рекорд: <b>${GameState.bestScores.ZEN || 0}</b></div>
            <div>Arcade Рекорд: <b>${GameState.bestScores.ARCADE || 0}</b></div>
            <div>Puss in Boots: <b>${GameState.bestScores.PUSS_IN_BOOTS || 0}</b></div>
          </div>
          <button id="close-modal-btn" class="modal-close">Закрыть</button>
        </div>
      `;
    } else if (type === 'GAMECENTER') {
      this.overlay.innerHTML = `
        <div class="modal-card" style="border-color:#ff758f;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            <img src="${ASSET_PATH}${ASSET_FILES.btn_gamecenter_apple}" style="width:52px;height:52px;object-fit:contain;">
            <div>
              <h2 style="color:#ff8fa3;margin:0;">Game Center</h2>
              <div style="font-size:13px;color:#ccc;">Статистика профиля ниндзя</div>
            </div>
          </div>
          <div style="background:rgba(0,0,0,0.35);padding:12px;border-radius:10px;margin-bottom:12px;color:#fff;font-size:14px;line-height:1.7;">
            <div>Очки Баттлпасса (BP): <b>${GameState.bpPoints}</b></div>
            <div>Очки События: <b>${GameState.eventPoints}</b></div>
            <div>Монеты Гатсу: <b>${GameState.coins}</b></div>
            <div>Открыто клинков: <b>${GameState.ownedItems.length} / 5</b></div>
          </div>
          <button id="close-modal-btn" class="modal-close">Закрыть</button>
        </div>
      `;
    } else if (type === 'BATTLEPASS') {
      const level = Math.floor(GameState.bpPoints / 200) + 1;
      const progress = GameState.bpPoints % 200;
      this.overlay.innerHTML = `
        <div class="modal-card" style="border-color:#ffbe0b;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            <img src="${ASSET_PATH}${ASSET_FILES.starfruit}" style="width:52px;height:52px;object-fit:contain;">
            <div>
              <h2 style="color:#ffbe0b;margin:0;">Сезонный Баттлпасс</h2>
              <div style="font-size:13px;color:#b5e48c;">Уровень сезона: ${level} (${progress} / 200 BP)</div>
            </div>
          </div>
          <div style="background:#222;border-radius:999px;height:16px;overflow:hidden;margin-bottom:14px;border:1px solid #555;">
            <div style="background:linear-gradient(90deg,#8ac926,#ffbe0b);height:100%;width:${(progress / 200) * 100}%;"></div>
          </div>
          <div style="font-size:13px;color:#ddd;margin-bottom:14px;">
            Разрезай Карамболу (+200 BP), Папайю в листьях (+50 BP) и Арбуз-ниндзя в лавке Гатсу (+5 BP), чтобы повышать уровень сезона!
          </div>
          <button id="close-modal-btn" class="modal-close">Закрыть</button>
        </div>
      `;
    }

    const closeBtn = document.getElementById('close-modal-btn');
    if (closeBtn) closeBtn.onclick = () => this.closeModal();
  },

  closeModal() {
    if (this.overlay) this.overlay.classList.add('hidden');
  },

  setupGameOverButtons(width, height) {
    this.gameoverButtons = [
      {
        id: 'retry',
        label: 'ЗАНОВО',
        x: width * 0.36,
        y: height * 0.68,
        radius: 56,
        ringColor: '#2b9348',
        sprite: 'watermelon'
      },
      {
        id: 'menu',
        label: 'В МЕНЮ',
        x: width * 0.64,
        y: height * 0.68,
        radius: 56,
        ringColor: '#d62828',
        sprite: 'strawberry'
      }
    ];
  },

  checkGameOverSlice(x1, y1, x2, y2, width, height) {
    for (const btn of this.gameoverButtons) {
      if (Menu.lineCircleIntersect(x1, y1, x2, y2, btn.x, btn.y, btn.radius)) {
        Effects.spawnJuice(btn.x, btn.y, 40, 'rgba(255, 200, 40, 0.75)', 16);
        if (btn.id === 'retry') {
          Modes.start(GameState.mode, width, height);
        } else {
          GameState.screen = 'MENU';
          Menu.setupButtons(width, height);
        }
        return;
      }
    }
  },

  drawCurrencyBar(ctx, width) {
    ctx.save();
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;

    const line1 = `МОНЕТЫ: ${GameState.coins}  |  BP: ${GameState.bpPoints}`;
    const line2 = `СОБЫТИЕ: ${GameState.eventPoints}`;
    ctx.strokeText(line1, width - 22, 30);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(line1, width - 22, 30);

    ctx.strokeText(line2, width - 22, 52);
    ctx.fillStyle = '#b5e48c';
    ctx.fillText(line2, width - 22, 52);
    ctx.restore();
  },

  drawHUD(ctx, width, height) {
    ctx.save();

    if (GameState.mode === 'VERSUS') {
      // Разделительная линия экрана для дуэли 1 на 1
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.setLineDash([12, 12]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();
      ctx.setLineDash([]);

      // Счёт Игрока 1 (слева, красный)
      ctx.textAlign = 'left';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillStyle = '#ff4d6d';
      ctx.fillText(`P1: ${GameState.score}`, 26, 54);

      // Счёт Игрока 2 (справа, синий)
      ctx.textAlign = 'right';
      ctx.fillStyle = '#4cc9f0';
      ctx.fillText(`P2: ${GameState.scoreP2}`, width - 26, 54);

      // Таймер по центру сверху
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(Math.ceil(GameState.timer), width / 2, 52);
      ctx.restore();
      return;
    }

    // Обычный HUD (Classic, Zen, Arcade, Puss in Boots)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffbe0b';
    ctx.font = 'bold 44px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.lineWidth = 4;
    ctx.strokeText(GameState.score, 26, 54);
    ctx.fillText(GameState.score, 26, 54);

    const best = GameState.bestScores[GameState.mode] || 0;
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(`РЕКОРД: ${best}`, 26, 80);
    ctx.fillText(`РЕКОРД: ${best}`, 26, 80);

    // Активные эффекты бананов
    let buffY = 106;
    if (GameState.doubleScoreTimer > 0) {
      ctx.fillStyle = '#4cc9f0';
      ctx.fillText(`2X ОЧКИ: ${GameState.doubleScoreTimer.toFixed(1)}с`, 26, buffY);
      buffY += 22;
    }
    if (GameState.frenzyTimer > 0) {
      ctx.fillStyle = '#ffbe0b';
      ctx.fillText(`БЕШЕНСТВО: ${GameState.frenzyTimer.toFixed(1)}с`, 26, buffY);
      buffY += 22;
    }
    if (GameState.freezeTimer > 0) {
      ctx.fillStyle = '#90e0ef';
      ctx.fillText(`ЗАМОРОЗКА: ${GameState.freezeTimer.toFixed(1)}с`, 26, buffY);
    }

    // Прогресс бобов в Коте в сапогах
    if (GameState.mode === 'PUSS_IN_BOOTS') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8ac926';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`ЭТАП ${GameState.pibStage} — БОБЫ: ${GameState.pibBeansCollected}/${GameState.pibTarget}`, width / 2, 82);
    }

    // Справа сверху: жизни (Classic) или таймер (остальные режимы)
    ctx.textAlign = 'right';
    if (GameState.mode === 'CLASSIC') {
      for (let i = 0; i < 3; i++) {
        const lost = i >= GameState.lives;
        ctx.fillStyle = lost ? '#ff2a2a' : 'rgba(255,255,255,0.25)';
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText('X', width - 26 - i * 38, 54);
      }
    } else {
      const secs = Math.ceil(GameState.timer);
      ctx.fillStyle = secs <= 10 ? '#ff4d6d' : '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.strokeText(`${secs}с`, width - 26, 54);
      ctx.fillText(`${secs}с`, width - 26, 54);
    }

    ctx.restore();
  },

  drawGameOver(ctx, width, height) {
    if (this.gameoverButtons.length === 0) this.setupGameOverButtons(width, height);

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffbe0b';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText('РАУНД ОКОНЧЕН', width / 2, height * 0.26);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    if (GameState.mode === 'VERSUS') {
      const winner = GameState.score > GameState.scoreP2
        ? 'ПОБЕДИЛ ИГРОК 1!'
        : (GameState.scoreP2 > GameState.score ? 'ПОБЕДИЛ ИГРОК 2!' : 'НИЧЬЯ!');
      ctx.fillText(`${winner} (${GameState.score} : ${GameState.scoreP2})`, width / 2, height * 0.36);
    } else {
      ctx.fillText(`Счёт: ${GameState.score}  |  Рекорд: ${GameState.bestScores[GameState.mode] || 0}`, width / 2, height * 0.36);
    }

    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`Монеты Гатсу: ${GameState.coins}   •   BP: ${GameState.bpPoints}   •   Событие: ${GameState.eventPoints}`, width / 2, height * 0.44);

    for (const btn of this.gameoverButtons) {
      Menu.drawRingButton(ctx, btn);
    }
    ctx.restore();
  }
};
