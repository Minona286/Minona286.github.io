let state = {
  sound: true,
  currentId: 'red',
  completed: JSON.parse(localStorage.getItem('rb_completed') || '{}'),
  idx: 0,
  typingTimer: null,
  locked: false
};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freqStart, freqEnd, type, duration, vol) {
  if (!state.sound) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
  if (freqEnd) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + duration);
  }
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

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function renderMenuSVG(btn) {
  if (btn.eyeType === 'split') {
    return `<svg width="82" height="86" viewBox="0 0 82 86">
      <path d="M41 4 A34 34 0 0 0 41 72 Z" fill="#ffd41f"/>
      <path d="M41 4 A34 34 0 0 1 41 72 Z" fill="#1a1c1e"/>
      <circle cx="27" cy="36" r="8" fill="#fff"/><circle cx="28" cy="36" r="4.5" fill="#3182ce"/><circle cx="28" cy="36" r="2" fill="#111"/>
      <circle cx="55" cy="36" r="8" fill="#fff"/><circle cx="54" cy="36" r="4.5" fill="#805ad5"/><circle cx="54" cy="36" r="2" fill="#111"/>
    </svg>`;
  }
  let eye = `<path d="M23 37 Q41 23 59 37 Q41 51 23 37 Z" fill="#fff"/>
    <circle cx="41" cy="37" r="6.5" fill="${btn.iris}"/><circle cx="41" cy="37" r="3" fill="#111"/>`;
  if (btn.eyeType === 'smile') {
    eye = `<circle cx="41" cy="34" r="10" fill="#fff"/><circle cx="41" cy="34" r="5.5" fill="${btn.iris}"/>
      <circle cx="41" cy="34" r="2.5" fill="#111"/>
      <path d="M31 47 Q36 52 41 47 Q46 52 51 47" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>`;
  } else if (btn.eyeType === 'squint') {
    eye = `<ellipse cx="41" cy="37" rx="16" ry="5.5" fill="#fff"/><circle cx="41" cy="37" r="4" fill="${btn.iris}"/><circle cx="41" cy="37" r="1.8" fill="#111"/>`;
  } else if (btn.eyeType === 'round') {
    eye = `<circle cx="41" cy="37" r="11" fill="#fff"/><circle cx="42" cy="37" r="6" fill="${btn.iris}"/><circle cx="42" cy="37" r="2.8" fill="#111"/>`;
  }
  return `<svg width="82" height="86" viewBox="0 0 82 86">
    <ellipse cx="41" cy="46" rx="34" ry="34" fill="${btn.side}"/>
    <ellipse cx="41" cy="37" rx="34" ry="34" fill="${btn.top}"/>
    ${eye}
  </svg>`;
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
      <div class="card-preview">${renderMenuSVG(btn)}</div>
      <div class="card-name">${btn.name}</div>
      <button class="card-action ${hasStory && isDone ? 'orange' : 'blue'}">${label}</button>`;
    card.onclick = () => hasStory ? startGame(btn.id) : showToast(`Кнопка «${btn.name}» скоро будет добавлена!`);
    grid.appendChild(card);
  });

  document.getElementById('unlockedCounter').textContent = `Открыто ${unlockedCount} из ${window.ALL_BUTTONS.length}`;
  const doneCount = Object.keys(state.completed).length;
  document.getElementById('bpProgressText').textContent = `Накоплено ${Math.round((doneCount / 24) * 100)}%`;
}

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
  const colors = ['#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#eccc68'];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('div');
    c.className = 'confetti-piece';
    c.style.background = colors[i % colors.length];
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
  const script = window.BUTTON_STORIES[state.currentId] || [];
  const step = script.at(state.idx);
  const btnMeta = window.ALL_BUTTONS.find(b => b.id === state.currentId) || window.ALL_BUTTONS.at(0);
  if (!step) return;

  typeText(step.text);
  if (window.applyScene) {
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
      setTimeout(() => {
        gameScreen.classList.remove('dark-mode');
        state.locked = false;
      }, 1200);
    }, 700);
  }

  if (step.selfPress) {
    state.locked = true;
    setTimeout(() => {
      actor.classList.add('pressed');
      playClickSound();
      spawnRipple();
      setTimeout(() => {
        actor.classList.remove('pressed');
        state.locked = false;
      }, 180);
    }, 550);
  }

  if (step.ending) {
    state.completed[state.currentId] = true;
    localStorage.setItem('rb_completed', JSON.stringify(state.completed));
    state.locked = true;
    setTimeout(() => {
      showToast('История завершена!');
      closeGame();
    }, 2200);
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
  const script = window.BUTTON_STORIES[state.currentId] || [];
  actor.classList.add('pressed');
  playClickSound();
  setTimeout(() => actor.classList.remove('pressed'), 100);

  if (state.idx < script.length - 1) {
    state.idx++;
    renderStep();
  }
});

window.addEventListener('pointermove', (e) => {
  if (gameScreen.classList.contains('hidden')) return;
  const rect = eyeWrap.getBoundingClientRect();
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  const angle = Math.atan2(dy, dx);
  const dist = Math.min(18, Math.hypot(dx, dy) / 12);
  eyeIris.style.transform = `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist * 0.55}px))`;
});

document.getElementById('closeGameBtn').onclick = closeGame;
document.getElementById('quickPlayRed').onclick = () => startGame('red');
document.getElementById('bpPlayBtn').onclick = () => showToast('Откройте больше кнопок для «Большого нажатия»!');
document.getElementById('soundToggleBtn').onclick = () => {
  state.sound = !state.sound;
    showToast(state.sound ? 'Звук включён' : 'Звук выключен');
};

renderMenu();
