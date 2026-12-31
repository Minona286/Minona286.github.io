// ================= PIXEL SPRITES (101% Reference Match) =================
const PAL = {
  '.': null,
  'G': '#189818', // Зелёный Луиджи
  'g': '#0c580c', // Тёмно-зелёный
  'S': '#fca044', // Кожа (персиковый 8-бит)
  'H': '#884400', // Волосы / ботинки
  'R': '#981818', // Тёмно-красная кепка MX / комбинезон
  'r': '#4c0c0c', // Тёмно-бордовый комбинезон MX
  'B': '#080808', // Чёрный контур / тело MX
  'W': '#fcfcfc', // Белое лицо / перчатки / зубы MX
  'Y': '#f8d820', // Пуговицы / флаг
  'K': '#383838', // Тёмно-серый
  'C': '#885828'  // Коричневый блок / Гумба
};

const SPRITES = {
  // 1. Луиджи: стойка (image_vdrmG_.png)
  luigi_idle: [
    '.....GGGGGG.....',
    '....GGGGGGGGG...',
    '....HHHSSBS.....',
    '...HSHSSSBS.....',
    '...HSHHSSSSB....',
    '...HHSSSSBBBB...',
    '.....SSSSSSS....',
    '....GGRGGG......',
    '...GGGRGGRGGG...',
    '..GGGGRRRRGGGG..',
    '..SSGGRYRYGGSS..',
    '..SSSRRRRRRSSS..',
    '..SSRRRRRRRRSS..',
    '....RRR..RRR....',
    '...HHH....HHH...',
    '..HHHH....HHHH..'
  ],

  // 2. Луиджи: бег кадр 1 (image_ftqv3j.png)
  luigi_run1: [
    '.....GGGGGG.....',
    '....GGGGGGGGG...',
    '....HHHSSBS.....',
    '...HSHSSSBS.....',
    '...HSHHSSSSB....',
    '...HHSSSSBBBB...',
    '.....SSSSSSS....',
    '.....GGRGGG.....',
    '...GGGGRRGGGG...',
    '..SSGGRYRRGGSS..',
    '..SSRRRRRRRRSS..',
    '....RRRRRRRR....',
    '...RRRR..RRRR...',
    '..HHH......HHH..',
    '.HHHH........HH.',
    '................'
  ],

  // 3. Луиджи: бег кадр 2 (image_RA9tU3.png)
  luigi_run2: [
    '.....GGGGGG.....',
    '....GGGGGGGGG...',
    '....HHHSSBS.....',
    '...HSHSSSBS.....',
    '...HSHHSSSSB....',
    '...HHSSSSBBBB...',
    '.....SSSSSSS....',
    '....GGGGRGG.....',
    '...GGGGGRRGG....',
    '...GGGGRYRRGS...',
    '...SSRRRRRRRS...',
    '....RRRRRRRR....',
    '....RRRR.HHH....',
    '...HHH...HHHH...',
    '...HHHH.........',
    '................'
  ],

  // 4. Луиджи: разворот / торможение (image_draKzI.png)
  luigi_skid: [
    '.....GGGGGG.....',
    '....GGGGGGGGG...',
    '....SBSSHHH.....',
    '....SBSSSHSH....',
    '...BSSSSHHSH....',
    '..BBBBSSSSHH....',
    '....SSSSSSS.....',
    '....GGGRRGGG....',
    '...GGGGRRGGGG...',
    '..SSGGRYRRGGSS..',
    '..SSRRRRRRRRSS..',
    '....RRRRRRRR....',
    '...RRRR..RRRR...',
    '..HHH......HHH..',
    '................',
    '................'
  ],

  // 5. Луиджи: прыжок (image_EdaXTG.png)
  luigi_jump: [
    '.....GGGGGG..SSS',
    '....GGGGGGGGGSSS',
    '....HHHSSBS..SSS',
    '...HSHSSSBS.GGG.',
    '...HSHHSSSSBGG..',
    '...HHSSSSBBBB...',
    '.....SSSSSSS....',
    '...GGGGRRGGG....',
    '..GGGGRYRRGG....',
    '.SSSRRRRRRRR....',
    '.SSRRRRRRRRRR...',
    '...RRRR..RRRRH..',
    '..HHH.....HHHH..',
    '.HHHH......HHH..',
    '................',
    '................'
  ],

  // 6. Луиджи: лазание / столб (image_iI8q-t.png)
  luigi_climb: [
    '....GGGGGGGG....',
    '...GGGGGGGGGG...',
    '...HHSSSSSSHH...',
    '..SSHSBSBSBSHSS.',
    '..SSSHSSSSSSHSS.',
    '....SSSSSSSS....',
    '...GGGGRRGGGG...',
    '..GGGGGRRGGGGG..',
    '..GGGGGRRGGGGG..',
    '...RRRRRRRRRR...',
    '...RRRRRRRRRR...',
    '..RRRR....RRRR..',
    '..HHH......HHH..',
    '.HHHH......HHHH.',
    '................',
    '................'
  ],

  // 7. MX: Idle с зажатым в левой руке Луиджи (верхний левый спрайт image_Qltne0.png)
  mx_idle_grab: [
    '..........RRRRRR..........',
    '.........RRRRRRRRR........',
    '........BBBBBBBBBBB.......',
    '.......WWBBBBBBBBBBB......',
    '......WWWWBBWBBBBBBBB.....',
    '.......WWBBBBWBBBBBBB.....',
    '........BBBBWWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '.........BBWWBBBBBBBB.....',
    '......BBBBBRRRRRRBBBBB....',
    '.....BBBBBBrrrrrrBBBBBB...',
    '....BBBBBBBrrrrrrBBBBBBB..',
    '....BBBBBBBrrrrrrrrBBBBBB.',
    '.GGGG.BBBBBrrrrrrrrBBBBBB.',
    'GGSSGGWBBBBrrrrrrrrBBBBBB.',
    'SSGGSSWWBBBrrrrrrrrBBWWWW.',
    '.GGGG.WWBBBrrrrrrrrBBWWWW.',
    '.......W.BBrrrrrrrrBB.WW..',
    '.........BBrrrrrrrrBB.....',
    '.........BBrrr..rrrBB.....',
    '........BBBBrr..rrBBBB....',
    '.......BBBBBB....BBBBBB...',
    '......BBBBBBB....BBBBBBB..'
  ],

  // 8. MX: Обычная стойка без Луиджи (у замка)
  mx_idle: [
    '..........RRRRRR..........',
    '.........RRRRRRRRR........',
    '........BBBBBBBBBBB.......',
    '.......WWBBBBBBBBBBB......',
    '......WWWWBBWBBBBBBBB.....',
    '.......WWBBBBWBBBBBBB.....',
    '........BBBBWWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '.........BBWWBBBBBBBB.....',
    '......BBBBBRRRRRRBBBBB....',
    '.....BBBBBBrrrrrrBBBBBB...',
    '....BBBBBBBrrrrrrBBBBBBB..',
    '....BBBBBBBrrrrrrrrBBBBBB.',
    '....BBBBBBBrrrrrrrrBBBBBB.',
    '....WWWWBBBrrrrrrrrBBWWWW.',
    '....WWWWBBBrrrrrrrrBBWWWW.',
    '.....WW.BBBrrrrrrrrBB.WW..',
    '........BBBrrrrrrrrBB.....',
    '........BBBrrr..rrrBB.....',
    '.......BBBBrr..rrBBBB.....',
    '......BBBBBB....BBBBBB....',
    '.....BBBBBBB....BBBBBBB...',
    '....BBBBBBBB....BBBBBBBB..'
  ],

  // 9. MX: Бег кадр 1 (нижний ряд image_Qltne0.png, 3-й слева)
  mx_run1: [
    '..........RRRRRR..........',
    '.........RRRRRRRRR........',
    '........BBBBBBBBBBB.......',
    '.......WWBBBBBBBBBBB......',
    '......WWWWBBWBBBBBBBB.....',
    '.......WWBBBBWBBBBBBB.....',
    '........BBBBWWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '.........BBWWBBBBBBBB.....',
    '......BBBBBRRRRRRBBBBB....',
    '.....BBBBBBrrrrrrBBBBBB...',
    '....BBBBBBBrrrrrrBBBBBBB..',
    '....BBBBBBBrrrrrrrrBBBBBB.',
    '.....WWWWBBrrrrrrrrBBBBBB.',
    '.....WWWWBBrrrrrrrrBBWWWW.',
    '......WW.BBrrrrrrrrBBWWWW.',
    '.........BBrrrrrrrrBB.WW..',
    '........BBBBrrrrrrrBB.....',
    '.......BBBBBBrr..rrBB.....',
    '......BBBBBBB...rrrBB.....',
    '.......BBBBB....BBBB......',
    '................BBBBBB....',
    '...............BBBBBBBB...'
  ],

  // 10. MX: Бег кадр 2 (нижний ряд image_Qltne0.png, 4-й слева, замах ногой)
  mx_run2: [
    '..........RRRRRR..........',
    '.........RRRRRRRRR........',
    '........BBBBBBBBBBB.......',
    '.......WWBBBBBBBBBBB......',
    '......WWWWBBWBBBBBBBB.....',
    '.......WWBBBBWBBBBBBB.....',
    '........BBBBWWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '.........BBWWBBBBBBBB.....',
    '......BBBBBRRRRRRBBBBB....',
    '.....BBBBBBrrrrrrBBBBBB...',
    '....BBBBBBBrrrrrrBBBBBBB..',
    '...WWWWBBBBrrrrrrrrBBBBBB.',
    '...WWWWBBBBrrrrrrrrBBBBBB.',
    '....WW.BBBBrrrrrrrrBBWWWW.',
    '.......BBBBrrrrrrrrBBWWWW.',
    '......BBBBBrrrrrrrrBB.WW..',
    '..BBBBBBBBBrrrrrrrrBB.....',
    '.BBBBBBBBBBrrrrrrrBB......',
    '.BBBBBB...BBBBrrrrBB......',
    '...........BBBBBBBB.......',
    '............BBBBBB........',
    '.......................... '
  ],

  // 11. MX: Бег кадр 3 (нижний ряд image_Qltne0.png, 5-й слева)
  mx_run3: [
    '..........RRRRRR..........',
    '.........RRRRRRRRR........',
    '........BBBBBBBBBBB.......',
    '.......WWBBBBBBBBBBB......',
    '......WWWWBBWBBBBBBBB.....',
    '.......WWBBBBWBBBBBBB.....',
    '........BBBBWWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '........BBWBBWBBBBBBB.....',
    '.........BBWWBBBBBBBB.....',
    '......BBBBBRRRRRRBBBBB....',
    '.....BBBBBBrrrrrrBBBBBB...',
    '....BBBBBBBrrrrrrBBBBBBB..',
    '...WWWWBBBBrrrrrrrrBBBBBB.',
    '...WWWWBBBBrrrrrrrrBBBBBB.',
    '....WW.BBBBrrrrrrrrBBWWWW.',
    '.......BBBBrrrrrrrrBBBBBB.',
    '.......BBBBrrrrrrrrBBBB...',
    '......BBBBBrrrrrrrrBBBBB..',
    '.....BBBBBBrr....rrBBBBBB.',
    '....BBBBBB........BBBBBBBB',
    '...BBBBBB..........BBBBBBB',
    '....................BBBB..',
    '..........................'
  ],

  // Маленький Марио (запертый MX в Акте III)
  mario_small: [
    '.....RRRRRR.....',
    '....RRRRRRRRR...',
    '....HHHSSBS.....',
    '...HSHSSSBS.....',
    '...HSHHSSSSB....',
    '...HHSSSSBBBB...',
    '.....SSSSSSS....',
    '....RRBRRR......',
    '...RRRBRRBRRR...',
    '..RRRRBBBBBRRRR.',
    '..SSRRBYBYBRRSS.',
    '..SSSBBBBBBBSSS.',
    '..SSBBBBBBBBBSS.',
    '....BBB..BBB....',
    '...HHH....HHH...',
    '..HHHH....HHHH..'
  ],

  // Гумба (для уровня 1-1 и телевизора)
  goomba: [
    '......CCCC......',
    '....CCCCCCCC....',
    '...CCCCCCCCCC...',
    '..CCCCCCCCCCCC..',
    '.CCCCBBCCBBCCCC.',
    '.CCCCBWCCWBCCCC.',
    '.CCCCBWCCWBCCCC.',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    '.CCCCCCCCCCCCCC.',
    '....SSSSSSSS....',
    '...SSSSSSSSSS...',
    '...SSSSSSSSSS...',
    '..BBBB....BBBB..',
    '.BBBBBB..BBBBBB.',
    '.BBBBBB..BBBBBB.'
  ],

  // Гриб 1-UP
  shroom_1up: [
    '.....GGGGGG.....',
    '...GGGGGGGGGG...',
    '..GGGGWWWWGGGG..',
    '.GGGGWWWWWWGGGG.',
    '.GGGGWWWWWWGGGG.',
    'GGGGGGWWWWGGGGGG',
    'GGGGGGGGGGGGGGGG',
    'WWGGGGGGGGGGGGWW',
    'WWWGGGGGGGGGGWWW',
    'WWWGGGGGGGGGGWWW',
    '.WWGGGGGGGGGGWW.',
    '....SSSSSSSS....',
    '...SSSBSSSBSS...',
    '...SSSBSSSBSS...',
    '....SSSSSSSS....',
    '.....SSSSSS.....'
  ],

  // Лукас в реальном мире (Акт II и III)
  lucas_irl: [
    '....HHHHHHHH....',
    '...HHHHHHHHHH...',
    '...HHSSSSSSHH...',
    '...HSSBSBSBSH...',
    '...HSSSSSSSSH...',
    '....SSSSSSSS....',
    '...GGGGGGGGGG...',
    '..GGGGGGGGGGGG..',
    '..SSGGGGGGGGSS..',
    '..SSGGGGGGGGSS..',
    '...BBBBBBBBBB...',
    '...BBBBBBBBBB...',
    '...BBBB..BBBB...',
    '...BBBB..BBBB...',
    '..KKKK....KKKK..',
    '.KKKKK....KKKKK.'
  ]
};

function drawSprite(ctx, name, x, y, scale = 1, flipX = false) {
  const data = SPRITES[name];
  if (!data) return;
  const h = data.length;
  const w = data[0].length;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flipX) {
    ctx.translate(w * scale, 0);
    ctx.scale(-1, 1);
  }
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const ch = data[r][c];
      const col = PAL[ch];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }
  }
  ctx.restore();
}
