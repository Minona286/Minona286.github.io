let completed = new Set(JSON.parse(localStorage.getItem("vp_done") || "[]"));
let achievements = new Set(JSON.parse(localStorage.getItem("vp_ach") || "[]"));
let deaths = Number(localStorage.getItem("vp_deaths") || "0");
let activeTab = 1, currentLevel = null, levelTimer = null, levelState = {};

const SITES = {
  1: { tab: "trash-apks", url: "http://trash-apks.ru", title: "Сайт №1: Халявные APK (Лёгкие)" },
  2: { tab: "dark-mods", url: "http://dark-mods.net", title: "Сайт №2: Сливы модов (Средние)" },
  3: { tab: "4pda-leaks", url: "http://4pda-leaks.org", title: "Сайт №3: Опасный софт (Сложные)" },
  4: { tab: "secret-lab", url: "http://secret-lab.onion", title: "Сайт №4: Секретные вирусы (За ачивки)" },
  5: { tab: "hydra-core", url: "http://hydra-core.su", title: "Сайт №5: ФИНАЛЬНЫЙ БОСС" }
};

const LEVELS = [
  { id: 1, site: 1, name: "CS_Wallhack_Aim.apk", desc: "Троян-дроппер: кидает скрытое обновление в файлы" },
  { id: 2, site: 1, name: "Telegram_Premium_Free.apk", desc: "Фейковый ТГ: тихо захватывает права админа" },
  { id: 3, site: 1, name: "Switch_2_Emulator.apk", desc: "Шифровальщик: требует 4 BTC, ключ спрятан в коде" },
  { id: 4, site: 1, name: "Virtual_Master_Pro.apk", desc: "Перехватчик: блокирует нажатия на рабочем столе" },
  { id: 5, site: 1, name: "FNAF_2_Remastered.apk", desc: "Вайпер: стирает телефон за 10 сек после запуска!" }
];

window.onload = () => {
  updateProgress();
  runPowerPointIntro();
};

function runPowerPointIntro() {
  const scr = document.getElementById("screen");
  const intro = document.createElement("div");
  intro.id = "intro-overlay";
  intro.innerHTML = `<div id="intro-text" class="intro-slide"></div>
    <button onclick="skipIntro()" style="position:absolute;bottom:14px;right:14px;background:none;border:1px solid #444;color:#777;padding:4px 10px;border-radius:10px;font-size:11px;cursor:pointer;">Пропустить</button>`;
  scr.appendChild(intro);

  const slides = ["Вирусы...", "Их проверка..", "а если это совместить то получится..."];
  const txtEl = document.getElementById("intro-text");
  let step = 0;

  function nextSlide() {
    if (!document.getElementById("intro-overlay")) return;
    if (step < slides.length) {
      txtEl.classList.remove("show");
      setTimeout(() => {
        if (!document.getElementById("intro-overlay")) return;
        txtEl.textContent = slides[step++];
        txtEl.classList.add("show");
        setTimeout(nextSlide, 1700);
      }, 400);
    } else {
      intro.innerHTML = `
        <div style="font-size:52px;margin-bottom:10px;">☣️📱</div>
        <div class="intro-logo">ВИРУСНЫЙ ТЕЛЕФОН</div>
        <div style="font-size:12px;color:#aaa;margin-bottom:24px;">Симулятор тестирования вредоносов</div>
        <button class="action-btn" style="padding:12px 32px;font-size:16px;border-radius:24px;background:#00e5ff;color:#000;" onclick="skipIntro()">▶ ИГРАТЬ</button>
      `;
    }
  }
  nextSlide();
}

function skipIntro() {
  const el = document.getElementById("intro-overlay");
  if (el) el.remove();
}

function updateProgress() {
  document.getElementById("prog-count").textContent = completed.size;
}

function openBrowser() {
  if (currentLevel === 4 && !levelState.bypassed) return openVirusScreen();
  const titleEl = document.getElementById("win-title");
  const body = document.getElementById("win-body");
  titleEl.textContent = "Google Chrome";

  const site = SITES[activeTab];
  let tabsHtml = `<div style="display:flex;gap:3px;background:#dfe1e5;padding:5px 5px 0;border-radius:8px 8px 0 0;overflow-x:auto;">`;
  for (let i = 1; i <= 5; i++) {
    const isAct = activeTab === i;
    tabsHtml += `<div onclick="activeTab=${i};openBrowser()" style="padding:6px 8px;font-size:10.5px;font-weight:bold;border-radius:6px 6px 0 0;cursor:pointer;white-space:nowrap;background:${isAct?'#fff':'#cfd3d8'};color:${isAct?'#111':'#555'};">
      ${i}. ${SITES[i].tab}
    </div>`;
  }
  tabsHtml += `</div>
    <div style="background:#fff;padding:6px 10px;border-bottom:1px solid #ddd;font-size:11.5px;color:#1a73e8;margin-bottom:10px;display:flex;align-items:center;gap:6px;">
      <span>🔒</span><span>${site.url}</span>
    </div>`;

  let contentHtml = `<div style="font-weight:bold;font-size:12.5px;margin-bottom:8px;">${site.title}</div>`;

  if (activeTab === 5) {
    const unlocked = completed.size >= 19;
    contentHtml += `<div class="apk-card" style="border:2px solid #d50000;background:#fff8f8;flex-direction:column;align-items:flex-start;">
      <div style="font-weight:bold;color:#d50000;font-size:14px;">🐍 HYDRA.apk (ФИНАЛ)</div>
      <p style="font-size:11.5px;color:#333;margin:6px 0;">«Отрежь одну голову — отрастут 2, удали 1 часть — скачаются 2. Если обойдёшь — то красавчик»</p>
      ${unlocked ? `<button class="action-btn" onclick="startLevel(20)">Установить Гидру</button>` : `<span style="font-size:11px;color:#777;">🔒 Пройдите все 19 прошлых уровней (${completed.size}/19)</span>`}
    </div>`;
  } else {
    const siteLevels = LEVELS.filter(l => l.site === activeTab);
    if (siteLevels.length === 0) {
      contentHtml += `<div style="font-size:12px;color:#666;padding:15px;text-align:center;">Файлы этого сайта загружаются в следующем обновлении...</div>`;
    } else {
      siteLevels.forEach(lvl => {
        const isDone = completed.has(lvl.id);
        contentHtml += `<div class="apk-card ${isDone?'done':''}">
          <div style="padding-right:8px;"><b>${lvl.name}</b><br><span style="font-size:11px;color:#555;">${lvl.desc}</span></div>
          <button class="action-btn" onclick="startLevel(${lvl.id})">${isDone ? '✓ Пройден' : 'Скачать'}</button>
        </div>`;
      });
    }
  }

  body.innerHTML = tabsHtml + contentHtml;
  document.getElementById("app-window").classList.add("active");
}
