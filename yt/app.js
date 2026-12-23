const INVIDIOUS_INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
  'https://yewtu.be',
  'https://invidious.privacyredirect.com'
];

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://api.piped.private.coffee'
];

const SHORTS_DATA = [
  { id: 'dQw4w9WgXcQ', author: '@ClassicVibe', title: 'Тот самый старый интерфейс со старыми залитыми иконками', likes: '5,9 тыс.' },
  { id: 'aqz-KE-bpKQ', author: '@BlenderStudio', title: 'Big Buck Bunny — тест вертикального плеера в белой теме', likes: '12 тыс.' },
  { id: 'jNQXAC9IVRw', author: '@jawed', title: 'Me at the zoo — первое видео на YouTube', likes: '14 млн' }
];

const DEFAULT_SUBS = [
  { name: 'Circuit Info', avatar: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/default.jpg', unread: true },
  { name: 'Mr. Smirk', avatar: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/default.jpg', unread: true },
  { name: 'Lin ASMR', avatar: 'https://i.ytimg.com/vi/jNQXAC9IVRw/default.jpg', unread: true },
  { name: 'The Game...', avatar: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg', unread: false },
  { name: 'Outfit7 Arc', avatar: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/mqdefault.jpg', unread: false }
];

const FALLBACK_VIDEOS = [
  { id: 'dQw4w9WgXcQ', title: 'Rick Astley - Never Gonna Give You Up (Official Video)', author: 'Rick Astley', views: '1,5 млрд', dur: '3:32' },
  { id: 'aqz-KE-bpKQ', title: 'Big Buck Bunny 60fps 4K - Official Blender Foundation Short Film', author: 'Blender', views: '24 млн', dur: '10:34' },
  { id: 'jNQXAC9IVRw', title: 'Me at the zoo', author: 'jawed', views: '340 млн', dur: '0:19' },
  { id: '9bZkp7q19f0', title: 'PSY - GANGNAM STYLE(강남스타일) M/V', author: 'officialpsy', views: '5,3 млрд', dur: '4:12' },
  { id: 'kJQP7kiw5Fk', title: 'Luis Fonsi - Despacito ft. Daddy Yankee', author: 'Luis Fonsi', views: '8,6 млрд', dur: '4:41' }
];

let likedVideos = JSON.parse(localStorage.getItem('yt_classic_likes') || '[]');
let watchHistory = JSON.parse(localStorage.getItem('yt_classic_history') || '[]');
let subscriptions = JSON.parse(localStorage.getItem('yt_classic_subs') || JSON.stringify(DEFAULT_SUBS));
let currentVideo = null;

function switchTab(tab) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById(`${tab}-screen`).classList.add('active');
  const activeBtn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  document.getElementById('main-header').style.display = (tab === 'shorts') ? 'none' : 'block';

  if (tab === 'subs') renderSubsTab();
  if (tab === 'library') renderLibraryTab();
}

function toggleSearch() {
  const bar = document.getElementById('search-bar');
  bar.classList.toggle('hidden');
  if (!bar.classList.contains('hidden')) {
    document.getElementById('search-input').focus();
  }
}

function selectChip(el, query) {
  document.querySelectorAll('#home-chips .chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  if (!query) loadTrending();
  else searchVideos(query);
}

function selectSubChip(el) {
  el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
}

function renderHomeShorts() {
  const row = document.getElementById('home-shorts-row');
  row.innerHTML = SHORTS_DATA.map((item, idx) => `
    <div class="short-card-mini" onclick="openShortAt(${idx})">
      <img src="https://i.ytimg.com/vi/${item.id}/hqdefault.jpg" alt="">
      <div class="mini-title">${item.title}</div>
    </div>
  `).join('');
}

function openShortAt(index) {
  switchTab('shorts');
  const container = document.getElementById('shorts-container');
  const slides = container.querySelectorAll('.short-slide');
  if (slides[index]) slides[index].scrollIntoView();
}

function renderShortsScreen() {
  const container = document.getElementById('shorts-container');
  container.innerHTML = SHORTS_DATA.map((item, idx) => `
    <div class="short-slide">
      <div class="short-video-area">
        <iframe src="https://www.youtube.com/embed/${item.id}?rel=0&modestbranding=1&playsinline=1&controls=0&loop=1&playlist=${item.id}" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        
        <div class="shorts-actions">
          <button class="action-btn" id="s-like-${idx}" onclick="voteShort(${idx}, 'like', '${item.id}', '${item.title.replace(/'/g, '')}')">
            <svg viewBox="0 0 24 24"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>
            <span>${item.likes}</span>
          </button>

          <button class="action-btn" id="s-dislike-${idx}" onclick="voteShort(${idx}, 'dislike')">
            <svg viewBox="0 0 24 24"><path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/></svg>
            <span>Не нравится</span>
          </button>

          <button class="action-btn" onclick="alert('Комментарии в разработке!')">
            <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>
            <span>Комм...овать</span>
          </button>

          <button class="action-btn" onclick="shareVideo('${item.id}')">
            <svg viewBox="0 0 24 24"><path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z"/></svg>
            <span>Поделиться</span>
          </button>

          <button class="action-btn" onclick="alert('Ремикс недоступен в веб-версии')">
            <svg viewBox="0 0 24 24"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0020 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 004 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg>
            <span>Ремикс</span>
          </button>
        </div>
      </div>

      <div class="shorts-info-light">
        <div class="channel-row">
          <img src="https://i.ytimg.com/vi/${item.id}/default.jpg" alt="">
          <span>${item.author}</span>
        </div>
        <div class="short-title">${item.title}</div>
      </div>
      <div class="progress-bar-wrap"><div class="progress-fill"></div></div>
    </div>
  `).join('');
}

function voteShort(idx, type, videoId, title) {
  const likeBtn = document.getElementById(`s-like-${idx}`);
  const dislikeBtn = document.getElementById(`s-dislike-${idx}`);
  if (type === 'like') {
    const active = likeBtn.classList.toggle('active-blue');
    dislikeBtn.classList.remove('active-blue');
    if (active && !likedVideos.some(v => v.id === videoId)) {
      likedVideos.unshift({ id: videoId, title, author: 'Shorts' });
      localStorage.setItem('yt_classic_likes', JSON.stringify(likedVideos));
    }
  } else {
    dislikeBtn.classList.toggle('active-blue');
    likeBtn.classList.remove('active-blue');
  }
}

function renderSubsTab() {
  const avContainer = document.getElementById('subs-avatars');
  avContainer.innerHTML = subscriptions.map((sub, idx) => `
    <div class="sub-channel-item" onclick="filterByChannel(${idx})">
      <img src="${sub.avatar}" alt="">
      ${sub.unread ? '<span class="sub-blue-dot"></span>' : ''}
      <span>${sub.name}</span>
    </div>
  `).join('');

  renderCards(FALLBACK_VIDEOS.slice(0, 3), 'subs-feed');
}

function filterByChannel(idx) {
  subscriptions[idx].unread = false;
  localStorage.setItem('yt_classic_subs', JSON.stringify(subscriptions));
  renderSubsTab();
  searchVideosToFeed(subscriptions[idx].name, 'subs-feed');
}

function renderLibraryTab() {
  const histEl = document.getElementById('history-list');
  if (watchHistory.length) {
    histEl.innerHTML = watchHistory.map(v => `
      <div class="history-item" onclick="openPlayer('${v.id}', '${escAttr(v.title)}', '${escAttr(v.author)}')">
        <img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg">
        <div>${escHtml(v.title)}<br><span style="color:#606060;font-weight:400;font-size:12px;">${escHtml(v.author)}</span></div>
      </div>
    `).join('');
  }

  const likedEl = document.getElementById('liked-list');
  if (likedVideos.length) {
    likedEl.innerHTML = likedVideos.map(v => `
      <div class="history-item" onclick="openPlayer('${v.id}', '${escAttr(v.title)}', '${escAttr(v.author || 'YouTube')}')">
        <img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg">
        <div>${escHtml(v.title)}</div>
      </div>
    `).join('');
  }
}

function addCustomLink() {
  const url = prompt('Вставь ссылку на любое видео или Shorts с YouTube:');
  if (!url) return;
  const match = url.match(/(?:v=|\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (match && match[1]) {
    openPlayer(match[1], 'Видео по твоей ссылке', 'YouTube Classic');
  } else {
    alert('Не удалось найти ID видео в этой ссылке.');
  }
}

function shareVideo(id) {
  const url = `https://youtu.be/${id}`;
  if (navigator.share) navigator.share({ url });
  else prompt('Скопируй ссылку на видео:', url);
}

// Безопасное экранирование кавычек и спецсимволов, чтобы клик по карточке никогда не ломался
function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/'/g, '&#39;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n|\r/g, ' ');
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function fetchWithTimeout(url, ms = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) return await res.json();
  } catch (e) {
    clearTimeout(timer);
  }
  return null;
}

async function fetchVideosSmart(type, query = '') {
  // 1. Invidious API (используем популярные видео для главной вместо зависших стримов)
  for (const base of INVIDIOUS_INSTANCES) {
    const endpoint = type === 'trending'
      ? `${base}/api/v1/popular`
      : `${base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`;
    const data = await fetchWithTimeout(endpoint);
    if (Array.isArray(data) && data.length > 0) {
      const filtered = data.filter(v => v.videoId && !v.liveNow && (v.lengthSeconds || 0) > 0);
      if (filtered.length > 0) {
        return filtered.map(v => ({
          id: v.videoId,
          title: v.title || 'Видео',
          author: v.author || 'Канал',
          views: v.viewCount ? Math.round(v.viewCount / 1000) + ' тыс.' : '',
          dur: formatDur(v.lengthSeconds),
          thumb: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
          avatar: `https://i.ytimg.com/vi/${v.videoId}/default.jpg`
        }));
      }
    }
  }

  // 2. Piped API (фильтруем стримы с duration <= 0 или isLive)
  for (const base of PIPED_INSTANCES) {
    const endpoint = type === 'trending'
      ? `${base}/trending?region=RU`
      : `${base}/search?q=${encodeURIComponent(query)}&filter=videos`;
    const data = await fetchWithTimeout(endpoint);
    const items = Array.isArray(data) ? data : (data && data.items ? data.items : null);
    if (items && items.length > 0) {
      const filtered = items.filter(i => i.url && i.url.includes('v=') && !i.isLive && (i.duration || 0) > 0);
      if (filtered.length > 0) {
        return filtered.map(v => {
          const id = v.url.split('v=')[1].slice(0, 11);
          return {
            id,
            title: v.title || 'Видео',
            author: v.uploaderName || 'Канал',
            views: v.views ? Math.round(v.views / 1000) + ' тыс.' : '',
            dur: formatDur(v.duration),
            thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
            avatar: `https://i.ytimg.com/vi/${id}/default.jpg`
          };
        });
      }
    }
  }
  return null;
}

function formatDur(sec) {
  const total = Math.max(1, Math.floor(sec || 0));
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

async function loadTrending() {
  renderCards(FALLBACK_VIDEOS, 'home-feed');
  const videos = await fetchVideosSmart('trending');
  if (videos && videos.length > 0) {
    renderCards(videos, 'home-feed');
  }
}

async function searchVideos(query) {
  if (!query.trim()) return;
  switchTab('home');
  searchVideosToFeed(query, 'home-feed');
}

async function searchVideosToFeed(query, targetId) {
  const feed = document.getElementById(targetId);
  feed.innerHTML = '<div class="status-msg">Поиск видео...</div>';
  const videos = await fetchVideosSmart('search', query);
  if (videos && videos.length > 0) {
    renderCards(videos, targetId);
  } else {
    feed.innerHTML = '<div class="status-msg">Зеркала поиска сейчас недоступны в твоей сети. Ты можешь открыть любое видео по прямой ссылке через кнопку «+» внизу!</div>';
  }
}

function renderCards(list, targetId) {
  const feed = document.getElementById(targetId);
  feed.innerHTML = list.map(v => {
    const safeTitle = escAttr(v.title);
    const safeAuthor = escAttr(v.author);
    return `
      <div class="video-card" onclick="openPlayer('${v.id}', '${safeTitle}', '${safeAuthor}')">
        <div class="thumb-wrap">
          <img src="${v.thumb || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}" loading="lazy">
          <span class="duration">${v.dur}</span>
        </div>
        <div class="video-meta">
          <img class="avatar" src="${v.avatar || `https://i.ytimg.com/vi/${v.id}/default.jpg`}">
          <div class="meta-text">
            <h3>${escHtml(v.title)}</h3>
            <p>${escHtml(v.author)}${v.views ? ' • ' + v.views + ' просмотров' : ''}</p>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openPlayer(id, title, author) {
  currentVideo = { id, title, author };
  document.getElementById('main-iframe').src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  document.getElementById('player-title').textContent = title;
  document.getElementById('player-author').textContent = author;
  document.getElementById('modal-like').classList.remove('active-blue');
  document.getElementById('modal-dislike').classList.remove('active-blue');

  const subBtn = document.getElementById('modal-sub');
  const isSub = subscriptions.some(s => s.name === author);
  subBtn.textContent = isSub ? 'Вы подписаны' : 'Подписаться';
  subBtn.classList.toggle('subscribed', isSub);

  document.getElementById('player-modal').classList.add('open');

  watchHistory = watchHistory.filter(v => v.id !== id);
  watchHistory.unshift(currentVideo);
  localStorage.setItem('yt_classic_history', JSON.stringify(watchHistory.slice(0, 30)));
}

function closePlayer() {
  document.getElementById('main-iframe').src = '';
  document.getElementById('player-modal').classList.remove('open');
}

function toggleModalVote(type) {
  const like = document.getElementById('modal-like');
  const dislike = document.getElementById('modal-dislike');
  if (type === 'like') {
    const active = like.classList.toggle('active-blue');
    dislike.classList.remove('active-blue');
    if (active && currentVideo && !likedVideos.some(v => v.id === currentVideo.id)) {
      likedVideos.unshift(currentVideo);
      localStorage.setItem('yt_classic_likes', JSON.stringify(likedVideos));
    }
  } else {
    dislike.classList.toggle('active-blue');
    like.classList.remove('active-blue');
  }
}

function toggleSubscribe() {
  if (!currentVideo) return;
  const subBtn = document.getElementById('modal-sub');
  const idx = subscriptions.findIndex(s => s.name === currentVideo.author);
  if (idx >= 0) {
    subscriptions.splice(idx, 1);
    subBtn.textContent = 'Подписаться';
    subBtn.classList.remove('subscribed');
  } else {
    subscriptions.unshift({
      name: currentVideo.author,
      avatar: `https://i.ytimg.com/vi/${currentVideo.id}/default.jpg`,
      unread: true
    });
    subBtn.textContent = 'Вы подписаны';
    subBtn.classList.add('subscribed');
  }
  localStorage.setItem('yt_classic_subs', JSON.stringify(subscriptions));
}

// Старт приложения
renderHomeShorts();
renderShortsScreen();
loadTrending();
