const HatcheryModal = (() => {
  const modal = document.getElementById('hatchery-modal');
  const canvas = document.getElementById('egg-paint-canvas');
  const ctx = canvas.getContext('2d');
  const paletteEl = document.getElementById('hatch-palette');
  const resultEl = document.getElementById('hatch-result');
  const shelfEl = document.getElementById('hybrid-shelf');

  const COLORS = [
    { name: 'Black (Reporter)', hex: '#1b1b1b', hybrid: 'reporter', title: 'Reporter', ability: 'Мощный таран сверху' },
    { name: 'Yellow (Missy)', hex: '#ffd60a', hybrid: 'missy_goldcrest', title: 'Missy Goldcrest', ability: 'Исчезает с хлопком POOF!' },
    { name: 'Blue (Lady Grant)', hex: '#48cae4', hybrid: 'lady_grant', title: 'Lady Grant', ability: 'Тройной ледяной рывок' },
    { name: 'Orange (Headshot)', hex: '#fb8500', hybrid: 'headshot', title: 'Headshot', ability: 'Точный выстрел по цели' },
    { name: 'Red (Senor Redshark)', hex: '#d62828', hybrid: 'senor_redshark', title: 'Senor Redshark', ability: 'Взрывная ударная волна' }
  ];

  let currentColor = COLORS[0].hex;
  let painting = false;
  const hatchedBirds = [];

  COLORS.forEach((c, idx) => {
    const btn = document.createElement('div');
    btn.className = 'swatch' + (idx === 0 ? ' active' : '');
    btn.style.background = c.hex;
    btn.title = c.name;
    btn.onclick = () => {
      currentColor = c.hex;
      document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
    };
    paletteEl.appendChild(btn);
  });

  function drawBaseNestAndEgg() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Гнездо
    ctx.fillStyle = '#8d5524';
    ctx.beginPath();
    ctx.ellipse(130, 215, 95, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c3310';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Контур яйца
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(130, 130, 62, 82, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf0d5';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d4a373';
    ctx.stroke();
    ctx.restore();
  }

  function paintAt(x, y) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(130, 130, 60, 80, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = currentColor;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  canvas.addEventListener('pointerdown', (e) => {
    painting = true;
    const r = canvas.getBoundingClientRect();
    paintAt(e.clientX - r.left, e.clientY - r.top);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!painting) return;
    const r = canvas.getBoundingClientRect();
    paintAt(e.clientX - r.left, e.clientY - r.top);
  });
  window.addEventListener('pointerup', () => { painting = false; });

  function hatchEgg() {
    const imgData = ctx.getImageData(70, 50, 120, 160).data;
    const counts = { black: 0, yellow: 0, blue: 0, orange: 0, red: 0 };

    for (let i = 0; i < imgData.length; i += 4) {
      const r = imgData[i], g = imgData[i + 1], b = imgData[i + 2], a = imgData[i + 3];
      if (a < 100) continue;
      if (r < 60 && g < 60 && b < 60) counts.black++;
      else if (r > 220 && g > 190 && b < 60) counts.yellow++;
      else if (b > 180 && r < 120) counts.blue++;
      else if (r > 220 && g > 100 && g < 170) counts.orange++;
      else if (r > 180 && g < 70) counts.red++;
    }

    let bestKey = 'black';
    Object.keys(counts).forEach(k => { if (counts[k] > counts[bestKey]) bestKey = k; });
    const map = { black: COLORS[0], yellow: COLORS[1], blue: COLORS[2], orange: COLORS[3], red: COLORS[4] };
    const chosen = map[bestKey];

    SoundManager.play('goldenEgg', 0.8);
    resultEl.innerText = `🐣 Вылупился гибрид: ${chosen.title} (${chosen.ability})! Нажми на карточку ниже, чтобы зарядить в рогатку.`;

    const frames = SpriteLoader.data.hatchery[chosen.hybrid] || [];
    const spriteUrl = frames[0] || '';

    hatchedBirds.push({ ...chosen, spriteUrl });
    renderShelf();
  }

  function renderShelf() {
    shelfEl.innerHTML = '';
    hatchedBirds.forEach((b) => {
      const card = document.createElement('div');
      card.className = 'hybrid-card';
      card.innerHTML = `<img src="${b.spriteUrl}" alt="${b.title}"><div><b>${b.title}</b></div><div style="font-size:11px;color:#ffd166;">В рогатку ▶</div>`;
      card.onclick = () => {
        GameEngine.setCustomBird(b);
        close();
      };
      shelfEl.appendChild(card);
    });
  }

  function open() {
    drawBaseNestAndEgg();
    modal.classList.add('open');
  }
  function close() { modal.classList.remove('open'); }

  return { open, close, clearEgg: drawBaseNestAndEgg, hatchEgg };
})();
