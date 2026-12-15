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
  { id: 1, site: 1, name: "CS_Wallhack_Aim.apk", desc: "Бесплатный ВХ и Аимбот без бана + автообновление баз!" },
  { id: 2, site: 1, name: "Telegram_Premium_Free.apk", desc: "Мод официального клиента: вечный Premium и скрытие онлайна." },
  { id: 3, site: 1, name: "Switch_2_Emulator.apk", desc: "Слитый ранний билд эмулятора Nintendo Switch 2 (60 FPS)." },
  { id: 4, site: 1, name: "Virtual_Master_Pro.apk", desc: "Второй рабочий стол Android для запуска любых игр в окне." },
  { id: 5, site: 1, name: "FNAF_2_Remastered.apk", desc: "Фанатский ремастер FNAF 2 на движке Unreal с RTX-графикой!" }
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
const VIRUS_ICONS = {
  1: { img: "assets/cs_icon.png", bg: "#e65100", emoji: "🎯", label: "CS_Wallhack" },
  2: { img: "assets/tg_icon.png", bg: "#0088cc", emoji: "✈️", label: "TG Premium" },
  3: { img: "assets/switch_icon.png", bg: "#e60012", emoji: "🎮", label: "Switch 2" },
  4: { img: "assets/vm_icon.png", bg: "#651fff", emoji: "🧊", label: "VirtualMaster" },
  5: { img: "assets/freddy_icon.png", bg: "#4e342e", emoji: "🐻", label: "FNAF 2" }
};

function getIconHtml(id) {
  const v = VIRUS_ICONS[id];
  return `<div class="app-icon" style="background:${v.bg};overflow:hidden;">
    <img src="${v.img}" style="width:100%;height:100%;object-fit:cover;" onerror="this.outerHTML='${v.emoji}'">
  </div>`;
}

function startLevel(id) {
  clearInterval(levelTimer);
  currentLevel = id;
  levelState = { progress: 0, timeLeft: id === 5 ? 10 : 45, dropperDeleted: false, mainDeleted: false, adminRevoked: false, cryptoKey: String(1000 + Math.floor(Math.random() * 8999)), bypassed: false, frozen: false };

  // Добавляем иконку скачанного вируса на рабочий стол
  const old = document.getElementById("virus-desktop-icon");
  if (old) old.remove();
  const grid = document.getElementById("desktop-grid");
  const item = document.createElement("div");
  item.className = "app-item";
  item.id = "virus-desktop-icon";
  item.onclick = () => openVirusScreen();
  item.innerHTML = `${getIconHtml(id)}<div class="app-name" style="color:#ff5252;font-weight:bold;">${VIRUS_ICONS[id].label}</div>`;
  grid.appendChild(item);

  document.getElementById("hud-status").textContent = "⚠️ Заражение!";
  document.getElementById("hud-status").style.color = "#ff5252";

  // Уровень 5 (FNAF 2) ждёт запуска игры, остальные атакуют сразу
  if (id !== 5) {
    levelTimer = setInterval(() => tickLevel(), 1000);
  }
  openVirusScreen();
}

function tickLevel() {
  if (!currentLevel) return;
  levelState.timeLeft--;
  levelState.progress = Math.min(100, levelState.progress + (currentLevel === 5 ? 10 : 2.5));
  document.getElementById("hud-status").textContent = currentLevel === 5 ? `💀 Стирание: ${levelState.timeLeft}с` : `☣️ Захват: ${Math.floor(levelState.progress)}%`;

  if (levelState.timeLeft <= 0 || levelState.progress >= 100) {
    triggerExplosion("Вирус полностью захватил систему и перегрузил контроллер питания!");
  }
}

function openVirusScreen() {
  const titleEl = document.getElementById("win-title"), body = document.getElementById("win-body");
  document.getElementById("app-window").classList.add("active");

  if (currentLevel === 1) {
    titleEl.textContent = "CS:GO Cheat Menu v4.2";
    body.innerHTML = `<div style="background:#1c1e26;color:#fff;padding:14px;border-radius:10px;font-size:13px;">
      <div style="color:#ff9800;font-weight:bold;margin-bottom:10px;">🎯 PRIVAT HACK INJECTED</div>
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #333;"><span>Wallhack (ESP)</span><input type="checkbox" checked></div>
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #333;"><span>Aimbot FOV 180°</span><input type="checkbox" checked></div>
      <div style="display:flex;justify-content:space-between;padding:6px 0;"><span>Skinchanger (Dragon Lore)</span><input type="checkbox" checked></div>
      <div style="margin-top:14px;font-size:11px;color:#81c784;font-family:monospace;">[LOG] Пакет System_Update.apk распакован в /Download</div>
    </div>`;
  } else if (currentLevel === 2) {
    titleEl.textContent = "Telegram";
    body.innerHTML = `<div style="background:#0088cc;color:#fff;padding:10px;border-radius:8px 8px 0 0;font-weight:bold;">✈️ Telegram <span style="font-size:10px;background:#ffd54f;color:#000;padding:2px 5px;border-radius:4px;">PREMIUM</span></div>
      <div style="border:1px solid #ddd;border-top:none;padding:10px;border-radius:0 0 8px 8px;background:#fff;">
        <div style="padding:8px;background:#e3f2fd;border-radius:8px;font-size:12px;margin-bottom:8px;"><b>Telegram Service:</b> Ваш аккаунт выбран для бесплатного подключения Telegram Premium на 1 год!</div>
        <button class="action-btn" style="width:100%;background:#0088cc;" onclick="levelState.progress+=35;tickLevel()">Активировать подписку</button>
      </div>`;
  } else if (currentLevel === 3) {
    titleEl.textContent = "SYSTEM LOCKED";
    body.innerHTML = `<div style="background:#8e0000;color:#fff;padding:16px;border-radius:10px;text-align:center;">
      <div style="font-size:40px;">☠️🔒</div><h3 style="margin:6px 0;">ALL FILES ENCRYPTED!</h3>
      <p style="font-size:11.5px;margin-bottom:10px;">Все ваши фото, документы и базы зашифрованы алгоритмом AES-256. Отправьте <b>4.00 BTC</b> на адрес <code>1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2</code> или введите ключ:</p>
      <input id="ransom-input" placeholder="XXXX" maxlength="4" style="padding:8px;border-radius:6px;border:none;text-align:center;width:130px;font-size:16px;letter-spacing:3px;margin-bottom:8px;"><br>
      <button class="action-btn" style="background:#fff;color:#8e0000;" onclick="checkRansomKey()">DECRYPT</button>
    </div>`;
  } else if (currentLevel === 4) {
    titleEl.textContent = "Virtual Master (Android 7.1)";
    body.innerHTML = `<div style="background:#1a103c;color:#fff;padding:14px;border-radius:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><b>🧊 Виртуальная среда #1</b><span style="font-size:10px;background:#00e676;color:#000;padding:2px 6px;border-radius:4px;">RUNNING</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;font-size:11px;">
        <div style="background:#2d1b69;padding:10px;border-radius:8px;">⚙️<br>Настройки ВМ</div>
        <div style="background:#2d1b69;padding:10px;border-radius:8px;">📁<br>Файлы ВМ</div>
        <div style="background:#2d1b69;padding:10px;border-radius:8px;">➕<br>Добавить ROM</div>
      </div>
      <div style="margin-top:12px;font-size:11px;color:#b388ff;text-align:center;">Режим полного захвата лаунчера активен</div>
    </div>`;
  } else if (currentLevel === 5) {
    titleEl.textContent = "Five Nights at Freddy's 2";
    if (!levelState.fnafStarted) {
      body.innerHTML = `<div style="background:#0a0a0a;color:#fff;padding:22px 14px;border-radius:10px;text-align:center;">
        <div style="font-size:50px;">🐻🎩</div><h3 style="letter-spacing:1px;">FIVE NIGHTS AT FREDDY'S 2</h3>
        <div style="margin:16px 0;display:flex;flex-direction:column;gap:8px;">
          <button class="action-btn" style="background:#222;border:1px solid #555;" onclick="startFnafTimer()">&gt;&gt; New Game</button>
          <button class="action-btn" style="background:#222;border:1px solid #555;" onclick="startFnafTimer()">&gt;&gt; Continue (Night 5)</button>
        </div>
      </div>`;
    } else {
      body.innerHTML = `<div style="background:#000;color:#ff1744;padding:24px 14px;border-radius:10px;text-align:center;font-family:monospace;">
        <div style="font-size:54px;">🐰⚠️</div><h3>IT'S ME</h3>
        <p style="font-size:12px;color:#ccc;margin:8px 0;">CRITICAL SYSTEM WIPE IN <b>${levelState.timeLeft}s</b>...</p>
      </div>`;
    }
  }
}

function startFnafTimer() {
  levelState.fnafStarted = true;
  levelTimer = setInterval(() => tickLevel(), 1000);
  openVirusScreen();
}

function checkRansomKey() {
  const val = document.getElementById("ransom-input").value.trim();
  if (val === levelState.cryptoKey) winLevel("Ключ подошёл! Шифрование снято, вирус уничтожен.");
  else { levelState.progress += 15; tickLevel(); }
}

function openUtility(type) {
  if (currentLevel === 4 && !levelState.bypassed && type !== "tasks" && type !== "settings") return openVirusScreen();
  if (currentLevel === 4 && (type === "tasks" || type === "settings")) levelState.bypassed = true;

  document.getElementById("notif-shade").style.display = "none";
  document.getElementById("recents-layer").classList.remove("active");
  const titleEl = document.getElementById("win-title"), body = document.getElementById("win-body");
  document.getElementById("app-window").classList.add("active");

  if (type === "files") {
    titleEl.textContent = "Мои файлы / Download";
    if (currentLevel === 1) {
      body.innerHTML = `
        <div class="apk-card ${levelState.mainDeleted?'done':''}"><div><b>CS_Wallhack_Aim.apk</b></div><button class="action-btn" onclick="levelState.mainDeleted=true;checkLvl1()">${levelState.mainDeleted?'Удалён':'Удалить'}</button></div>
        <div class="apk-card ${levelState.dropperDeleted?'done':''}"><div><b>System_Update.apk</b> (Дроппер)</div><button class="action-btn" onclick="levelState.dropperDeleted=true;checkLvl1()">${levelState.dropperDeleted?'Удалён':'Удалить'}</button></div>`;
    } else body.innerHTML = "<p style='font-size:13px;color:#666;'>Подозрительных установочных файлов нет.</p>";
  } else if (type === "settings") {
    titleEl.textContent = "Настройки";
    if (currentLevel === 2) {
      body.innerHTML = `<div class="apk-card ${levelState.adminRevoked?'done':''}"><div><b>Администратор: TG_Mod</b></div><button class="action-btn" onclick="levelState.adminRevoked=true;openUtility('settings')">${levelState.adminRevoked?'Отозвано':'Отозвать'}</button></div>
        ${levelState.adminRevoked ? `<button class="action-btn" style="width:100%;margin-top:8px;" onclick="winLevel('Права админа отозваны, фейковый Telegram удалён!')">Удалить приложение</button>` : ''}`;
    } else if (currentLevel === 5 && levelState.fnafStarted) {
      body.innerHTML = `<div class="apk-card"><div><b>FNAF 2 Remastered</b><br><span style="font-size:11px;color:#d50000;">Стирает память!</span></div><button class="action-btn" style="background:#00b0ff;" onclick="winLevel('FNAF 2 заморожен на последней секунде!')">❄️ Заморозить</button></div>`;
    } else body.innerHTML = "<p style='font-size:13px;color:#666;'>Активных угроз в правах доступа нет.</p>";
  } else if (type === "decompiler") {
    titleEl.textContent = "APK Decompiler";
    if (currentLevel === 3) {
      body.innerHTML = `<div style="background:#263238;color:#00e676;padding:12px;border-radius:8px;font-family:monospace;font-size:12px;">
        // Декомпиляция Switch_2_Emulator.apk...<br>const UNLOCK_PIN = "${levelState.cryptoKey}";<br>// Скопируйте ключ в окно вируса!
      </div><button class="action-btn" style="margin-top:10px;width:100%;" onclick="openVirusScreen()">Вернуться в окно вымогателя</button>`;
    } else body.innerHTML = "<p style='font-size:13px;color:#666;'>Выберите зашифрованный APK для разбора.</p>";
  } else if (type === "tasks") {
    titleEl.textContent = "Диспетчер процессов";
    if (currentLevel === 4) {
      body.innerHTML = `<div class="apk-card"><div><b>com.virtual.master.lock</b><br><span style="font-size:11px;">Перехватчик рабочего стола</span></div><button class="action-btn" onclick="winLevel('Перехватчик остановлен через обход рабочего стола!')">Убить процесс</button></div>`;
    } else body.innerHTML = "<p style='font-size:13px;color:#666;'>Система работает стабильно.</p>";
  } else if (type === "achievements") {
    titleEl.textContent = "Достижения";
    body.innerHTML = `<p style='font-size:12.5px;'>Пройдено уровней: <b>${completed.size}/20</b><br>Взрывов телефона: <b>${deaths}</b></p>`;
  }
}

function checkLvl1() {
  if (levelState.mainDeleted && levelState.dropperDeleted) winLevel("И чит, и скрытый троян-дроппер полностью вычищены!");
  else openUtility("files");
}

function winLevel(msg) {
  clearInterval(levelTimer);
  completed.add(currentLevel);
  localStorage.setItem("vp_done", JSON.stringify(Array.from(completed)));
  updateProgress();
  const res = document.getElementById("result-screen");
  res.className = "win";
  document.getElementById("res-icon").textContent = "🛡️✅";
  document.getElementById("res-title").textContent = "ВИРУС ОБЕЗВРЕЖЕН!";
  document.getElementById("res-desc").textContent = msg;
  res.style.display = "flex";
}

function triggerExplosion(msg) {
  clearInterval(levelTimer);
  deaths++;
  localStorage.setItem("vp_deaths", String(deaths));
  const res = document.getElementById("result-screen");
  res.className = "";
  document.getElementById("res-icon").textContent = "💥📱";
  document.getElementById("res-title").textContent = "ТЕЛЕФОН ВЗОРВАЛСЯ!";
  document.getElementById("res-desc").textContent = msg;
  res.style.display = "flex";
}

function resetLevel() {
  currentLevel = null;
  const old = document.getElementById("virus-desktop-icon");
  if (old) old.remove();
  document.getElementById("result-screen").style.display = "none";
  document.getElementById("hud-status").textContent = "Готов к тесту";
  document.getElementById("hud-status").style.color = "#fff";
  openBrowser();
}

function toggleShade() {
  const s = document.getElementById("notif-shade");
  s.style.display = s.style.display === "block" ? "none" : "block";
}

function openRecents() {
  document.getElementById("recents-layer").classList.add("active");
}

function closeRecents() {
  document.getElementById("recents-layer").classList.remove("active");
}

function closeWindow() {
  if (currentLevel === 4 && !levelState.bypassed) return openVirusScreen();
  document.getElementById("app-window").classList.remove("active");
}

function pressHome() {
  if (currentLevel === 4 && !levelState.bypassed) return openVirusScreen();
  document.getElementById("app-window").classList.remove("active");
  closeRecents();
  document.getElementById("notif-shade").style.display = "none";
}

function pressBack() {
  closeWindow();
}
