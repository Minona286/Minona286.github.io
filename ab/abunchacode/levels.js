(function () {
  // Конфигурация паков (эпизодов) для экрана выбора глав
  const EPISODES_PC = [
    { id: 'poached_eggs', title: '1. Poached Eggs', sprite: 'ep_pc_1', unlocked: true },
    { id: 'mighty_hoax', title: '2. Mighty Hoax', sprite: 'ep_pc_2', unlocked: true },
    { id: 'danger_above', title: '3. Danger Above', sprite: 'ep_pc_3', unlocked: true },
    { id: 'big_setup', title: '4. The Big Setup', sprite: 'ep_pc_4', unlocked: true },
    { id: 'ham_em_high', title: "5. Ham 'Em High", sprite: 'ep_pc_5', unlocked: true },
    { id: 'mine_and_dine', title: '6. Mine and Dine', sprite: 'ep_pc_6', unlocked: true }
  ];

  // Мобильная версия с фиолетовой карточкой 3. Danger Above (Early Version)
  const EPISODES_MOBILE = [
    { id: 'poached_eggs', title: '1. Poached Eggs', sprite: 'ep_mob_1', unlocked: true },
    { id: 'mighty_hoax', title: '2. Mighty Hoax', sprite: 'ep_mob_2', unlocked: true },
    { id: 'danger_above', title: '3. Danger Above', sprite: 'ep_mob_3_purple', unlocked: true },
    { id: 'big_setup', title: '4. The Big Setup', sprite: 'ep_mob_4', unlocked: true },
    { id: 'ham_em_high', title: "5. Ham 'Em High", sprite: 'ep_mob_5', unlocked: true },
    { id: 'mine_and_dine', title: '6. Mine and Dine', sprite: 'ep_mob_6', unlocked: true },
    { id: 'birdday_party', title: '7. Birdday Party', sprite: 'ep_mob_7', unlocked: true },
    { id: 'golden_eggs', title: 'Golden Eggs', sprite: 'ep_mob_eggs', unlocked: true }
  ];

  // Все уровни (координаты относительно уровня земли groundY = 0)
  const LEVELS = {
    poached_eggs: [
      {
        id: '1-0',
        name: 'Tutorial',
        isTutorial: true,
        theme: 'pe',
        birds: ['red', 'red', 'red'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 760, y: -90, w: 18, h: 180 },
          { type: 'wood', shape: 'plank', x: 880, y: -90, w: 18, h: 180 },
          { type: 'wood', shape: 'plank', x: 820, y: -190, w: 160, h: 18 }
        ],
        pigs: [
          { type: 'cardboard_large', x: 820, y: -36, r: 36, hp: 35 },
          { type: 'cardboard_med', x: 960, y: -28, r: 28, hp: 25 },
          { type: 'cardboard_small', x: 1030, y: -20, r: 20, hp: 15 }
        ]
      },
      {
        id: '1-1',
        name: '1-1',
        theme: 'pe',
        birds: ['red', 'red', 'red'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 760, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 860, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 810, y: -150, w: 130, h: 18 },
          { type: 'ice', shape: 'plank', x: 775, y: -205, w: 16, h: 90 },
          { type: 'ice', shape: 'plank', x: 845, y: -205, w: 16, h: 90 },
          { type: 'wood', shape: 'plank', x: 810, y: -260, w: 100, h: 16 }
        ],
        pigs: [{ type: 'small', x: 810, y: -22, r: 22, hp: 40 }]
      },
      {
        id: '1-2',
        name: '1-2',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red', 'red'],
        blocks: [
          { type: 'soil', shape: 'box', x: 780, y: -22, w: 220, h: 44 },
          { type: 'soil', shape: 'plank', x: 950, y: -65, w: 150, h: 36, angle: -0.65 },
          { type: 'wood', shape: 'plank', x: 710, y: -68, w: 14, h: 48 },
          { type: 'wood', shape: 'plank', x: 775, y: -68, w: 14, h: 48 },
          { type: 'wood', shape: 'plank', x: 840, y: -68, w: 14, h: 48 }
        ],
        pigs: [
          { type: 'small', x: 710, y: -110, r: 18, hp: 35 },
          { type: 'small', x: 775, y: -110, r: 18, hp: 35 },
          { type: 'small', x: 840, y: -110, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-3',
        name: '1-3',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red'],
        blocks: [
          { type: 'soil', shape: 'box', x: 740, y: -25, w: 110, h: 50 },
          { type: 'wood', shape: 'plank', x: 880, y: -45, w: 16, h: 90 },
          { type: 'wood', shape: 'plank', x: 880, y: -100, w: 70, h: 14 }
        ],
        pigs: [
          { type: 'small', x: 740, y: -68, r: 18, hp: 35 },
          { type: 'small', x: 880, y: -125, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-4',
        name: '1-4',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red'],
        blocks: [
          { type: 'soil', shape: 'box', x: 830, y: -18, w: 190, h: 36 },
          { type: 'stone', shape: 'plank', x: 760, y: -80, w: 18, h: 88 },
          { type: 'stone', shape: 'plank', x: 900, y: -80, w: 18, h: 88 },
          { type: 'ice', shape: 'plank', x: 830, y: -135, w: 170, h: 16 }
        ],
        pigs: [{ type: 'med', x: 830, y: -60, r: 24, hp: 50 }]
      },
      {
        id: '1-5',
        name: '1-5',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red'],
        blocks: [
          { type: 'stone', shape: 'plank', x: 770, y: -55, w: 18, h: 110 },
          { type: 'stone', shape: 'plank', x: 870, y: -55, w: 18, h: 110 },
          { type: 'wood', shape: 'plank', x: 820, y: -120, w: 130, h: 16 },
          { type: 'ice', shape: 'plank', x: 785, y: -175, w: 16, h: 90 },
          { type: 'ice', shape: 'plank', x: 855, y: -175, w: 16, h: 90 },
          { type: 'ice', shape: 'plank', x: 820, y: -230, w: 100, h: 16 },
          { type: 'soil', shape: 'box', x: 970, y: -25, w: 100, h: 50 }
        ],
        pigs: [
          { type: 'med', x: 820, y: -24, r: 24, hp: 50 },
          { type: 'small', x: 820, y: -146, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-6',
        name: '1-6',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red'],
        blocks: [
          { type: 'ice', shape: 'plank', x: 710, y: -55, w: 16, h: 110 },
          { type: 'ice', shape: 'plank', x: 790, y: -55, w: 16, h: 110 },
          { type: 'wood', shape: 'plank', x: 750, y: -118, w: 105, h: 16 },
          { type: 'soil', shape: 'box', x: 870, y: -65, w: 110, h: 130 },
          { type: 'ice', shape: 'plank', x: 835, y: -175, w: 16, h: 85 },
          { type: 'ice', shape: 'plank', x: 905, y: -175, w: 16, h: 85 },
          { type: 'wood', shape: 'plank', x: 870, y: -225, w: 95, h: 16 }
        ],
        pigs: [
          { type: 'small', x: 750, y: -20, r: 20, hp: 40 },
          { type: 'small', x: 870, y: -150, r: 20, hp: 40 }
        ]
      },
      {
        id: '1-7',
        name: '1-7',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red'],
        blocks: [
          { type: 'soil', shape: 'box', x: 830, y: -32, w: 170, h: 64 },
          { type: 'ice', shape: 'plank', x: 765, y: -115, w: 18, h: 100 },
          { type: 'ice', shape: 'plank', x: 895, y: -115, w: 18, h: 100 },
          { type: 'wood', shape: 'plank', x: 830, y: -175, w: 160, h: 16 },
          { type: 'ice', shape: 'box', x: 830, y: -215, w: 60, h: 60 }
        ],
        pigs: [
          { type: 'med', x: 830, y: -88, r: 24, hp: 55 },
          { type: 'small', x: 830, y: -262, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-8',
        name: '1-8',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red', 'red'],
        blocks: [
          { type: 'soil', shape: 'box', x: 745, y: -75, w: 70, h: 150 },
          { type: 'soil', shape: 'box', x: 915, y: -75, w: 70, h: 150 },
          { type: 'soil', shape: 'box', x: 830, y: -145, w: 220, h: 55 },
          { type: 'stone', shape: 'boulder', x: 830, y: -202, w: 58, h: 58 },
          { type: 'wood', shape: 'box', x: 830, y: -22, w: 44, h: 44 }
        ],
        pigs: [
          { type: 'small', x: 745, y: -168, r: 18, hp: 40 },
          { type: 'small', x: 915, y: -168, r: 18, hp: 40 },
          { type: 'med', x: 985, y: -24, r: 24, hp: 55 }
        ]
      },
      {
        id: '1-9',
        name: '1-9',
        theme: 'pe',
        birds: ['red', 'red', 'red', 'red', 'red'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 730, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 810, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 770, y: -140, w: 105, h: 16 },
          { type: 'ice', shape: 'box', x: 770, y: -175, w: 50, h: 50 },
          { type: 'wood', shape: 'plank', x: 870, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 950, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 910, y: -140, w: 105, h: 16 },
          { type: 'ice', shape: 'box', x: 910, y: -175, w: 50, h: 50 }
        ],
        pigs: [
          { type: 'small', x: 770, y: -20, r: 20, hp: 40 },
          { type: 'med', x: 840, y: -24, r: 24, hp: 55 },
          { type: 'small', x: 910, y: -20, r: 20, hp: 40 }
        ]
      },
      {
        id: '1-10',
        name: '1-10',
        theme: 'pe',
        birds: ['blue', 'blue', 'blue', 'blue', 'blue'],
        blocks: [
          { type: 'soil', shape: 'box', x: 840, y: -32, w: 260, h: 64 },
          { type: 'ice', shape: 'plank', x: 750, y: -115, w: 16, h: 100 },
          { type: 'ice', shape: 'plank', x: 815, y: -115, w: 16, h: 100 },
          { type: 'ice', shape: 'plank', x: 782, y: -175, w: 90, h: 16 },
          { type: 'stone', shape: 'plank', x: 885, y: -125, w: 18, h: 120 },
          { type: 'stone', shape: 'plank', x: 955, y: -125, w: 18, h: 120 },
          { type: 'stone', shape: 'plank', x: 920, y: -195, w: 95, h: 16 }
        ],
        pigs: [
          { type: 'small', x: 782, y: -82, r: 18, hp: 35 },
          { type: 'med', x: 920, y: -88, r: 24, hp: 55 }
        ]
      },
      {
        id: '1-11',
        name: '1-11',
        theme: 'pe',
        birds: ['red', 'blue', 'blue', 'blue'],
        blocks: [
          { type: 'soil', shape: 'box', x: 760, y: -22, w: 220, h: 44 },
          { type: 'wood', shape: 'plank', x: 690, y: -95, w: 18, h: 100 },
          { type: 'wood', shape: 'plank', x: 770, y: -95, w: 18, h: 100 },
          { type: 'ice', shape: 'plank', x: 730, y: -155, w: 105, h: 16 },
          { type: 'ice', shape: 'plank', x: 700, y: -205, w: 16, h: 80 },
                    { type: 'ice', shape: 'plank', x: 760, y: -205, w: 16, h: 80 },
          { type: 'wood', shape: 'plank', x: 730, y: -255, w: 85, h: 16 },
          { type: 'ice', shape: 'plank', x: 905, y: -55, w: 16, h: 110 },
          { type: 'ice', shape: 'plank', x: 985, y: -55, w: 16, h: 110 },
          { type: 'wood', shape: 'plank', x: 945, y: -118, w: 105, h: 16 }
        ],
        pigs: [
          { type: 'small', x: 730, y: -62, r: 18, hp: 35 },
          { type: 'small', x: 730, y: -282, r: 18, hp: 35 },
          { type: 'small', x: 825, y: -62, r: 18, hp: 35 },
          { type: 'med', x: 945, y: -24, r: 24, hp: 55 }
        ]
      },
            {
        id: '1-12',
        name: '1-12',
        theme: 'pe',
        birds: ['blue', 'blue', 'blue', 'blue'],
        blocks: [
          { type: 'soil', shape: 'box', x: 830, y: -18, w: 180, h: 36 },
          { type: 'ice', shape: 'plank', x: 765, y: -80, w: 16, h: 88 },
          { type: 'ice', shape: 'plank', x: 895, y: -80, w: 16, h: 88 },
          { type: 'ice', shape: 'plank', x: 830, y: -132, w: 155, h: 16 },
          { type: 'ice', shape: 'plank', x: 790, y: -180, w: 16, h: 80 },
          { type: 'ice', shape: 'plank', x: 870, y: -180, w: 16, h: 80 },
          { type: 'ice', shape: 'plank', x: 830, y: -228, w: 105, h: 16 }
        ],
        pigs: [
          { type: 'med', x: 830, y: -60, r: 24, hp: 50 },
          { type: 'small', x: 830, y: -158, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-13',
        name: '1-13',
        theme: 'pe',
        birds: ['blue', 'blue', 'blue', 'blue'],
        blocks: [
          { type: 'soil', shape: 'box', x: 830, y: -25, w: 230, h: 50 },
          { type: 'stone', shape: 'box', x: 775, y: -75, w: 50, h: 50 },
          { type: 'stone', shape: 'box', x: 885, y: -75, w: 50, h: 50 },
          { type: 'wood', shape: 'plank', x: 830, y: -108, w: 180, h: 16 },
          { type: 'ice', shape: 'plank', x: 785, y: -156, w: 16, h: 80 },
          { type: 'ice', shape: 'plank', x: 875, y: -156, w: 16, h: 80 },
          { type: 'ice', shape: 'plank', x: 830, y: -204, w: 115, h: 16 }
        ],
        pigs: [
          { type: 'small', x: 830, y: -68, r: 18, hp: 35 },
          { type: 'med', x: 830, y: -140, r: 24, hp: 55 },
          { type: 'small', x: 830, y: -230, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-14',
        name: '1-14',
        theme: 'pe',
        birds: ['blue', 'blue', 'blue', 'blue'],
        blocks: [
          { type: 'soil', shape: 'box', x: 700, y: -22, w: 90, h: 44 },
          { type: 'soil', shape: 'box', x: 960, y: -22, w: 90, h: 44 },
          { type: 'ice', shape: 'plank', x: 830, y: -165, w: 110, h: 16 },
          { type: 'stone', shape: 'plank', x: 790, y: -215, w: 18, h: 84 },
          { type: 'stone', shape: 'plank', x: 870, y: -215, w: 18, h: 84 },
          { type: 'stone', shape: 'boulder', x: 830, y: -280, w: 54, h: 54 }
        ],
        pigs: [
          { type: 'small', x: 780, y: -18, r: 18, hp: 35 },
          { type: 'small', x: 830, y: -18, r: 18, hp: 35 },
          { type: 'small', x: 880, y: -18, r: 18, hp: 35 },
          { type: 'med', x: 830, y: -198, r: 24, hp: 55 }
        ]
      },
      {
        id: '1-15',
        name: '1-15',
        theme: 'pe',
        birds: ['blue', 'blue', 'blue', 'blue'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 700, y: -55, w: 16, h: 110 },
          { type: 'wood', shape: 'plank', x: 760, y: -55, w: 16, h: 110 },
          { type: 'wood', shape: 'plank', x: 730, y: -118, w: 80, h: 16 },
          { type: 'ice', shape: 'plank', x: 825, y: -65, w: 16, h: 130 },
          { type: 'ice', shape: 'plank', x: 895, y: -65, w: 16, h: 130 },
          { type: 'ice', shape: 'plank', x: 860, y: -138, w: 95, h: 16 },
          { type: 'soil', shape: 'box', x: 990, y: -22, w: 110, h: 44 },
          { type: 'wood', shape: 'plank', x: 960, y: -95, w: 16, h: 100 },
          { type: 'wood', shape: 'plank', x: 1020, y: -95, w: 16, h: 100 },
          { type: 'stone', shape: 'plank', x: 990, y: -153, w: 80, h: 16 }
        ],
        pigs: [
          { type: 'small', x: 730, y: -20, r: 18, hp: 35 },
          { type: 'med', x: 860, y: -24, r: 24, hp: 55 },
          { type: 'small', x: 860, y: -164, r: 18, hp: 35 },
          { type: 'small', x: 990, y: -62, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-16',
        name: '1-16',
        theme: 'pe',
        birds: ['chuck', 'chuck', 'chuck', 'chuck'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 760, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 850, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 940, y: -65, w: 18, h: 130 },
          { type: 'wood', shape: 'plank', x: 850, y: -138, w: 210, h: 18 },
          { type: 'wood', shape: 'box', x: 780, y: -172, w: 48, h: 48 },
          { type: 'wood', shape: 'box', x: 850, y: -172, w: 48, h: 48 },
          { type: 'wood', shape: 'box', x: 920, y: -172, w: 48, h: 48 }
        ],
        pigs: [
          { type: 'med', x: 805, y: -24, r: 24, hp: 55 },
          { type: 'med', x: 895, y: -24, r: 24, hp: 55 },
          { type: 'small', x: 815, y: -165, r: 18, hp: 35 },
          { type: 'small', x: 885, y: -165, r: 18, hp: 35 }
        ]
      },
            {
        id: '1-17',
        name: '1-17',
        theme: 'pe',
        birds: ['chuck', 'chuck', 'chuck', 'chuck'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 750, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 830, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 910, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 830, y: -148, w: 190, h: 18 },
          { type: 'wood', shape: 'plank', x: 775, y: -210, w: 16, h: 105 },
          { type: 'wood', shape: 'plank', x: 885, y: -210, w: 16, h: 105 },
          { type: 'wood', shape: 'plank', x: 830, y: -270, w: 140, h: 16 },
          { type: 'wood', shape: 'box', x: 790, y: -302, w: 46, h: 46 },
          { type: 'wood', shape: 'box', x: 870, y: -302, w: 46, h: 46 }
        ],
        pigs: [
          { type: 'med', x: 790, y: -24, r: 24, hp: 55 },
          { type: 'med', x: 870, y: -24, r: 24, hp: 55 },
          { type: 'small', x: 830, y: -175, r: 18, hp: 35 },
          { type: 'small', x: 830, y: -296, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-18',
        name: '1-18',
        theme: 'pe',
        birds: ['chuck', 'chuck', 'chuck', 'chuck'],
        blocks: [
          { type: 'soil', shape: 'box', x: 950, y: -135, w: 80, h: 270 },
          { type: 'soil', shape: 'box', x: 875, y: -90, w: 70, h: 180 },
          { type: 'soil', shape: 'box', x: 805, y: -45, w: 70, h: 90 },
          { type: 'wood', shape: 'plank', x: 740, y: -45, w: 16, h: 90 },
          { type: 'wood', shape: 'plank', x: 805, y: -135, w: 16, h: 90 },
          { type: 'wood', shape: 'plank', x: 875, y: -225, w: 16, h: 90 }
        ],
        pigs: [
          { type: 'small', x: 700, y: -18, r: 18, hp: 35 },
          { type: 'small', x: 770, y: -108, r: 18, hp: 35 },
          { type: 'small', x: 840, y: -198, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-19',
        name: '1-19',
        theme: 'pe',
        birds: ['chuck', 'chuck', 'chuck', 'chuck'],
        blocks: [
          { type: 'soil', shape: 'box', x: 850, y: -22, w: 260, h: 44 },
          { type: 'wood', shape: 'plank', x: 760, y: -90, w: 18, h: 92 },
          { type: 'wood', shape: 'plank', x: 850, y: -90, w: 18, h: 92 },
          { type: 'wood', shape: 'plank', x: 940, y: -90, w: 18, h: 92 },
          { type: 'ice', shape: 'plank', x: 850, y: -145, w: 220, h: 16 },
          { type: 'ice', shape: 'plank', x: 785, y: -178, w: 120, h: 14, angle: -0.5 },
          { type: 'ice', shape: 'plank', x: 915, y: -178, w: 120, h: 14, angle: 0.5 }
        ],
        pigs: [
          { type: 'med', x: 805, y: -68, r: 24, hp: 55 },
          { type: 'med', x: 895, y: -68, r: 24, hp: 55 },
          { type: 'small', x: 850, y: -170, r: 18, hp: 35 }
        ]
      },
      {
        id: '1-20',
        name: '1-20',
        theme: 'pe',
        birds: ['chuck', 'chuck', 'chuck', 'chuck', 'chuck'],
        blocks: [
          { type: 'wood', shape: 'box', x: 740, y: -32, w: 64, h: 64 },
          { type: 'wood', shape: 'box', x: 920, y: -32, w: 64, h: 64 },
          { type: 'wood', shape: 'plank', x: 830, y: -72, w: 250, h: 18 },
          { type: 'wood', shape: 'plank', x: 780, y: -125, w: 18, h: 88 },
          { type: 'wood', shape: 'plank', x: 880, y: -125, w: 18, h: 88 },
          { type: 'wood', shape: 'plank', x: 830, y: -178, w: 130, h: 16 },
          { type: 'stone', shape: 'boulder', x: 830, y: -214, w: 54, h: 54 }
        ],
        pigs: [
          { type: 'small', x: 830, y: -20, r: 20, hp: 40 },
          { type: 'med', x: 830, y: -105, r: 24, hp: 55 }
        ]
      },
      {
        id: '1-21',
        name: '1-21',
        theme: 'pe',
        birds: ['red', 'blue', 'chuck', 'chuck', 'red'],
        blocks: [
          { type: 'soil', shape: 'box', x: 850, y: -22, w: 320, h: 44 },
          { type: 'wood', shape: 'plank', x: 730, y: -95, w: 18, h: 102 },
          { type: 'wood', shape: 'plank', x: 850, y: -95, w: 18, h: 102 },
          { type: 'wood', shape: 'plank', x: 970, y: -95, w: 18, h: 102 },
          { type: 'wood', shape: 'plank', x: 850, y: -155, w: 270, h: 18 },
          { type: 'ice', shape: 'plank', x: 760, y: -215, w: 16, h: 102 },
          { type: 'ice', shape: 'plank', x: 850, y: -215, w: 16, h: 102 },
          { type: 'ice', shape: 'plank', x: 940, y: -215, w: 16, h: 102 },
          { type: 'ice', shape: 'plank', x: 850, y: -275, w: 210, h: 16 },
          { type: 'wood', shape: 'box', x: 850, y: -310, w: 52, h: 52 }
        ],
        pigs: [
          { type: 'med', x: 790, y: -68, r: 24, hp: 55 },
          { type: 'med', x: 910, y: -68, r: 24, hp: 55 },
          { type: 'helmet', x: 850, y: -190, r: 28, hp: 100 },
          { type: 'king', x: 850, y: -368, r: 34, hp: 160 }
        ]
      }
    ],

    // 5 специальных яиц Intel Ultrabook Adventure (разблокируются строго по очереди)
    intel: [
      {
        id: 'intel-1',
        name: 'Intel Egg 1',
        theme: 'pe',
        birds: ['chuck', 'chuck', 'chuck'],
        blocks: [
          { type: 'stone', shape: 'plank', x: 760, y: -60, w: 18, h: 120 },
          { type: 'wood', shape: 'plank', x: 860, y: -60, w: 18, h: 120 },
          { type: 'wood', shape: 'plank', x: 810, y: -130, w: 130, h: 16 },
          { type: 'ice', shape: 'plank', x: 770, y: -185, w: 16, h: 95 },
          { type: 'ice', shape: 'plank', x: 850, y: -185, w: 16, h: 95 },
          { type: 'wood', shape: 'plank', x: 810, y: -240, w: 110, h: 16 }
        ],
        pigs: [
          { type: 'small', x: 795, y: -20, r: 20, hp: 35 },
          { type: 'med', x: 810, y: -162, r: 26, hp: 55 },
          { type: 'helmet', x: 810, y: -272, r: 28, hp: 100 }
        ]
      },
      {
        id: 'intel-2',
        name: 'Intel Egg 2',
        theme: 'forest',
        birds: ['bomb', 'bomb', 'bomb', 'matilda'],
        blocks: [
          { type: 'stone', shape: 'plank', x: 740, y: -70, w: 20, h: 140 },
          { type: 'stone', shape: 'plank', x: 840, y: -70, w: 20, h: 140 },
          { type: 'wood', shape: 'plank', x: 790, y: -150, w: 130, h: 18 },
          { type: 'stone', shape: 'box', x: 930, y: -35, w: 70, h: 70 },
          { type: 'wood', shape: 'plank', x: 930, y: -115, w: 18, h: 90 }
        ],
        pigs: [
          { type: 'med', x: 790, y: -26, r: 26, hp: 55 },
          { type: 'mustache', x: 930, y: -185, r: 30, hp: 115 },
          { type: 'small', x: 790, y: -178, r: 20, hp: 35 }
        ]
      },
      {
        id: 'intel-3',
        name: 'Intel Egg 3',
        theme: 'night',
        birds: ['blue', 'blue', 'chuck', 'chuck', 'red'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 700, y: -60, w: 18, h: 120 },
          { type: 'wood', shape: 'plank', x: 790, y: -60, w: 18, h: 120 },
          { type: 'ice', shape: 'plank', x: 745, y: -130, w: 115, h: 16 },
          { type: 'tnt', shape: 'box', x: 845, y: -22, w: 44, h: 44 },
          { type: 'wood', shape: 'plank', x: 900, y: -60, w: 18, h: 120 },
          { type: 'wood', shape: 'plank', x: 990, y: -60, w: 18, h: 120 },
          { type: 'ice', shape: 'plank', x: 945, y: -130, w: 115, h: 16 }
        ],
        pigs: [
          { type: 'med', x: 745, y: -162, r: 26, hp: 55 },
          { type: 'med', x: 945, y: -162, r: 26, hp: 55 },
          { type: 'small', x: 745, y: -22, r: 20, hp: 35 },
          { type: 'small', x: 945, y: -22, r: 20, hp: 35 }
        ]
      },
      {
        id: 'intel-4',
        name: 'Intel Egg 4',
        theme: 'desert',
        birds: ['red', 'red', 'hal'],
        blocks: [
          { type: 'stone', shape: 'box', x: 760, y: -28, w: 56, h: 56 },
          { type: 'wood', shape: 'plank', x: 820, y: -65, w: 160, h: 16 },
          { type: 'stone', shape: 'plank', x: 940, y: -70, w: 20, h: 140 },
          { type: 'stone', shape: 'plank', x: 1020, y: -70, w: 20, h: 140 },
          { type: 'wood', shape: 'plank', x: 980, y: -150, w: 110, h: 16 }
        ],
        pigs: [
          { type: 'med', x: 840, y: -98, r: 25, hp: 55 },
          { type: 'mustache', x: 980, y: -185, r: 30, hp: 115 }
        ]
      },
      {
        id: 'intel-5',
        name: 'Intel Egg 5',
        theme: 'cave',
        birds: ['red', 'red', 'chuck', 'chuck'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 750, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 850, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 800, y: -150, w: 130, h: 16 },
          { type: 'tnt', shape: 'box', x: 920, y: -180, w: 44, h: 44 },
          { type: 'stone', shape: 'plank', x: 920, y: -148, w: 100, h: 16 },
          { type: 'stone', shape: 'plank', x: 960, y: -70, w: 20, h: 140 }
        ],
        pigs: [
          { type: 'helmet', x: 800, y: -182, r: 28, hp: 100 },
          { type: 'helmet', x: 920, y: -225, r: 28, hp: 100 },
          { type: 'king', x: 800, y: -36, r: 36, hp: 180 }
        ]
      }
    ],

    // Бонусные золотые яйца (обычные + Rio Egg)
    golden_eggs: [
      {
        id: 'ge-1',
        name: 'Golden Egg #1',
        theme: 'pe',
        birds: ['red', 'chuck', 'bomb'],
        blocks: [
          { type: 'wood', shape: 'plank', x: 780, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 880, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 830, y: -150, w: 130, h: 16 }
        ],
        pigs: [{ type: 'king', x: 830, y: -36, r: 36, hp: 150 }]
      },
      {
        id: 'ge-rio',
        name: 'Rio Golden Egg',
        isRioEgg: true,
        theme: 'forest',
        birds: ['hal', 'blue', 'chuck', 'bomb'],
        blocks: [
          { type: 'ice', shape: 'plank', x: 750, y: -70, w: 18, h: 140 },
          { type: 'ice', shape: 'plank', x: 870, y: -70, w: 18, h: 140 },
          { type: 'wood', shape: 'plank', x: 810, y: -150, w: 150, h: 16 },
          { type: 'tnt', shape: 'box', x: 810, y: -22, w: 44, h: 44 }
        ],
        pigs: [
          { type: 'mustache', x: 810, y: -185, r: 30, hp: 110 },
          { type: 'helmet', x: 940, y: -28, r: 28, hp: 100 }
        ]
      }
    ]
  };

  window.ABLevels = {
    EPISODES_PC,
    EPISODES_MOBILE,
    LEVELS
  };
})();
