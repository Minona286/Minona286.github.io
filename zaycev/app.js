const TrackDB = (() => {
  const DB_NAME = 'ZaycevWebDB', STORE = 'tracks';
  let dbPromise = null;
  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((res, rej) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = e => {
        if (!e.target.result.objectStoreNames.contains(STORE))
          e.target.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
    return dbPromise;
  }
  async function save(track, blob = null) {
    try {
      const db = await open();
      return new Promise(res => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put({ ...track, blob, savedAt: Date.now() });
        tx.oncomplete = () => res(true);
      });
    } catch (e) { return false; }
  }
  async function getAll() {
    try {
      const db = await open();
      return new Promise(res => {
        const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => res([]);
      });
    } catch (e) { return []; }
  }
  async function remove(id) {
    try {
      const db = await open();
      return new Promise(res => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = () => res(true);
      });
    } catch (e) { return false; }
  }
  return { save, getAll, remove };
})();

const MUSIC_SETS = [
  { title: 'НОВИНКИ НЕДЕЛИ (12-18 ДЕКАБРЯ)', query: 'Русские хиты 2024', count: '16 tracks' },
  { title: 'НОВОГОДНИЙ ОГОНЕК', query: 'Дискотека Авария Новогодняя', count: '16 tracks' },
  { title: 'ЗОЛОТЫЕ ХИТЫ 2010-Х', query: 'Грибы Тает лед IOWA', count: '20 tracks' },
  { title: 'КЛУБНЫЙ ДРАЙВ', query: 'RASA Пчеловод', count: '18 tracks' },
  { title: 'РУССКИЙ РОК НАВСЕГДА', query: 'Кино Король и Шут', count: '25 tracks' }
];

const GENRES_LIST = [
  { name: 'POP', query: 'Pop hits', bg: 'linear-gradient(135deg,#2a545d,#1b383e)' },
  { name: 'ROCK', query: 'Rock music', bg: 'linear-gradient(135deg,#354b5e,#1c2a36)' },
  { name: 'RAP', query: 'Russian rap hip hop', bg: 'linear-gradient(135deg,#2b4c47,#192e2b)' },
  { name: 'ALTERNATIVE', query: 'Alternative rock', bg: 'linear-gradient(135deg,#3b4d59,#202b33)' },
  { name: 'ELECTRONICS', query: 'Electronic synthwave', bg: 'linear-gradient(135deg,#255563,#15333c)' },
  { name: 'CHANSON', query: 'Шансон хиты', bg: 'linear-gradient(135deg,#434b52,#22272b)' },
  { name: 'SOUNDTRACKS', query: 'Movie soundtrack', bg: 'linear-gradient(135deg,#2d525c,#183036)' },
  { name: 'METAL', query: 'Heavy metal', bg: 'linear-gradient(135deg,#363d42,#1b1f22)' },
  { name: 'CLASSICS', query: 'Classical piano', bg: 'linear-gradient(135deg,#335459,#1b2e31)' },
  { name: 'DANCE', query: 'Dance club remix', bg: 'linear-gradient(135deg,#28595e,#163336)' },
  { name: 'LIGHT', query: 'Chillout ambient', bg: 'linear-gradient(135deg,#3b5e63,#203538)' },
  { name: "R'N'B", query: 'RnB soul', bg: 'linear-gradient(135deg,#324b5c,#1a2833)' },
  { name: 'JAZZ', query: 'Smooth jazz', bg: 'linear-gradient(135deg,#3c5259,#1e2a2e)' },
  { name: 'REGGAE', query: 'Reggae dub', bg: 'linear-gradient(135deg,#2d574a,#173028)' },
  { name: 'OTHER', query: 'Retro 8bit music', bg: 'linear-gradient(135deg,#2f484d,#182629)' }
];

const State = {
  nav: 'HOME', tab: 'POPULAR', playlist: [], currentIndex: -1,
  savedIds: new Set(), history: JSON.parse(localStorage.getItem('zaycev_hist') || '[]'),
  repeat: false, shuffle: false, sleepTimerId: null
};

const $ = id => document.getElementById(id);
const audio = $('audio-engine');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 2400);
}

function setLoading(show, text = 'Загрузка треков...') {
  $('loader-text').textContent = text;
  $('loader').classList.toggle('hidden', !show);
  if (show) $('view-container').innerHTML = '';
}

async function refreshSavedIds() {
  const all = await TrackDB.getAll();
  State.savedIds = new Set(all.map(t => t.id));
}

function renderTrackList(tracks) {
  State.playlist = tracks;
  const container = $('view-container');
  if (!tracks.length) {
    container.innerHTML = '<div class="loader">Ничего не найдено. Попробуйте другой запрос или смените источник.</div>';
    return;
  }
  container.innerHTML = tracks.map((t, idx) => {
    const isPlaying = State.currentIndex === idx && !audio.paused;
    const isSaved = State.savedIds.has(t.id);
    return `
      <div class="track-item ${isPlaying ? 'playing' : ''}" data-idx="${idx}">
        <div class="track-num">${isPlaying ? '❚❚' : idx + 1}</div>
        <div class="track-meta">
          <div class="track-artist">${esc(t.artist)}</div>
          <div class="track-title">${esc(t.title)}</div>
          <div class="track-specs"><span class="kbps">${t.kbps}</span>${t.duration} ${t.size} • ${t.source}</div>
        </div>
        <div class="track-actions">
          <button class="dl-btn ${isSaved ? 'saved' : ''}" data-dl="${idx}">⬇</button>
          <button class="icon-btn" data-opt="${idx}">⋮</button>
        </div>
      </div>`;
  }).join('');
}

async function loadSection() {
  $('header-title').textContent = State.nav;
  const isHome = State.nav === 'HOME';
  $('home-tabs').classList.toggle('hidden', !isHome);

  if (isHome) {
    if (State.tab === 'POPULAR') {
      setLoading(true);
      const tracks = await MusicAPI.searchTracks('Дискотека Авария IOWA RASA Грибы');
      setLoading(false);
      renderTrackList(tracks);
    } else if (State.tab === 'MUSICSETS') {
      $('view-container').innerHTML = MUSIC_SETS.map((s, i) => `
        <div class="set-card" data-set="${i}">
          <div class="set-title">${esc(s.title)}</div>
          <div class="set-count">${s.count}</div>
        </div>`).join('');
    } else if (State.tab === 'GENRES') {
      $('view-container').innerHTML = `<div class="genres-grid">${GENRES_LIST.map((g, i) => `
        <div class="genre-card" data-genre="${i}" style="background:${g.bg}">${esc(g.name)}</div>`).join('')}</div>`;
    }
    return;
  }
  if (State.nav === 'MY MUSIC') {
    const saved = await TrackDB.getAll();
    renderTrackList(saved.map(item => ({ ...item, url: item.blob ? URL.createObjectURL(item.blob) : item.url })));
  } else if (State.nav === 'LISTENED TO') {
    renderTrackList(State.history);
  } else if (State.nav === 'RADIO') {
    setLoading(true, 'Подключение к радио...');
    const radioTracks = await MusicAPI.searchTracks('Dance club hits radio mix');
    setLoading(false);
    renderTrackList(radioTracks);
  } else if (State.nav === 'SETTINGS') {
    openSettingsModal();
    State.nav = 'HOME';
    loadSection();
  }
}

async function playTrack(idx) {
  const track = State.playlist[idx];
  if (!track) return;
  State.currentIndex = idx;
  State.history = [track, ...State.history.filter(t => t.id !== track.id)].slice(0, 40);
  localStorage.setItem('zaycev_hist', JSON.stringify(State.history));
  audio.src = track.url;
  try { await audio.play(); } catch (e) {
    showToast('Ошибка потока, переключаю...');
    setTimeout(() => nextTrack(), 900);
    return;
  }
  $('mini-player').classList.remove('hidden');
  $('mini-artist').textContent = track.artist;
  $('mini-title').textContent = track.title;
  $('fp-artist').textContent = track.artist;
  $('fp-title').textContent = track.title;
  syncPlayButtons();
  if (State.nav === 'HOME' && State.tab === 'POPULAR') renderTrackList(State.playlist);
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'ZAYCEV_NOW_PLAYING', artist: track.artist, title: track.title }, '*');
  }
}

function syncPlayButtons() {
  const paused = audio.paused;
  $('mini-play-btn').textContent = paused ? '▶' : '❚❚';
  $('fp-play').textContent = paused ? '▶' : '❚❚';
  $('fp-rings').classList.toggle('spinning', !paused);
}

function nextTrack() {
  if (!State.playlist.length) return;
  playTrack(State.shuffle ? Math.floor(Math.random() * State.playlist.length) : (State.currentIndex + 1) % State.playlist.length);
}

function prevTrack() {
  if (!State.playlist.length) return;
  if (audio.currentTime > 4) { audio.currentTime = 0; return; }
  playTrack((State.currentIndex - 1 + State.playlist.length) % State.playlist.length);
}
async function downloadTrack(track) {
  showToast('Сохранение в MY MUSIC...');
  try {
    const res = await fetch(track.url);
    const blob = await res.blob();
    await TrackDB.save(track, blob);
    await refreshSavedIds();
    showToast('Сохранено в MY MUSIC!');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${track.artist} - ${track.title}.mp3`;
    a.click();
  } catch (e) {
    await TrackDB.save(track, null);
    await refreshSavedIds();
    showToast('Ссылка добавлена в MY MUSIC');
  }
  if (State.nav === 'HOME' && State.tab === 'POPULAR') renderTrackList(State.playlist);
}

let audioCtx = null, bassFilter = null, trebleFilter = null;
function initEqualizer() {
  if (audioCtx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audioCtx = new Ctx();
  const src = audioCtx.createMediaElementSource(audio);
  bassFilter = audioCtx.createBiquadFilter();
  bassFilter.type = 'lowshelf'; bassFilter.frequency.value = 200;
  trebleFilter = audioCtx.createBiquadFilter();
  trebleFilter.type = 'highshelf'; trebleFilter.frequency.value = 3000;
  src.connect(bassFilter); bassFilter.connect(trebleFilter); trebleFilter.connect(audioCtx.destination);
}

function openModal(title, html) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = html;
  $('modal-overlay').classList.remove('hidden');
}

function openSettingsModal() {
  const cur = MusicAPI.getSource();
  openModal('Настройки источника', `
    <label>Откуда загружать музыку:</label>
    <select id="src-select">
      <option value="AUTO" ${cur==='AUTO'?'selected':''}>AUTO (iTunes + Jamendo + Archive)</option>
      <option value="ITUNES" ${cur==='ITUNES'?'selected':''}>Только iTunes (с обходом прокси)</option>
      <option value="JAMENDO" ${cur==='JAMENDO'?'selected':''}>Только Jamendo (полные треки)</option>
      <option value="ARCHIVE" ${cur==='ARCHIVE'?'selected':''}>Только Internet Archive</option>
    </select>`);
  $('src-select').onchange = e => {
    MusicAPI.setSource(e.target.value);
    $('source-badge').textContent = e.target.value;
    showToast('Источник: ' + e.target.value);
    loadSection();
  };
}

window.addEventListener('DOMContentLoaded', async () => {
  setTimeout(() => {
    const s = $('splash-screen');
    if (s) { s.classList.add('fade-out'); setTimeout(() => s.remove(), 500); }
  }, 1000);

  $('source-badge').textContent = MusicAPI.getSource();
  refreshSavedIds();

  $('btn-menu').onclick = () => { $('nav-drawer').classList.add('open'); $('drawer-backdrop').classList.remove('hidden'); };
  $('drawer-backdrop').onclick = () => { $('nav-drawer').classList.remove('open'); $('drawer-backdrop').classList.add('hidden'); };

  document.querySelectorAll('.drawer-menu li').forEach(li => {
    li.onclick = () => {
      document.querySelectorAll('.drawer-menu li').forEach(x => x.classList.remove('active'));
      li.classList.add('active');
      State.nav = li.dataset.nav;
      $('drawer-backdrop').click();
      loadSection();
    };
  });

  document.querySelectorAll('.tab-btn').forEach((btn, index) => {
    btn.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      $('tab-indicator').style.transform = `translateX(${index * 100}%)`;
      State.tab = btn.dataset.tab;
      loadSection();
    };
  });

  $('btn-search-open').onclick = () => { $('header-normal').classList.add('hidden'); $('header-search').classList.remove('hidden'); $('search-input').focus(); };
  $('btn-search-back').onclick = () => { $('header-search').classList.add('hidden'); $('header-normal').classList.remove('hidden'); };
  $('btn-search-clear').onclick = () => { $('search-input').value = ''; $('search-input').focus(); };
  $('search-input').onkeydown = async e => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      State.nav = 'HOME'; State.tab = 'POPULAR';
      $('home-tabs').classList.remove('hidden');
      setLoading(true, 'Поиск по базам...');
      const res = await MusicAPI.searchTracks(e.target.value.trim());
      setLoading(false); renderTrackList(res);
    }
  };

  $('source-badge').onclick = openSettingsModal;
  $('modal-close').onclick = () => $('modal-overlay').classList.add('hidden');

  $('view-container').onclick = async e => {
    const dlBtn = e.target.closest('[data-dl]');
    if (dlBtn) { e.stopPropagation(); downloadTrack(State.playlist[Number(dlBtn.dataset.dl)]); return; }
    const optBtn = e.target.closest('[data-opt]');
    if (optBtn) { e.stopPropagation(); const t = State.playlist[Number(optBtn.dataset.opt)]; openModal('О треке', `<b>${esc(t.artist)}</b> — ${esc(t.title)}<br>Источник: ${t.source}<br>Битрейт: ${t.kbps}`); return; }
    const trackEl = e.target.closest('.track-item');
    if (trackEl) { playTrack(Number(trackEl.dataset.idx)); return; }
    const setEl = e.target.closest('.set-card');
    if (setEl) { const set = MUSIC_SETS[Number(setEl.dataset.set)]; setLoading(true, set.title); const tr = await MusicAPI.searchTracks(set.query); setLoading(false); renderTrackList(tr); return; }
    const genreEl = e.target.closest('.genre-card');
    if (genreEl) { const g = GENRES_LIST[Number(genreEl.dataset.genre)]; setLoading(true, g.name); const tr = await MusicAPI.searchTracks(g.query); setLoading(false); renderTrackList(tr); }
  };

  $('local-mp3-input').onchange = async e => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    for (const f of files) {
      const parts = f.name.replace(/\.[^/.]+$/, '').split(' - ');
      await TrackDB.save({
        id: 'loc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        artist: parts.length > 1 ? parts[0].trim() : 'Local Audio',
        title: parts.length > 1 ? parts.slice(1).join(' - ').trim() : parts[0].trim(),
        duration: 'MP3', size: Math.max(1, Math.round(f.size / 1024 / 1024)) + ' MB', kbps: '320 Kb', source: 'Local'
      }, f);
    }
    await refreshSavedIds(); showToast(`Добавлено: ${files.length}`); $('drawer-backdrop').click(); State.nav = 'MY MUSIC'; loadSection();
  };

  $('mini-player').onclick = e => { if (e.target.id === 'mini-play-btn') audio.paused ? audio.play() : audio.pause(); else $('full-player').classList.remove('hidden'); };
  $('fp-collapse').onclick = () => { $('full-player').classList.add('hidden'); $('fp-popup-menu').classList.add('hidden'); };
  $('fp-play').onclick = () => (audio.paused ? audio.play() : audio.pause());
  $('fp-next').onclick = nextTrack;
  $('fp-prev').onclick = prevTrack;
  $('fp-repeat').onclick = () => { State.repeat = !State.repeat; audio.loop = State.repeat; $('fp-repeat').classList.toggle('active', State.repeat); showToast(State.repeat ? 'Повтор включён' : 'Повтор выключен'); };
  $('fp-shuffle').onclick = () => { State.shuffle = !State.shuffle; $('fp-shuffle').classList.toggle('active', State.shuffle); showToast(State.shuffle ? 'Перемешивание включено' : 'Перемешивание выключено'); };
  $('fp-download').onclick = () => { const t = State.playlist[State.currentIndex]; if (t) downloadTrack(t); };

  $('fp-more').onclick = e => { e.stopPropagation(); $('fp-popup-menu').classList.toggle('hidden'); };
  $('full-player').onclick = e => { if (!e.target.closest('#fp-popup-menu') && e.target.id !== 'fp-more') $('fp-popup-menu').classList.add('hidden'); };

  $('fp-popup-menu').onclick = async e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    $('fp-popup-menu').classList.add('hidden');
    const act = btn.dataset.action, t = State.playlist[State.currentIndex];
    if (act === 'all-tracks' && t) { $('fp-collapse').click(); setLoading(true, t.artist); const l = await MusicAPI.searchTracks(t.artist); setLoading(false); renderTrackList(l); }
    else if (act === 'info' && t) openModal('Information', `<b>${esc(t.artist)}</b> — ${esc(t.title)}<br>Источник: ${t.source}<br>Качество: ${t.kbps}`);
    else if (act === 'share' && t) { navigator.clipboard?.writeText(`${t.artist} - ${t.title}`); showToast('Скопировано'); }
    else if (act === 'eq') { initEqualizer(); openModal('Equalizer', `<label>Басы:</label><input type="range" id="eq-bass" min="-15" max="15" value="0"><label>Высокие:</label><input type="range" id="eq-treble" min="-15" max="15" value="0">`); $('eq-bass').oninput = ev => { if (bassFilter) bassFilter.gain.value = Number(ev.target.value); }; $('eq-treble').oninput = ev => { if (trebleFilter) trebleFilter.gain.value = Number(ev.target.value); }; }
    else if (act === 'timer') { openModal('Timer', `<select id="timer-sel"><option value="0">Выкл</option><option value="5">5 мин</option><option value="15">15 мин</option><option value="30">30 мин</option></select>`); $('timer-sel').onchange = ev => { clearTimeout(State.sleepTimerId); const m = Number(ev.target.value); if (m > 0) { State.sleepTimerId = setTimeout(() => { audio.pause(); showToast('Таймер сработал'); }, m * 60000); showToast(`Таймер: ${m} мин`); } }; }
    else if (act === 'delete' && t) { await TrackDB.remove(t.id); await refreshSavedIds(); showToast('Удалено'); }
    else if (act === 'add-local') $('local-mp3-input').click();
    else if (act === 'fav' && t) downloadTrack(t);
  };

  audio.onplay = syncPlayButtons;
  audio.onpause = syncPlayButtons;
  audio.onended = () => { if (!State.repeat) nextTrack(); };
  audio.ontimeupdate = () => {
    if (!audio.duration) return;
    $('fp-seek').value = (audio.currentTime / audio.duration) * 100;
    const fmt = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
    $('fp-time-cur').textContent = fmt(audio.currentTime);
    $('fp-time-dur').textContent = fmt(audio.duration);
  };
  $('fp-seek').oninput = e => { if (audio.duration) audio.currentTime = (Number(e.target.value) / 100) * audio.duration; };

  loadSection();
});
                                    
