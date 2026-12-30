// === RETRO KITKAT LAUNCHER & SIDELOAD PACKAGE MANAGER ===

const STORAGE_KEY_APPS = 'kitkat_launcher_apps_v1';
const STORAGE_KEY_WALLPAPER = 'kitkat_launcher_wallpaper_v1';
const STORAGE_KEY_UNKNOWN_SOURCES = 'kitkat_launcher_unknown_sources_v1';
const STORAGE_KEY_IPC_STATE = 'kitkat_launcher_ipc_bridge_v1';

// Генератор векторных иконок (Data URI SVG), чтобы иконки работали без внешних картинок
function makeSvgIcon(bg1, bg2, symbolSvg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="96" height="96" rx="20" fill="url(#g)"/>
    ${symbolSvg}
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const DEFAULT_ICONS = {
  angryBirds: makeSvgIcon('#e53935', '#8e0000', '<circle cx="48" cy="52" r="26" fill="#d32f2f"/><polygon points="36,28 48,14 54,28" fill="#d32f2f"/><polygon points="48,54 64,60 48,66" fill="#ffb300"/><circle cx="41" cy="46" r="5" fill="#fff"/><circle cx="55" cy="46" r="5" fill="#fff"/><circle cx="42" cy="46" r="2.2" fill="#000"/><circle cx="54" cy="46" r="2.2" fill="#000"/><path d="M32 37 L47 43 M64 37 L49 43" stroke="#111" stroke-width="4.5" stroke-linecap="round"/>'),
  browser: makeSvgIcon('#42a5f5', '#1565c0', '<circle cx="48" cy="48" r="28" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="48" cy="48" rx="14" ry="28" fill="none" stroke="#fff" stroke-width="4"/><line x1="20" y1="48" x2="76" y2="48" stroke="#fff" stroke-width="4"/>'),
  phone: makeSvgIcon('#66bb6a', '#2e7d32', '<path d="M34 26 L42 26 L46 38 L39 43 C43 51 49 57 57 61 L62 54 L74 58 L74 66 C74 71 69 74 64 74 C42 74 26 58 26 36 C26 31 29 26 34 26 Z" fill="#fff"/>'),
  messenger: makeSvgIcon('#26c6da', '#00838f', '<path d="M24 30 H72 V58 H44 L30 70 V58 H24 Z" fill="#fff"/>'),
  settings: makeSvgIcon('#78909c', '#37474f', '<circle cx="48" cy="48" r="16" fill="none" stroke="#fff" stroke-width="7"/><circle cx="48" cy="48" r="26" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="9 7"/>'),
  installer: makeSvgIcon('#29b6f6', '#0277bd', '<path d="M32 42 L48 28 L64 42 V68 H32 Z" fill="#fff"/><path d="M48 38 V58 M41 51 L48 58 L55 51" stroke="#0277bd" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'),
  devtool: makeSvgIcon('#ffa726', '#ef6c00', '<rect x="24" y="26" width="48" height="44" rx="8" fill="#212121"/><text x="48" y="54" font-family="monospace" font-size="22" font-weight="bold" fill="#ffca28" text-anchor="middle">&lt;/&gt;</text>')
};

// Предустановленные системные и стартовые приложения
const BUILTIN_APPS = [
  {
    packageName: 'com.rovio.angrybirds',
    name: 'Angry Birds',
    versionName: '1.6.3',
    versionCode: 163,
    placement: 'desktop',
    type: 'iframe',
    url: 'https://funhtml5games.com?embed=angrybirds',
    icon: DEFAULT_ICONS.angryBirds,
    system: false,
    permissions: ['Доступ к хранилищу сохранений', 'Обмен данными с Apptivity DevTool']
  },
  {
    packageName: 'com.retro.packageinstaller',
    name: 'Установщик',
    versionName: '4.4.4',
    versionCode: 19,
    placement: 'desktop',
    type: 'builtin',
    builtinId: 'installer',
    icon: DEFAULT_ICONS.installer,
    system: true,
    permissions: ['Установка и обновление пакетов сайта']
  },
  {
    packageName: 'com.android.settings',
    name: 'Настройки',
    versionName: '4.4.4',
    versionCode: 19,
    placement: 'desktop',
    type: 'builtin',
    builtinId: 'settings',
    icon: DEFAULT_ICONS.settings,
    system: true,
    permissions: ['Управление обоями и источниками установки']
  },
  {
    packageName: 'com.android.dialer',
    name: 'Телефон',
    versionName: '4.4.4',
    versionCode: 19,
    placement: 'dock-left',
    type: 'builtin',
    builtinId: 'dialer',
    icon: DEFAULT_ICONS.phone,
    system: true,
    permissions: ['Набор системных USSD-кодов (*#*#4636#*#*)']
  },
  {
    packageName: 'com.retro.browser',
    name: 'Браузер',
    versionName: '4.4.4',
    versionCode: 19,
    placement: 'dock-left',
    type: 'builtin',
    builtinId: 'browser',
    icon: DEFAULT_ICONS.browser,
    system: true,
    permissions: ['Открытие веб-страниц и загрузка пакетов']
  },
  {
    packageName: 'com.retro.messenger',
    name: 'Сообщения',
    versionName: '2.11.4',
    versionCode: 211,
    placement: 'dock-right',
    type: 'builtin',
    builtinId: 'messenger',
    icon: DEFAULT_ICONS.messenger,
    system: false,
    permissions: ['Локальный чат и системные уведомления']
  },
  {
    packageName: 'com.mattel.dpsd.apptivity.AngryBirdsDevTool',
    name: 'AB DevTool',
    versionName: '0.2',
    versionCode: 2,
    placement: 'dock-right',
    type: 'builtin',
    builtinId: 'ab_devtool',
    icon: DEFAULT_ICONS.devtool,
    system: false,
    permissions: ['Отладка режимов Apptivity', 'Внедрение параметров в Angry Birds']
  }
];

let installedApps = [];
let activeApp = null;
let recentApps = [];
let pendingInstallManifest = null;
let unknownSourcesEnabled = true;

// === ИНИЦИАЛИЗАЦИЯ ===
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateClock();
  setInterval(updateClock, 10000);
  renderLauncher();
  initSideloadListeners();
  checkUrlDeepLinkInstall();
});

function loadState() {
  const savedApps = localStorage.getItem(STORAGE_KEY_APPS);
  if (savedApps) {
    try {
      installedApps = JSON.parse(savedApps);
    } catch (e) {
      installedApps = [...BUILTIN_APPS];
    }
  } else {
    installedApps = [...BUILTIN_APPS];
    saveApps();
  }

  const savedWall = localStorage.getItem(STORAGE_KEY_WALLPAPER);
  if (savedWall) {
    applyWallpaper(savedWall, false);
  }

  const savedUnknown = localStorage.getItem(STORAGE_KEY_UNKNOWN_SOURCES);
  if (savedUnknown !== null) {
    unknownSourcesEnabled = savedUnknown === 'true';
  }
}

function saveApps() {
  localStorage.setItem(STORAGE_KEY_APPS, JSON.stringify(installedApps));
}

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const el = document.getElementById('sb-clock');
  if (el) el.textContent = `${hh}:${mm}`;
}

// === ОТРИСОВКА РАБОЧЕГО СТОЛА, ДОКА И МЕНЮ ПРИЛОЖЕНИЙ ===
function renderLauncher() {
  const desktopGrid = document.getElementById('desktop-grid');
  const dockLeft = document.getElementById('dock-left');
  const dockRight = document.getElementById('dock-right');
  const drawerGrid = document.getElementById('drawer-grid');

  desktopGrid.innerHTML = '';
  dockLeft.innerHTML = '';
  dockRight.innerHTML = '';
  drawerGrid.innerHTML = '';

  installedApps.forEach(app => {
    // Элемент для меню всех приложений
    drawerGrid.appendChild(createAppIconElement(app, true));

    // Размещение на рабочем столе или в доке
    if (app.placement === 'desktop') {
      desktopGrid.appendChild(createAppIconElement(app, false));
    } else if (app.placement === 'dock-left') {
      dockLeft.appendChild(createAppIconElement(app, false));
    } else if (app.placement === 'dock-right') {
      dockRight.appendChild(createAppIconElement(app, false));
    }
  });
}

function createAppIconElement(app, isDrawer) {
  const item = document.createElement('div');
  item.className = 'app-item';
  item.title = `${app.name} (${app.packageName} v${app.versionName})`;

  const img = document.createElement('img');
  img.className = 'app-icon-img';
  img.src = app.icon || DEFAULT_ICONS.installer;
  img.alt = app.name;

  const label = document.createElement('span');
  label.className = 'app-label';
  label.textContent = app.name;

  item.appendChild(img);
  item.appendChild(label);

  // Клик запускает приложение
  item.addEventListener('click', () => {
    openApp(app);
  });

  // Долгое нажатие (контекстное меню: О приложении / Удалить / На экран)
  let pressTimer = null;
  item.addEventListener('pointerdown', () => {
    pressTimer = setTimeout(() => {
      showAppInfoModal(app);
    }, 550);
  });
  item.addEventListener('pointerup', () => clearTimeout(pressTimer));
  item.addEventListener('pointerleave', () => clearTimeout(pressTimer));

  return item;
}

// === ЗАПУСК ПРИЛОЖЕНИЙ И ОКНА ===
function openAppByPkg(pkgName) {
  const found = installedApps.find(a => a.packageName === pkgName);
  if (found) openApp(found);
}

function openApp(app) {
  toggleAppDrawer(false);
  document.getElementById('recents-layer').classList.add('hidden');

  activeApp = app;
  if (!recentApps.find(r => r.packageName === app.packageName)) {
    recentApps.unshift(app);
  }

  const windowLayer = document.getElementById('app-window-layer');
  const container = document.getElementById('active-app-container');
  windowLayer.classList.remove('hidden');
  container.innerHTML = '';

  if (app.type === 'iframe' && app.url) {
    const iframe = document.createElement('iframe');
    iframe.src = app.url;
    iframe.id = 'active-game-frame';
    iframe.setAttribute('allow', 'autoplay; fullscreen; gamepad');
    iframe.onload = () => {
      // Передаём текущее состояние DevTool / Apptivity в запущенную игру
      syncBridgeStateToIframe(iframe);
    };
    container.appendChild(iframe);
  } else {
    renderBuiltinApp(app, container);
  }
}

function renderBuiltinApp(app, container) {
  const wrap = document.createElement('div');
  wrap.className = 'builtin-app';

  if (app.builtinId === 'settings') {
    wrap.innerHTML = `
      <h2>Настройки KitKat</h2>
      <div class="setting-row">
        <label>Неизвестные источники (Sideloading)</label>
        <small>Разрешить установку приложений и DevTools от игр сайта</small>
        <button class="holo-btn" id="toggle-unknown-btn" style="margin-top:6px;">
          Статус: ${unknownSourcesEnabled ? 'ВКЛЮЧЕНО' : 'ВЫКЛЮЧЕНО'}
        </button>
      </div>
      <div class="setting-row">
        <label>Обои рабочего стола</label>
        <small>Загрузите свою картинку с устройства или верните исходные обои</small>
        <input type="file" id="wallpaper-file-input" accept="image/*" style="margin-top:6px; color:#ccc;">
        <button class="holo-btn" id="reset-wallpaper-btn" style="margin-top:6px;">Сбросить на обои из style.css</button>
      </div>
      <div class="setting-row">
        <label>Установленные пакеты (${installedApps.length})</label>
        <small>Сброс вернёт только стандартный набор приложений</small>
        <button class="holo-btn" id="reset-apps-btn" style="margin-top:6px; border-color:#ff6b6b; color:#ff8a80;">Сбросить пакеты по умолчанию</button>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelector('#toggle-unknown-btn').onclick = (e) => {
      unknownSourcesEnabled = !unknownSourcesEnabled;
      localStorage.setItem(STORAGE_KEY_UNKNOWN_SOURCES, String(unknownSourcesEnabled));
      e.target.textContent = `Статус: ${unknownSourcesEnabled ? 'ВКЛЮЧЕНО' : 'ВЫКЛЮЧЕНО'}`;
    };

    wrap.querySelector('#wallpaper-file-input').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        applyWallpaper(ev.target.result, true);
        alert('Обои обновлены!');
      };
      reader.readAsDataURL(file);
    };

    wrap.querySelector('#reset-wallpaper-btn').onclick = () => {
      localStorage.removeItem(STORAGE_KEY_WALLPAPER);
      document.getElementById('wallpaper-layer').style.backgroundImage = '';
      alert('Возвращены твои исходные обои!');
    };

    wrap.querySelector('#reset-apps-btn').onclick = () => {
      installedApps = [...BUILTIN_APPS];
      saveApps();
      renderLauncher();
      alert('Список пакетов сброшен.');
    };
  } else if (app.builtinId === 'ab_devtool') {
    const bridge = getBridgeState();
    wrap.innerHTML = `
      <h2>AngryBirdsDevTool (v${app.versionName})</h2>
      <p style="font-size:12px; color:#aaa; margin-bottom:12px;">Package: com.mattel.dpsd.apptivity.AngryBirdsDevTool</p>
      <div class="setting-row">
        <label>Режим Mattel Apptivity</label>
        <select id="dt-apptivity-mode" style="padding:8px; background:#252830; color:#fff; border:1px solid #33b5e5;">
          <option value="none" ${bridge.apptivityMode === 'none' ? 'selected' : ''}>Отключен (Normal)</option>
          <option value="kingpig" ${bridge.apptivityMode === 'kingpig' ? 'selected' : ''}>Apptivity: King Pig Mode</option>
          <option value="chinese" ${bridge.apptivityMode === 'chinese' ? 'selected' : ''}>Apptivity: Chinese Edition</option>
          <option value="debug" ${bridge.apptivityMode === 'debug' ? 'selected' : ''}>Debug / All Golden Eggs</option>
        </select>
      </div>
      <div class="setting-row">
        <label>Отправить команду в игру сайта</label>
        <small>Передаёт параметры через postMessage и общее хранилище лаунчера</small>
        <button class="holo-btn primary" id="dt-apply-btn" style="margin-top:8px;">Применить и открыть Angry Birds</button>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelector('#dt-apply-btn').onclick = () => {
      const mode = wrap.querySelector('#dt-apptivity-mode').value;
      saveBridgeState({ apptivityMode: mode, updatedAt: Date.now() });
      const abApp = installedApps.find(a => a.packageName === 'com.rovio.angrybirds');
      if (abApp) {
        openApp(abApp);
      } else {
        alert('Параметры Apptivity сохранены в мост лаунчера!');
      }
    };
  } else if (app.builtinId === 'installer') {
    toggleAppDrawer(true);
    switchDrawerTab('sideload');
    handleNavHome();
  } else if (app.builtinId === 'browser') {
    wrap.innerHTML = `
      <h2>Ретро Браузер & Каталог Sideload</h2>
      <div class="setting-row">
        <label>Открыть сайт или игру по URL</label>
        <input type="text" id="browser-url-input" placeholder="https://example.com" style="padding:8px; background:#252830; color:#fff; border:1px solid #33b5e5;">
        <button class="holo-btn primary" id="browser-go-btn" style="margin-top:6px;">Перейти</button>
      </div>
      <div class="setting-row">
        <label>Доступные пакеты от игр сайта (Sideload)</label>
        <small>Нажмите на пакет, чтобы вызвать системный Package Installer</small>
        <button class="holo-btn" style="margin-top:6px;" onclick="triggerDevToolDemo()">Установить AngryBirdsDevTool (Apptivity)</button>
        <button class="holo-btn" style="margin-top:6px;" onclick="triggerCustomAppDemo()">Установить кастомное веб-приложение</button>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelector('#browser-go-btn').onclick = () => {
      let url = wrap.querySelector('#browser-url-input').value.trim();
      if (!url) return;
      if (!url.startsWith('http')) url = 'https://' + url;
      container.innerHTML = `<iframe src="${url}" allow="autoplay; fullscreen"></iframe>`;
    };
  } else if (app.builtinId === 'dialer') {
    wrap.innerHTML = `
      <h2>Телефон / Инженерное меню</h2>
      <p style="font-size:13px; color:#ccc; margin-bottom:10px;">Введите USSD-код (например, <b>*#*#4636#*#*</b> для отладки):</p>
      <input type="text" id="dialer-input" placeholder="*#*#4636#*#*" style="padding:10px; font-size:18px; background:#252830; color:#33b5e5; border:1px solid #33b5e5; text-align:center;">
      <button class="holo-btn primary" id="dialer-call-btn" style="margin-top:10px;">Вызов</button>
    `;
    container.appendChild(wrap);

    wrap.querySelector('#dialer-call-btn').onclick = () => {
      const code = wrap.querySelector('#dialer-input').value.trim();
      if (code === '*#*#4636#*#*') {
        openAppByPkg('com.mattel.dpsd.apptivity.AngryBirdsDevTool');
      } else {
        alert(`Выполнен запрос: ${code || 'пустой номер'}`);
      }
    };
  } else {
    wrap.innerHTML = `
      <h2>${app.name}</h2>
      <p style="color:#aaa; font-size:13px;">Пакет: ${app.packageName}</p>
      <p style="margin-top:12px;">Приложение запущено в среде Android 4.4 KitKat Web Runtime.</p>
    `;
    container.appendChild(wrap);
  }
}

// === НАВИГАЦИЯ KITKAT (НАЗАД, ДОМОЙ, НЕДАВНИЕ) ===
function handleNavBack() {
  const piModal = document.getElementById('package-installer-modal');
  if (!piModal.classList.contains('hidden')) {
    cancelPackageInstall();
    return;
  }
  const sysModal = document.getElementById('system-modal');
  if (!sysModal.classList.contains('hidden')) {
    closeSystemModal();
    return;
  }
  const recents = document.getElementById('recents-layer');
  if (!recents.classList.contains('hidden')) {
    recents.classList.add('hidden');
    return;
  }
  const drawer = document.getElementById('app-drawer');
  if (!drawer.classList.contains('hidden')) {
    toggleAppDrawer(false);
    return;
  }
  if (activeApp) {
    handleNavHome();
  }
}

function handleNavHome() {
  activeApp = null;
  document.getElementById('app-window-layer').classList.add('hidden');
  document.getElementById('active-app-container').innerHTML = '';
  document.getElementById('recents-layer').classList.add('hidden');
  toggleAppDrawer(false);
}

function handleNavRecents() {
  const recents = document.getElementById('recents-layer');
  const isHidden = recents.classList.contains('hidden');
  if (!isHidden) {
    recents.classList.add('hidden');
    return;
  }
  renderRecentsList();
  recents.classList.remove('hidden');
}

function renderRecentsList() {
  const list = document.getElementById('recents-list');
  list.innerHTML = '';
  if (recentApps.length === 0) {
    list.innerHTML = '<div style="color:#888; text-align:center; margin-top:40px;">Нет недавних приложений</div>';
    return;
  }
  recentApps.forEach(app => {
    const card = document.createElement('div');
    card.className = 'recent-card';
    card.innerHTML = `
      <div class="recent-info">
        <img src="${app.icon || DEFAULT_ICONS.installer}" alt="">
        <div>
          <div style="font-size:14px; color:#fff;">${app.name}</div>
          <div style="font-size:11px; color:#9aa0a6;">${app.packageName}</div>
        </div>
      </div>
      <button class="recent-close" title="Закрыть">✕</button>
    `;
    card.querySelector('.recent-info').onclick = () => openApp(app);
    card.querySelector('.recent-close').onclick = (e) => {
      e.stopPropagation();
      recentApps = recentApps.filter(r => r.packageName !== app.packageName);
      if (activeApp && activeApp.packageName === app.packageName) {
        handleNavHome();
      }
      renderRecentsList();
    };
    list.appendChild(card);
  });
}

function clearAllRecents() {
  recentApps = [];
  handleNavHome();
}

function closeRecents(e) {
  if (e.target.id === 'recents-layer') {
    document.getElementById('recents-layer').classList.add('hidden');
  }
}

function toggleAppDrawer(show) {
  const drawer = document.getElementById('app-drawer');
  if (show) {
    drawer.classList.remove('hidden');
  } else {
    drawer.classList.add('hidden');
  }
}

function switchDrawerTab(tabName) {
  document.querySelectorAll('.drawer-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.getElementById('drawer-apps-view').classList.toggle('hidden', tabName !== 'apps');
  document.getElementById('drawer-sideload-view').classList.toggle('hidden', tabName !== 'sideload');
}

// === СИСТЕМА SIDELOADING (УСТАНОВКА ОТ ИГР САЙТА И ВРУЧНУЮ) ===
function initSideloadListeners() {
  // Слушаем postMessage от любых игр сайта, запущенных в iframe
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;

    if (data.type === 'LAUNCHER_SIDELOAD_APP' && data.manifest) {
      requestSideloadInstall(data.manifest);
    } else if (data.type === 'LAUNCHER_GET_BRIDGE_STATE') {
      if (event.source) {
        event.source.postMessage({
          type: 'LAUNCHER_BRIDGE_STATE',
          state: getBridgeState()
        }, '*');
      }
    }
  });
}

function checkUrlDeepLinkInstall() {
  const params = new URLSearchParams(window.location.search);
  const installData = params.get('sideload');
  if (installData) {
    try {
      const manifest = JSON.parse(decodeURIComponent(installData));
      requestSideloadInstall(manifest);
    } catch (e) {
      console.warn('Некорректный параметр sideload в URL', e);
    }
  }
}

function requestSideloadInstall(manifest) {
  if (!unknownSourcesEnabled) {
    showSystemDialog('Установка заблокирована', 'В целях безопасности установка из неизвестных источников отключена. Включите её в разделе «Настройки».');
    return;
  }

  if (!manifest || !manifest.packageName || !manifest.name) {
    alert('Ошибка разбора пакета: не указан packageName или name.');
    return;
  }

  pendingInstallManifest = manifest;
  const existing = installedApps.find(a => a.packageName === manifest.packageName);

  document.getElementById('pi-icon').src = manifest.icon || DEFAULT_ICONS.installer;
  document.getElementById('pi-app-name').textContent = manifest.name;
  document.getElementById('pi-pkg-name').textContent = manifest.packageName;

  const statusText = document.getElementById('pi-status-text');
  const confirmBtn = document.getElementById('pi-confirm-btn');

  if (existing) {
    statusText.textContent = `Установить обновление для этого приложения? Ваши сохранённые данные не будут потеряны. (Текущая: v${existing.versionName})`;
    confirmBtn.textContent = 'Обновить';
  } else {
    statusText.textContent = 'Установить это приложение? Оно получит доступ к следующим функциям:';
    confirmBtn.textContent = 'Установить';
  }

  const permList = document.getElementById('pi-permissions');
  permList.innerHTML = '';
  const perms = manifest.permissions && manifest.permissions.length
    ? manifest.permissions
    : ['Доступ к веб-среде лаунчера', 'Обмен данными с родительской игрой'];
  perms.forEach(p => {
    const li = document.createElement('li');
    li.textContent = p;
    permList.appendChild(li);
  });

  document.getElementById('pi-version-badge').textContent = `Версия: ${manifest.versionName || '1.0'} (build ${manifest.versionCode || 1})`;
  document.getElementById('package-installer-modal').classList.remove('hidden');
}

function confirmPackageInstall() {
  if (!pendingInstallManifest) return;
  const m = pendingInstallManifest;
  const idx = installedApps.findIndex(a => a.packageName === m.packageName);

  const newRecord = {
    packageName: m.packageName,
    name: m.name,
    versionName: m.versionName || '1.0',
    versionCode: Number(m.versionCode) || 1,
    placement: m.placement || 'desktop',
    type: m.builtinId ? 'builtin' : 'iframe',
    builtinId: m.builtinId || null,
    url: m.url || '',
    icon: m.icon || DEFAULT_ICONS.devtool,
    system: false,
    permissions: m.permissions || []
  };

  if (idx >= 0) {
    // Сохраняем текущее расположение при обновлении поверх
    newRecord.placement = installedApps[idx].placement;
    installedApps[idx] = newRecord;
  } else {
    installedApps.push(newRecord);
  }

  saveApps();
  renderLauncher();
  pendingInstallManifest = null;
  document.getElementById('package-installer-modal').classList.add('hidden');
  toggleAppDrawer(false);
}

function cancelPackageInstall() {
  pendingInstallManifest = null;
  document.getElementById('package-installer-modal').classList.add('hidden');
}

// === ДЕМО-ФУНКЦИИ ДЛЯ УСТАНОВЩИКА ===
function triggerDevToolDemo() {
  requestSideloadInstall({
    packageName: 'com.mattel.dpsd.apptivity.AngryBirdsDevTool',
    name: 'AB DevTool',
    versionName: '0.3-dev',
    versionCode: 3,
    builtinId: 'ab_devtool',
    icon: DEFAULT_ICONS.devtool,
    permissions: [
      'Управление режимами Apptivity (King Pig / Chinese)',
      'Разблокировка промо-уровней Golden Eggs',
      'Прямой мост с com.rovio.angrybirds'
    ]
  });
}

function triggerCustomAppDemo() {
  const name = prompt('Название приложения:', 'Mini Game');
  if (!name) return;
  const url = prompt('Ссылка (URL) на игру или страницу сайта:', 'https://example.com');
  if (!url) return;
  const pkg = 'com.sideload.' + name.toLowerCase().replace(/[^a-z0-9]/g, '') + Date.now().toString().slice(-3);

  requestSideloadInstall({
    packageName: pkg,
    name: name,
    versionName: '1.0',
    versionCode: 1,
    url: url.startsWith('http') ? url : 'https://' + url,
    icon: DEFAULT_ICONS.browser,
    permissions: ['Запуск внешнего веб-контейнера']
  });
}

function installFromJsonInput() {
  const raw = document.getElementById('sideload-json-input').value.trim();
  if (!raw) return;
  try {
    const manifest = JSON.parse(raw);
    requestSideloadInstall(manifest);
  } catch (e) {
    alert('Ошибка в JSON-формате манифеста!');
  }
}

// === ИНФОРМАЦИЯ О ПРИЛОЖЕНИИ И УДАЛЕНИЕ ===
function showAppInfoModal(app) {
  const body = document.getElementById('sys-modal-body');
  document.getElementById('sys-modal-title').textContent = 'О приложении';

  const canUninstall = !app.system;
  body.innerHTML = `
    <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
      <img src="${app.icon || DEFAULT_ICONS.installer}" style="width:48px; height:48px; border-radius:10px;">
      <div>
        <div style="font-size:16px; color:#fff;">${app.name}</div>
        <div style="font-size:12px; color:#9aa0a6;">Версия ${app.versionName} (code ${app.versionCode})</div>
        <div style="font-size:11px; color:#33b5e5; font-family:monospace;">${app.packageName}</div>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
      <button class="holo-btn" id="info-open-btn">Запустить</button>
      <button class="holo-btn" id="info-toggle-desk-btn">
        ${app.placement === 'desktop' ? 'Убрать с рабочего стола (оставить в меню)' : 'Вынести на рабочий стол'}
      </button>
      ${canUninstall ? '<button class="holo-btn" id="info-uninstall-btn" style="border-color:#ff5252; color:#ff8a80;">Удалить пакет</button>' : '<small style="color:#888;">Системный пакет нельзя удалить</small>'}
    </div>
  `;

  body.querySelector('#info-open-btn').onclick = () => {
    closeSystemModal();
    openApp(app);
  };

  body.querySelector('#info-toggle-desk-btn').onclick = () => {
    app.placement = app.placement === 'desktop' ? 'drawer-only' : 'desktop';
    saveApps();
    renderLauncher();
    closeSystemModal();
  };

  if (canUninstall) {
    body.querySelector('#info-uninstall-btn').onclick = () => {
      installedApps = installedApps.filter(a => a.packageName !== app.packageName);
      recentApps = recentApps.filter(a => a.packageName !== app.packageName);
      saveApps();
      renderLauncher();
      closeSystemModal();
    };
  }

  document.getElementById('system-modal').classList.remove('hidden');
}

function showSystemDialog(title, text) {
  document.getElementById('sys-modal-title').textContent = title;
  document.getElementById('sys-modal-body').innerHTML = `<p>${text}</p>`;
  document.getElementById('system-modal').classList.remove('hidden');
}

function closeSystemModal() {
  document.getElementById('system-modal').classList.add('hidden');
}

// === ОБОИ И МОСТ ДАННЫХ (IPC BRIDGE) ===
function applyWallpaper(dataUrl, persist) {
  const layer = document.getElementById('wallpaper-layer');
  if (layer) {
    layer.style.backgroundImage = `url("${dataUrl}")`;
  }
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY_WALLPAPER, dataUrl);
    } catch (e) {
      alert('Картинка слишком большая для сохранения в памяти браузера, но она применена до перезагрузки страницы.');
    }
  }
}

function getBridgeState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_IPC_STATE)) || { apptivityMode: 'none' };
  } catch (e) {
    return { apptivityMode: 'none' };
  }
}

function saveBridgeState(patch) {
  const next = { ...getBridgeState(), ...patch };
  localStorage.setItem(STORAGE_KEY_IPC_STATE, JSON.stringify(next));
  const iframe = document.getElementById('active-game-frame');
  if (iframe) syncBridgeStateToIframe(iframe);
}

function syncBridgeStateToIframe(iframe) {
  try {
    iframe.contentWindow.postMessage({
      type: 'LAUNCHER_BRIDGE_STATE',
      state: getBridgeState()
    }, '*');
  } catch (e) {}
}
