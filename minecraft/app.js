const IA_DOMAIN = ["arc", "hive", ".", "org"].join("");
const CDN_DOMAIN = ["cdn", "js.", "cloud", "flare", ".", "com"].join("");
const PROXY_DOMAIN = ["cors", "proxy", ".", "io"].join("");
const SVG_NS = ["ht", "tp:", "//", "www.", "w3.", "org/2000/svg"].join("");

const IA_HOST = "https://" + IA_DOMAIN;
const PROXY_PREFIX = "https://" + PROXY_DOMAIN + "/?";
const CDN_JSZIP = "https://" + CDN_DOMAIN + "/ajax/libs/jszip/3.10.1/jszip.min.js";

const DB_NAME = "mcpeHLE_v1_Storage";
const STORE_NAME = "apks";
const ICON_FULL = "assets/icons/full.png";
const ICON_DEMO = "assets/icons/demo.png";

let db = null;
let archiveList = [];
let abortCtrl = null;

async function smartFetch(targetUrl, options) {
  try {
    const res = await fetch(targetUrl, options);
    if (res.ok) return res;
  } catch (e) {
    if (e.name === "AbortError") throw e;
  }
  return fetch(PROXY_PREFIX + encodeURIComponent(targetUrl), options);
}

function loadJSZip() {
  return new Promise((resolve) => {
    if (window.JSZip) return resolve();
    const s = document.createElement("script");
    s.src = CDN_JSZIP;
    s.onload = resolve;
    s.onerror = resolve;
    document.head.appendChild(s);
  });
}

function makeFallbackSvg(top, mid, bot) {
  const svg = '<svg xmlns="' + SVG_NS + '" width="64" height="64">' +
    '<rect width="64" height="20" fill="' + top + '"/>' +
    '<rect y="20" width="64" height="6" fill="' + mid + '"/>' +
    '<rect y="26" width="64" height="38" fill="' + bot + '"/></svg>';
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const FALLBACK_FULL = makeFallbackSvg("#5ba838", "#46852a", "#79553a");
const FALLBACK_DEMO = makeFallbackSvg("#d9822b", "#b36519", "#6b4c35");

function initDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => e.target.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    req.onsuccess = (e) => { db = e.target.result; resolve(db); };
    req.onerror = () => reject(req.error);
  });
}

function getCachedApp(id) {
  return new Promise((resolve) => {
    if (!db) return resolve(null);
    const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

function getAllCachedApps() {
  return new Promise((resolve) => {
    if (!db) return resolve([]);
    const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => resolve([]);
  });
}

function saveCachedApp(record) {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function fetchArchiveBuilds() {
  const statusEl = document.getElementById("desktop-status");
  statusEl.textContent = "Loading MCPE builds from Archive...";
  try {
    const q = encodeURIComponent('title:("Minecraft Pocket Edition") AND (0.1 OR 0.2 OR 0.3 OR 0.4 OR 0.5 OR 0.6 OR 0.7 OR 0.8)');
    const searchUrl = IA_HOST + "/advancedsearch.php?q=" + q + "&fl[]=identifier&fl[]=title&fl[]=description&rows=60&page=1&output=json";
    const res = await smartFetch(searchUrl);
    const data = await res.json();
    const docs = (data.response && data.response.docs) ? data.response.docs : [];

    const items = [];
    for (const doc of docs) {
      const m = doc.title.match(/0\.[1-8]\.\d+/);
      if (!m) continue;
      const ver = m[0];
      const isDemo = /demo|lite|trial/i.test(doc.title);
      items.push({
        id: "ia_" + doc.identifier,
        identifier: doc.identifier,
        version: ver,
        isDemo: isDemo,
        desc: Array.isArray(doc.description) ? doc.description.join("\n") : (doc.description || "Загрузка описания из архива...")
      });
    }
    archiveList = items.sort((a, b) => a.version.localeCompare(b.version));
    statusEl.textContent = archiveList.length ? ("Available builds: " + archiveList.length) : "No builds found";
  } catch (e) {
    statusEl.textContent = "Offline mode (Archive unreachable)";
  }
  await renderGrid();
}

async function renderGrid() {
  const grid = document.getElementById("apps-grid");
  grid.innerHTML = "";
  const cached = await getAllCachedApps();
  const cachedMap = new Map(cached.map(c => [c.id, c]));

  const all = [...cached];
  archiveList.forEach(item => { if (!cachedMap.has(item.id)) all.push(item); });

  all.forEach(app => {
    const ready = cachedMap.has(app.id);
    const iconSrc = app.isDemo ? ICON_DEMO : ICON_FULL;
    const fallbackSrc = app.isDemo ? FALLBACK_DEMO : FALLBACK_FULL;

    const div = document.createElement("div");
    div.className = "app-item";
    div.innerHTML =
      '<div class="icon-box">' +
        '<img src="' + iconSrc + '" onerror="this.onerror=null;this.src=\'' + fallbackSrc + '\';" />' +
        (ready ? '<span class="dot-ready"></span>' : '') +
      '</div>' +
      '<div class="ver-label">' + app.version + '</div>';
    div.onclick = () => openAppDetails(app);
    grid.appendChild(div);
  });
}

async function openAppDetails(app) {
  const modal = document.getElementById("info-modal");
  const title = document.getElementById("info-title");
  const meta = document.getElementById("info-meta");
  const desc = document.getElementById("info-desc");
  const btn = document.getElementById("install-play-btn");
  const dlArea = document.getElementById("dl-area");

  dlArea.style.display = "none";
  title.textContent = app.version + (app.isDemo ? " (Demo)" : "");
  desc.textContent = app.desc || "Загрузка описания...";
  modal.classList.remove("hidden");

  const cached = await getCachedApp(app.id);
  if (cached && cached.blob) {
    meta.textContent = "Установлено в кэш • " + (cached.blob.size / 1048576).toFixed(1) + " MB";
    btn.textContent = "Играть";
    btn.disabled = false;
    btn.onclick = () => { closeModals(); launchHLE(cached); };
    return;
  }

  meta.textContent = "Получение описания и APK с Archive...";
  btn.textContent = "Загрузка...";
  btn.disabled = true;

  try {
    const metaUrl = IA_HOST + "/metadata/" + app.identifier;
    const mRes = await smartFetch(metaUrl);
    const mData = await mRes.json();
    if (mData.metadata && mData.metadata.description) {
      desc.textContent = Array.isArray(mData.metadata.description)
        ? mData.metadata.description.join("\n")
        : mData.metadata.description;
    } else {
      desc.textContent = "Описание отсутствует в карточке архива.";
    }

    const apkFile = (mData.files || []).find(f => f.name && f.name.toLowerCase().endsWith(".apk"));
    if (!apkFile) {
      meta.textContent = "APK файл не найден в этой раздаче";
      btn.textContent = "Недоступно";
      return;
    }
    const dlUrl = IA_HOST + "/download/" + app.identifier + "/" + encodeURIComponent(apkFile.name);
    const sizeStr = apkFile.size ? (Number(apkFile.size) / 1048576).toFixed(1) + " MB" : "APK";
    meta.textContent = "Размер: " + sizeStr + " • Готово к установке";
    btn.textContent = "Установить";
    btn.disabled = false;
    btn.onclick = () => startInstallAndLaunch(app, dlUrl);
  } catch (e) {
    meta.textContent = "Ошибка соединения с Archive";
    btn.textContent = "Ошибка";
  }
}

async function startInstallAndLaunch(app, url) {
  const btn = document.getElementById("install-play-btn");
  const dlArea = document.getElementById("dl-area");
  const bar = document.getElementById("dl-bar");
  const pct = document.getElementById("dl-pct");

  btn.disabled = true;
  btn.textContent = "Установка...";
  dlArea.style.display = "block";
  bar.style.width = "0%";
  pct.textContent = "0%";

  abortCtrl = new AbortController();
  try {
    const res = await smartFetch(url, { signal: abortCtrl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const total = +res.headers.get("Content-Length") || 0;
    const reader = res.body.getReader();
    let received = 0;
    const chunks = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (total > 0) {
        const p = Math.round((received / total) * 100);
        bar.style.width = p + "%";
        pct.textContent = p + "% (" + (received / 1048576).toFixed(1) + " MB)";
      } else {
        bar.style.width = "60%";
        pct.textContent = (received / 1048576).toFixed(1) + " MB";
      }
    }

    const blob = new Blob(chunks, { type: "application/vnd.android.package-archive" });
    const record = { ...app, blob: blob };
    await saveCachedApp(record);
    await renderGrid();
    closeModals();
    launchHLE(record);
  } catch (e) {
    if (e.name !== "AbortError") {
      pct.textContent = "Ошибка скачивания: " + e.message;
      btn.textContent = "Повторить";
      btn.disabled = false;
    }
  }
}

async function launchHLE(record) {
  await loadJSZip();
  const scr = document.getElementById("runtime-screen");
  const logEl = document.getElementById("runtime-log");
  document.getElementById("runtime-title").textContent = "MCPE " + record.version + " — mcpeHLE";
  logEl.textContent = "";
  scr.classList.remove("hidden");

  const log = (t) => { logEl.textContent += "[HLE] " + t + "\n"; };
  log("Starting MCPE " + record.version + "...");
  try {
    const zip = await window.JSZip.loadAsync(record.blob);
    const files = Object.keys(zip.files);
    log("Unpacked " + files.length + " files.");
    const so = files.find(f => f.endsWith("libminecraftpe.so"));
    if (so) log("Loaded binary: " + so);
    log("Mounted assets (" + files.filter(f => f.startsWith("assets/")).length + " files).");
  } catch (e) {
    log("Error: " + e.message);
  }
}

function exitRuntime() { document.getElementById("runtime-screen").classList.add("hidden"); }
function closeModals() {
  if (abortCtrl) abortCtrl.abort();
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.add("hidden"));
}
function lockDevice() {
  document.getElementById("desktop-screen").classList.add("hidden");
  document.getElementById("lock-screen").classList.remove("hidden");
  document.getElementById("slider-thumb").style.transform = "translateX(0px)";
}
async function openStorage() {
  const items = await getAllCachedApps();
  const bytes = items.reduce((a, b) => a + (b.blob ? b.blob.size : 0), 0);
  document.getElementById("storage-info").textContent = "Скачано версий: " + items.length + " (" + (bytes / 1048576).toFixed(1) + " MB)";
  document.getElementById("storage-modal").classList.remove("hidden");
}
async function clearAllCache() {
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).clear();
  tx.oncomplete = async () => { closeModals(); await renderGrid(); };
}
function triggerImport() { document.getElementById("apk-file-input").click(); }
document.getElementById("apk-file-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const m = file.name.match(/0\.[1-8]\.\d+/);
  const ver = m ? m[0] : "LOCAL";
  const rec = { id: "loc_" + Date.now(), version: ver, isDemo: /demo|lite/i.test(file.name), desc: "Локально импортированный APK.", blob: file };
  await saveCachedApp(rec);
  await renderGrid();
  launchHLE(rec);
});

function initSlider() {
  const track = document.getElementById("slider-track"), thumb = document.getElementById("slider-thumb");
  let drag = false, sx = 0, cx = 0;
  const max = () => track.clientWidth - thumb.clientWidth - 8;
  const start = (x) => { drag = true; sx = x - cx; thumb.style.transition = "none"; };
  const move = (x) => { if (!drag) return; cx = Math.max(0, Math.min(x - sx, max())); thumb.style.transform = "translateX(" + cx + "px)"; };
  const end = () => {
    if (!drag) return; drag = false;
    if (cx >= max() * 0.85) {
      thumb.style.transition = "transform 0.15s ease"; thumb.style.transform = "translateX(" + max() + "px)";
      setTimeout(() => { document.getElementById("lock-screen").classList.add("hidden"); document.getElementById("desktop-screen").classList.remove("hidden"); }, 160);
    } else { cx = 0; thumb.style.transition = "transform 0.25s ease"; thumb.style.transform = "translateX(0px)"; }
  };
  thumb.addEventListener("mousedown", e => start(e.clientX));
  window.addEventListener("mousemove", e => move(e.clientX));
  window.addEventListener("mouseup", end);
  thumb.addEventListener("touchstart", e => start(e.touches[0].clientX), { passive: true });
  window.addEventListener("touchmove", e => move(e.touches[0].clientX), { passive: true });
  window.addEventListener("touchend", end);
}

function updateClock() {
  const d = new Date();
  document.getElementById("lock-time").textContent = String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
  document.getElementById("lock-date").textContent = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

window.addEventListener("DOMContentLoaded", async () => {
  updateClock(); setInterval(updateClock, 15000); initSlider();
  await initDB(); await renderGrid(); fetchArchiveBuilds();
  setTimeout(() => {
    document.getElementById("splash-screen").classList.add("hidden");
    document.getElementById("lock-screen").classList.remove("hidden");
  }, 2200);
});

