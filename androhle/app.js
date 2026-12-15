// ==================== INDEXEDDB STORAGE ====================
const DB_NAME = 'DroidHLE_Storage_v1';
const DB_VER = 1;
let db = null;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains('vms')) {
        d.createObjectStore('vms', { keyPath: 'id' });
      }
    };
    req.onsuccess = (e) => { db = e.target.result; resolve(db); };
    req.onerror = (e) => reject(e);
  });
}

function getAllVMs() {
  return new Promise((res) => {
    const tx = db.transaction('vms', 'readonly');
    const req = tx.objectStore('vms').getAll();
    req.onsuccess = () => res(req.result || []);
  });
}

function saveVM(vm) {
  return new Promise((res) => {
    const tx = db.transaction('vms', 'readwrite');
    tx.objectStore('vms').put(vm);
    tx.oncomplete = () => res();
  });
}

function removeVM(id) {
  return new Promise((res) => {
    const tx = db.transaction('vms', 'readwrite');
    tx.objectStore('vms').delete(id);
    tx.oncomplete = () => res();
  });
}

// ==================== GLOBAL STATE ====================
let vms = [];
let activeVmId = null;
let vfsPath = '/sdcard';
let termIsRoot = false;
let animFrameId = null;

function getVM() {
  return vms.find(v => v.id === activeVmId);
}

function generateIMEI() {
  let s = '35';
  for (let i = 0; i < 13; i++) s += Math.floor(Math.random() * 10);
  return s;
}

function createDefaultFS() {
  return {
    '/': ['system', 'data', 'sdcard', 'storage'],
    '/system': ['app', 'bin', 'xbin', 'build.prop'],
    '/system/app': ['SystemUI.apk', 'Settings.apk'],
    '/system/bin': ['sh', 'am', 'pm', 'surfaceflinger'],
    '/system/xbin': ['su', 'busybox'],
    '/data': ['app', 'data', 'local'],
    '/data/app': [],
    '/sdcard': ['Download', 'Android', 'DCIM'],
    '/sdcard/Download': [],
    '/sdcard/Android': ['data', 'obb'],
    '/sdcard/DCIM': [],
    '/storage': ['emulated'],
    '/storage/emulated': ['0'],
    '/storage/emulated/0': ['Android'],
    '/storage/emulated/0/Android': ['data'],
    '/storage/emulated/0/Android/data': ['org.droidhle.vm'],
    '/storage/emulated/0/Android/data/org.droidhle.vm': ['files'],
    '/storage/emulated/0/Android/data/org.droidhle.vm/files': ['apps'],
    '/storage/emulated/0/Android/data/org.droidhle.vm/files/apps': []
  };
}

// ==================== INITIALIZATION ====================
async function initApp() {
  await openDB();
  vms = await getAllVMs();

  if (vms.length === 0) {
    const defaultVMs = [
      {
        id: 'vm_1',
        name: 'KitKat 4.4.4',
        icon: '🤖',
        version: '4.4.4',
        api: '19',
        rootMode: 'magisk',
        rwSystem: true,
        selinuxPermissive: true,
        ram: '2048',
        gpu: 'Adreno (TM) 330',
        model: 'Nexus 5',
        imei: generateIMEI(),
        lat: 55.7558,
        lon: 37.6173,
        apps: [],
        fs: createDefaultFS(),
        filesContent: {
          '/system/build.prop': 'ro.build.version.release=4.4.4\nro.secure=0\nro.debuggable=1'
        }
      },
      {
        id: 'vm_2',
        name: 'Android 6.0.1',
        icon: '👾',
        version: '6.0.1',
        api: '23',
        rootMode: 'kernelsu',
        rwSystem: true,
        selinuxPermissive: true,
        ram: '4096',
        gpu: 'Mali-T760',
        model: 'Pixel C',
        imei: generateIMEI(),
        lat: 55.7558,
        lon: 37.6173,
        apps: [],
        fs: createDefaultFS(),
        filesContent: {
          '/system/build.prop': 'ro.build.version.release=6.0.1\nro.secure=0\nro.debuggable=1'
        }
      },
      {
        id: 'vm_3',
        name: 'Retro 2.3.7',
        icon: '🕹️',
        version: '2.3.7',
        api: '10',
        rootMode: 'supersu',
        rwSystem: false,
        selinuxPermissive: true,
        ram: '512',
        gpu: 'PowerVR SGX 544',
        model: 'Galaxy S2',
        imei: generateIMEI(),
        lat: 55.7558,
        lon: 37.6173,
        apps: [],
        fs: createDefaultFS(),
        filesContent: {
          '/system/build.prop': 'ro.build.version.release=2.3.7\nro.secure=0'
        }
      }
    ];

    for (const item of defaultVMs) {
      vms.push(item);
      await saveVM(item);
    }
  }

  renderHostDesktop();
  updateHostClock();
  setInterval(updateHostClock, 1000);
}

function updateHostClock() {
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 5);
  document.getElementById('hostClock').textContent = timeStr;
  document.getElementById('hostBigClock').textContent = timeStr;
        }
// ==================== ЭКРАН 1: РАБОЧИЙ СТОЛ ХОСТА ====================
function renderHostDesktop() {
  const grid = document.getElementById('vmIconsGrid');
  grid.innerHTML = '';

  vms.forEach(vm => {
    const item = document.createElement('div');
    item.className = 'vm-desktop-item';
    item.onclick = () => launchVM(vm.id);
    item.innerHTML = `
      <div class="vm-desktop-icon">
        <span>${vm.icon || '🤖'}</span>
        ${vm.rootMode !== 'none' ? `<span class="vm-root-pill">${vm.rootMode}</span>` : ''}
      </div>
      <div class="vm-desktop-name">${vm.name}</div>
      <div class="vm-desktop-ver">Android ${vm.version}</div>
    `;
    grid.appendChild(item);
  });
}

function openCreateVmModal() {
  openModal('modalCreateVm');
}

async function createVmFromModal() {
  const name = document.getElementById('newVmName').value.trim() || 'Android VM';
  const [version, api] = document.getElementById('newVmVersion').value.split('|');
  const rootMode = document.getElementById('newVmRoot').value;

  const newVm = {
    id: 'vm_' + Date.now(),
    name,
    icon: parseFloat(version) >= 5 ? '👾' : '🤖',
    version,
    api,
    rootMode,
    rwSystem: rootMode !== 'none',
    selinuxPermissive: true,
    ram: '2048',
    gpu: 'Adreno (TM) 330',
    model: 'DroidHLE Virtual',
    imei: generateIMEI(),
    lat: 55.7558,
    lon: 37.6173,
    apps: [],
    fs: createDefaultFS(),
    filesContent: {
      '/system/build.prop': `ro.build.version.release=${version}\nro.build.version.sdk=${api}`
    }
  };

  vms.push(newVm);
  await saveVM(newVm);
  closeModal('modalCreateVm');
  renderHostDesktop();
}

function openHostGlobalRootModal() {
  if (vms.length > 0) {
    activeVmId = vms[0].id;
    syncModalsWithVM();
    openModal('modalRootShell');
  }
}

// ==================== ЭКРАН 2: ВНУТРИ ВИРТУАЛКИ (TOUCHHLE STYLE) ====================
function launchVM(id) {
  activeVmId = id;
  const vm = getVM();
  if (!vm) return;

  document.getElementById('hostDesktop').style.display = 'none';
  document.getElementById('hleVmScreen').style.display = 'flex';
  closeRunningApp();
  renderVmAppsScreen();
  syncModalsWithVM();
}

function exitVmToHost() {
  closeRunningApp();
  document.getElementById('hleVmScreen').style.display = 'none';
  document.getElementById('hostDesktop').style.display = 'flex';
  renderHostDesktop();
}

function renderVmAppsScreen() {
  const vm = getVM();
  if (!vm) return;

  const emptyEl = document.getElementById('hleEmptyText');
  const gridEl = document.getElementById('hleInstalledGrid');
  const footerEl = document.getElementById('hleVersionFooter');

  const rootText = vm.rootMode === 'none' ? 'Unrooted' : `Root: ${vm.rootMode}`;
  footerEl.textContent = `DroidHLE v1.0.0 • Android ${vm.version} (${rootText})`;

  if (!vm.apps || vm.apps.length === 0) {
    emptyEl.style.display = 'block';
    gridEl.style.display = 'none';
  } else {
    emptyEl.style.display = 'none';
    gridEl.style.display = 'grid';
    gridEl.innerHTML = '';

    vm.apps.forEach(app => {
      const card = document.createElement('div');
      card.className = 'hle-app-item';
      card.onclick = () => runInstalledApk(app);
      card.innerHTML = `
        <div class="hle-app-icon">${app.icon || '📦'}</div>
        <div class="hle-app-title">${app.name}</div>
      `;
      gridEl.appendChild(card);
    });
  }
}

// ==================== ЗАПУСК УСТАНОВЛЕННОГО APK В HLE ====================
function runInstalledApk(app) {
  const vm = getVM();
  const runtime = document.getElementById('hleAppRuntime');
  const title = document.getElementById('runtimeAppName');
  const body = document.getElementById('runtimeBody');

  title.textContent = `${app.name} (${app.pkg})`;
  runtime.style.display = 'flex';

  if (app.htmlEntryContent) {
    body.innerHTML = `<iframe id="apkWebRunner" style="width:100%; height:100%; border:none; background:#fff; border-radius:8px;"></iframe>`;
    document.getElementById('apkWebRunner').srcdoc = app.htmlEntryContent;
    return;
  }

  body.innerHTML = `
    <div style="background:#14161c; border:1px solid #2c313d; border-radius:10px; padding:10px; font-size:12px; line-height:1.5;">
      <div style="color:#00e5a0; font-weight:700;">▶ HLE Dalvik/ART Engine Active</div>
      <div><b>Package:</b> ${app.pkg}</div>
      <div><b>Target OS:</b> Android ${vm.version} (API ${vm.api}) • GPU: ${vm.gpu}</div>
      <div><b>Root Status:</b> ${vm.rootMode !== 'none' ? 'Granted (' + vm.rootMode.toUpperCase() + ', uid=0)' : 'Denied (uid=10042)'}</div>
      <div><b>DEX / Resources:</b> ${app.hasDex ? 'classes.dex loaded' : 'Assets only'} • ${app.filesCount} files</div>
    </div>
    <canvas id="hleGameCanvas" width="360" height="320" style="width:100%; background:#000; border:1px solid #333; border-radius:10px;"></canvas>
  `;

  startCanvasLoop(app.name, vm);
}

function startCanvasLoop(appName, vm) {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  const canvas = document.getElementById('hleGameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let t = 0;

  function render() {
    if (!document.getElementById('hleGameCanvas')) return;
    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00e5a0';
    ctx.font = '12px monospace';
    ctx.fillText(`SurfaceFlinger GLES 2.0 • ${vm.gpu}`, 12, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`Activity: ${appName}`, 12, 40);

    const cx = canvas.width / 2 + Math.cos(t * 0.04) * 90;
    const cy = canvas.height / 2 + 20 + Math.sin(t * 0.04) * 55;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();

    t++;
    animFrameId = requestAnimationFrame(render);
  }
  render();
}

function closeRunningApp() {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  document.getElementById('hleAppRuntime').style.display = 'none';
  document.getElementById('runtimeBody').innerHTML = '';
}
// ==================== FILE MANAGER & APK INSTALLER ====================
function renderVfsList() {
  const vm = getVM();
  if (!vm) return;
  document.getElementById('vfsPathText').textContent = vfsPath;
  const listEl = document.getElementById('vfsItemsList');
  listEl.innerHTML = '';

  const entries = vm.fs[vfsPath] || [];
  entries.forEach(name => {
    const full = (vfsPath === '/' ? '' : vfsPath) + '/' + name;
    const isDir = Array.isArray(vm.fs[full]);
    const row = document.createElement('div');
    row.className = 'vfs-row';
    row.innerHTML = `
      <span>${isDir ? '📁' : (name.endsWith('.apk') ? '📦' : '📄')} ${name}</span>
      <div style="display:flex; gap:6px;">
        ${!isDir ? `<button class="btn-mini" onclick="event.stopPropagation(); openVfsFile('${full}')">Open</button>` : ''}
        <button class="btn-mini" style="color:#fca5a5;" onclick="event.stopPropagation(); deleteVfsNode('${name}')">✕</button>
      </div>
    `;
    if (isDir) {
      row.onclick = () => { vfsPath = full; renderVfsList(); };
    }
    listEl.appendChild(row);
  });
}

function vfsUp() {
  if (vfsPath === '/') return;
  const parts = vfsPath.split('/').filter(Boolean);
  parts.pop();
  vfsPath = '/' + parts.join('/');
  renderVfsList();
}

async function vfsCreateFolder() {
  const vm = getVM();
  if (!vm) return;
  if (vfsPath.startsWith('/system') && !vm.rwSystem) {
    return alert('Раздел /system в режиме Read-Only! Включите R/W в Root Shell.');
  }
  const name = prompt('Folder name:');
  if (!name) return;
  const full = (vfsPath === '/' ? '' : vfsPath) + '/' + name;
  if (!vm.fs[vfsPath].includes(name)) {
    vm.fs[vfsPath].push(name);
    vm.fs[full] = [];
    await saveVM(vm);
    renderVfsList();
  }
}

async function deleteVfsNode(name) {
  const vm = getVM();
  if (!vm) return;
  if (vfsPath.startsWith('/system') && !vm.rwSystem) {
    return alert('Ошибка: /system смонтирован только для чтения!');
  }
  vm.fs[vfsPath] = vm.fs[vfsPath].filter(x => x !== name);
  const full = (vfsPath === '/' ? '' : vfsPath) + '/' + name;
  delete vm.fs[full];
  delete vm.filesContent[full];
  await saveVM(vm);
  renderVfsList();
}

function openVfsFile(full) {
  const vm = getVM();
  const data = vm.filesContent[full] || '[Binary / APK archive stored in IndexedDB]';
  alert(`${full}\n\n${data.slice(0, 1200)}`);
}

async function handleFilesImport(event) {
  const vm = getVM();
  const files = event.target.files;
  if (!vm || !files.length) return;

  for (const f of files) {
    if (!vm.fs[vfsPath].includes(f.name)) vm.fs[vfsPath].push(f.name);
    const full = (vfsPath === '/' ? '' : vfsPath) + '/' + f.name;
    if (f.type.startsWith('text') || f.name.endsWith('.prop') || f.name.endsWith('.json') || f.name.endsWith('.xml')) {
      vm.filesContent[full] = await f.text();
    } else {
      vm.filesContent[full] = `[Imported File: ${f.name} • ${(f.size / 1024).toFixed(1)} KB]`;
    }
  }
  await saveVM(vm);
  renderVfsList();
  event.target.value = '';
}

async function handleApkInstall(event) {
  const vm = getVM();
  const file = event.target.files[0];
  if (!vm || !file) return;

  try {
    if (typeof JSZip === 'undefined') {
      return alert('Не найден файл js/jszip.min.js! Положи его в папку js/ рядом с index.html.');
    }
    const zip = await JSZip.loadAsync(file);
    const entries = Object.keys(zip.files);
    const hasDex = entries.some(e => e.endsWith('.dex'));

    let htmlEntryContent = null;
    const htmlPath = entries.find(e => e.endsWith('assets/www/index.html') || e.endsWith('assets/index.html'));
    if (htmlPath) {
      htmlEntryContent = await zip.files[htmlPath].async('string');
    }

    const appTitle = file.name.replace(/\.apk$/i, '');
    const pkg = 'com.droidhle.' + appTitle.toLowerCase().replace(/[^a-z0-9]/g, '');

    const appsDir = '/storage/emulated/0/Android/data/org.droidhle.vm/files/apps';
    if (!vm.fs[appsDir].includes(file.name)) vm.fs[appsDir].push(file.name);
    if (!vm.fs['/data/app'].includes(file.name)) vm.fs['/data/app'].push(file.name);

    vm.apps.push({
      id: 'app_' + Date.now(),
      name: appTitle.slice(0, 16),
      pkg,
      icon: '📦',
      hasDex,
      filesCount: entries.length,
      htmlEntryContent
    });

    await saveVM(vm);
    renderVmAppsScreen();
    renderVfsList();
    closeModal('modalFileManager');
  } catch (err) {
    alert('Ошибка распаковки APK: ' + err.message);
  }
  event.target.value = '';
}

// ==================== QUICK OPTIONS & ROOT SHELL ====================
function syncModalsWithVM() {
  const vm = getVM();
  if (!vm) return;

  document.getElementById('optVersion').value = `${vm.version}|${vm.api}`;
  document.getElementById('optRam').value = vm.ram;
  document.getElementById('optGpu').value = vm.gpu;
  document.getElementById('optModel').value = vm.model;
  document.getElementById('optImeiText').textContent = `IMEI: ${vm.imei}`;
  document.getElementById('optLat').value = vm.lat;
  document.getElementById('optLon').value = vm.lon;

  document.getElementById('optRootMode').value = vm.rootMode;
  document.getElementById('optRwSystem').checked = vm.rwSystem;
  document.getElementById('optSelinux').checked = vm.selinuxPermissive;

  vfsPath = '/sdcard';
  renderVfsList();
  resetTerminal();
}

async function saveCurrentVmOptions() {
  const vm = getVM();
  if (!vm) return;
  const [version, api] = document.getElementById('optVersion').value.split('|');
  vm.version = version;
  vm.api = api;
  vm.ram = document.getElementById('optRam').value;
  vm.gpu = document.getElementById('optGpu').value;
  vm.model = document.getElementById('optModel').value;
  vm.lat = parseFloat(document.getElementById('optLat').value) || 0;
  vm.lon = parseFloat(document.getElementById('optLon').value) || 0;

  await saveVM(vm);
  renderVmAppsScreen();
}

async function regenImei() {
  const vm = getVM();
  if (!vm) return;
  vm.imei = generateIMEI();
  await saveVM(vm);
  document.getElementById('optImeiText').textContent = `IMEI: ${vm.imei}`;
}

async function saveCurrentRootOptions() {
  const vm = getVM();
  if (!vm) return;
  vm.rootMode = document.getElementById('optRootMode').value;
  vm.rwSystem = document.getElementById('optRwSystem').checked;
  vm.selinuxPermissive = document.getElementById('optSelinux').checked;

  await saveVM(vm);
  renderVmAppsScreen();
  resetTerminal();
}

function resetTerminal() {
  termIsRoot = false;
  const vm = getVM();
  const box = document.getElementById('terminalOut');
  box.innerHTML = `<div>DroidHLE Shell (${vm ? vm.model : 'Android'}) — введите 'su', 'id', 'ls', 'getprop' или 'help'</div>`;
}

function appendTerm(txt, color = '#4ade80') {
  const box = document.getElementById('terminalOut');
  const line = document.createElement('div');
  line.style.color = color;
  line.textContent = txt;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function runTermCmd() {
  const vm = getVM();
  const inp = document.getElementById('termInput');
  const raw = inp.value.trim();
  if (!raw || !vm) return;
  inp.value = '';

  appendTerm((termIsRoot ? 'root@android:/ # ' : 'shell@android:/ $ ') + raw, '#e2e8f0');
  const [cmd, arg] = raw.split(' ');

  if (cmd === 'help') {
    appendTerm('Доступно: su, exit, id, ls [путь], getprop, pm list, clear');
  } else if (cmd === 'clear') {
    document.getElementById('terminalOut').innerHTML = '';
  } else if (cmd === 'su') {
    if (vm.rootMode === 'none') {
      appendTerm('su: Permission denied (Root отключён)', '#f87171');
    } else {
      termIsRoot = true;
      appendTerm(`[${vm.rootMode.toUpperCase()}] Root-доступ получен (uid=0)`);
    }
  } else if (cmd === 'exit') {
    termIsRoot = false;
    appendTerm('Выход из root.');
  } else if (cmd === 'id') {
    appendTerm(termIsRoot ? 'uid=0(root) gid=0(root)' : 'uid=2000(shell) gid=2000(shell)');
  } else if (cmd === 'ls') {
    const dir = arg || vfsPath;
    appendTerm(vm.fs[dir] ? vm.fs[dir].join('  ') : `ls: ${dir}: No such directory`);
  } else if (cmd === 'getprop') {
    appendTerm(`[ro.build.version.release]: [${vm.version}]\n[ro.build.version.sdk]: [${vm.api}]\n[ro.product.model]: [${vm.model}]`);
  } else if (raw === 'pm list') {
    appendTerm(vm.apps.map(a => `package:${a.pkg}`).join('\n') || 'Нет установленных пакетов');
  } else {
    appendTerm(`sh: ${cmd}: not found`, '#fbbf24');
  }
}

// ==================== CLONE, BACKUP & MODALS ====================
async function cloneActiveVm() {
  const vm = getVM();
  if (!vm) return;
  const copy = JSON.parse(JSON.stringify(vm));
  copy.id = 'vm_' + Date.now();
  copy.name = vm.name + ' Copy';
  copy.imei = generateIMEI();
  vms.push(copy);
  await saveVM(copy);
  closeModal('modalQuickOptions');
  exitVmToHost();
}

function exportActiveVmJson() {
  const vm = getVM();
  if (!vm) return;
  const blob = new Blob([JSON.stringify(vm, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${vm.name.replace(/\s+/g, '_')}.json`;
  a.click();
}

async function importVmJson(event) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    imported.id = 'vm_' + Date.now();
    vms.push(imported);
    await saveVM(imported);
    renderHostDesktop();
  } catch (e) {
    alert('Неверный JSON-файл виртуальной машины.');
  }
  event.target.value = '';
}

async function deleteActiveVm() {
  const vm = getVM();
  if (!vm || vms.length <= 1) return alert('Нельзя удалить последнюю ВМ.');
  vms = vms.filter(v => v.id !== vm.id);
  await removeVM(vm.id);
  closeModal('modalQuickOptions');
  exitVmToHost();
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

initApp();
      
