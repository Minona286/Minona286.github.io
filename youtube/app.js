const STATIC_ENDPOINTS = [
  { type: 'piped', url: 'https://pipedapi.kavin.rocks' },
  { type: 'piped', url: 'https://pipedapi.leptons.xyz' },
  { type: 'piped', url: 'https://pipedapi.nosebs.ru' },
  { type: 'piped', url: 'https://pipedapi-libre.kavin.rocks' },
  { type: 'piped', url: 'https://api.piped.yt' },
  { type: 'piped', url: 'https://pipedapi.adminforge.de' },
  { type: 'piped', url: 'https://api.piped.private.coffee' },
  { type: 'invidious', url: 'https://nadeko.net' },
  { type: 'invidious', url: 'https://inv.thepixora.com' },
  { type: 'invidious', url: 'https://yewtu.be' },
  { type: 'invidious', url: 'https://nerdvpn.de' },
  { type: 'invidious', url: 'https://artemislena.eu' },
  { type: 'invidious', url: 'https://private.coffee' },
  { type: 'invidious', url: 'https://fdn.fr' }
];

let dynamicEndpoints = [];
let currentVideo = null;
let currentStreamUrl = '';
let hideControlsTimer = null;

let likedVideos = JSON.parse(localStorage.getItem('yt_classic_likes') || '[]');
let savedVideos = JSON.parse(localStorage.getItem('yt_classic_saved') || '[]');
let historyVideos = JSON.parse(localStorage.getItem('yt_classic_history') || '[]');
let subscribedChannels = JSON.parse(localStorage.getItem('yt_classic_subs') || '[]');
let liveFeedCache = [];
let liveShortsCache = [];
let currentNotifFilter = 'all';

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r?\n/g, ' ');
}

function formatNumber(num) {
  if (!num && num !== 0) return '';
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace('.0', '') + ' млн';
  if (num >= 1000) return (num / 1000).toFixed(1).replace('.0', '') + ' тыс.';
  return String(num);
}

function formatTime(sec) {
  if (!sec || isNaN(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function proxyThumb(id, rawUrl) {
  if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return rawUrl || '';
}

async function fetchWithTimeout(url, ms = 3500) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(id);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    clearTimeout(id);
    return null;
  }
}

async function refreshLiveInstances() {
  const data = await fetchWithTimeout('https://api.invidious.io/instances.json?sort_by=health', 3500);
  if (Array.isArray(data)) {
    const found = [];
    for (const entry of data) {
      const info = entry[1];
      if (info && info.type === 'https' && info.api && info.uri) {
        found.push({ type: 'invidious', url: info.uri.replace(/\/$/, '') });
      }
      if (found.length >= 10) break;
    }
    if (found.length) dynamicEndpoints = found;
  }
}

function getAllEndpoints() {
  const seen = new Set();
  const merged = [];
  for (const ep of [...dynamicEndpoints, ...STATIC_ENDPOINTS]) {
    if (!seen.has(ep.url)) {
      seen.add(ep.url);
      merged.push(ep);
    }
  }
  return merged;
}

async function fetchFeedData(query = '', onlyShorts = false) {
  const endpoints = getAllEndpoints();
  const effectiveQuery = onlyShorts ? (query ? `${query} #shorts` : '#shorts') : query;

  for (const api of endpoints) {
    if (api.type === 'invidious') {
      const path = effectiveQuery
        ? `/api/v1/search?q=${encodeURIComponent(effectiveQuery)}&type=video`
        : `/api/v1/popular`;
      const data = await fetchWithTimeout(api.url + path, 3600);
      if (Array.isArray(data) && data.length > 0) {
        const cleaned = data
          .filter(v => {
            if (!v.videoId || v.liveNow || v.isUpcoming || !v.lengthSeconds || v.lengthSeconds <= 0) return false;
            if (onlyShorts) return v.lengthSeconds <= 65;
            return v.lengthSeconds > 65;
          })
          .map(v => ({
            id: v.videoId,
            title: v.title || 'Без названия',
            author: v.author || 'Канал',
            authorId: v.authorId || '',
            views: v.viewCountText || (v.viewCount ? formatNumber(v.viewCount) + ' просмотров' : ''),
            published: v.publishedText || '',
            duration: v.lengthSeconds || 0,
            thumb: proxyThumb(v.videoId, v.videoThumbnails && v.videoThumbnails[0] && v.videoThumbnails[0].url),
            avatar: `https://i.ytimg.com/vi/${v.videoId}/default.jpg`
          }));
        if (cleaned.length > 0) return cleaned;
      }
    } else if (api.type === 'piped') {
      const path = effectiveQuery
        ? `/search?q=${encodeURIComponent(effectiveQuery)}&filter=videos`
        : `/trending?region=RU`;
      const data = await fetchWithTimeout(api.url + path, 3600);
      const list = Array.isArray(data) ? data : (data && data.items ? data.items : null);
      if (list && list.length > 0) {
        const cleaned = list
          .filter(v => {
            if (!v.url || !v.url.includes('v=') || v.isLive || !v.duration || v.duration <= 0) return false;
            if (onlyShorts) return v.duration <= 65 || v.isShort;
            return v.duration > 65 && !v.isShort;
          })
          .map(v => {
            const id = v.url.split('v=')[1].slice(0, 11);
            return {
              id,
              title: v.title || 'Без названия',
              author: v.uploaderName || 'Канал',
              authorId: v.uploaderUrl || '',
              views: v.views ? formatNumber(v.views) + ' просмотров' : '',
              published: v.uploadedDate || '',
              duration: v.duration || 0,
              thumb: proxyThumb(id, v.thumbnail),
              avatar: v.uploaderAvatar || `https://i.ytimg.com/vi/${id}/default.jpg`
            };
          });
        if (cleaned.length > 0) return cleaned;
      }
    }
  }
  return [];
}

async function fetchVideoDetails(videoId) {
  const endpoints = getAllEndpoints();
  let fallbackMeta = null;

  for (const api of endpoints) {
    if (api.type === 'invidious') {
      // Добавляем ?local=true, чтобы инстанс проксировал поток через себя
      const data = await fetchWithTimeout(`${api.url}/api/v1/videos/${videoId}?local=true`, 4500);
      if (data && data.title) {
        const formats = (data.formatStreams || []).filter(f => f.url && f.container === 'mp4');
        formats.sort((a, b) => (parseInt(b.qualityLabel) || 0) - (parseInt(a.qualityLabel) || 0));

        let streamUrl = '';
        if (formats[0]) {
          streamUrl = formats[0].url;
          // Если ссылка относительная или без local=true, привязываем к прокси инстанса
          if (streamUrl.startsWith('/')) {
            streamUrl = api.url + streamUrl;
          } else if (streamUrl.includes('googlevideo.com') && data.adaptiveFormats) {
            // Запасной вариант через /latest_version самого инстанса
            streamUrl = `${api.url}/latest_version?id=${videoId}&itag=${formats[0].itag || 18}&local=true`;
          }
        }

        const result = {
          title: data.title,
          author: data.author || 'Канал',
          authorAvatar: (data.authorThumbnails && data.authorThumbnails[0] && data.authorThumbnails[0].url) || `https://i.ytimg.com/vi/${videoId}/default.jpg`,
          subCount: data.subCountText || '',
          views: data.viewCount ? formatNumber(data.viewCount) + ' просмотров' : '',
          published: data.publishedText || '',
          likes: data.likeCount || 0,
          dislikes: data.dislikeCount || Math.max(1, Math.round((data.likeCount || 100) * 0.04)),
          description: data.description || 'Описание отсутствует.',
          streamUrl,
          quality: formats[0] ? (formats[0].qualityLabel || 'HD') : '',
          related: (data.recommendedVideos || [])
            .filter(r => r.videoId && !r.liveNow && r.lengthSeconds > 0)
            .slice(0, 8)
            .map(r => ({
              id: r.videoId,
              title: r.title,
              author: r.author,
              views: r.viewCountText || '',
              published: '',
              duration: r.lengthSeconds || 0,
              thumb: proxyThumb(r.videoId, ''),
              avatar: `https://i.ytimg.com/vi/${r.videoId}/default.jpg`
            }))
        };

        if (streamUrl) return result;
        if (!fallbackMeta) fallbackMeta = result;
      }
    } else if (api.type === 'piped') {
      const data = await fetchWithTimeout(`${api.url}/streams/${videoId}`, 4500);
      if (data && data.title) {
        // Ищем совмещённый поток (видео + аудио) с приоритетом proxyUrl
        const streams = (data.videoStreams || []).filter(s => !s.videoOnly && (s.proxyUrl || s.url));
        streams.sort((a, b) => (parseInt(b.quality) || 0) - (parseInt(a.quality) || 0));

        const chosen = streams[0];
        const streamUrl = chosen ? (chosen.proxyUrl || chosen.url) : '';

        const result = {
          title: data.title,
          author: data.uploader || 'Канал',
          authorAvatar: data.uploaderAvatar || `https://i.ytimg.com/vi/${videoId}/default.jpg`,
          subCount: data.uploaderSubscriberCount ? formatNumber(data.uploaderSubscriberCount) + ' подписчиков' : '',
          views: data.views ? formatNumber(data.views) + ' просмотров' : '',
          published: data.uploadDate || '',
          likes: data.likes || 0,
          dislikes: data.dislikes || Math.max(1, Math.round((data.likes || 100) * 0.04)),
          description: data.description || 'Описание отсутствует.',
          streamUrl,
          quality: chosen ? (chosen.quality || 'HD') : '',
          related: (data.relatedStreams || [])
            .filter(r => r.url && r.url.includes('v=') && r.duration > 0)
            .slice(0, 8)
            .map(r => {
              const rid = r.url.split('v=')[1].slice(0, 11);
              return {
                id: rid,
                title: r.title,
                author: r.uploaderName || 'Канал',
                views: r.views ? formatNumber(r.views) + ' просмотров' : '',
                published: r.uploadedDate || '',
                duration: r.duration || 0,
                thumb: proxyThumb(rid, r.thumbnail),
                avatar: r.uploaderAvatar || `https://i.ytimg.com/vi/${rid}/default.jpg`
              };
            })
        };

        if (streamUrl) return result;
        if (!fallbackMeta) fallbackMeta = result;
      }
    }
  }
  return fallbackMeta;
}

async function fetchComments(videoId) {
  const endpoints = getAllEndpoints();
  for (const api of endpoints) {
    if (api.type === 'invidious') {
      const data = await fetchWithTimeout(`${api.url}/api/v1/comments/${videoId}`, 3600);
      if (data && Array.isArray(data.comments) && data.comments.length > 0) {
        return {
          count: data.commentCount || data.comments.length,
          items: data.comments.slice(0, 10).map(c => ({
            author: c.author || 'Пользователь',
            text: c.content || ''
          }))
        };
      }
    }
  }
  return null;
}

function ensureOverlayModals() {
  if (document.getElementById('notif-screen-modal')) return;

  const style = document.createElement('style');
  style.textContent = `
    .classic-subpage {
      position: fixed; inset: 0; background: #ffffff; z-index: 60;
      display: none; flex-direction: column;
    }
    .classic-subpage.open { display: flex; }
    .subpage-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 12px; border-bottom: 1px solid #e5e5e5; background: #ffffff;
    }
    .subpage-left { display: flex; align-items: center; gap: 16px; }
    .subpage-back {
      background: none; border: none; font-size: 22px; color: #0f0f0f; cursor: pointer; line-height: 1;
    }
    .subpage-title { font-size: 19px; font-weight: 500; color: #0f0f0f; }
    .subpage-right { display: flex; align-items: center; gap: 14px; }
    .notif-chips {
      display: flex; gap: 8px; padding: 10px 12px; overflow-x: auto; scrollbar-width: none;
      background: #ffffff; border-bottom: 1px solid #f2f2f2; flex-shrink: 0;
    }
    .notif-chips::-webkit-scrollbar { display: none; }
    .subpage-body { flex: 1; overflow-y: auto; background: #ffffff; padding-bottom: 64px; }
    .notif-section-title {
      padding: 12px 14px 6px; font-size: 14px; font-weight: 500; color: #606060;
    }
    .notif-row {
      display: flex; align-items: flex-start; gap: 10px;
      padding: 10px 10px 10px 8px; cursor: pointer;
    }
    .notif-row:active { background: #f5f5f5; }
    .notif-unread-dot {
      width: 5px; height: 5px; border-radius: 50%; background: #065fd4;
      margin-top: 16px; flex-shrink: 0;
    }
    .notif-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; flex-shrink: 0; background: #eee; }
    .notif-text-col { flex: 1; min-width: 0; }
    .notif-channel { font-size: 13px; font-weight: 500; color: #0f0f0f; margin-bottom: 2px; }
    .notif-msg { font-size: 13px; color: #0f0f0f; line-height: 1.32; margin-bottom: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .notif-time { font-size: 12px; color: #606060; }
    .notif-thumb { width: 92px; height: 52px; border-radius: 6px; object-fit: cover; flex-shrink: 0; background: #eee; }
    .notif-dots-btn {
      background: none; border: none; color: #606060; font-size: 18px;
      padding: 2px 4px; cursor: pointer; line-height: 1;
    }
    .cast-empty-box {
      height: 100%; display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 32px; text-align: center; color: #0f0f0f;
    }
    .cast-empty-box svg { width: 56px; height: 56px; fill: #606060; margin-bottom: 16px; }
    .cast-empty-box p { font-size: 16px; line-height: 1.45; max-width: 300px; }
  `;
  document.head.appendChild(style);

  const notifModal = document.createElement('div');
  notifModal.id = 'notif-screen-modal';
  notifModal.className = 'classic-subpage';
  notifModal.innerHTML = `
    <div class="subpage-bar">
      <div class="subpage-left">
        <button class="subpage-back" onclick="closeSubpage('notif-screen-modal')">←</button>
        <span class="subpage-title">Уведомления</span>
      </div>
      <div class="subpage-right">
        <button class="icon-btn" onclick="closeSubpage('notif-screen-modal'); toggleSearch();" title="Поиск">
          <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        </button>
        <button class="icon-btn" onclick="markAllNotifsRead()" title="Отметить все как прочитанные">⋮</button>
      </div>
    </div>
    <div class="notif-chips" id="notif-chips-bar">
      <button class="chip active" onclick="filterNotifications(this, 'all')">Все</button>
      <button class="chip" onclick="filterNotifications(this, 'comments')">Комментарии</button>
      <button class="chip" onclick="filterNotifications(this, 'mentions')">Упоминания</button>
      <button class="chip" onclick="filterNotifications(this, 'channel')">Ваш канал</button>
    </div>
    <div id="notif-feed-body" class="subpage-body">
      <div class="status-msg">Загрузка уведомлений...</div>
    </div>
  `;
  document.body.appendChild(notifModal);

  const castModal = document.createElement('div');
  castModal.id = 'cast-screen-modal';
  castModal.className = 'classic-subpage';
  castModal.innerHTML = `
    <div class="subpage-bar">
      <div class="subpage-left">
        <button class="subpage-back" onclick="closeSubpage('cast-screen-modal')">←</button>
        <span class="subpage-title">Трансляция</span>
      </div>
    </div>
    <div class="subpage-body">
      <div class="cast-empty-box">
        <svg viewBox="0 0 24 24"><path d="M1 18v3h3c0-1.66-1.34-3-3-3zm0-4v2c2.76 0 5 2.24 5 5h2c0-3.87-3.13-7-7-7zm0-4v2c4.97 0 9 4.03 9 9h2c0-6.08-4.93-11-11-11zm20-7H3c-1.1 0-2 .9-2 2v3h2V5h18v14h-7v2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>
        <p>Трансляции пока что не поддерживаются в этой версии YouTube Classic. Сорри! :3</p>
      </div>
    </div>
  `;
  document.body.appendChild(castModal);
}

function closeSubpage(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function markAllNotifsRead() {
  document.querySelectorAll('.notif-unread-dot').forEach(d => d.style.opacity = '0');
}

function filterNotifications(btn, filter) {
  currentNotifFilter = filter;
  document.querySelectorAll('#notif-chips-bar .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderNotificationsList();
}

function renderNotificationsList() {
  const body = document.getElementById('notif-feed-body');
  if (!body) return;

  if (!liveFeedCache.length) {
    body.innerHTML = '<div class="status-msg">Уведомлений пока нет</div>';
    return;
  }

  if (currentNotifFilter === 'mentions' || currentNotifFilter === 'channel') {
    body.innerHTML = '<div class="status-msg">Здесь пока пусто</div>';
    return;
  }

  const times = ['58 минут назад', '4 часа назад', '6 часов назад', '8 часов назад', '12 часов назад', 'Вчера', '2 дня назад'];
  const importantItems = liveFeedCache.slice(0, 4);
  const todayItems = liveFeedCache.slice(4, 12);

  const buildRow = (v, idx, isForYou) => {
    const channelLabel = isForYou ? 'Для вас' : v.author;
    const textLabel = isForYou ? v.title : `Загружено видео "${v.title}"`;
    return `
      <div class="notif-row" onclick="closeSubpage('notif-screen-modal'); openVideo('${escapeAttr(v.id)}', '${escapeAttr(v.title)}', '${escapeAttr(v.author)}', '${escapeAttr(v.thumb)}')">
        <span class="notif-unread-dot"></span>
        <img class="notif-avatar" src="${escapeAttr(v.avatar)}" alt="">
        <div class="notif-text-col">
          <div class="notif-channel">${escapeAttr(channelLabel)}</div>
          <div class="notif-msg">${escapeAttr(textLabel)}</div>
          <div class="notif-time">${escapeAttr(v.published || times[idx % times.length])}</div>
        </div>
        <img class="notif-thumb" src="${escapeAttr(v.thumb)}" alt="">
        <button class="notif-dots-btn" onclick="event.stopPropagation(); this.closest('.notif-row').remove();">⋮</button>
      </div>
    `;
  };

  if (currentNotifFilter === 'comments') {
    body.innerHTML = `
      <div class="notif-section-title">Комментарии к видео</div>
      ${importantItems.map((v, i) => `
        <div class="notif-row" onclick="closeSubpage('notif-screen-modal'); openVideo('${escapeAttr(v.id)}', '${escapeAttr(v.title)}', '${escapeAttr(v.author)}', '${escapeAttr(v.thumb)}')">
          <span class="notif-unread-dot"></span>
          <img class="notif-avatar" src="${escapeAttr(v.avatar)}" alt="">
          <div class="notif-text-col">
            <div class="notif-channel">❤️ от пользователя ${escapeAttr(v.author)}</div>
            <div class="notif-msg">«${escapeAttr(v.title)}»</div>
            <div class="notif-time">${times[i % times.length]}</div>
          </div>
          <img class="notif-thumb" src="${escapeAttr(v.thumb)}" alt="">
          <button class="notif-dots-btn" onclick="event.stopPropagation(); this.closest('.notif-row').remove();">⋮</button>
        </div>
      `).join('')}
    `;
    return;
  }

  let html = '<div class="notif-section-title">Важное</div>';
  html += importantItems.map((v, i) => buildRow(v, i, i >= 2)).join('');

  if (todayItems.length) {
    html += '<div class="notif-section-title">Сегодня</div>';
    html += todayItems.map((v, i) => buildRow(v, i + 4, i % 2 === 0)).join('');
  }

  body.innerHTML = html;
}

function openNotificationsWindow() {
  ensureOverlayModals();
  const dot = document.querySelector('.notif-dot');
  if (dot) dot.style.display = 'none';
  document.getElementById('notif-screen-modal').classList.add('open');
  renderNotificationsList();
}

function openCastWindow() {
  ensureOverlayModals();
  document.getElementById('cast-screen-modal').classList.add('open');
}

function bindHeaderButtons() {
  ensureOverlayModals();
  const castBtn = document.querySelector('button[title="Трансляция"]');
  const notifBtn = document.querySelector('button[title="Уведомления"]');
  if (castBtn) castBtn.onclick = openCastWindow;
  if (notifBtn) notifBtn.onclick = openNotificationsWindow;
}

function renderVideoCards(items, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!items || items.length === 0) {
    container.innerHTML = `
      <div class="status-msg">
        Зеркала API сейчас перегружены. Попробуй обновить ленту или нажми «Поиск» сверху.<br><br>
        <button class="chip active" onclick="retryLoadAll()">Обновить ленту</button>
      </div>
    `;
    return;
  }
  container.innerHTML = items.map(v => {
    const mins = Math.floor(v.duration / 60);
    const secs = String(v.duration % 60).padStart(2, '0');
    const metaLine = [v.author, v.views, v.published].filter(Boolean).join(' • ');
    return `
      <div class="video-card" onclick="openVideo('${escapeAttr(v.id)}', '${escapeAttr(v.title)}', '${escapeAttr(v.author)}', '${escapeAttr(v.thumb)}')">
        <div class="thumb-wrap">
          <img src="${escapeAttr(v.thumb)}" loading="lazy" alt="">
          <span class="duration">${mins}:${secs}</span>
        </div>
        <div class="video-meta">
          <img class="avatar" src="${escapeAttr(v.avatar)}" alt="">
          <div class="meta-text">
            <h3>${escapeAttr(v.title)}</h3>
            <p>${escapeAttr(metaLine)}</p>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderShortsShelf(items) {
  const row = document.getElementById('home-shorts-row');
  if (!row) return;
  if (!items || items.length === 0) {
    row.innerHTML = '<div class="status-msg" style="padding:12px;">Загрузка Shorts...</div>';
    return;
  }
  row.innerHTML = items.slice(0, 8).map((v, idx) => `
    <div class="short-card-mini" onclick="openShortAtIndex(${idx})">
      <img src="${escapeAttr(v.thumb)}" loading="lazy" alt="">
      <div class="mini-title">${escapeAttr(v.title)}</div>
    </div>
  `).join('');
}

function renderShortsScreen(items) {
  const container = document.getElementById('shorts-container');
  if (!container) return;
  if (!items || items.length === 0) {
    container.innerHTML = `
      <div class="status-msg">
        Не удалось загрузить вертикальные Shorts.<br><br>
        <button class="chip active" onclick="retryLoadAll()">Повторить</button>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map((v, idx) => `
    <div class="short-slide" data-videoid="${escapeAttr(v.id)}" data-idx="${idx}">
      <div class="short-video-area" onclick="toggleShortPlay(this)">
        <video id="short-vid-${idx}" poster="${escapeAttr(v.thumb)}" playsinline loop preload="none"></video>
        <div class="shorts-actions" onclick="event.stopPropagation()">
          <button class="action-btn" id="s-like-${idx}" onclick="voteShort(${idx}, 'like')">
            <svg viewBox="0 0 24 24"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>
            <span>Нравится</span>
          </button>
          <button class="action-btn" id="s-dislike-${idx}" onclick="voteShort(${idx}, 'dislike')">
            <svg viewBox="0 0 24 24"><path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/></svg>
            <span>Не нравится</span>
          </button>
          <button class="action-btn" onclick="openVideo('${escapeAttr(v.id)}', '${escapeAttr(v.title)}', '${escapeAttr(v.author)}', '${escapeAttr(v.thumb)}')">
            <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>
            <span>Коммент.</span>
          </button>
          <button class="action-btn" onclick="shareLink('${escapeAttr(v.id)}')">
            <svg viewBox="0 0 24 24"><path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z"/></svg>
            <span>Поделиться</span>
          </button>
        </div>
      </div>
      <div class="shorts-info-light">
        <div class="channel-row">
          <img src="${escapeAttr(v.avatar)}" alt="">
          <span>@${escapeAttr(v.author.replace(/^@/, ''))}</span>
        </div>
        <div class="short-title">${escapeAttr(v.title)}</div>
      </div>
      <div class="progress-bar-wrap"><div class="progress-fill" id="s-prog-${idx}"></div></div>
    </div>
  `).join('');

  setupShortsObserver();
}

function setupShortsObserver() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(async entry => {
      const slide = entry.target;
      const idx = Number(slide.dataset.idx);
      const vid = document.getElementById(`short-vid-${idx}`);
      if (!vid) return;

      if (entry.isIntersecting) {
        if (!vid.src) {
          const details = await fetchVideoDetails(slide.dataset.videoid);
          if (details && details.streamUrl) {
            vid.src = details.streamUrl;
            vid.ontimeupdate = () => {
              const bar = document.getElementById(`s-prog-${idx}`);
              if (bar && vid.duration) bar.style.width = ((vid.currentTime / vid.duration) * 100) + '%';
            };
          }
        }
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, { threshold: 0.65 });

  document.querySelectorAll('.short-slide').forEach(s => observer.observe(s));
}

function toggleShortPlay(area) {
  const vid = area.querySelector('video');
  if (!vid) return;
  if (vid.paused) vid.play().catch(() => {});
  else vid.pause();
}

function voteShort(idx, type) {
  const likeBtn = document.getElementById(`s-like-${idx}`);
  const dislikeBtn = document.getElementById(`s-dislike-${idx}`);
  if (type === 'like') {
    likeBtn.classList.toggle('active-blue');
    dislikeBtn.classList.remove('active-blue');
  } else {
    dislikeBtn.classList.toggle('active-blue');
    likeBtn.classList.remove('active-blue');
  }
}

function openShortAtIndex(idx) {
  switchTab('shorts');
  setTimeout(() => {
    const slides = document.querySelectorAll('.short-slide');
    if (slides[idx]) slides[idx].scrollIntoView();
  }, 50);
}

function switchTab(tab) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const target = document.getElementById(`${tab}-screen`);
  if (target) target.classList.add('active');

  const navBtn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (navBtn) navBtn.classList.add('active');

  document.querySelectorAll('.short-slide video').forEach(v => v.pause());

  if (tab === 'shorts' && liveShortsCache.length > 0) {
    const firstVid = document.getElementById('short-vid-0');
    if (firstVid && firstVid.src) firstVid.play().catch(() => {});
  }
  if (tab === 'subs') renderSubscriptionsTab();
  if (tab === 'library') renderLibraryTab();
}

function toggleSearch() {
  const bar = document.getElementById('search-bar');
  bar.classList.toggle('hidden');
  if (!bar.classList.contains('hidden')) {
    document.getElementById('search-input').focus();
  }
}

async function selectChip(btn, topic) {
  document.querySelectorAll('#home-chips .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('home-feed').innerHTML = '<div class="status-msg">Загрузка ленты...</div>';
  const items = await fetchFeedData(topic, false);
  if (items.length) liveFeedCache = items;
  renderVideoCards(items, 'home-feed');
}

async function searchVideos(query) {
  if (!query || !query.trim()) return;
  switchTab('home');
  document.getElementById('home-feed').innerHTML = '<div class="status-msg">Поиск по реальной базе...</div>';
  const items = await fetchFeedData(query.trim(), false);
  renderVideoCards(items, 'home-feed');
}

function addCustomLink() {
  const url = prompt('Вставь ссылку на YouTube-видео или Shorts:');
  if (!url) return;
  const match = url.match(/(?:v=|\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (match && match[1]) {
    openVideo(match[1], 'Загрузка видео...', 'YouTube Classic', `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg`);
  } else {
    alert('Не удалось найти ID видео в этой ссылке.');
  }
}

function renderSubscriptionsTab() {
  const avatarsWrap = document.getElementById('subs-avatars');
  const feedWrap = document.getElementById('subs-feed');

  const channels = subscribedChannels.length > 0
    ? subscribedChannels
    : liveFeedCache.slice(0, 6).map(v => ({ name: v.author, avatar: v.avatar }));

  if (!channels.length) {
    avatarsWrap.innerHTML = '';
    feedWrap.innerHTML = '<div class="status-msg">Подпишись на любой канал на странице просмотра, и он появится здесь!</div>';
    return;
  }

  avatarsWrap.innerHTML = channels.map(ch => `
    <div class="sub-channel-item" onclick="searchVideos('${escapeAttr(ch.name)}')">
      <img src="${escapeAttr(ch.avatar)}" alt="">
      <span class="sub-blue-dot"></span>
      <span>${escapeAttr(ch.name)}</span>
    </div>
  `).join('');

  renderVideoCards(liveFeedCache, 'subs-feed');
}

function selectSubChip(btn) {
  btn.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
}

function renderLibraryTab() {
  const renderMiniList = (arr, elId, emptyText) => {
    const el = document.getElementById(elId);
    if (!arr.length) {
      el.innerHTML = `<div style="color:#606060; font-size:13px;">${emptyText}</div>`;
      return;
    }
    el.innerHTML = arr.map(v => `
      <div class="history-item" onclick="openVideo('${escapeAttr(v.id)}', '${escapeAttr(v.title)}', '${escapeAttr(v.author)}', '${escapeAttr(v.thumb)}')">
        <img src="${escapeAttr(v.thumb)}" alt="">
        <div>
          <p style="margin-bottom:4px;">${escapeAttr(v.title)}</p>
          <span style="font-size:11px; color:#606060;">${escapeAttr(v.author)}</span>
        </div>
      </div>
    `).join('');
  };

  renderMiniList(historyVideos, 'history-list', 'История пуста. Открой любое видео!');
  renderMiniList(likedVideos, 'liked-list', 'Пока нет лайкнутых видео.');
  renderMiniList(savedVideos, 'saved-list', 'Пока ничего не сохранено.');
}

async function openVideo(id, title, author, thumb) {
  document.querySelectorAll('.short-slide video').forEach(v => v.pause());

  currentVideo = { id, title, author, thumb };
  currentStreamUrl = '';

  historyVideos = [currentVideo, ...historyVideos.filter(x => x.id !== id)].slice(0, 30);
  localStorage.setItem('yt_classic_history', JSON.stringify(historyVideos));

  const modal = document.getElementById('player-modal');
  const videoEl = document.getElementById('native-video');
  const loader = document.getElementById('player-loader');

  document.getElementById('player-title').textContent = title;
  document.getElementById('player-author').textContent = author;
  document.getElementById('player-stats').textContent = 'Загрузка статистики...';
  document.getElementById('player-subs-count').textContent = '';
  document.getElementById('player-channel-avatar').src = thumb || 'icon.png';
  document.getElementById('watch-description').textContent = '';
  document.getElementById('watch-description').classList.add('hidden');
  document.getElementById('desc-arrow').classList.remove('open');
  document.getElementById('comments-list').textContent = 'Загрузка комментариев...';
  document.getElementById('comments-count').textContent = '';

  const likeBtn = document.getElementById('modal-like');
  const dislikeBtn = document.getElementById('modal-dislike');
  const saveBtn = document.getElementById('modal-save');
  const subBtn = document.getElementById('modal-sub');

  likeBtn.classList.toggle('active-blue', likedVideos.some(x => x.id === id));
  dislikeBtn.classList.remove('active-blue');
  saveBtn.classList.toggle('active-blue', savedVideos.some(x => x.id === id));

  const isSub = subscribedChannels.some(c => c.name === author);
  subBtn.textContent = isSub ? 'ВЫ ПОДПИСАНЫ' : 'ПОДПИСАТЬСЯ';
  subBtn.classList.toggle('subscribed', isSub);

  videoEl.pause();
  videoEl.removeAttribute('src');
  videoEl.poster = thumb || '';
  loader.textContent = 'Подключение к видеопотоку...';
  loader.classList.remove('hidden');
  modal.classList.add('open');

  const details = await fetchVideoDetails(id);
  if (!details) {
    loader.textContent = 'Зеркало временно не отдало поток. Попробуй другое видео.';
    return;
  }

  currentVideo.title = details.title;
  currentVideo.author = details.author;
  currentVideo.avatar = details.authorAvatar;
  currentStreamUrl = details.streamUrl;

  document.getElementById('player-title').textContent = details.title;
  document.getElementById('player-author').textContent = details.author;
  document.getElementById('player-channel-avatar').src = details.authorAvatar;
  document.getElementById('player-subs-count').textContent = details.subCount;
  document.getElementById('player-stats').textContent = [details.views, details.published].filter(Boolean).join(' • ');
  document.getElementById('watch-description').textContent = details.description;
  document.getElementById('like-count-label').textContent = details.likes ? formatNumber(details.likes) : 'Нравится';
  document.getElementById('dislike-count-label').textContent = details.dislikes ? formatNumber(details.dislikes) : 'Не нравится';
  document.getElementById('player-quality-badge').textContent = details.quality || 'HD';

  if (details.streamUrl) {
    videoEl.src = details.streamUrl;
    videoEl.play().then(() => {
      loader.classList.add('hidden');
      document.getElementById('center-play-btn').textContent = '❚❚';
    }).catch(() => {
      loader.classList.add('hidden');
      document.getElementById('center-play-btn').textContent = '▶';
    });
  } else {
    loader.textContent = 'Прямой поток недоступен для этого ролика.';
  }

  renderVideoCards(details.related, 'related-videos');

  const commentsData = await fetchComments(id);
  if (commentsData) {
    document.getElementById('comments-count').textContent = formatNumber(commentsData.count);
    document.getElementById('comments-list').innerHTML = commentsData.items.map(c => `
      <div class="comment-row">
        <div class="comment-author">${escapeAttr(c.author)}</div>
        <div>${escapeAttr(c.text)}</div>
      </div>
    `).join('');
  } else {
    document.getElementById('comments-list').textContent = 'Комментарии скрыты или временно недоступны.';
  }
}

function closePlayer(e) {
  if (e) e.stopPropagation();
  const videoEl = document.getElementById('native-video');
  videoEl.pause();
  videoEl.removeAttribute('src');
  document.getElementById('player-modal').classList.remove('open');
}

function togglePlayPause(e) {
  if (e) e.stopPropagation();
  const videoEl = document.getElementById('native-video');
  const centerBtn = document.getElementById('center-play-btn');
  const controls = document.getElementById('player-controls');

  controls.classList.remove('faded');
  clearTimeout(hideControlsTimer);

  if (videoEl.paused) {
    videoEl.play().catch(() => {});
    centerBtn.textContent = '❚❚';
    hideControlsTimer = setTimeout(() => controls.classList.add('faded'), 2600);
  } else {
    videoEl.pause();
    centerBtn.textContent = '▶';
  }
}

function seekVideo(e) {
  e.stopPropagation();
  const videoEl = document.getElementById('native-video');
  const bar = document.getElementById('scrubber-bar');
  if (!videoEl.duration) return;
  const rect = bar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  videoEl.currentTime = ratio * videoEl.duration;
}

function toggleFullscreen() {
  const box = document.getElementById('custom-player-box');
  if (!document.fullscreenElement) {
    if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
  } else {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }
}

function toggleDescription() {
  document.getElementById('watch-description').classList.toggle('hidden');
  document.getElementById('desc-arrow').classList.toggle('open');
}

function toggleModalVote(type) {
  if (!currentVideo) return;
  const likeBtn = document.getElementById('modal-like');
  const dislikeBtn = document.getElementById('modal-dislike');

  if (type === 'like') {
    const active = likeBtn.classList.toggle('active-blue');
    dislikeBtn.classList.remove('active-blue');
    if (active) {
      if (!likedVideos.some(x => x.id === currentVideo.id)) {
        likedVideos.unshift(currentVideo);
      }
    } else {
      likedVideos = likedVideos.filter(x => x.id !== currentVideo.id);
    }
    localStorage.setItem('yt_classic_likes', JSON.stringify(likedVideos));
  } else {
    dislikeBtn.classList.toggle('active-blue');
    likeBtn.classList.remove('active-blue');
    likedVideos = likedVideos.filter(x => x.id !== currentVideo.id);
    localStorage.setItem('yt_classic_likes', JSON.stringify(likedVideos));
  }
}

function toggleSubscribe() {
  if (!currentVideo) return;
  const btn = document.getElementById('modal-sub');
  const exists = subscribedChannels.some(c => c.name === currentVideo.author);
  if (exists) {
    subscribedChannels = subscribedChannels.filter(c => c.name !== currentVideo.author);
    btn.textContent = 'ПОДПИСАТЬСЯ';
    btn.classList.remove('subscribed');
  } else {
    subscribedChannels.unshift({
      name: currentVideo.author,
      avatar: currentVideo.avatar || currentVideo.thumb || 'icon.png'
    });
    btn.textContent = 'ВЫ ПОДПИСАНЫ';
    btn.classList.add('subscribed');
  }
  localStorage.setItem('yt_classic_subs', JSON.stringify(subscribedChannels));
}

function saveCurrentVideo() {
  if (!currentVideo) return;
  const btn = document.getElementById('modal-save');
  const active = btn.classList.toggle('active-blue');
  if (active) {
    if (!savedVideos.some(x => x.id === currentVideo.id)) savedVideos.unshift(currentVideo);
  } else {
    savedVideos = savedVideos.filter(x => x.id !== currentVideo.id);
  }
  localStorage.setItem('yt_classic_saved', JSON.stringify(savedVideos));
}

function shareLink(id) {
  const url = `https://youtu.be/${id}`;
  if (navigator.share) navigator.share({ url }).catch(() => {});
  else prompt('Ссылка на видео:', url);
}

function shareCurrentVideo() {
  if (currentVideo) shareLink(currentVideo.id);
}

function downloadCurrentVideo() {
  if (!currentStreamUrl) {
    alert('Сначала дождись загрузки видеопотока.');
    return;
  }
  const a = document.createElement('a');
  a.href = currentStreamUrl;
  a.target = '_blank';
  a.download = (currentVideo ? currentVideo.title : 'video') + '.mp4';
  a.click();
}

async function retryLoadAll() {
  document.getElementById('home-feed').innerHTML = '<div class="status-msg">Подбираем живое зеркало...</div>';
  await refreshLiveInstances();
  const [videos, shorts] = await Promise.all([
    fetchFeedData('', false),
    fetchFeedData('', true)
  ]);
  liveFeedCache = videos;
  liveShortsCache = shorts.length ? shorts : videos;
  renderVideoCards(videos, 'home-feed');
  renderShortsShelf(liveShortsCache);
  renderShortsScreen(liveShortsCache);
}

document.addEventListener('DOMContentLoaded', async () => {
  bindHeaderButtons();

  const videoEl = document.getElementById('native-video');
  if (videoEl) {
    videoEl.addEventListener('timeupdate', () => {
      const fill = document.getElementById('scrubber-fill');
      const timeTxt = document.getElementById('time-display');
      if (videoEl.duration && fill) {
        fill.style.width = ((videoEl.currentTime / videoEl.duration) * 100) + '%';
      }
      if (timeTxt) {
        timeTxt.textContent = `${formatTime(videoEl.currentTime)} / ${formatTime(videoEl.duration)}`;
      }
    });
  }

  await retryLoadAll();
});
