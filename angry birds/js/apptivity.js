const ApptivityToy = (() => {
  const toy = document.getElementById('king-pig-toy');
  const banner = document.getElementById('mode-banner');
  const splash = document.getElementById('apptivity-splash');
  const splashTitle = document.getElementById('splash-title');
  const splashDesc = document.getElementById('splash-desc');

  const MODES = [
    {
      id: 'KING_PIG',
      name: 'King Pig Mode',
      desc: 'Свиньи из набора Mattel занимают место в рогатке, а вместо врагов появляются золотые яйца!'
    },
    {
      id: 'TOTAL_DESTRUCTION',
      name: 'Total Destruction',
      desc: 'Води фигуркой Короля Свиней по экрану, чтобы взрывать всё на своём пути!'
    },
    {
      id: 'BIRD_FRENZY',
      name: 'Bird Frenzy',
      desc: 'Безумие птиц! Рогатка мгновенно перезаряжается без ограничений.'
    },
    {
      id: 'MATERIAL_MIXUP',
      name: 'Material Mix-Up',
      desc: 'Король Свиней перемешивает материалы всех построек между стеклом, деревом и камнем!'
    }
  ];

  let isPointerDown = false;
  let startX = 0, startY = 0;
  let toyOffsetX = 0, toyOffsetY = 0;
  let specialTriggered = false;
  let activeMode = null;
  let splashTimer = null;

  const DRAG_THRESHOLD = 18;

  toy.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    isPointerDown = true;
    specialTriggered = false;
    startX = e.clientX;
    startY = e.clientY;

    const rect = toy.getBoundingClientRect();
    toyOffsetX = e.clientX - rect.left;
    toyOffsetY = e.clientY - rect.top;

    toy.classList.add('touching');
    toy.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;

    toy.style.left = (e.clientX - toyOffsetX) + 'px';
    toy.style.top = (e.clientY - toyOffsetY) + 'px';
    toy.style.right = 'auto';

    const dist = Math.hypot(e.clientX - startX, e.clientY - startY);

    if (dist >= DRAG_THRESHOLD && !specialTriggered) {
      specialTriggered = true;
      toy.classList.add('activated');
      triggerRandomApptivityMode();
    }

    if (specialTriggered && activeMode === 'TOTAL_DESTRUCTION') {
      GameEngine.explodeAt(e.clientX, e.clientY, 110);
    }
  });

  window.addEventListener('pointerup', () => {
    if (!isPointerDown) return;
    isPointerDown = false;
    toy.classList.remove('touching', 'activated');
    toy.style.left = 'auto';
    toy.style.right = '28px';
    toy.style.top = 'calc(50% - 48px)';
  });

  function triggerRandomApptivityMode() {
    const pool = MODES.filter(m => m.id !== activeMode);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    activeMode = chosen.id;

    SoundManager.play('pigOink', 0.9);
    splashTitle.innerText = chosen.name;
    splashDesc.innerText = chosen.desc;
    splash.classList.add('show');

    banner.innerText = '👑 ' + chosen.name;
    banner.style.display = 'block';

    GameEngine.applyApptivityMode(activeMode);

    clearTimeout(splashTimer);
    splashTimer = setTimeout(() => {
      splash.classList.remove('show');
    }, 2200);
  }

  return {
    getActiveMode: () => activeMode,
    clearMode: () => {
      activeMode = null;
      banner.style.display = 'none';
      splash.classList.remove('show');
    }
  };
})();
