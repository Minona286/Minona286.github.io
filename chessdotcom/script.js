/* =========================================
   1. 8-БИТНЫЙ ЗВУКОВОЙ ДВИЖОК (WEB AUDIO API)
   ========================================= */
let audioCtx = null;
let bgmInterval = null;
let isMuted = false;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function toggleMute() {
  isMuted = !isMuted;
  const btn = document.getElementById('mute-btn');
  if (btn) btn.innerText = isMuted ? '🔇' : '🔊';
  document.querySelectorAll('.sound-icon').forEach(el => {
    el.innerText = isMuted ? '🔇' : '🔊';
  });
}

function playTone(freq, type, duration, vol = 0.12, slideTo = null) {
  if (!audioCtx || isMuted) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + duration);
  }
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Звук лазеров Леви
function sfxLaser() {
  initAudio();
  playTone(920, 'sawtooth', 0.35, 0.18, 110);
  setTimeout(() => playTone(760, 'square', 0.3, 0.15, 85), 60);
}

// Мяуканье Миттенса
function sfxMeow() {
  initAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
  osc.frequency.exponentialRampToValueAtTime(410, now + 0.42);
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.45);
}

// Удар по боссу / победа в мини-игре
function sfxHit() {
  initAudio();
  playTone(320, 'square', 0.1, 0.15, 620);
  setTimeout(() => playTone(520, 'square', 0.15, 0.15, 840), 90);
}

// Ошибка / урон от лазера
function sfxHurt() {
  initAudio();
  playTone(210, 'sawtooth', 0.3, 0.2, 60);
}

// 8-битная музыка битвы с боссом
function startBossMusic() {
  initAudio();
  stopBossMusic();
  const melody = [
    146.83, 146.83, 293.66, 220.00, 207.65, 196.00, 174.61, 146.83,
    174.61, 196.00, 130.81, 130.81, 261.63, 220.00, 207.65, 196.00
  ];
  let step = 0;
  bgmInterval = setInterval(() => {
    if (!audioCtx || isMuted) return;
    const note = melody[step % melody.length];
    playTone(note, 'square', 0.16, 0.05);
    if (step % 4 === 0) {
      playTone(note / 2, 'triangle', 0.2, 0.08);
    }
    step++;
  }, 190);
}

function stopBossMusic() {
  if (bgmInterval) {
    clearInterval(bgmInterval);
    bgmInterval = null;
  }
}

// Добавляем надпись "ВЫБЕРИ МИТТЕНСА" в самый низ главной страницы
window.addEventListener('DOMContentLoaded', () => {
  const feed = document.getElementById('home-feed');
  if (feed) {
    const hint = document.createElement('div');
    hint.className = 'footer-mittens-hint';
    hint.innerText = 'ВЫБЕРИ МИТТЕНСА';
    feed.appendChild(hint);
  }
});
  /* =========================================
   2. НАВИГАЦИЯ, ПРОФИЛЬ И ВЫБОР ТРЕНЕРА
   ========================================= */
const avatarPool = ['🐱', '🐶', '🦊', '🐼', '🦁', '🐸', '🐯', '🐨', '♟️', '👑'];
let currentAvatarIdx = 0;
let playerName = 'Player2026';

const coachesData = [
  { id: 'david', name: 'David', icon: '🧔🏻‍♂️', quote: "Let's learn the fundamentals of chess together!" },
  { id: 'sloane', name: 'Sloane', icon: '👩🏻‍🦰', quote: "Ready to sharpen your tactics and win more games?" },
  { id: 'magnus', name: 'Magnus', icon: '🧑🏼‍🦱', quote: "I don't really calculate, I just feel the best move." },
  { id: 'levy', name: 'Levy', icon: 'EVIL', quote: "..." },
  { id: 'calvin', name: 'Calvin', icon: '🧔🏾‍♂️', quote: "Keep it simple and control the center!" },
  { id: 'anna', name: 'Anna', icon: '👱🏼‍♀️', quote: "Chess is fun! Let's find some brilliant moves!" },
  { id: 'ruben', name: 'Ruben', icon: '🧔🏽', quote: "Patience and strategy always pay off." },
  { id: 'judit', name: 'Judit', icon: '👩🏻', quote: "Attack the king without fear!" },
  { id: 'drwolf', name: 'Dr. Wolf', icon: '🧔🏼‍♂️', quote: "Hello! I'm here to guide you move by move." },
  { id: 'mittens', name: 'Mittens', icon: '🐱', quote: "Greetings. It would appear our destinies are intertwined." },
  { id: 'hikaru', name: 'Hikaru', icon: '🧔🏻', quote: "Takes, takes, takes, check, and we're completely winning." },
  { id: 'canty', name: 'Canty', icon: '👨🏾', quote: "Let's get this work on the board today!" }
];

let selectedCoachId = 'mittens';

function closePrivacy() {
  initAudio();
  playTone(500, 'triangle', 0.08);
  document.getElementById('privacy-modal').classList.add('hidden');
}

function openSignUp() {
  initAudio();
  playTone(520, 'square', 0.08);
  document.getElementById('signup-modal').classList.remove('hidden');
}

function closeSignUp() {
  document.getElementById('signup-modal').classList.add('hidden');
}

function openEditProfile() {
  initAudio();
  playTone(580, 'square', 0.08);
  const regName = document.getElementById('reg-username').value.trim();
  if (regName) {
    playerName = regName;
    document.getElementById('prof-username').value = playerName;
  }
  document.getElementById('signup-modal').classList.add('hidden');
  document.getElementById('edit-profile-modal').classList.remove('hidden');
}

function backToSignUp() {
  document.getElementById('edit-profile-modal').classList.add('hidden');
  document.getElementById('signup-modal').classList.remove('hidden');
}

function cycleAvatar() {
  initAudio();
  playTone(660, 'triangle', 0.07);
  currentAvatarIdx = (currentAvatarIdx + 1) % avatarPool.length;
  document.getElementById('profile-avatar-btn').innerText = avatarPool[currentAvatarIdx];
}

function proceedToCoach() {
  initAudio();
  const profName = document.getElementById('prof-username').value.trim();
  if (profName) playerName = profName;
  document.getElementById('edit-profile-modal').classList.add('hidden');
  renderCoachGrid();
  document.getElementById('coach-modal').classList.remove('hidden');
}

function backToEditProfile() {
  document.getElementById('coach-modal').classList.add('hidden');
  document.getElementById('edit-profile-modal').classList.remove('hidden');
}

function renderCoachGrid() {
  const grid = document.getElementById('coach-grid');
  grid.innerHTML = '';

  const currentObj = coachesData.find(c => c.id === selectedCoachId) || coachesData[9];
  const previewBox = document.getElementById('coach-preview-icon');
  const speechBox = document.getElementById('coach-speech-text');

  if (currentObj.icon === 'EVIL') {
    previewBox.className = 'selected-coach-big evil-levy-pic';
    previewBox.innerHTML = `<div class="evil-levy-hair"></div><div class="evil-levy-eyes"><span></span><span></span></div><div class="evil-levy-smile"></div>`;
  } else {
    previewBox.className = 'selected-coach-big';
    previewBox.innerText = currentObj.icon;
  }
  speechBox.innerText = currentObj.quote;

  coachesData.forEach(c => {
    const item = document.createElement('div');
    item.className = 'coach-item' + (c.id === selectedCoachId ? ' selected' : '');
    item.onclick = () => {
      selectedCoachId = c.id;
      if (c.id === 'mittens') sfxMeow();
      else if (c.id === 'levy') sfxLaser();
      else playTone(440, 'triangle', 0.07);
      renderCoachGrid();
    };

    let picHTML = '';
    if (c.icon === 'EVIL') {
      picHTML = `
        <div class="coach-pic evil-levy-pic">
          <div class="evil-levy-hair"></div>
          <div class="evil-levy-eyes"><span></span><span></span></div>
          <div class="evil-levy-smile"></div>
        </div>`;
    } else {
      picHTML = `<div class="coach-pic">${c.icon}</div>`;
    }

    item.innerHTML = `${picHTML}<div class="coach-item-name">${c.name}</div>`;
    grid.appendChild(item);
  });
}

function confirmCoachChoice() {
  const cutscene = document.getElementById('laser-cutscene');
  const title = document.getElementById('cutscene-title');
  const desc = document.getElementById('cutscene-desc');
  const btn = document.getElementById('cutscene-btn');
  const beams = document.getElementById('laser-beams');

  sfxLaser();
  beams.style.display = 'block';
  cutscene.classList.remove('hidden');

  if (selectedCoachId === 'mittens') {
    title.style.color = '#81b64c';
    title.innerText = '🛡️ LASER IMMUNITY!';
    desc.innerHTML = 'Леви выстрелил лазерами из глаз, но <b>Mittens</b> поглотил весь урон!<br><br><i>«Мяу. Теперь твоя очередь страдать, Леви.»</i>';
    btn.innerText = 'Начать битву (15 раундов)';
    btn.style.background = '#81b64c';
    btn.onclick = () => {
      cutscene.classList.add('hidden');
      document.getElementById('coach-modal').classList.add('hidden');
      sfxMeow();
      startBattle();
    };
  } else {
    const chosen = coachesData.find(c => c.id === selectedCoachId);
    title.style.color = '#ff4444';
    title.innerText = 'LEVY CHILL TF OUT 😭';
    desc.innerHTML = `Злой Леви испепелил тренера <b>${chosen.name}</b> лазерами за 1.5 секунды!<br><br>Нужен кто-то с иммунитетом к лазерам...`;
    btn.innerText = 'Выбрать другого тренера';
    btn.style.background = '#d93838';
    btn.onclick = () => {
      cutscene.classList.add('hidden');
    };
  }
  }
                             /* =========================================
   3. ДВИЖОК БОЯ И ПЕРВЫЕ 5 МИНИ-ИГР
   ========================================= */
let bossHP = 1500;
let playerLives = 3;
let currentRound = 0;
let roundTimer = null;
let timeLeft = 0;
let roundActive = false;

const bossQuotes = [
  '«HE SACRIFICED... ТВОЮ НАДЕЖДУ!»',
  '«Даже мой кот играет лучше, стой... ЭТО И ЕСТЬ МИТТЕНС?!»',
  '«Я заряжаю ультра-лазер на 3000 ELO!»',
  '«Мои глаза горят ярче, чем твоя позиция!»',
  '«Никто не уйдёт с Chess.com живым!»'
];

function startBattle() {
  bossHP = 1500;
  playerLives = 3;
  currentRound = 0;
  document.getElementById('hud-username').innerText = playerName;
  const hudAv = document.getElementById('hud-avatar');
  if (hudAv) hudAv.innerText = avatarPool[currentAvatarIdx];
  updateBattleHUD();
  document.getElementById('battle-screen').classList.remove('hidden');
  startBossMusic();
  nextRound();
}

function updateBattleHUD() {
  document.getElementById('boss-elo').innerText = `${Math.max(0, bossHP)} ELO`;
  document.getElementById('boss-hp-fill').style.width = `${(Math.max(0, bossHP) / 1500) * 100}%`;
  document.getElementById('hud-lives').innerText = '❤️'.repeat(Math.max(0, playerLives)) || '💔';
}

function startRoundTimer(seconds, onTimeout) {
  clearInterval(roundTimer);
  timeLeft = seconds;
  roundActive = true;
  document.getElementById('mg-timer-badge').innerText = timeLeft.toFixed(1) + 's';
  roundTimer = setInterval(() => {
    if (!roundActive) return;
    timeLeft -= 0.1;
    if (timeLeft <= 0) {
      timeLeft = 0;
      document.getElementById('mg-timer-badge').innerText = '0.0s';
      clearInterval(roundTimer);
      roundActive = false;
      onTimeout();
    } else {
      document.getElementById('mg-timer-badge').innerText = timeLeft.toFixed(1) + 's';
    }
  }, 100);
}

function winRound(msg = 'Отличный ход!') {
  if (!roundActive) return;
  roundActive = false;
  clearInterval(roundTimer);
  sfxHit();
  bossHP -= 100;
  document.getElementById('boss-speech').innerText = `💥 ${msg} (-100 ELO Леви)`;
  updateBattleHUD();

  if (bossHP <= 0 || currentRound >= 14) {
    setTimeout(victoryScreen, 700);
  } else {
    currentRound++;
    setTimeout(nextRound, 900);
  }
}

function failRound(msg = 'Леви попал лазером!') {
  if (!roundActive) return;
  roundActive = false;
  clearInterval(roundTimer);
  sfxHurt();
  sfxLaser();
  playerLives--;
  document.getElementById('boss-speech').innerText = `⚡ ${msg}`;
  updateBattleHUD();

  if (playerLives <= 0) {
    setTimeout(gameOverScreen, 700);
  } else {
    currentRound++;
    setTimeout(nextRound, 900);
  }
}

function victoryScreen() {
  stopBossMusic();
  sfxMeow();
  const cutscene = document.getElementById('laser-cutscene');
  document.getElementById('laser-beams').style.display = 'none';
  document.getElementById('cutscene-title').style.color = '#81b64c';
  document.getElementById('cutscene-title').innerText = '🏆 ПОБЕДА! LEVY ПОВЕРЖЕН!';
  document.getElementById('cutscene-desc').innerHTML = `Миттенс снизил рейтинг Злого Леви до <b>0 ELO</b>.<br>Chess.com снова спасён!`;
  const btn = document.getElementById('cutscene-btn');
  btn.innerText = 'В главное меню';
  btn.style.background = '#81b64c';
  btn.onclick = () => {
    cutscene.classList.add('hidden');
    document.getElementById('battle-screen').classList.add('hidden');
  };
  cutscene.classList.remove('hidden');
}

function gameOverScreen() {
  stopBossMusic();
  const cutscene = document.getElementById('laser-cutscene');
  document.getElementById('laser-beams').style.display = 'block';
  document.getElementById('cutscene-title').style.color = '#ff4444';
  document.getElementById('cutscene-title').innerText = '💀 ВЫ ПРОИГРАЛИ ЛЕВИ';
  document.getElementById('cutscene-desc').innerHTML = `Лазеры Леви пробили защиту! Попробуй ещё раз.`;
  const btn = document.getElementById('cutscene-btn');
  btn.innerText = 'Реванш!';
  btn.style.background = '#d93838';
  btn.onclick = () => {
    cutscene.classList.add('hidden');
    startBattle();
  };
  cutscene.classList.remove('hidden');
}

const minigames = [
  // 1. Покемон-шахматы
  function mg1(box) {
    document.getElementById('mg-round-label').innerText = 'Round 1/15 • Покемон-шахматы';
    box.innerHTML = `
      <div style="font-size:38px;">🐱⚡👹</div>
      <p style="font-size:13px;">Дикий Злой Леви использует <b>Лазерный Взгляд</b>! Выбери приём Миттенса:</p>
      <div class="mg-grid-2">
        <button class="mg-option-btn" onclick="failRound('Обычная пешка сгорела!')">♟️ Ход пешкой</button>
        <button class="mg-option-btn" onclick="winRound('Суперэффективно! Жертва ЛАДЬИ!')">🏰 Жертва ЛАДЬИ</button>
        <button class="mg-option-btn" onclick="failRound('Конь заблокирован!')">🐴 Прыжок конём</button>
        <button class="mg-option-btn" onclick="failRound('Сдаваться нельзя!')">🏳️ Сдаться</button>
      </div>`;
    startRoundTimer(7, () => failRound('Слишком долго думал над ходом!'));
  },

  // 2. Нарисуй ножницы
  function mg2(box) {
    document.getElementById('mg-round-label').innerText = 'Round 2/15 • Нарисуй НОЖНИЦЫ';
    box.innerHTML = `
      <p style="font-size:12px; margin:0 0 6px;">Нарисуй ножницы лучше, чем Леви!</p>
      <canvas id="scissors-canvas" width="230" height="160" style="background:#fff; border-radius:8px; touch-action:none;"></canvas>
      <button class="big-green-btn" style="margin-top:8px; padding:10px;" id="art-done-btn">Готово! Оценить</button>`;
    const canvas = document.getElementById('scissors-canvas');
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    let drawing = false, strokes = 0;
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    };
    canvas.onmousedown = canvas.ontouchstart = e => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    canvas.onmousemove = canvas.ontouchmove = e => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); strokes++; };
    window.onmouseup = window.ontouchend = () => { drawing = false; };
    document.getElementById('art-done-btn').onclick = () => strokes > 20 ? winRound('Миттенс поставил 10/10 твоим ножницам!') : failRound('Холст почти пустой!');
    startRoundTimer(9, () => strokes > 20 ? winRound('Ножницы засчитаны!') : failRound('Не успел нарисовать!'));
  },

  // 3. Перекричи Леви (THE ROOK)
  function mg3(box) {
    document.getElementById('mg-round-label').innerText = 'Round 3/15 • Перекричи Леви!';
    let taps = 0;
    box.innerHTML = `
      <p style="font-size:13px;">Тапни 15 раз, чтобы прокричать <b>THE ROOOK!</b></p>
      <div id="rook-counter" style="font-size:26px; font-weight:900; margin:8px 0;">0 / 15</div>
      <button class="big-green-btn" id="rook-tap-btn" style="padding:18px;">🏰 THE ROOOK!</button>`;
    document.getElementById('rook-tap-btn').onclick = () => {
      taps++;
      playTone(260 + taps * 35, 'square', 0.06);
      document.getElementById('rook-counter').innerText = `${taps} / 15`;
      if (taps >= 15) winRound('Твой крик оглушил Леви!');
    };
    startRoundTimer(6, () => failRound('Леви перекричал тебя!'));
  },

  // 4. Камень, Ножницы, Доска
  function mg4(box) {
    document.getElementById('mg-round-label').innerText = 'Round 4/15 • Камень, Ножницы, Ладья';
    box.innerHTML = `
      <p style="font-size:13px;">Леви показывает <b>БУМАГУ (Доску)</b>! Чем побить?</p>
      <div style="display:flex; gap:8px; width:100%; margin-top:10px;">
        <button class="mg-option-btn" style="flex:1; font-size:24px;" onclick="failRound('Бумага накрыла камень!')">🪨<br><small>Камень</small></button>
        <button class="mg-option-btn" style="flex:1; font-size:24px;" onclick="winRound('Ножницы разрезали доску!')">✂️<br><small>Ножницы</small></button>
        <button class="mg-option-btn" style="flex:1; font-size:24px;" onclick="failRound('Ничья в пользу босса!')">📄<br><small>Доска</small></button>
      </div>`;
    startRoundTimer(5, () => failRound('Не успел выбрать знак!'));
  },

  // 5. Отрази лазер щитом
  function mg5(box) {
    document.getElementById('mg-round-label').innerText = 'Round 5/15 • Отрази лазер щитом!';
    box.innerHTML = `
      <p style="font-size:13px;">Нажми <b>ОТРАЗИТЬ</b> в зелёной зоне!</p>
      <div style="width:100%; height:26px; background:#111; border-radius:8px; position:relative; overflow:hidden; margin:12px 0;">
        <div style="position:absolute; left:62%; width:28%; height:100%; background:#81b64c;"></div>
        <div id="shield-bar" style="position:absolute; left:0%; width:8px; height:100%; background:#fff;"></div>
      </div>
      <button class="big-green-btn" id="shield-hit-btn">🛡️ ОТРАЗИТЬ!</button>`;
    let p = 0, d = 2.5;
    const loop = setInterval(() => {
      if (!roundActive) { clearInterval(loop); return; }
      p += d;
      if (p >= 95 || p <= 0) d *= -1;
      const el = document.getElementById('shield-bar');
      if (el) el.style.left = p + '%';
    }, 20);
    document.getElementById('shield-hit-btn').onclick = () => {
      clearInterval(loop);
      if (p >= 60 && p <= 92) winRound('Лазер отскочил прямо в Леви!');
      else failRound('Мимо тайминга!');
    };
    startRoundTimer(6, () => { clearInterval(loop); failRound('Не успел поднять щит!'); });
  },

    // 6. Потуши пожар на доске
  function mg6(box) {
    document.getElementById('mg-round-label').innerText = 'Round 6/15 • Потуши пожар!';
    box.innerHTML = `<p style="font-size:12px; margin:0;">Леви поджёг доску лазерами! Закликай все 6 огоньков!</p><div id="fire-box" style="width:100%; height:170px; position:relative;"></div>`;
    const zone = document.getElementById('fire-box');
    let fires = 6;
    for (let i = 0; i < 6; i++) {
      const f = document.createElement('div');
      f.innerText = '🔥';
      f.style.cssText = `position:absolute; font-size:32px; cursor:pointer; left:${10 + (i % 3) * 32}%; top:${15 + Math.floor(i / 3) * 45}%;`;
      f.onclick = () => {
        playTone(620, 'triangle', 0.08);
        f.remove();
        fires--;
        if (fires === 0) winRound('Все огоньки потушены!');
      };
      zone.appendChild(f);
    }
    startRoundTimer(5.5, () => failRound('Доска сгорела!'));
  },

  // 7. Найди Миттенса
  function mg7(box) {
    document.getElementById('mg-round-label').innerText = 'Round 7/15 • Найди Миттенса!';
    const ans = Math.floor(Math.random() * 3);
    box.innerHTML = `
      <p style="font-size:13px;">В какой коробке спрятался Миттенс?</p>
      <div style="display:flex; gap:10px; margin-top:10px;">
        ${[0, 1, 2].map(i => `<button class="mg-option-btn" style="font-size:34px; padding:18px;" onclick="${i === ans ? "winRound('Мяу! Ты нашёл котика!')" : "failRound('Там была бомба Леви! 💥')"}">📦</button>`).join('')}
      </div>
      <div style="font-size:11px; color:#888; margin-top:8px;">Подсказка радара: коробка №${ans + 1}</div>`;
    startRoundTimer(5, () => failRound('Не успел выбрать коробку!'));
  },

  // 8. Покорми Миттенса
  function mg8(box) {
    document.getElementById('mg-round-label').innerText = 'Round 8/15 • Покорми Миттенса!';
    box.innerHTML = `<p style="font-size:12px;">Нажми только на <b>3 РЫБКИ 🐟</b>! Не трогай бомбы 💣!</p><div id="fish-grid" class="mg-grid-2" style="grid-template-columns:repeat(3,1fr);"></div>`;
    const pool = ['🐟', '💣', '♟️', '🐟', '💣', '🐟'].sort(() => Math.random() - 0.5);
    let left = 3;
    const grid = document.getElementById('fish-grid');
    pool.forEach(item => {
      const b = document.createElement('button');
      b.className = 'mg-option-btn';
      b.style.fontSize = '26px';
      b.innerText = item;
      b.onclick = () => {
        if (item === '🐟') {
          sfxMeow();
          b.innerText = '😋';
          b.disabled = true;
          left--;
          if (left === 0) winRound('Миттенс сыт и полон сил!');
        } else {
          failRound('Ты нажал на ловушку Леви!');
        }
      };
      grid.appendChild(b);
    });
    startRoundTimer(6, () => failRound('Миттенс остался голодным!'));
  },

  // 9. Код анти-лазера
  function mg9(box) {
    document.getElementById('mg-round-label').innerText = 'Round 9/15 • Введи код щита!';
    box.innerHTML = `<p style="font-size:13px;">Нажми цифры по порядку: <b>1 ➔ 2 ➔ 3 ➔ 4</b></p><div id="code-grid" class="mg-grid-2" style="width:80%;"></div>`;
    let need = 1;
    [3, 1, 4, 2].forEach(n => {
      const b = document.createElement('button');
      b.className = 'mg-option-btn';
      b.style.fontSize = '22px';
      b.innerText = n;
      b.onclick = () => {
        if (n === need) {
          playTone(300 + n * 100, 'square', 0.08);
          b.style.background = '#81b64c';
          b.disabled = true;
          need++;
          if (need > 4) winRound('Код щита активирован!');
        } else {
          failRound('Неверный порядок цифр!');
        }
      };
      document.getElementById('code-grid').appendChild(b);
    });
    startRoundTimer(5.5, () => failRound('Не успел ввести код!'));
  },

  // 10. Увернись от лучей
  function mg10(box) {
    document.getElementById('mg-round-label').innerText = 'Round 10/15 • Увернись от лучей!';
    box.innerHTML = `
      <p style="font-size:12px; margin:0 0 6px;">Уводи Миттенса из красной зоны!</p>
      <div style="width:100%; height:105px; background:#141311; border-radius:8px; position:relative; overflow:hidden;">
        <div id="red-beam-zone" style="position:absolute; top:0; bottom:0; width:33.3%; background:rgba(255,30,30,0.55); left:33.3%;"></div>
        <div id="cat-dodge" style="position:absolute; bottom:10px; font-size:32px; left:10%; transition:left 0.1s;">🐱</div>
      </div>
      <div style="display:flex; gap:8px; width:100%; margin-top:8px;">
        <button class="mg-option-btn" style="flex:1;" id="btn-l">⬅️ Влево</button>
        <button class="mg-option-btn" style="flex:1;" id="btn-r">Вправо ➡️</button>
      </div>`;
    let lane = 0, danger = 1;
    const catX = ['10%', '43%', '76%'], zoneX = ['0%', '33.3%', '66.6%'];
    const upd = () => { const c = document.getElementById('cat-dodge'); if (c) c.style.left = catX[lane]; };
    document.getElementById('btn-l').onclick = () => { if (lane > 0) { lane--; upd(); } };
    document.getElementById('btn-r').onclick = () => { if (lane < 2) { lane++; upd(); } };
    const timer = setInterval(() => {
      if (!roundActive) { clearInterval(timer); return; }
      danger = (danger + 1) % 3;
      const z = document.getElementById('red-beam-zone');
      if (z) z.style.left = zoneX[danger];
      if (lane === danger) { clearInterval(timer); failRound('Попал под луч Леви!'); }
    }, 1100);
    startRoundTimer(5, () => { clearInterval(timer); winRound('Миттенс увернулся от всех лучей!'); });
  },

    // 11. Погладь Миттенса
  function mg11(box) {
    document.getElementById('mg-round-label').innerText = 'Round 11/15 • Погладь Миттенса!';
    let pets = 0;
    box.innerHTML = `
      <p style="font-size:13px;">Тапай по коту 12 раз, чтобы зарядить <b>Мега-Мурчание</b>!</p>
      <div id="pet-cat-btn" style="font-size:64px; cursor:pointer; margin:6px 0;">🐱</div>
      <div id="pet-count" style="font-weight:bold;">Заряд: 0 / 12</div>`;
    document.getElementById('pet-cat-btn').onclick = () => {
      pets++;
      playTone(400 + pets * 40, 'triangle', 0.06);
      document.getElementById('pet-count').innerText = `Заряд: ${pets} / 12`;
      if (pets >= 12) { sfxMeow(); winRound('Мега-мурчание оглушило Леви!'); }
    };
    startRoundTimer(5, () => failRound('Не хватило заряда мурчания!'));
  },

  // 12. Викторина от Босса
  function mg12(box) {
    document.getElementById('mg-round-label').innerText = 'Round 12/15 • Вопрос от Босса';
    box.innerHTML = `
      <p style="font-size:13px; font-weight:bold;">Какой официальный рейтинг у Миттенса?</p>
      <div class="mg-grid-2">
        <button class="mg-option-btn" onclick="failRound('Неверно! Это новичок!')">400 ELO</button>
        <button class="mg-option-btn" onclick="failRound('Слишком мало!')">3200 ELO</button>
        <button class="mg-option-btn" onclick="winRound('Верно! Формально 1 ELO, но сила бесконечна!')">1 ELO</button>
        <button class="mg-option-btn" onclick="failRound('Леви не согласен!')">0 ELO</button>
      </div>`;
    startRoundTimer(6, () => failRound('Время на ответ вышло!'));
  },

  // 13. Останови рулетку на 3000 ELO
  function mg13(box) {
    document.getElementById('mg-round-label').innerText = 'Round 13/15 • Поймай 3000 ELO!';
    const list = ['100 ELO', '400 ELO', '3000 ELO', '666 ELO'];
    let i = 0;
    box.innerHTML = `
      <p style="font-size:13px;">Нажми СТОП на отметке <b>3000 ELO</b>!</p>
      <div id="elo-spin" style="font-size:26px; font-weight:900; background:#111; padding:12px 22px; border-radius:8px; margin:10px 0; color:#81b64c;">100 ELO</div>
      <button class="big-green-btn" id="elo-stop-btn">⏹️ СТОП!</button>`;
    const spin = setInterval(() => {
      if (!roundActive) { clearInterval(spin); return; }
      i = (i + 1) % list.length;
      const el = document.getElementById('elo-spin');
      if (el) el.innerText = list[i];
    }, 280);
    document.getElementById('elo-stop-btn').onclick = () => {
      clearInterval(spin);
      if (list[i] === '3000 ELO') winRound('Джекпот 3000 ELO ударил по Леви!');
      else failRound(`Выпало ${list[i]} — маловато!`);
    };
    startRoundTimer(6.5, () => { clearInterval(spin); failRound('Не успел остановить рулетку!'); });
  },

  // 14. Поймай Леви в Покебол
  function mg14(box) {
    document.getElementById('mg-round-label').innerText = 'Round 14/15 • Поймай Леви!';
    box.innerHTML = `
      <p style="font-size:13px;">Леви ослаб! Брось <b>Мастербол</b>, пока он не перезарядил глаза!</p>
      <div style="font-size:48px; margin:8px 0;">👹</div>
      <button class="big-green-btn" onclick="winRound('Дикий Злой Леви почти пойман!')">🔴 Бросить Мастербол!</button>`;
    startRoundTimer(3.5, () => failRound('Слишком медленно! Леви вырвался!'));
  },

  // 15. ФИНАЛЬНЫЙ КОНТР-ЛАЗЕР
  function mg15(box) {
    document.getElementById('mg-round-label').innerText = 'Round 15/15 • ФИНАЛЬНЫЙ УДАР!';
    let taps = 0;
    box.innerHTML = `
      <p style="font-size:13px; color:#ff9e9e;">Леви заряжает <b>ГИПЕР-ЛАЗЕР</b>! Нажми 10 раз на контр-атаку!</p>
      <button class="big-green-btn" id="final-laser-btn" style="background:#d93838; box-shadow:0 4px 0 #8a1c1c; padding:20px; margin-top:8px;">⚡ КОНТР-ЛАЗЕР! (0/10)</button>`;
    document.getElementById('final-laser-btn').onclick = () => {
      taps++;
      sfxLaser();
      document.getElementById('final-laser-btn').innerText = `⚡ КОНТР-ЛАЗЕР! (${taps}/10)`;
      if (taps >= 10) winRound('СОКРУШИТЕЛЬНЫЙ ФИНАЛЬНЫЙ ЛУЧ!');
    };
    startRoundTimer(6, () => failRound('Гипер-лазер Леви оказался быстрее!'));
  }
];

function nextRound() {
  document.getElementById('boss-speech').innerText = bossQuotes[currentRound % bossQuotes.length];
  const stage = document.getElementById('mg-stage');
  stage.innerHTML = '';
  minigames[currentRound](stage);
}
