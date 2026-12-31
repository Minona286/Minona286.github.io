const ASSET_PATH = 'assets/textures/';

const ASSET_FILES = {
  // Сплеш и логотип
  splash: 'Screenshot_2015-02-04-21-16-16.webp',
  logo: 'FruitNinja.webp',

  // Фон
  bg: '226564.png',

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

  // Режим Кот в сапогах
  pib_tomato: 'Tomato.webp',
  pib_balloon: 'Balloons_%28Fruit%29.webp',
  pib_magic_bean: 'Magic_Bean.webp',
  pib_locked_bean: 'Hvdhvdhvdj.webp',

  // Бомбы
  bomb_classic: 'Bomb.webp',
  bomb_minus10: '-10_Bomb.webp',
  bomb_vs_red: 'Red_Bomb_Image.webp',
  bomb_vs_blue: 'Ifufhuffhhj.webp',
  bomb_pixel: 'Pixel_bomb.webp',

  // Кнопки главного меню и магазина
  locked_dragonfruit: 'Coming_Soon_Dragonfruit.webp',
  btn_locked_pineapple: 'Royalty_Pineapple.webp',
  btn_mystery_banana: 'Free_Powerup_Mystery_Box.webp',
  btn_locked_banana: 'Jfvjdjfvv.webp',
  btn_versus_strawberry: 'Bnnmnb.webp',
  btn_star_pear: 'Cnmnxcvmnmvxcnv.webp',
  btn_openfeint_apple: 'Nmnmnmnmnmnmnmnmnmnmnn.webp',
  btn_gamecenter_apple: 'Game_Center_Apple_1.9.5.webp',
  alt_apple_social: 'Image.webp',
  shop_ninja_watermelon: 'Magical_Fruits.webp',
  btn_halfbrick_lock: 'Vfjdfjjdfjdfjffjfjfj.webp',
  btn_gutsu_crate: 'Gutsu%27s_Crate_%28Fruit%29.webp',

  // 18 фоновых декораций меню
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
  menu_jelly_pineapple: 'Skynet.webp',
  menu_lotus: 'Diya_Lotus.webp',
  menu_gingerbread_house: 'Gingerbread_House.webp',
  menu_pie: 'Thanksgiving_Pie.webp',
  menu_mystery_cube: 'Mystery_Box.webp'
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
  'menu_lantern', 'menu_heart_strawberry', 'menu_chest',
  'menu_clover', 'menu_planet', 'menu_soccer_ball',
  'menu_golden_ball', 'menu_coconut_drink', 'menu_disco_ball',
  'menu_jetpack', 'menu_party_popper', 'menu_storm_cloud',
  'menu_eraser', 'menu_jelly_pineapple', 'menu_lotus',
  'menu_gingerbread_house', 'menu_pie', 'menu_mystery_cube'
];

const textures = {};

function loadAllAssets() {
  Object.entries(ASSET_FILES).forEach(([key, filename]) => {
    const img = new Image();
    img.src = ASSET_PATH + filename;
    img.onload = () => { textures[key] = img; };
    img.onerror = () => {
      if (key === 'menu_mystery_cube') {
        const fallback = new Image();
        fallback.src = ASSET_PATH + 'Free_Powerup_Mystery_Box.webp';
        fallback.onload = () => { textures[key] = fallback; };
      }
    };
  });
}

loadAllAssets();
