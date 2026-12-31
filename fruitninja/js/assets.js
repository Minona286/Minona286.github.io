// --- РЕЕСТР ВСЕХ АССЕТОВ ПРОЕКТА (78 ФАЙЛОВ ИЗ АРХИВА + ЛОГОТИП + СПЛЕШ) ---
const ASSET_PATH = 'assets/textures/';

const ASSET_FILES = {
  // Фон и системные экраны
  bg: '226564.png',
  splash: 'Screenshot_2015-02-04-21-16-16.webp',
  logo: 'FruitNinja.webp',

  // Обычные фрукты (16 шт.)
  watermelon: 'Fruit_watermelon.webp',
  mango: 'Fruit_mango.webp',
  pineapple: 'Fruit_pineapple.webp',
  coconut: 'Fruit_coconut.webp',
  strawberry: 'Fruit_strawberry.webp',
  green_apple: 'Fruit_apple_green.webp',
  red_apple: 'Fruit_apple_red.webp',
  banana: 'Fruit_banana.webp',
  kiwi: 'Fruit_kiwi.webp',
  lemon: 'Fruit_lemon.webp',
  lime: 'Fruit_lime.webp',
  orange: 'Fruit_orange.webp',
  plum: 'Fruit_plum.webp',
  pear: 'Fruit_pear.webp',
  passionfruit: 'Fruit_passionfruit.webp',
  peach: 'Fruit_peach.webp',

  // Специальные и бонусные объекты
  dragonfruit: 'Fruit_dragon.webp',
  pomegranate: 'Fruit_pomegranate.webp',
  starfruit: 'Starfruit.webp',
  banana_frenzy: 'Frenzy_Banana.webp',
  banana_double: 'Score_2x_Banana.webp',
  banana_freeze: 'Freeze_Banana.webp',
  golden_peach: 'Peachy_Times.webp',
  alt_golden_peach_be: 'BeCoin.webp',
  golden_lemon: '%2B1_Second_Lemon.webp',
  berry_blast: 'Berry_Blast.webp',
  golden_dragonfruit: 'Golden_Dragonfruit.webp',
  cherry: 'Cherry.webp',
  raspberry: 'Bonus_Berries.webp',
  mystery_pot: 'Fortune_Jars.webp',
  jingle_bell: 'Holly_Bells.webp',
  gift_box: 'Present_Box.webp',
  alt_red_gift_box: 'Red_Present.webp',
  leafy_papaya: 'Papaya.webp',
  magic_egg: 'Golden_Egg.webp',
  ornament: 'Spin_Tokens.webp',
  tiger_watermelon: 'Tiger_Melon.webp',
  coin: 'Foto_%281%29_copy.webp',
  ghost_train: 'Ghost_Trap.webp',

  // Режим «Кот в сапогах» (Bandito)
  pib_tomato: 'Tomato.webp',
  pib_balloon: 'Balloons_%28Fruit%29.webp',
  pib_magic_bean: 'Magic_Bean.webp',
  pib_locked_bean: 'Nmnmnmnmnmnmnmnmnmnmnn.webp',

  // Бомбы (5 шт.)
  bomb_classic: 'Bomb.webp',
  bomb_minus10: '-10_Bomb.webp',
  bomb_vs_red: 'Red_Bomb_Image.webp',
  bomb_vs_blue: 'Skynet.webp',
  bomb_pixel: 'Pixel_bomb.webp',

  // Кнопки меню и блокировки (исправлена привязка файлов!)
  btn_gutsu_crate: 'Gutsu%27s_Crate_%28Fruit%29.webp',
  shop_ninja_watermelon: 'Image.webp',
  btn_openfeint_apple: 'Bnnmnb.webp',
  btn_gamecenter_apple: 'Game_Center_Apple_1.9.5.webp',
  alt_apple_social: 'Ifufhuffhhj.webp',
  btn_versus_strawberry: 'Vfjdfjjdfjdfjffjfjfj.webp',
  btn_locked_pineapple: 'Cnmnxcvmnmvxcnv.webp',
  btn_star_pear: 'Jfvjdjfvv.webp',
  btn_halfbrick_lock: 'Hvdhvdhvdj.webp',
  btn_mystery_banana: 'Free_Powerup_Mystery_Box.webp',
  btn_locked_banana: 'Nmnmnmnmnmnmnmnmnmnmnn.webp',
  locked_dragonfruit: 'Coming_Soon_Dragonfruit.webp',

  // 18 фоновых декораций главного меню
  menu_lantern: 'Chinese_Lantern.webp',
  menu_heart_strawberry: 'Strawberry_Heart.webp',
  menu_chest: 'Treasure_Chest.webp',
  menu_clover: 'Clover_%28Fruit%29.webp',
  menu_planet: 'Saturn_Lime.webp',
  menu_soccer_ball: 'Soccer_Ball.webp',
  menu_golden_ball: 'Football_%28Football_Finale_Event%29.webp',
  menu_coconut_drink: 'Coconut_Drink.webp',
  menu_disco_ball: 'Disco_Ball_%28Disco_Event%29.webp',
  menu_jetpack: 'Jetpack_%28Fruit%29.webp',
  menu_party_popper: 'Party_Popper.webp',
  menu_storm_cloud: 'Thunderstorm_%28Fruit%29.webp',
  menu_eraser: 'Soap_%28Fruit%29.webp',
  menu_jelly_pineapple: 'Royalty_Pineapple.webp',
  menu_lotus: 'Diya_Lotus.webp',
  menu_gingerbread_house: 'Gingerbread_House.webp',
  menu_pie: 'Thanksgiving_Pie.webp',
  menu_mystery_cube: 'Magical_Fruits.webp'
};

const REGULAR_FRUITS = [
  { id: 'watermelon',   size: 112, juice: 'rgba(225, 45, 55, 0.78)' },
  { id: 'mango',        size: 88,  juice: 'rgba(255, 165, 20, 0.78)' },
  { id: 'pineapple',    size: 120, juice: 'rgba(250, 215, 40, 0.78)' },
  { id: 'coconut',      size: 86,  juice: 'rgba(245, 245, 245, 0.75)' },
  { id: 'strawberry',   size: 74,  juice: 'rgba(220, 30, 50, 0.78)' },
  { id: 'green_apple',  size: 84,  juice: 'rgba(170, 220, 50, 0.75)' },
  { id: 'red_apple',    size: 84,  juice: 'rgba(225, 55, 55, 0.72)' },
  { id: 'banana',       size: 102, juice: 'rgba(255, 225, 75, 0.75)' },
  { id: 'kiwi',         size: 78,  juice: 'rgba(130, 195, 35, 0.78)' },
  { id: 'lemon',        size: 82,  juice: 'rgba(255, 235, 40, 0.78)' },
  { id: 'lime',         size: 76,  juice: 'rgba(110, 210, 35, 0.78)' },
  { id: 'orange',       size: 85,  juice: 'rgba(247, 130, 10, 0.78)' },
  { id: 'plum',         size: 80,  juice: 'rgba(165, 30, 95, 0.78)' },
  { id: 'pear',         size: 94,  juice: 'rgba(225, 235, 75, 0.75)' },
  { id: 'passionfruit', size: 80,  juice: 'rgba(235, 165, 30, 0.78)' },
  { id: 'peach',        size: 84,  juice: 'rgba(255, 155, 85, 0.78)' }
];

const MENU_DECOR_IDS = [
  'menu_lantern', 'menu_heart_strawberry', 'menu_chest', 'menu_clover',
  'menu_planet', 'menu_soccer_ball', 'menu_golden_ball', 'menu_coconut_drink',
  'menu_disco_ball', 'menu_jetpack', 'menu_party_popper', 'menu_storm_cloud',
  'menu_eraser', 'menu_jelly_pineapple', 'menu_lotus', 'menu_gingerbread_house',
  'menu_pie', 'menu_mystery_cube'
];

// --- ЗАГРУЗЧИК ТЕКСТУР С АВТОМАТИЧЕСКОЙ ОЧИСТКОЙ НЕПРОЗРАЧНОГО ФОНА ---
const textures = {};

function removeSolidBackgroundIfNeeded(img, key) {
  if (key === 'bg' || key === 'splash') return img;

  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return img;

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);

    const imgData = octx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4
    ];
    for (const idx of corners) {
      if (data[idx + 3] < 240) return img;
    }

    const bgR = data[0];
    const bgG = data[1];
    const bgB = data[2];
    const tolerance = 38;

    for (let i = 0; i < data.length; i += 4) {
      const dr = Math.abs(data[i] - bgR);
      const dg = Math.abs(data[i + 1] - bgG);
      const db = Math.abs(data[i + 2] - bgB);
      if (dr <= tolerance && dg <= tolerance && db <= tolerance) {
        data[i + 3] = 0;
      }
    }

    octx.putImageData(imgData, 0, 0);
    return off;
  } catch (e) {
    return img;
  }
}

function loadWithFallback(key, rawName) {
  const img = new Image();
  // Имена на диске уже содержат %27, %28, %29, %2B, поэтому encodeURIComponent кодирует % в %25 для GitHub Pages
  img.src = ASSET_PATH + encodeURIComponent(rawName);
  img.onload = () => {
    const processed = removeSolidBackgroundIfNeeded(img, key);
    if (processed !== img) {
      processed.naturalWidth = processed.width;
      processed.naturalHeight = processed.height;
      processed.complete = true;
    }
    textures[key] = processed;
  };
  img.onerror = () => {
    // Фоллбек на прямое имя без повторного кодирования
    const img2 = new Image();
    img2.src = ASSET_PATH + rawName;
    img2.onload = () => {
      const processed = removeSolidBackgroundIfNeeded(img2, key);
      if (processed !== img2) {
        processed.naturalWidth = processed.width;
        processed.naturalHeight = processed.height;
        processed.complete = true;
      }
      textures[key] = processed;
    };
  };
}

Object.entries(ASSET_FILES).forEach(([key, filename]) => loadWithFallback(key, filename));
