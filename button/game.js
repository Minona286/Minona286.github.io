let state = {
  music: localStorage.getItem('rb_music') === '1',
  sfx: localStorage.getItem('rb_sfx') !== '0',
  vibro: localStorage.getItem('rb_vibro') !== '0',
  currentId: 'red',
  completed: JSON.parse(localStorage.getItem('rb_completed') || '{}'),
  idx: 0,
  typingTimer: null,
  locked: false,
  musicTimer: null
};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function vibrate(ms) {
  if (state.vibro && navigator.vibrate) navigator.vibrate(ms);
}

function playTone(freqStart, freqEnd, type, duration, vol) {
  if (!state.sfx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + duration);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playClickSound() { playTone(165, 60, 'sine', 0.065, 0.2); }
function playBlipSound() { playTone(640 + Math.random() * 140, null, 'triangle', 0.025, 0.04); }
function playRippleSound() { playTone(320, 520, 'sine', 0.18, 0.08); }

function updateMusicLoop() {
  clearInterval(state.musicTimer);
  if (!state.music) return;
  const notes = new Array(261.63, 329.63, 392.0, 493.88, 392.0, 329.63);
  let step = 0;
  state.musicTimer = setInterval(() => {
    if (!state.music || document.hidden) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(notes.at(step % notes.length), audioCtx.currentTime);
    gain.gain.setValueAtTime(0.025, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.4);
    step++;
  }, 1500);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function renderMenu() {
  const grid = document.getElementById('buttonsGrid');
  grid.innerHTML = '';
  let unlockedCount = 0;

  window.ALL_BUTTONS.forEach(btn => {
    const hasStory = Array.isArray(window.BUTTON_STORIES[btn.id]);
    if (hasStory) unlockedCount++;
    const isDone = !!state.completed[btn.id];

    const card = document.createElement('div');
    card.className = 'btn-card' + (hasStory ? ' unlocked' : '');
    const lock = !hasStory
      ? `<svg class="lock-icon" viewBox="0 0 24 24" fill="currentColor">
           <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
         </svg>`
      : '';
    const label = hasStory ? (isDone ? 'Ещё раз' : 'Играть') : '▶ 0/2';

    card.innerHTML = `${lock}
      <div class="card-preview">${window.renderMenuCardSVG(btn)}</div>
      <div class="card-name">${btn.name}</div>
      <button class="card-action ${hasStory && isDone ? 'orange' : 'blue'}">${label}</button>`;

    const preview = card.querySelector('.card-preview');
    const cap = card.querySelector('.menu-btn-cap');
    preview.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      playClickSound();
      vibrate(14);
      if (cap) {
        cap.style.transform = 'translateY(6px)';
        setTimeout(() => { cap.style.transform = 'translateY(0px)'; }, 110);
      }
    });

    card.addEventListener('click', () => {
      if (hasStory) {
        startGame(btn.id);
      } else {
        playClickSound();
        vibrate(10);
        showToast(`Кнопка «${btn.name}» скоро будет добавлена!`);
      }
    });

    grid.appendChild(card);
  });

  document.getElementById('unlockedCounter').textContent = `Открыто ${unlockedCount} из ${window.ALL_BUTTONS.length}`;
  const doneCount = Object.keys(state.completed).length;
  document.getElementById('bpProgressText').textContent = `Накоплено ${Math.round((doneCount / 24) * 100)}%`;
}

function updateAllEyes(clientX, clientY) {
  if (!menuScreen.classList.contains('hidden')) {
    document.querySelectorAll('.menu-pupil').forEach(p => {
      const rect = p.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(4.2, Math.hypot(dx, dy) / 28);
      p.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist * 0.7}px)`;
    });
  } else {
    const rect = eyeWrap.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(18, Math.hypot(dx, dy) / 12);
    eyeIris.style.transform = `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist * 0.55}px))`;
  }
}

window.addEventListener('pointermove', (e) => updateAllEyes(e.clientX, e.clientY));
window.addEventListener('pointerdown', (e) => updateAllEyes(e.clientX, e.clientY));
const menuScreen = document.getElementById('menuScreen');
const gameScreen = document.getElementById('gameScreen');
const actor = document.getElementById('actor');
const actorTop = document.getElementById('actorTop');
const actorSide = document.getElementById('actorSide');
const eyeWrap = document.getElementById('eyeWrap');
const eyeIris = document.getElementById('eyeIris');
const eyePupil = eyeIris.querySelector('.eye-pupil');
const speechBubble = document.getElementById('speechBubble');
const propLayer = document.getElementById('propLayer');
const tearDrop = document.getElementById('tearDrop');
const timelineFill = document.getElementById('timelineFill');

function spawnRipple() {
  playRippleSound();
  const r = document.createElement('div');
  r.className = 'ripple-ring';
  document.getElementById('arena').appendChild(r);
  setTimeout(() => r.remove(), 800);
}

function spawnConfetti() {
  const colors = new Array('#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#eccc68');
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('div');
    c.className = 'confetti-piece';
    c.style.background = colors.at(i % colors.length);
    c.style.setProperty('--tx', (Math.random() - 0.5) * 260 + 'px');
    c.style.setProperty('--ty', (Math.random() - 0.5) * 260 + 'px');
    document.getElementById('arena').appendChild(c);
    setTimeout(() => c.remove(), 1150);
  }
}

function typeText(text) {
  clearInterval(state.typingTimer);
  if (!text) {
    speechBubble.classList.add('hidden-bubble');
    return;
  }
  speechBubble.classList.remove('hidden-bubble');
  speechBubble.textContent = '';
  let i = 0;
  state.typingTimer = setInterval(() => {
    speechBubble.textContent += text.charAt(i);
    playBlipSound();
    i++;
    if (i >= text.length) clearInterval(state.typingTimer);
  }, 28);
}

function renderStep() {
  const script = window.BUTTON_STORIES[state.currentId] || new Array();
  const step = script.at(state.idx);
  const btnMeta = window.ALL_BUTTONS.find(b => b.id === state.currentId) || window.ALL_BUTTONS.at(0);
  if (!step) return;

  typeText(step.text);
 actorTop.querySelectorAll('svg, div').forEach(el => { if (!el.classList.contains('eye-wrap')) el.remove(); });
const handledYellow = window.applyYellowFX && window.applyYellowFX(step, actor, actorTop, actorSide, eyeIris, propLayer, gameScreen);
if (!handledYellow && window.applyScene) {
  window.applyScene(step, btnMeta, actor, actorTop, actorSide, eyeIris, propLayer);
}

  eyeWrap.className = 'eye-wrap';
  eyePupil.style.transform = 'scale(1)';
  if (step.eye && step.eye !== 'none') {
    eyeWrap.classList.add('visible');
    if (step.eye !== 'normal') eyeWrap.classList.add(step.eye);
    if (step.eye === 'wide') eyePupil.style.transform = 'scale(0.68)';
  }

  if (step.jelly) {
    actor.classList.remove('jelly');
    void actor.offsetWidth;
    actor.classList.add('jelly');
  }

  if (step.deformed) actor.classList.add('deformed');
  if (step.ripple) spawnRipple();
  if (step.confetti) spawnConfetti();

  if (step.tear) {
    tearDrop.classList.remove('active');
    void tearDrop.offsetWidth;
    tearDrop.classList.add('active');
  }

  timelineFill.style.width = (step.timeline || 0) + '%';

  if (step.autoDarkTest) {
    state.locked = true;
    setTimeout(() => {
      gameScreen.classList.add('dark-mode');
      setTimeout(() => { gameScreen.classList.remove('dark-mode'); state.locked = false; }, 1200);
    }, 700);
  }

  if (step.selfPress) {
    state.locked = true;
    setTimeout(() => {
      actor.classList.add('pressed');
      playClickSound();
      vibrate(18);
      spawnRipple();
      setTimeout(() => { actor.classList.remove('pressed'); state.locked = false; }, 180);
    }, 550);
  }

  if (step.ending) {
    state.completed[state.currentId] = true;
    localStorage.setItem('rb_completed', JSON.stringify(state.completed));
    state.locked = true;
    setTimeout(() => { showToast('История завершена!'); closeGame(); }, 2200);
  }
}

function startGame(id = 'red') {
  state.currentId = id;
  state.idx = 0;
  state.locked = false;
  gameScreen.classList.remove('dark-mode');
  menuScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  playClickSound();
  vibrate(15);
  renderStep();
}

function closeGame() {
  clearInterval(state.typingTimer);
  gameScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
  renderMenu();
}

actor.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (state.locked) return;
  const script = window.BUTTON_STORIES[state.currentId] || new Array();
  actor.classList.add('pressed');
  playClickSound();
  vibrate(15);
  setTimeout(() => actor.classList.remove('pressed'), 100);
  if (state.idx < script.length - 1) {
    state.idx++;
    renderStep();
  }
});

const settingsModal = document.getElementById('settingsModal');
const optMusic = document.getElementById('optMusic');
const optSfx = document.getElementById('optSfx');
const optVibro = document.getElementById('optVibro');

optMusic.checked = state.music;
optSfx.checked = state.sfx;
optVibro.checked = state.vibro;

optMusic.onchange = () => {
  state.music = optMusic.checked;
  localStorage.setItem('rb_music', state.music ? '1' : '0');
  updateMusicLoop();
};

optSfx.onchange = () => {
  state.sfx = optSfx.checked;
  localStorage.setItem('rb_sfx', state.sfx ? '1' : '0');
  if (state.sfx) playClickSound();
};

optVibro.onchange = () => {
  state.vibro = optVibro.checked;
  localStorage.setItem('rb_vibro', state.vibro ? '1' : '0');
  vibrate(20);
};

document.getElementById('optResetBtn').onclick = () => {
  state.completed = {};
  localStorage.removeItem('rb_completed');
  renderMenu();
  settingsModal.classList.add('hidden');
  showToast('Прогресс сброшен');
};

document.getElementById('soundToggleBtn').onclick = () => settingsModal.classList.remove('hidden');
settingsModal.onclick = (e) => { if (e.target === settingsModal) settingsModal.classList.add('hidden'); };
document.getElementById('closeGameBtn').onclick = closeGame;
document.getElementById('quickPlayRed').onclick = () => startGame('red');
document.getElementById('bpPlayBtn').onclick = () => showToast('Откройте больше кнопок для «Большого нажатия»!');

updateMusicLoop();
renderMenu();
