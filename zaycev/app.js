// Работа с IndexedDB для сохранения треков в MY MUSIC
const TrackDB = (() => {
  const DB_NAME = 'ZaycevWebDB';
  const STORE = 'tracks';
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function save(track, blob = null) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ ...track, blob, savedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAll() {
    const db = await open();
    return new Promise(resolve => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  async function remove(id) {
    const db = await open();
    return new Promise(resolve => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve(true);
    });
  }

  return { save, getAll, remove };
})();

// Данные для MUSICSETS и GENRES со скриншотов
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
  nav: 'HOME',
  tab: 'POPULAR',
  playlist: [],
  currentIndex: -1,
  savedIds: new Set(),
  history: JSON.parse(localStorage.getItem('zaycev_hist') || '[]'),
  repeat: false,
  shuffle: false,
  sleepTimerId: null
};

const $ = id => document.getElementById(id);
const audio = $('audio-engine');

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
    container.innerHTML = '<div class="loader">Ничего не найдено. Попробуйте другой запрос или смените источник (кнопка вверху).</div>';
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
          <div class="track-specs">
            <span class="kbps">${t.kbps}</span>${t.duration} ${t.size} • ${t.source}
          </div>
        </div>
        <div class="track-actions">
          <button class="dl-btn ${isSaved ? 'saved' : ''}" data-dl="${idx}" title="Скачать">⬇</button>
          <button class="icon-btn" data-opt="${idx}" title="Опции">⋮</button>
        </div>
      </div>
    `;
  }).join('');
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
  // Загрузка локальных MP3
  $('local-mp3-input').onchange = async e => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    for (const f of files) {
      const cleanName = f.name.replace(/\.[^/.]+$/, '');
      const parts = cleanName.split(' - ');
      const track = {
        id: 'loc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        artist: parts.length > 1 ? parts[0].trim() : 'Local Audio',
        title: parts.length > 1 ? parts.slice(1).join(' - ').trim() : parts[0].trim(),
        duration: 'MP3',
        size: Math.max(1, Math.round(f.size / 1024 / 1024)) + ' MB',
        kbps: '320 Kb',
        source: 'Local'
      };
      await TrackDB.save(track, f);
    }
    await refreshSavedIds();
    showToast(`Добавлено файлов: ${files.length}`);
    $('drawer-backdrop').click();
    State.nav = 'MY MUSIC';
    loadSection();
  };

  // Управление мини-плеером и развёрнутым плеером
  $('mini-player').onclick = e => {
    if (e.target.id === 'mini-play-btn') {
      audio.paused ? audio.play() : audio.pause();
    } else {
      $('full-player').classList.remove('hidden');
    }
  };

  $('fp-collapse').onclick = () => {
    $('full-player').classList.add('hidden');
    $('fp-popup-menu').classList.add('hidden');
  };

  $('fp-play').onclick = () => (audio.paused ? audio.play() : audio.pause());
  $('fp-next').onclick = nextTrack;
  $('fp-prev').onclick = prevTrack;

  $('fp-repeat').onclick = () => {
    State.repeat = !State.repeat;
    audio.loop = State.repeat;
    $('fp-repeat').classList.toggle('active', State.repeat);
    showToast(State.repeat ? 'Повтор трека включён' : 'Повтор выключен');
  };

  $('fp-shuffle').onclick = () => {
    State.shuffle = !State.shuffle;
    $('fp-shuffle').classList.toggle('active', State.shuffle);
    showToast(State.shuffle ? 'Перемешивание включено' : 'Перемешивание выключено');
  };

  $('fp-download').onclick = () => {
    const t = State.playlist[State.currentIndex];
    if (t) downloadTrack(t);
  };
  // Выпадающее меню ⋮ в плеере
  $('fp-more').onclick = e => {
    e.stopPropagation();
    $('fp-popup-menu').classList.toggle('hidden');
  };

  $('full-player').onclick = e => {
    if (!e.target.closest('#fp-popup-menu') && e.target.id !== 'fp-more') {
      $('fp-popup-menu').classList.add('hidden');
    }
  };

  $('fp-popup-menu').onclick = async e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    $('fp-popup-menu').classList.add('hidden');
    const act = btn.dataset.action;
    const t = State.playlist[State.currentIndex];

    if (act === 'all-tracks' && t) {
      $('fp-collapse').click();
      setLoading(true, `Все треки: ${t.artist}`);
      const list = await MusicAPI.searchTracks(t.artist);
      setLoading(false);
      renderTrackList(list);
    } else if (act === 'info' && t) {
      openModal('Information', `<b>Исполнитель:</b> ${esc(t.artist)}<br><b>Трек:</b> ${esc(t.title)}<br><b>Источник:</b> ${t.source}<br><b>Качество:</b> ${t.kbps}`);
    } else if (act === 'share' && t) {
      navigator.clipboard?.writeText(`${t.artist} - ${t.title}`);
      showToast('Название скопировано в буфер');
    } else if (act === 'eq') {
      initEqualizer();
      openModal('Equalizer', `
        <label>Басы (Bass Boost):</label>
        <input type="range" id="eq-bass" min="-15" max="15" value="0" />
        <label>Высокие частоты (Treble):</label>
        <input type="range" id="eq-treble" min="-15" max="15" value="0" />
      `);
      $('eq-bass').oninput = ev => { if (bassFilter) bassFilter.gain.value = Number(ev.target.value); };
      $('eq-treble').oninput = ev => { if (trebleFilter) trebleFilter.gain.value = Number(ev.target.value); };
    } else if (act === 'timer') {
      openModal('Sleep Timer', `
        <label>Остановить музыку через:</label>
        <select id="timer-sel">
          <option value="0">Выключить таймер</option>
          <option value="5">5 минут</option>
          <option value="15">15 минут</option>
          <option value="30">30 минут</option>
          <option value="60">60 минут</option>
        </select>
      `);
      $('timer-sel').onchange = ev => {
        clearTimeout(State.sleepTimerId);
        const mins = Number(ev.target.value);
        if (mins > 0) {
          State.sleepTimerId = setTimeout(() => {
            audio.pause();
            showToast('Музыка остановлена по таймеру');
          }, mins * 60000);
          showToast(`Таймер на ${mins} мин.`);
        } else {
          showToast('Таймер отключён');
        }
      };
    } else if (act === 'delete' && t) {
      await TrackDB.remove(t.id);
      await refreshSavedIds();
      showToast('Удалено из MY MUSIC');
    } else if (act === 'add-local') {
      $('local-mp3-input').click();
    } else if (act === 'fav' && t) {
      downloadTrack(t);
    }
  };

  // Прогресс аудио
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
  $('fp-seek').oninput = e => {
    if (audio.duration) audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
  };

  // Старт приложения
  loadSection();
});
    
