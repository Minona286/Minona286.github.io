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
    'kingpig_ad.png',
    'logo_feathers.png',
    'menu_1.png',
    'mightyeagle.png',
    'mouse.png',
    'powerups.png',
    'register.png',
    'rioegg.png',
    'sardines.png',
    'toons.png'
  ];

  const SPRITE_MAP = {
    crystal: ['crystal.png', 0, 0, 1, 1],
    intelegg: ['intelegg.png', 0, 0, 1, 1],
    rioegg: ['rioegg.png', 0, 0, 1, 1],
    sardines: ['sardines.png', 0, 0, 1, 1],
    mouse: ['mouse.png', 0, 0, 1, 1],
    toons: ['toons.png', 0, 0, 1, 1],
    eagle_portrait: ['eagle_shop.png', 0, 0, 1, 1],
    kingpig_ad: ['kingpig_ad.png', 0, 0, 1, 1],
    intel_ad: ['intel_ad.png', 0, 0, 1, 1],
    intel_chip: ['intel_ad.png', 0.01, 0.86, 0.095, 0.12],
    key_button: ['account_placeholder.png', 0.145, 0.195, 0.125, 0.165],

    ep_pc_1: ['episodes.png', 0.032, 0.165, 0.141, 0.340],
    ep_pc_2: ['episodes.png', 0.193, 0.165, 0.141, 0.340],
    ep_pc_3: ['episodes.png', 0.365, 0.165, 0.141, 0.340],
    ep_pc_4: ['episodes.png', 0.531, 0.165, 0.141, 0.340],
    ep_pc_5: ['episodes.png', 0.692, 0.165, 0.141, 0.340],
    ep_pc_6: ['episodes.png', 0.854, 0.165, 0.141, 0.340],

    ep_mob_1: ['episodes.png', 0.023, 0.618, 0.095, 0.215],
    ep_mob_2: ['episodes.png', 0.130, 0.618, 0.095, 0.215],
    ep_mob_3_blue: ['episodes.png', 0.238, 0.618, 0.095, 0.215],
    ep_mob_3_purple: ['episodes.png', 0.345, 0.618, 0.095, 0.215],
    ep_mob_4: ['episodes.png', 0.453, 0.618, 0.095, 0.215],
    ep_mob_5: ['episodes.png', 0.560, 0.618, 0.095, 0.215],
    ep_mob_6: ['episodes.png', 0.668, 0.618, 0.095, 0.215],
    ep_mob_7: ['episodes.png', 0.775, 0.618, 0.095, 0.215],
    ep_mob_eggs: ['episodes.png', 0.882, 0.618, 0.096, 0.215],

    cardboard_pig_large: ['cardboardpigs.png', 0.00, 0.00, 0.44, 1.00],
    cardboard_pig_med: ['cardboardpigs.png', 0.44, 0.21, 0.35, 0.79],
    cardboard_pig_small: ['cardboardpigs.png', 0.79, 0.51, 0.21, 0.49],

    logo_hd: ['logo_feathers.png', 0.00, 0.00, 1.00, 0.62],
    feather_white: ['logo_feathers.png', 0.00, 0.62, 0.47, 0.38],
    feather_black: ['logo_feathers.png', 0.47, 0.62, 0.47, 0.38],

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
        tme_button_sketch: ['powerups.png', 0.31, 0.65, 0.08, 0.06],
    tme_level_cleared: ['powerups.png', 0.67, 0.00, 0.32, 0.12],
    level_box_wood: ['powerups.png', 0.67, 0.17, 0.15, 0.12],
    level_lock: ['powerups.png', 0.38, 0.75, 0.10, 0.08],
    king_pig_idle: ['powerups.png', 0.00, 0.17, 0.16, 0.13],

    mode_mixtup_en: ['apptivity_modes.png', 0.00, 0.01, 0.56, 0.48],
    mode_kingpig_en: ['apptivity_modes.png', 0.65, 0.03, 0.30, 0.45],
    mode_destruction_en: ['apptivity_modes.png', 0.03, 0.50, 0.50, 0.47],
    mode_frenzy_en: ['apptivity_modes.png', 0.54, 0.50, 0.46, 0.48],
    mode_destruction_cn: ['apptivity_modes_chinese.png', 0.00, 0.00, 0.27, 0.56],
    mode_kingpig_cn: ['apptivity_modes_chinese.png', 0.26, 0.00, 0.34, 0.56],
    mode_mixtup_cn: ['apptivity_modes_chinese.png', 0.59, 0.00, 0.41, 0.52],
    mode_frenzy_cn: ['apptivity_modes_chinese.png', 0.27, 0.53, 0.46, 0.47],
    apptivity_kp_happy_open: ['apptivity_kingpig.png', 0.48, 0.01, 0.47, 0.41],
    crown_icon: ['apptivity_kingpig.png', 0.17, 0.01, 0.14, 0.09],

    toons_globe: ['toonstv_loading.png', 0.00, 0.24, 0.51, 0.48],
    toons_red_body: ['toonstv_loading.png', 0.53, 0.16, 0.46, 0.44],
    toons_shadow: ['toonstv_loading.png', 0.52, 0.61, 0.37, 0.07],
    toons_phone: ['toonstv_loading.png', 0.02, 0.74, 0.19, 0.24],
    toons_brows: ['toonstv_loading.png', 0.23, 0.76, 0.26, 0.17],
    toons_ban: ['toonstv_loading.png', 0.53, 0.71, 0.28, 0.27],

    pe_sky: ['pe_theme.png', 0.013, 0.21, 0.141, 0.44],
    pe_ground: ['pe_theme.png', 0.167, 0.34, 0.114, 0.31],
    pe_trees: ['pe_theme.png', 0.648, 0.32, 0.115, 0.33],
    pe_soil: ['pe_theme.png', 0.896, 0.31, 0.083, 0.34],
    obj_tree_big: ['bg_objects.png', 0.00, 0.00, 0.57, 0.63],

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

    egg_white: ['assets_1.png', 0.43, 0.92, 0.055, 0.08],
    egg_cream: ['assets_1.png', 0.875, 0.63, 0.058, 0.075],
    egg_gold: ['assets_1.png', 0.94, 0.62, 0.06, 0.08],
    tnt_box: ['assets_1.png', 0.24, 0.86, 0.07, 0.07],

    eagle_fly: ['mightyeagle.png', 0.50, 0.14, 0.49, 0.72],
    eagle_wave: ['mightyeagle.png', 0.00, 0.05, 0.37, 0.92],
    firebird_icon: ['firebird.png', 0.34, 0.00, 0.21, 0.12],
    firebird_red_fly: ['firebird.png', 0.30, 0.47, 0.49, 0.11],
    fire_block_plank: ['firebird.png', 0.57, 0.79, 0.38, 0.026],

    wood_plank: ['assets_2.png', 0.31, 0.58, 0.21, 0.025],
    wood_box: ['assets_2.png', 0.23, 0.55, 0.08, 0.04],
    ice_plank: ['assets_2.png', 0.31, 0.61, 0.21, 0.025],
    ice_box: ['assets_2.png', 0.23, 0.59, 0.08, 0.04],
    stone_plank: ['assets_2.png', 0.31, 0.66, 0.21, 0.025],
    stone_box: ['assets_2.png', 0.23, 0.63, 0.08, 0.04],

    apig_red: ['apptivity_pigs.png', 0.15, 0.01, 0.08, 0.07],
    apig_blue: ['apptivity_pigs.png', 0.14, 0.085, 0.055, 0.055],
    apig_yellow: ['apptivity_pigs.png', 0.14, 0.145, 0.09, 0.075],
    apig_bomb: ['apptivity_pigs.png', 0.15, 0.23, 0.08, 0.08],
    apig_egg: ['apptivity_pigs.png', 0.15, 0.32, 0.09, 0.105],
    apig_green: ['apptivity_pigs.png', 0.15, 0.44, 0.15, 0.085],
    apig_big: ['apptivity_pigs.png', 0.16, 0.54, 0.13, 0.095],
    apig_puffer: ['apptivity_pigs.png', 0.17, 0.65, 0.08, 0.07],
    apig_pink: ['apptivity_pigs.png', 0.17, 0.91, 0.08, 0.075]
  };

  const images = {};
  let loadedCount = 0;

  window.ABSprites = {
    images,
    map: SPRITE_MAP,
    ready: false,
    loadAll(onProgress, onComplete) {
      const total = ASSET_FILES.length;
      ASSET_FILES.forEach((file) => {
        const img = new Image();
        img.onload = img.onerror = () => {
          if (img.width) images[file] = img;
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
      ctx.save();
      if (angle) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(angle);
        ctx.drawImage(img, def[1] * img.width, def[2] * img.height, def[3] * img.width, def[4] * img.height, -w / 2, -h / 2, w, h);
      } else {
        ctx.drawImage(img, def[1] * img.width, def[2] * img.height, def[3] * img.width, def[4] * img.height, x, y, w, h);
      }
      ctx.restore();
      return true;
    }
  };
})();
