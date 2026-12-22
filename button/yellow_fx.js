window.applyYellowFX = function(step, actor, actorTop, actorSide, eyeIris, propLayer, gameScreen) {
  // Сброс
  gameScreen.style.backgroundColor = '';
  gameScreen.style.backgroundImage = '';
  actorTop.style.backgroundImage = '';
  actorSide.style.backgroundImage = '';
  actor.style.transform = 'translate(0px, 0px)';
  const oldBgText = document.getElementById('yellowBgVoice');
  if (oldBgText) oldBgText.remove();

  // Если это не глава Жёлтой кнопки — выходим
  const isYellowStory = step.yScene || step.side || step.bgText || step.mustache || step.note || step.stickers;
  if (!isYellowStory) return false;

  const side = step.side || 'yellow';

  // ОБЩИЕ ЭЛЕМЕНТЫ ЛИЦА (УСЫ, ЗАПИСКА, НАКЛЕЙКИ)
  const mustacheHTML = step.mustache
    ? `<svg style="position:absolute;bottom:24px;left:50%;transform:translateX(-50%);width:64px;height:26px;pointer-events:none;z-index:4;" viewBox="0 0 64 26">
         <path d="M8 10 Q20 24 32 10 Q44 24 56 10" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
       </svg>`
    : '';

  let noteHTML = '';
  if (step.note === 'yellow') {
    noteHTML = `<div style="position:absolute;top:14px;left:50%;transform:translateX(-50%) rotate(-3deg);
      background:#fff59d;color:#333;font-size:10px;font-weight:800;padding:4px 8px;border-radius:4px;
      box-shadow:0 2px 6px rgba(0,0,0,0.3);text-align:center;line-height:1.15;z-index:5;white-space:nowrap;">
      Привет! Ты кто?<br>Я Жёлтая :)</div>`;
  } else if (step.note === 'black') {
    noteHTML = `<div style="position:absolute;top:14px;left:50%;transform:translateX(-50%) rotate(-3deg);
      background:#fff59d;color:#111;font-size:11px;font-weight:900;padding:4px 8px;border-radius:4px;
      box-shadow:0 2px 6px rgba(0,0,0,0.3);text-align:center;line-height:1.15;z-index:5;white-space:nowrap;">
      НИКТО.<br>НЕ ПИШИ</div>`;
  }

  const dripHTML = step.drip
    ? `<div style="position:absolute;top:-2px;left:50%;transform:translateX(-50%);width:110px;height:36px;
       background:#1c1c1c;border-radius:0 0 40px 40px;z-index:4;pointer-events:none;"></div>`
    : '';

  let stickersHTML = '';
  if (step.stickers) {
    const items = [
      { x: 24, y: 22, ch: '🌼' },
      { x: 132, y: 26, ch: '🌼' },
      { x: 58, y: 12, ch: '💗' },
      { x: 112, y: 14, ch: '💗' },
      { x: 16, y: 92, ch: '✨' },
      { x: 142, y: 95, ch: '🌼' }
    ];
    stickersHTML = items.map(it =>
      `<div class="y-sticker" onclick="this.remove()" style="position:absolute;left:${it.x}px;top:${it.y}px;
       font-size:26px;cursor:pointer;z-index:9;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.4));">${it.ch}</div>`
    ).join('');
  }

  // РЕЖИМ 1: ЖЁЛТАЯ КНОПКА-СОЛНЫШКО
  if (side === 'yellow') {
    actorTop.style.background = step.yScene === 'rays_warm' ? '#f59e0b' : '#ffd41f';
    actorSide.style.background = step.yScene === 'rays_warm' ? '#b45309' : '#c99e00';
    eyeIris.style.background = '#2b95ff';

    let raysHTML = `<div style="width:270px;height:270px;border-radius:50%;
      background:radial-gradient(circle, rgba(255,212,31,0.18) 0%, transparent 70%);position:relative;
      display:flex;align-items:center;justify-content:center;">`;

    if (step.yScene === 'rays_bundle') {
      raysHTML += `<div style="position:absolute;bottom:-18px;font-size:44px;color:#b59410;">🌾</div>`;
    } else {
      for (let i = 0; i < 12; i++) {
        const deg = i * 30;
        const messy = step.yScene === 'rays_messy' ? (i % 2 === 0 ? 12 : -14) : 0;
        raysHTML += `<div style="position:absolute;width:16px;height:30px;background:#b59410;
          border-radius:50% 50% 20% 20%;transform:rotate(${deg + messy}deg) translateY(-116px);
          transition:transform 0.25s ease;"></div>`;
      }
    }
    raysHTML += '</div>';

    // Волнистая жёлтая рамка по бокам, когда говорит Фон
    if (step.bgText) {
      gameScreen.style.boxShadow = 'inset 16px 0 0 #b59410, inset -16px 0 0 #b59410';
      const voice = document.createElement('div');
      voice.id = 'yellowBgVoice';
      voice.textContent = step.bgText;
      voice.style.cssText = 'position:absolute;top:calc(50% + 145px);left:50%;transform:translateX(-50%);color:#ffd41f;font-size:19px;font-weight:700;text-align:center;max-width:270px;z-index:25;';
      document.getElementById('arena').appendChild(voice);
    } else {
      gameScreen.style.boxShadow = 'none';
    }

    propLayer.innerHTML = raysHTML + stickersHTML;
    actorTop.insertAdjacentHTML('beforeend', mustacheHTML + noteHTML + dripHTML);
    return true;
  }
    gameScreen.style.boxShadow = 'none';

  // РЕЖИМ 2: ЧЁРНАЯ КНОПКА НА ЖЁЛТОМ ФОНЕ
  if (side === 'black') {
    gameScreen.style.backgroundColor = '#ffd41f';
    actorTop.style.background = '#1e2022';
    actorSide.style.background = '#0d0e0f';
    eyeIris.style.background = '#8b5cf6';

    let shadowRaysHTML = '';
    if (step.shadowRays) {
      shadowRaysHTML = '<div style="position:absolute;bottom:-22px;font-size:46px;color:#b59410;">🌾</div>';
      for (let i = 0; i < 9; i++) {
        const deg = -120 + i * 30;
        shadowRaysHTML += `<div style="position:absolute;width:16px;height:28px;background:#d4ac0d;
          border-radius:50% 50% 20% 20%;transform:rotate(${deg}deg) translateY(-112px);"></div>`;
      }
    }

    propLayer.innerHTML = shadowRaysHTML + stickersHTML;
    actorTop.insertAdjacentHTML('beforeend', mustacheHTML + noteHTML);
    return true;
  }

  // РЕЖИМ 3: СПЛОШНОЙ ЖЁЛТЫЙ ЭКРАН ("Всё жёлтое. Я везде")
  if (side === 'fullYellow') {
    gameScreen.style.backgroundColor = '#ffd41f';
    actorTop.style.background = 'transparent';
    actorSide.style.background = 'transparent';
    eyeIris.style.background = '#2b95ff';
    if (step.heatWave) {
      gameScreen.style.boxShadow = 'inset 14px 0 0 #f5b82e, inset -14px 0 0 #f5b82e';
    }
    propLayer.innerHTML = '';
    return true;
  }

  // РЕЖИМ 4: ПОЛОСАТАЯ КНОПКА, ПЧЁЛКА И КРАСНЫЙ ГЛАЗ ПОД КРЫШКОЙ
  if (side.startsWith('striped')) {
    gameScreen.style.backgroundImage = 'repeating-linear-gradient(45deg, #ffd41f, #ffd41f 14px, #1c1c1c 14px, #1c1c1c 28px)';
    propLayer.innerHTML = '<div style="position:fixed;inset:14px;background:#1c1c1c;z-index:1;"></div>';

    const stripes = 'repeating-linear-gradient(135deg, #ffd41f, #ffd41f 16px, #1c1c1c 16px, #1c1c1c 32px)';
    actorTop.style.backgroundImage = stripes;
    actorSide.style.backgroundImage = stripes;
    eyeIris.style.background = '#2b95ff';

    // Крылья и усики пчёлки ("А я думала, пчела")
    if (side === 'stripedBee') {
      propLayer.innerHTML += `
        <div style="position:absolute;width:72px;height:38px;background:#ffffff;border-radius:50%;
          transform:translate(-110px, -16px) rotate(-18deg);z-index:8;box-shadow:0 4px 10px rgba(0,0,0,0.3);"></div>
        <div style="position:absolute;width:72px;height:38px;background:#ffffff;border-radius:50%;
          transform:translate(110px, -16px) rotate(18deg);z-index:8;box-shadow:0 4px 10px rgba(0,0,0,0.3);"></div>
        <div style="position:absolute;width:6px;height:28px;background:#111;border-radius:4px;
          transform:translate(-24px, -98px) rotate(-25deg);z-index:8;"></div>
        <div style="position:absolute;width:6px;height:28px;background:#111;border-radius:4px;
          transform:translate(24px, -98px) rotate(25deg);z-index:8;"></div>`;
    }

    // Финал: полосатая крышка приподнимается, а снизу смотрит Красный глаз!
    if (side === 'stripedPeekRed') {
      actorTop.style.transform = 'translateY(-28px)';
      propLayer.innerHTML += `
        <div style="position:absolute;width:184px;height:184px;border-radius:50%;background:#111;
          transform:translateY(12px);z-index:11;display:flex;align-items:flex-end;justify-content:center;padding-bottom:26px;">
          <div style="width:76px;height:34px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;">
            <div style="width:24px;height:24px;border-radius:50%;background:#e61919;display:flex;align-items:center;justify-content:center;">
              <div style="width:10px;height:10px;border-radius:50%;background:#111;"></div>
            </div>
          </div>
        </div>`;
    }
    return true;
  }

  return false;
};
