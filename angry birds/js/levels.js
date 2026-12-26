const LevelsData = [
  {
    id: '1-1',
    name: '1-1 Poached Eggs (Классика)',
    birds: ['red', 'red', 'red'],
    blocks: [
      { type: 'woodPlank', x: 0, y: -60, w: 20, h: 120 },
      { type: 'woodPlank', x: 140, y: -60, w: 20, h: 120 },
      { type: 'woodPlank', x: 70, y: -130, w: 180, h: 20 },
      { type: 'glassSquare', x: 70, y: -165, w: 46, h: 46 },
      { type: 'pig_small', x: 70, y: -24, r: 22 }
    ]
  },
  {
    id: '2-1',
    name: '2-1 Mighty Hoax (Великое надувательство)',
    birds: ['chuck', 'bomb', 'matilda', 'hal'],
    blocks: [
      { type: 'stonePlank', x: -20, y: -70, w: 24, h: 140 },
      { type: 'stonePlank', x: 160, y: -70, w: 24, h: 140 },
      { type: 'woodPlank', x: 70, y: -150, w: 210, h: 22 },
      { type: 'tnt', x: 70, y: -30, w: 54, h: 54 },
      { type: 'pig_helmet', x: 20, y: -25, r: 24 },
      { type: 'pig_king', x: 120, y: -32, r: 32 }
    ]
  },
  {
    id: 'ge-5',
    name: '⭐ Golden Egg #5 (Вырезанный v1.2.1)',
    birds: ['blues', 'chuck', 'bomb', 'terence'],
    blocks: [
      { type: 'glassPlank', x: 0, y: -60, w: 20, h: 120 },
      { type: 'glassPlank', x: 120, y: -60, w: 20, h: 120 },
      { type: 'glassPlank', x: 240, y: -60, w: 20, h: 120 },
      { type: 'woodPlank', x: 60, y: -130, w: 150, h: 20 },
      { type: 'woodPlank', x: 180, y: -130, w: 150, h: 20 },
      { type: 'goldenEgg', x: 120, y: -165, w: 44, h: 56 },
      { type: 'pig_foreman', x: 60, y: -26, r: 26 },
      { type: 'pig_big', x: 180, y: -30, r: 30 }
    ]
  }
];

const LevelsModal = (() => {
  const modal = document.getElementById('levels-modal');
  const list = document.getElementById('levels-list');

  LevelsData.forEach((lvl, idx) => {
    const card = document.createElement('div');
    card.style.cssText = 'background:#2b3648; border:2px solid #ffb703; border-radius:12px; padding:12px; cursor:pointer;';
    card.innerHTML = `<b>${lvl.name}</b><div style="font-size:12px;color:#ffd166;margin-top:6px;">Птиц: ${lvl.birds.length}</div>`;
    card.onclick = () => {
      GameEngine.loadLevel(idx);
      close();
    };
    list.appendChild(card);
  });

  return {
    open: () => modal.classList.add('open'),
    close: () => modal.classList.remove('open')
  };
})();
