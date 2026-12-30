(function () {
  const modalLayer = () => document.getElementById('modal-layer');

  function openModal(html) {
    const el = modalLayer();
    el.innerHTML = html;
    el.classList.remove('hidden');
    window.ABSound.play('menu_select', 0.8);
  }

  function closeModal() {
    const el = modalLayer();
    el.innerHTML = '';
    el.classList.add('hidden');
    window.ABSound.play('menu_back', 0.8);
  }

  window.ABUI = {
    openModal,
    closeModal,

    // 1. Всплывающий промо-баннер вместо рекламы (включая видео abspace_ad.mp4)
    showPromo(promo) {
      if (!promo) return;
      const mediaHtml = promo.type === 'video'
        ? `<video src="${promo.src}" autoplay playsinline controls></video>`
        : `<img src="${promo.src}" alt="${promo.title}">`;

      openModal(`
        <div class="promo-card">
          <button class="promo-close" id="promo-close-btn">✕</button>
          ${mediaHtml}
        </div>
      `);
      document.getElementById('promo-close-btn').onclick = closeModal;
    },

    // 2. Окно Rovio Account (по кнопке с ключиком)
    showRovioAccount(gameState) {
      const user = gameState.rovioUser;
      openModal(`
        <div class="ab-dialog" style="width: 380px; text-align: center;">
          <h2>ROVIO ACCOUNT</h2>
          ${user
            ? `<p style="margin-bottom:14px;">Вы вошли как: <b style="color:#ffe45c;">${user}</b></p>
               <button class="ab-btn red" id="rovio-logout">Выйти</button>`
            : `<p style="font-size:13px; margin-bottom:12px;">Синхронизация прогресса и достижений</p>
               <input class="ab-input" id="rovio-email" placeholder="Email или логин">
               <input class="ab-input" id="rovio-pass" type="password" placeholder="Пароль">
               <div style="display:flex; gap:10px; justify-content:center; margin-top:6px;">
                 <button class="ab-btn" id="rovio-login">Войти / Регистрация</button>
               </div>`
          }
          <button class="promo-close" id="rovio-close">✕</button>
        </div>
      `);
      document.getElementById('rovio-close').onclick = closeModal;
      const loginBtn = document.getElementById('rovio-login');
      if (loginBtn) {
        loginBtn.onclick = () => {
          const val = document.getElementById('rovio-email').value.trim() || 'RedBirdPlayer';
          gameState.rovioUser = val;
          localStorage.setItem('ab_rovio_user', val);
          window.ABSound.play('menu_confirm', 0.9);
          closeModal();
        };
      }
      const logoutBtn = document.getElementById('rovio-logout');
      if (logoutBtn) {
        logoutBtn.onclick = () => {
          gameState.rovioUser = null;
          localStorage.removeItem('ab_rovio_user');
          closeModal();
        };
      }
    },

    // 3. Экран покупки Могучего Орла (50% цветной портрет / 50% чёрный силуэт)
    showMightyEagleShop(gameState) {
      const showColor = Math.random() < 0.5;
      const imgSrc = showColor ? 'assets/eagle_shop.png' : 'assets/eagle_purchase.png';
      openModal(`
        <div class="ab-dialog" style="width: 440px; text-align: center;">
          <h2>THE MIGHTY EAGLE</h2>
          <img src="${imgSrc}" style="max-width: 100%; max-height: 220px; border-radius: 12px; margin-bottom: 12px;">
          <p style="font-size: 13px; margin-bottom: 14px;">
            ${gameState.hasMightyEagle ? 'Могучий Орёл уже разблокирован!' : 'Активируйте Могучего Орла, чтобы вызывать его банкой сардин!'}
          </p>
          <div style="display:flex; gap:12px; justify-content:center;">
            <button class="ab-btn" id="eagle-buy-btn">${gameState.hasMightyEagle ? 'Активно ✓' : 'Активировать'}</button>
            <button class="ab-btn red" id="eagle-cancel-btn">Закрыть</button>
          </div>
        </div>
      `);
      document.getElementById('eagle-cancel-btn').onclick = closeModal;
      document.getElementById('eagle-buy-btn').onclick = () => {
        gameState.hasMightyEagle = true;
        localStorage.setItem('ab_has_eagle', '1');
        window.ABSound.play('goldenegg', 0.9);
        closeModal();
      };
    },
        // 4. Экран Intel Ultrabook Adventure (постер -> 5 яиц по очереди -> описание сюжета)
    showIntelAdventure(gameState, onStartLevel) {
      const unlocked = gameState.intelUnlocked || 1;
      let eggsHtml = '';
      for (let i = 1; i <= 5; i++) {
        const isOpen = i <= unlocked;
        eggsHtml += `
          <button class="ab-btn" data-intel-idx="${i - 1}" ${isOpen ? '' : 'disabled'}
            style="padding: 6px 10px; opacity: ${isOpen ? '1' : '0.45'}; display:flex; flex-direction:column; align-items:center;">
            <img src="assets/intelegg.png" style="width: 44px; height: 52px;">
            <span style="font-size: 11px;">${isOpen ? '#' + i : '🔒'}</span>
          </button>
        `;
      }

      openModal(`
        <div class="ab-dialog" style="width: 520px; text-align: center;">
          <h2>ULTRABOOK™ ADVENTURE</h2>
          <img src="assets/intel_ad.png" style="width: 100%; max-height: 190px; object-fit: cover; border-radius: 12px; margin-bottom: 12px;">
          <div style="display:flex; gap:10px; justify-content:center; margin-bottom: 12px; flex-wrap:wrap;">
            ${eggsHtml}
          </div>
          <p style="font-size: 13px; line-height: 1.4; color: #e9f5c8;">
            Свиньи похитили яйца с помощью новейших процессоров Intel! Пройдите все 5 этапов по очереди, чтобы вернуть кладку.
          </p>
          <button class="promo-close" id="intel-close-btn">✕</button>
        </div>
      `);

      document.getElementById('intel-close-btn').onclick = closeModal;
      modalLayer().querySelectorAll('[data-intel-idx]').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-intel-idx'));
          closeModal();
          if (onStartLevel) onStartLevel('intel', idx);
        };
      });
    },

    // 5. Справка (с ранними бета-текстами вроде Eggy Bomber)
    showHelpDialog() {
      openModal(`
        <div class="ab-dialog" style="width: 430px;">
          <h2>HOW TO PLAY</h2>
          <ul style="font-size: 13px; line-height: 1.55; padding-left: 18px;">
            <li><b>Slingshot:</b> Launch the birds to destroy all piglettes!</li>
            <li><b>Blue Groupie:</b> Strong against ice blocks (Group Attack)</li>
            <li><b>Yellow Speedster:</b> Strong against wood blocks (Turbo Boost)</li>
            <li><b>Black Blaster:</b> Strong against stone blocks (Explosion)</li>
            <li><b>Eggy Bomber (Early Green):</b> Fat &amp; Lazy (Egg Grenade)</li>
          </ul>
          <button class="promo-close" id="help-close-btn">✕</button>
        </div>
      `);
      document.getElementById('help-close-btn').onclick = closeModal;
    },

    // 6. Секретный пульт разработчика AngryBirdsDevTool
    showDevTool(gameState, levelState) {
      const s = window.ABModes.settings;
      const iconUrl = window.ABModes.generateDevToolIconDataUrl();
      openModal(`
        <div class="ab-dialog" style="width: 460px; background: #1c354d; border-color: #ffd23f;">
          <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
            <img src="${iconUrl}" style="width:54px; height:54px; border-radius:10px;">
            <div>
              <h2 style="margin:0; text-align:left; font-size:18px;">AngryBirdsDevTool</h2>
              <div style="font-size:11px; color:#9ec5eb;">com.mattel.dpsd.apptivity.AngryBirdsDevTool v0.2</div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px; margin-bottom:12px;">
            <label><input type="checkbox" id="dt-prem" ${s.isPremium ? 'checked' : ''}> isPremium (No Ads)</label>
            <label><input type="checkbox" id="dt-cn" ${s.applyChinaRestictions ? 'checked' : ''}> applyChinaRestrictions</label>
            <label><input type="checkbox" id="dt-rel" ${s.releaseBuild ? 'checked' : ''}> releaseBuild</label>
            <label><input type="checkbox" id="dt-cht" ${s.cheatsEnabled ? 'checked' : ''}> cheatsEnabled</label>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:10px;">
            <button class="ab-btn" data-force-mode="kingpig" style="font-size:12px;">King Pig</button>
            <button class="ab-btn" data-force-mode="mixtup" style="font-size:12px;">Material MixtUp!</button>
            <button class="ab-btn" data-force-mode="frenzy" style="font-size:12px;">Bird Frenzy!</button>
            <button class="ab-btn" data-force-mode="destruction" style="font-size:12px;">Total Destruction!</button>
          </div>
          <div style="text-align:center;">
            <button class="ab-btn red" id="dt-install-launcher" style="font-size:12px;">Отправить в Classic Launcher</button>
          </div>
          <button class="promo-close" id="dt-close">✕</button>
        </div>
      `);

      document.getElementById('dt-close').onclick = closeModal;
      document.getElementById('dt-prem').onchange = (e) => { s.isPremium = e.target.checked; };
      document.getElementById('dt-cn').onchange = (e) => { s.applyChinaRestictions = e.target.checked; };
      document.getElementById('dt-rel').onchange = (e) => { s.releaseBuild = e.target.checked; };
      document.getElementById('dt-cht').onchange = (e) => { s.cheatsEnabled = e.target.checked; };

      modalLayer().querySelectorAll('[data-force-mode]').forEach((b) => {
        b.onclick = () => {
          const m = b.getAttribute('data-force-mode');
          closeModal();
          if (levelState) window.ABModes.triggerApptivity(levelState, m);
        };
      });

      document.getElementById('dt-install-launcher').onclick = () => {
        window.ABModes.installDevToolToLauncher();
        alert('Команда установки AngryBirdsDevTool отправлена в Classic Launcher!');
      };
    },

        // Вспомогательная кнопка с регистрацией хитбокса
    drawHitBtn(ctx, hitboxes, id, spriteKey, x, y, w, h, fallbackText = '') {
      hitboxes.push({ id, x, y, w, h });
      const ok = window.ABSprites.draw(ctx, spriteKey, x, y, w, h);
      if (!ok) {
        ctx.fillStyle = '#4da61c';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 14);
        ctx.fill();
        ctx.stroke();
        if (fallbackText) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 13px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(fallbackText, x + w / 2, y + h / 2 + 5);
        }
      }
    },

    // 7. Главное меню (по твоим скриншотам + Ред со смартфоном у глобуса)
    renderMainMenu(ctx, W, H, time, gameState, hitboxes) {
      window.ABSprites.draw(ctx, 'pe_sky', 0, 0, W, H * 0.78);
      window.ABSprites.draw(ctx, 'pe_trees', 0, H * 0.42, W, H * 0.34);
      window.ABSprites.draw(ctx, 'obj_tree_big', -30, H * 0.14, 240, H * 0.64);
      window.ABSprites.draw(ctx, 'pe_ground', 0, H * 0.74, W, H * 0.26);

      // Логотип по центру сверху
      const lw = Math.min(440, W * 0.62);
      const lh = lw * 0.34;
      window.ABSprites.draw(ctx, 'logo_hd', (W - lw) / 2, H * 0.05, lw, lh);

      // Большая кнопка PLAY по центру
      const pw = Math.min(230, W * 0.34);
      const ph = pw * 0.62;
      this.drawHitBtn(ctx, hitboxes, 'play', 'btn_play', (W - pw) / 2, H * 0.43, pw, ph, 'PLAY');

      // Правый верхний угол: покупка полной версии (если ещё не куплена)
      if (!window.ABModes.settings.isPremium) {
        this.drawHitBtn(ctx, hitboxes, 'buy_full', 'btn_adfree', W - 110, 14, 94, 94, 'AD-FREE');
      }

      // Левый нижний угол: шестерёнка настроек
      this.drawHitBtn(ctx, hitboxes, 'settings', 'btn_settings', 16, H - 78, 62, 62, '⚙');

      // Рядом с Орлом: кнопка с ключиком (Rovio Account) и кнопка Могучего Орла
      this.drawHitBtn(ctx, hitboxes, 'rovio_account', 'key_button', 92, H - 78, 62, 62, '🔑');
      this.drawHitBtn(ctx, hitboxes, 'mighty_eagle', 'tme_button_sketch', 166, H - 78, 68, 62, 'TME');

      // Правый нижний угол: Intel чип, Toons.TV и Crystal
      this.drawHitBtn(ctx, hitboxes, 'intel_menu', 'intel_chip', W - 238, H - 76, 62, 62, 'INTEL');
      this.drawHitBtn(ctx, hitboxes, 'toons_tv', 'toons', W - 164, H - 80, 68, 68, 'TOONS');
      this.drawHitBtn(ctx, hitboxes, 'crystal', 'crystal', W - 84, H - 80, 68, 68, 'CRYSTAL');

      // Анимированный Ред со смартфоном рядом с глобусом (вместо закрытого Toons.TV)
      const gx = W * 0.72;
      const gy = H * 0.56;
      window.ABSprites.draw(ctx, 'toons_globe', gx, gy, 92, 86);
      const sway = Math.sin(time * 2.6) * 0.09;
      window.ABSprites.draw(ctx, 'toons_shadow', gx + 76, gy + 74, 68, 14);
      window.ABSprites.draw(ctx, 'toons_red_body', gx + 72, gy + 8 + Math.abs(Math.sin(time * 2.6)) * 3, 76, 72, sway);
      window.ABSprites.draw(ctx, 'toons_phone', gx + 54, gy + 52, 34, 40, -0.15);
      const browShift = Math.floor(time * 0.8) % 3 === 1 ? -4 : 0;
      window.ABSprites.draw(ctx, 'toons_brows', gx + 92, gy + 24 + browShift, 34, 22, sway);
      hitboxes.push({ id: 'red_phone_easter', x: gx, y: gy, w: 155, h: 95 });
    },

    // 8. Экран выбора эпизода (листаемая карусель + подарочный Ред сверху + плашка полной версии снизу)
    renderEpisodeSelect(ctx, W, H, gameState, hitboxes) {
      window.ABSprites.draw(ctx, 'pe_sky', 0, 0, W, H * 0.85);
      window.ABSprites.draw(ctx, 'pe_ground', 0, H * 0.80, W, H * 0.20);

      const isMobile = W < 700;
      const list = isMobile ? window.ABLevels.EPISODES_MOBILE : window.ABLevels.EPISODES_PC;
      const curIdx = Math.max(0, Math.min(list.length - 1, gameState.selectedEpisodeIdx || 0));

      // Подарочный Ред в правом верхнем углу
      this.drawHitBtn(ctx, hitboxes, 'open_golden_eggs', 'btn_golden_eggs', W - 92, 14, 76, 76, 'EGGS');

      // Карточки сезонов (текущая по центру + соседние слева/справа)
      const cardW = isMobile ? 165 : 210;
      const cardH = isMobile ? 255 : 295;
      const centerX = (W - cardW) / 2;
      const centerY = H * 0.16;

      [-1, 0, 1].forEach((offset) => {
        const idx = curIdx + offset;
        if (idx < 0 || idx >= list.length) return;
        const ep = list[idx];
        const scale = offset === 0 ? 1.0 : 0.82;
        const cw = cardW * scale;
        const ch = cardH * scale;
        const cx = centerX + offset * (cardW * 0.96) + (cardW - cw) / 2;
        const cy = centerY + (cardH - ch) / 2;

        window.ABSprites.draw(ctx, ep.sprite, cx, cy, cw, ch);
        hitboxes.push({ id: offset === 0 ? `ep_open_${ep.id}` : `ep_shift_${offset}`, x: cx, y: cy, w: cw, h: ch });
      });

      // Кнопка "Назад" в левом нижнем углу
      this.drawHitBtn(ctx, hitboxes, 'back_to_menu', 'btn_home', 16, H - 78, 64, 64, '<');

      // Снизу по центру: свинья + плашка ACTIVATE FULL VERSION! + Ред
      if (!window.ABModes.settings.isPremium) {
        const bw = Math.min(310, W * 0.56);
        const bh = 54;
        const bx = (W - bw) / 2;
        const by = H - 72;
        window.ABSprites.draw(ctx, 'promo_pig_icon', bx, by + 4, 48, 48);
        window.ABSprites.draw(ctx, 'promo_activate_bar', bx + 48, by + 4, bw - 96, 48);
        window.ABSprites.draw(ctx, 'promo_red_icon', bx + bw - 48, by, 48, 52);
        hitboxes.push({ id: 'buy_full', x: bx, y: by, w: bw, h: bh });
      }
    },

    // 9. Сетка выбора уровней внутри эпизода
    renderLevelSelect(ctx, W, H, gameState, hitboxes) {
      window.ABSprites.draw(ctx, 'pe_sky', 0, 0, W, H * 0.85);
      window.ABSprites.draw(ctx, 'pe_ground', 0, H * 0.80, W, H * 0.20);
      window.ABSprites.draw(ctx, 'title_select_level', (W - 260) / 2, 18, 260, 44);

      const epId = gameState.currentEpisode || 'poached_eggs';
      const levels = window.ABLevels.LEVELS[epId] || window.ABLevels.LEVELS.poached_eggs;
      const cols = Math.min(7, Math.max(4, Math.floor((W - 80) / 86)));
      const cell = 68;
      const gap = 14;
      const startX = (W - (cols * cell + (cols - 1) * gap)) / 2;
      const startY = 82;

      levels.forEach((lvl, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x = startX + c * (cell + gap);
        const y = startY + r * (cell + gap);

        // Rio Egg открывается только после прохождения обычных золотых яиц
        const isLocked = lvl.isRioEgg && !gameState.rioEggUnlocked;
        window.ABSprites.draw(ctx, 'level_box_wood', x, y, cell, cell);
        if (isLocked) {
          window.ABSprites.draw(ctx, 'level_lock', x + 16, y + 14, 36, 36);
        } else {
          ctx.fillStyle = '#fff';
          ctx.font = '900 18px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(lvl.isTutorial ? '0' : String(i), x + cell / 2, y + 36);
          if (gameState.eagleCleared && gameState.eagleCleared[lvl.id]) {
            window.ABSprites.draw(ctx, 'tme_level_cleared', x + 4, y + cell - 18, cell - 8, 16);
          }
          hitboxes.push({ id: `start_lvl_${i}`, x, y, w: cell, h: cell });
        }
      });

      this.drawHitBtn(ctx, hitboxes, 'back_to_episodes', 'btn_home', 16, H - 78, 64, 64, '<');
    },

    // 10. Меню паузы (слева панель + корона Apptivity, справа баннеры Intel и Apptivity)
    renderPauseOverlay(ctx, W, H, levelState, gameState, hitboxes) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.fillRect(0, 0, W, H);

      const panelW = Math.min(220, W * 0.34);
      ctx.fillStyle = '#0d0d0d';
      ctx.fillRect(0, 0, panelW, H);

      // Номер уровня сверху слева
      ctx.fillStyle = '#fff';
      ctx.font = '900 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(levelState.levelData.name, panelW / 2, 46);

      // Кнопки панели паузы
      this.drawHitBtn(ctx, hitboxes, 'pause_restart', 'btn_restart', (panelW - 64) / 2, 72, 64, 64, '↻');
      // Большая кнопка Resume выступает вправо, как на твоём скриншоте
      this.drawHitBtn(ctx, hitboxes, 'pause_resume', 'btn_play', panelW - 44, H * 0.34, 96, 96, '▶');
      this.drawHitBtn(ctx, hitboxes, 'pause_levels', 'btn_levels_grid', (panelW - 64) / 2, H * 0.56, 64, 64, '≡');

      // Нижний ряд: Звук, Помощь (?) и Корона Apptivity
      const by = H - 72;
      this.drawHitBtn(ctx, hitboxes, 'pause_mute', 'btn_settings', 14, by, 52, 52, window.ABSound.muted ? '🔇' : '🔊');
      this.drawHitBtn(ctx, hitboxes, 'pause_help', 'btn_ok', 76, by, 52, 52, '?');
      this.drawHitBtn(ctx, hitboxes, 'pause_apptivity', 'crown_icon', 138, by, 56, 52, '👑');

      // Правая часть экрана: витрина баннеров (Intel коллаба + Apptivity игрушка)
      const areaX = panelW + 64;
      const areaW = W - areaX - 24;
      if (areaW > 140) {
        const promoTab = gameState.pausePromoTab || 0;
        const bannerKey = promoTab === 0 ? 'intel_ad' : 'kingpig_ad';
        const bh = Math.min(H * 0.68, areaW * 0.62);
        const byImg = (H - bh) / 2 - 14;
        window.ABSprites.draw(ctx, bannerKey, areaX, byImg, areaW, bh);
        hitboxes.push({ id: promoTab === 0 ? 'intel_menu' : 'pause_apptivity', x: areaX, y: byImg, w: areaW, h: bh });

        // Переключатель вкладок под баннером (Intel / Apptivity)
        const tabW = areaW / 2 - 6;
        ctx.fillStyle = promoTab === 0 ? '#2b6cb0' : '#2d3748';
        ctx.fillRect(areaX, byImg + bh + 8, tabW, 34);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial, sans-serif';
        ctx.fillText('INTEL ADVENTURE', areaX + tabW / 2, byImg + bh + 29);
        hitboxes.push({ id: 'pause_tab_0', x: areaX, y: byImg + bh + 8, w: tabW, h: 34 });

        ctx.fillStyle = promoTab === 1 ? '#4d7a2b' : '#2d3748';
        ctx.fillRect(areaX + tabW + 12, byImg + bh + 8, tabW, 34);
        ctx.fillStyle = '#fff';
        ctx.fillText('APPTIVITY KING PIG', areaX + tabW + 12 + tabW / 2, byImg + bh + 29);
        hitboxes.push({ id: 'pause_tab_1', x: areaX + tabW + 12, y: byImg + bh + 8, w: tabW, h: 34 });
      }
    }
  };
})();
