(function () {
  const ASSET_FILES = [
    'assets_1.png',
    'assets_2.png',
    'toonstv_loading.png',
    'pe_theme.png',
    'apptivity_pigs.png',
    'intel_ad.png',
    'bg_objects.png',
    'bg.png',
    'birds_pigs.png',
    'firebird.png',
    'account_placeholder.png',
    'achievements_dialogbox.png',
    'apptivity_kingpig.png',
    'apptivity_modes.png',
    'apptivity_modes_chinese.png',
    'badpiggiesad.png',
    'badpiggiesobg.png',
    'birds.png',
    'cardboardpigs.png',
    'crystal.png',
    'cursor.png',
    'eagle_purchase.png',
    'eagle_shop.png',
    'episodes.png',
    'intelegg.png',
    'King_Pig_Dev_Tool.webp',
    'kingpig_ad.png',
    'logo_feathers.png',
    'menu_1.png',
    'mightyeagle.png',
    'powerups.png',
    'register.png',
    'rioegg.png',
    'sardines.png',
    'toons.png'
  ];

  // Карта спрайтов в долях [file, x, y, w, h]
  const SPRITE_MAP = {
    // Одиночные ассеты и кнопка ключа Rovio Account
    crystal: ['crystal.png', 0, 0, 1, 1],
    intelegg: ['intelegg.png', 0, 0, 1, 1],
    rioegg: ['rioegg.png', 0, 0, 1, 1],
    sardines: ['sardines.png', 0, 0, 1, 1],
    toons: ['toons.png', 0, 0, 1, 1],
    eagle_portrait: ['eagle_shop.png', 0, 0, 1, 1],
    kingpig_ad: ['kingpig_ad.png', 0, 0, 1, 1],
    intel_ad: ['intel_ad.png', 0, 0, 1, 1],
    intel_chip: ['intel_ad.png', 0.01, 0.86, 0.095, 0.12],
    key_button: ['account_placeholder.png', 0.145, 0.195, 0.125, 0.165],

    // Карточки эпизодов (episodes.png) — PC версия
    ep_pc_1: ['episodes.png', 0.032, 0.165, 0.141, 0.340],
    ep_pc_2: ['episodes.png', 0.193, 0.165, 0.141, 0.340],
    ep_pc_3: ['episodes.png', 0.365, 0.165, 0.141, 0.340],
    ep_pc_4: ['episodes.png', 0.531, 0.165, 0.141, 0.340],
    ep_pc_5: ['episodes.png', 0.692, 0.165, 0.141, 0.340],
    ep_pc_6: ['episodes.png', 0.854, 0.165, 0.141, 0.340],

    // Карточки эпизодов (episodes.png) — Mobile версия (с фиолетовой версией 3-го пака)
    ep_mob_1: ['episodes.png', 0.023, 0.618, 0.095, 0.215],
    ep_mob_2: ['episodes.png', 0.130, 0.618, 0.095, 0.215],
    ep_mob_3_blue: ['episodes.png', 0.238, 0.618, 0.095, 0.215],
    ep_mob_3_purple: ['episodes.png', 0.345, 0.618, 0.095, 0.215],
    ep_mob_4: ['episodes.png', 0.453, 0.618, 0.095, 0.215],
    ep_mob_5: ['episodes.png', 0.560, 0.618, 0.095, 0.215],
    ep_mob_6: ['episodes.png', 0.668, 0.618, 0.095, 0.215],
    ep_mob_7: ['episodes.png', 0.775, 0.618, 0.095, 0.215],
    ep_mob_eggs: ['episodes.png', 0.882, 0.618, 0.096, 0.215],

    // Картонные свиньи (туториал)
    cardboard_pig_large: ['cardboardpigs.png', 0.00, 0.00, 0.44, 1.00],
    cardboard_pig_med: ['cardboardpigs.png', 0.44, 0.21, 0.35, 0.79],
    cardboard_pig_small: ['cardboardpigs.png', 0.79, 0.51, 0.21, 0.49],

    // Логотип и перья
    logo_hd: ['logo_feathers.png', 0.00, 0.00, 1.00, 0.62],
    feather_white: ['logo_feathers.png', 0.00, 0.62, 0.47, 0.38],
    feather_black: ['logo_feathers.png', 0.47, 0.62, 0.47, 0.38],
    feather_small_white: ['logo_feathers.png', 0.93, 0.63, 0.06, 0.18],
    feather_small_black: ['logo_feathers.png', 0.93, 0.81, 0.06, 0.18],

    // Покупка Могучего Орла
    eagle_silhouette: ['eagle_purchase.png', 0.04, 0.01, 0.71, 0.78],
    eagle_title: ['eagle_purchase.png', 0.00, 0.80, 0.67, 0.20],
    eagle_buy_ok: ['eagle_purchase.png', 0.79, 0.00, 0.21, 0.31],
    eagle_video: ['eagle_purchase.png', 0.79, 0.34, 0.21, 0.31],
    eagle_close: ['eagle_purchase.png', 0.79, 0.68, 0.21, 0.31],

    // Главное меню и UI (menu_1.png)
    btn_play: ['menu_1.png', 0.00, 0.00, 0.23, 0.15],
    btn_adfree: ['menu_1.png', 0.24, 0.01, 0.10, 0.11],
    btn_golden_eggs: ['menu_1.png', 0.84, 0.00, 0.10, 0.10],
    btn_close: ['menu_1.png', 0.48, 0.00, 0.10, 0.10],
    btn_ok: ['menu_1.png', 0.59, 0.00, 0.10, 0.10],
    btn_settings: ['menu_1.png', 0.35, 0.11, 0.07, 0.07],
    btn_pause: ['menu_1.png', 0.17, 0.63, 0.08, 0.08],
    btn_restart: ['menu_1.png', 0.01, 0.72, 0.08, 0.08],
    btn_home: ['menu_1.png', 0.01, 0.36, 0.08, 0.08],
    btn_levels_grid: ['menu_1.png', 0.01, 0.18, 0.08, 0.08],
    promo_pig_icon: ['menu_1.png', 0.42, 0.51, 0.06, 0.06],
    promo_activate_bar: ['menu_1.png', 0.48, 0.51, 0.16, 0.06],
    promo_red_icon: ['menu_1.png', 0.64, 0.50, 0.05, 0.06],
    title_select_level: ['menu_1.png', 0.69, 0.50, 0.29, 0.06],
    title_select_episode: ['menu_1.png', 0.43, 0.63, 0.35, 0.06],

    // Могучий Орёл и Powerups (powerups.png)
    tme_button_sketch: ['powerups.png', 0.31, 0.65, 0.08, 0.06],
    tme_level_cleared: ['powerups.png', 0.67, 0.00, 0.32, 0.12],
    level_box_wood: ['powerups.png', 0.67, 0.17, 0.15, 0.12],
    level_lock: ['powerups.png', 0.38, 0.75, 0.10, 0.08],
    pu_king_sling: ['powerups.png', 0.65, 0.29, 0.12, 0.10],
    pu_birdquake: ['powerups.png', 0.78, 0.28, 0.18, 0.11],
    pu_super_seeds: ['powerups.png', 0.37, 0.38, 0.13, 0.10],
    pu_sling_scope: ['powerups.png', 0.83, 0.39, 0.17, 0.10],
    king_pig_idle: ['powerups.png', 0.00, 0.17, 0.16, 0.13],
    king_pig_smile: ['powerups.png', 0.16, 0.17, 0.17, 0.13],
    king_pig_hurt: ['powerups.png', 0.50, 0.17, 0.16, 0.13],
        // Apptivity режимы и вылетающий Король свиней
    mode_mixtup_en: ['apptivity_modes.png', 0.00, 0.01, 0.56, 0.48],
    mode_kingpig_en: ['apptivity_modes.png', 0.65, 0.03, 0.30, 0.45],
    mode_destruction_en: ['apptivity_modes.png', 0.03, 0.50, 0.50, 0.47],
    mode_frenzy_en: ['apptivity_modes.png', 0.54, 0.50, 0.46, 0.48],
    mode_destruction_cn: ['apptivity_modes_chinese.png', 0.00, 0.00, 0.27, 0.56],
    mode_kingpig_cn: ['apptivity_modes_chinese.png', 0.26, 0.00, 0.34, 0.56],
    mode_mixtup_cn: ['apptivity_modes_chinese.png', 0.59, 0.00, 0.41, 0.52],
    mode_frenzy_cn: ['apptivity_modes_chinese.png', 0.27, 0.53, 0.46, 0.47],
    apptivity_kp_happy_closed: ['apptivity_kingpig.png', 0.00, 0.01, 0.47, 0.41],
    apptivity_kp_happy_open: ['apptivity_kingpig.png', 0.48, 0.01, 0.47, 0.41],
    apptivity_kp_serious_open: ['apptivity_kingpig.png', 0.00, 0.44, 0.47, 0.41],
    apptivity_kp_base: ['apptivity_kingpig.png', 0.46, 0.87, 0.43, 0.04],
    crown_icon: ['apptivity_kingpig.png', 0.17, 0.01, 0.14, 0.09],

    // Ред со смартфоном и глобусом (toonstv_loading.png)
    toons_globe: ['toonstv_loading.png', 0.00, 0.24, 0.51, 0.48],
    toons_red_body: ['toonstv_loading.png', 0.53, 0.16, 0.46, 0.44],
    toons_shadow: ['toonstv_loading.png', 0.52, 0.61, 0.37, 0.07],
    toons_phone: ['toonstv_loading.png', 0.02, 0.74, 0.19, 0.24],
    toons_brows: ['toonstv_loading.png', 0.23, 0.76, 0.26, 0.17],
    toons_ban: ['toonstv_loading.png', 0.53, 0.71, 0.28, 0.27],

    // Фон и тема Poached Eggs
    bg_sky: ['bg.png', 0.00, 0.00, 1.00, 0.68],
    pe_sky: ['pe_theme.png', 0.013, 0.21, 0.141, 0.44],
    pe_ground: ['pe_theme.png', 0.167, 0.34, 0.114, 0.31],
    pe_grass1: ['pe_theme.png', 0.286, 0.57, 0.114, 0.08],
    pe_grass2: ['pe_theme.png', 0.409, 0.61, 0.114, 0.04],
    pe_grass2_early: ['pe_theme.png', 0.531, 0.61, 0.114, 0.04],
    pe_trees: ['pe_theme.png', 0.648, 0.32, 0.115, 0.33],
    pe_trees_early: ['pe_theme.png', 0.772, 0.32, 0.115, 0.33],
    pe_soil: ['pe_theme.png', 0.896, 0.31, 0.083, 0.34],
    obj_tree_big: ['bg_objects.png', 0.00, 0.00, 0.57, 0.63],
    obj_tree_med: ['bg_objects.png', 0.57, 0.00, 0.36, 0.40],
    obj_bush_dark: ['bg_objects.png', 0.00, 0.71, 0.15, 0.08],

    // Рогатка, птицы, свиньи и яйца
    slingshot_front: ['birds_pigs.png', 0.00, 0.00, 0.04, 0.19],
    slingshot_back: ['birds_pigs.png', 0.96, 0.00, 0.04, 0.15],
    bird_red: ['birds_pigs.png', 0.88, 0.85, 0.06, 0.06],
    bird_blue: ['birds_pigs.png', 0.00, 0.32, 0.035, 0.04],
    bird_chuck: ['birds_pigs.png', 0.54, 0.60, 0.07, 0.07],
    bird_bomb: ['birds_pigs.png', 0.47, 0.60, 0.07, 0.08],
    bird_matilda: ['birds_pigs.png', 0.28, 0.50, 0.09, 0.10],
    bird_hal: ['birds_pigs.png', 0.77, 0.67, 0.10, 0.08],
    bird_terence: ['birds_pigs.png', 0.16, 0.49, 0.11, 0.11],
    matilda_egg: ['birds_pigs.png', 0.10, 0.93, 0.05, 0.07],

    pig_small: ['birds_pigs.png', 0.54, 0.78, 0.05, 0.05],
    pig_med: ['birds_pigs.png', 0.28, 0.28, 0.09, 0.09],
    pig_helmet: ['birds_pigs.png', 0.54, 0.39, 0.10, 0.10],
    pig_mustache: ['birds_pigs.png', 0.17, 0.28, 0.11, 0.11],
    pig_king: ['birds_pigs.png', 0.03, 0.01, 0.13, 0.14],

    // Яйца-цели (King Pig mode) и бонусы (assets_1.png)
    egg_white: ['assets_1.png', 0.43, 0.92, 0.055, 0.08],
    egg_cream: ['assets_1.png', 0.875, 0.63, 0.058, 0.075],
    egg_gold: ['assets_1.png', 0.94, 0.62, 0.06, 0.08],
    tnt_box: ['assets_1.png', 0.24, 0.86, 0.07, 0.07],

    // Атаки Могучего Орла и Firebird
    eagle_fly: ['mightyeagle.png', 0.50, 0.14, 0.49, 0.72],
    eagle_wave: ['mightyeagle.png', 0.00, 0.05, 0.37, 0.92],
    firebird_icon: ['firebird.png', 0.34, 0.00, 0.21, 0.12],
    firebird_red_idle: ['firebird.png', 0.88, 0.01, 0.12, 0.09],
    firebird_red_fly: ['firebird.png', 0.30, 0.47, 0.49, 0.11],
    fire_block_plank: ['firebird.png', 0.57, 0.79, 0.38, 0.026],
    fire_block_box: ['firebird.png', 0.43, 0.79, 0.14, 0.05],
    fire_block_square: ['firebird.png', 0.14, 0.37, 0.14, 0.09],

    // Обычные блоки (assets_2.png)
    wood_plank: ['assets_2.png', 0.31, 0.58, 0.21, 0.025],
    wood_box: ['assets_2.png', 0.23, 0.55, 0.08, 0.04],
    wood_square: ['assets_2.png', 0.71, 0.00, 0.08, 0.08],
    ice_plank: ['assets_2.png', 0.31, 0.61, 0.21, 0.025],
    ice_box: ['assets_2.png', 0.23, 0.59, 0.08, 0.04],
    ice_square: ['assets_2.png', 0.84, 0.18, 0.08, 0.08],
    stone_plank: ['assets_2.png', 0.31, 0.66, 0.21, 0.025],
    stone_box: ['assets_2.png', 0.23, 0.63, 0.08, 0.04],
    stone_boulder: ['assets_2.png', 0.16, 0.36, 0.08, 0.08],

    // Свиньи-снаряды Apptivity (apptivity_pigs.png)
    apig_red: ['apptivity_pigs.png', 0.15, 0.01, 0.08, 0.07],
    apig_blue: ['apptivity_pigs.png', 0.14, 0.085, 0.055, 0.055],
    apig_yellow: ['apptivity_pigs.png', 0.14, 0.145, 0.09, 0.075],
    apig_bomb: ['apptivity_pigs.png', 0.15, 0.23, 0.08, 0.08],
    apig_egg: ['apptivity_pigs.png', 0.15, 0.32, 0.09, 0.105],
    apig_green: ['apptivity_pigs.png', 0.15, 0.44, 0.15, 0.085],
    apig_big: ['apptivity_pigs.png', 0.16, 0.54, 0.13, 0.095],
    apig_puffer: ['apptivity_pigs.png', 0.17, 0.65, 0.08, 0.07],
    apig_puffer_big: ['apptivity_pigs.png', 0.48, 0.59, 0.49, 0.35],
    apig_pink: ['apptivity_pigs.png', 0.17, 0.91, 0.08, 0.075],

    // DevTool иконка
    devtool_icon: ['King_Pig_Dev_Tool.webp', 0.036, 0.14, 0.145, 0.72]
  };

  const images = {};
  let loadedCount = 0;

  function cleanCursor(img) {
    try {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      const p = data.data;
      for (let i = 0; i < p.length; i += 4) {
        if (p[i + 3] < 180) p[i + 3] = 0;
      }
      ctx.putImageData(data, 0, 0);
      const url = c.toDataURL('image/png');
      const style = document.createElement('style');
      style.textContent = `body.pc-mode, body.pc-mode #game-canvas, body.pc-mode button { cursor: url('${url}') 8 4, auto !important; }`;
      document.head.appendChild(style);
    } catch (e) {}
  }

  window.ABSprites = {
    images,
    map: SPRITE_MAP,
    ready: false,

    loadAll(onProgress, onComplete) {
      const total = ASSET_FILES.length;
      if (total === 0) {
        this.ready = true;
        if (onComplete) onComplete();
        return;
      }

      ASSET_FILES.forEach((file) => {
        const img = new Image();
        img.onload = () => {
          images[file] = img;
          if (file === 'cursor.png') cleanCursor(img);
          loadedCount++;
          if (onProgress) onProgress(loadedCount, total, file);
          if (loadedCount >= total) {
            this.ready = true;
            if (onComplete) onComplete();
          }
        };
        img.onerror = () => {
          console.warn('Не найден ассет:', file);
          loadedCount++;
          if (onProgress) onProgress(loadedCount, total, file);
          if (loadedCount >= total) {
            this.ready = true;
            if (onComplete) onComplete();
          }
        };
        img.src = `assets/${file}`;
      });
    },

    draw(ctx, key, x, y, w, h, angle = 0) {
      const def = SPRITE_MAP[key];
      if (!def) return false;
      const img = images[def[0]];
      if (!img || !img.width) return false;

      const sx = def[1] * img.width;
      const sy = def[2] * img.height;
      const sw = def[3] * img.width;
      const sh = def[4] * img.height;

      ctx.save();
      if (angle) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(angle);
        ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
      } else {
        ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      }
      ctx.restore();
      return true;
    }
  };
})();
