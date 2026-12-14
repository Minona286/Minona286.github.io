// SHA-256 хеш от кода с секретной солью
const SECRET_HASH = "e69b90e44723c84e437632d61f84f849803f03923e8442f593268816d5250966";
const SALT = "note7_minona286_";

let gameRunning = false;
let timeLeft = 300; // 5 минут (300 секунд)
let timerInterval = null;
let defusedSet = new Set();

// База 10 бомб по приложениям
const APPS_DATA = {
  settings: {
    title: "Настройки",
    tasks: [
      { id: 1, name: "Быстрая зарядка (120 Вт)", desc: "Подаёт критическое напряжение на контроллер", btn: "Отключить" },
      { id: 2, name: "Яркость экрана 500%", desc: "Матрица плавится от перегрузки", btn: "Снизить" }
    ]
  },
  battery: {
    title: "Батарея",
    tasks: [
      { id: 3, name: "Вздутие ячейки №1", desc: "Давление внутри корпуса превышено", btn: "Стравить газ" }
    ]
  },
  files: {
    title: "Мои файлы",
    tasks: [
      { id: 4, name: "overclock_battery.apk", desc: "Вредоносный скрипт разгона АКБ", btn: "Удалить файл" }
    ]
  },
  gallery: {
    title: "Галерея",
    tasks: [
      { id: 5, name: "Схема_детонатора.jpg", desc: "Зацикленный рендер в высоком разрешении", btn: "Стереть" }
    ]
  },
  messages: {
    title: "Сообщения",
    tasks: [
      { id: 6, name: "Спам-атака (9999 SMS)", desc: "Модем раскалился до 95°C", btn: "Очистить" }
    ]
  },
  camera: {
    title: "Камера",
    tasks: [
      { id: 7, name: "Заклинившая вспышка", desc: "Светодиод прожигает заднюю крышку", btn: "Обесточить" }
    ]
  },
  calc: {
    title: "Калькулятор",
    tasks: [
      { id: 8, name: "Деление на ноль в фоне", desc: "Процессор Exynos загружен на 100%", btn: "Сбросить" }
    ]
  },
  system: {
    title: "Диспетчер ОЗУ",
    tasks: [
      { id: 9, name: "Процесс com.samsung.boom", desc: "Таймер теплового разгона", btn: "Убить процесс" }
    ]
  },
  notesapp: {
    title: "Samsung Notes",
    tasks: [
      { id: 10, name: "Секретный предохранитель", desc: "Аварийный разрыв цепи питания", btn: "Активировать" }
    ]
  },
  phoneapp: {
    title: "Телефон",
    tasks: []
  }
};

// Инициализация при запуске страницы
window.onload = () => {
  if (localStorage.getItem("note7_exploded") === "true") {
    showDeathLockScreen();
    return;
  }
  if (!localStorage.getItem("note7_user_name")) {
    showLayer("setup-screen");
  } else {
    showLayer("lock-screen");
  }
};

function showLayer(id) {
  document.querySelectorAll(".layer").forEach(el => el.classList.remove("active"));
  const target = document.getElementById(id);
  if (target) target.classList.add("active");
}

// Сохранение имени и года рождения из фейковой настройки
function completeSetup() {
  const name = document.getElementById("input-name").value.trim() || "Владелец";
  const year = document.getElementById("input-year").value.trim() || "2000";
  localStorage.setItem("note7_user_name", name);
  localStorage.setItem("note7_user_year", year);
  showLayer("lock-screen");
}

function unlockPhone() {
  showLayer("home-screen");
}

function startGameTrigger() {
  if (gameRunning) return;
  document.getElementById("alert-modal").style.display = "flex";
}

function beginCountdown() {
  document.getElementById("alert-modal").style.display = "none";
  gameRunning = true;
  document.getElementById("hud-timer").style.display = "inline-block";
  document.getElementById("hud-bombs").style.display = "inline-block";

  // Запуск темы Bowser Jr. из NSMB
  const bgm = document.getElementById("bgm-nsmb");
  bgm.volume = 0.75;
  bgm.play().catch(() => {});

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    // На последних 5 секундах запускаем кат-сцену проигрыша
    if (timeLeft === 5) {
      clearInterval(timerInterval);
      triggerLossCutscene();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  document.getElementById("hud-timer").textContent = `${mins}:${secs}`;
  if (timeLeft <= 60) {
    document.getElementById("screen").style.filter = "sepia(0.3) saturate(1.8)";
  }
}

function openApp(appKey) {
  if (!gameRunning && appKey !== "notesapp") return;
  const data = APPS_DATA[appKey];
  document.getElementById("app-win-title").textContent = data.title;
  const body = document.getElementById("app-win-body");
  body.innerHTML = "";

  if (!gameRunning) {
    body.innerHTML = "<p style='color:#666; font-size:14px;'>Телефон работает нормально. Нажмите на иконку с огнём внизу экрана, если осмелитесь.</p>";
  } else if (data.tasks.length === 0) {
    body.innerHTML = "<p style='color:#666; font-size:14px;'>Здесь очагов перегрева нет. Ищите в других приложениях!</p>";
  } else {
    data.tasks.forEach(task => {
      const isDefused = defusedSet.has(task.id);
      const div = document.createElement("div");
      div.className = "bomb-task" + (isDefused ? " defused" : "");
      div.innerHTML = `
        <div style="padding-right:10px;">
          <div style="font-weight:bold; font-size:13.5px; color:#222;">${task.name}</div>
          <div style="font-size:11.5px; color:#555; margin-top:3px;">${task.desc}</div>
        </div>
        <button class="task-btn" onclick="defuseBomb(${task.id}, '${appKey}')">${isDefused ? "Обезврежено" : task.btn}</button>
      `;
      body.appendChild(div);
    });
  }
  showLayer("app-window");
}

function closeApp() {
  if (gameRunning || document.getElementById("home-screen").classList.contains("active") || document.getElementById("app-window").classList.contains("active")) {
    showLayer("home-screen");
  }
}

function defuseBomb(id, appKey) {
  if (!gameRunning || defusedSet.has(id)) return;
  defusedSet.add(id);
  document.getElementById("hud-bombs").textContent = `💣 ${defusedSet.size}/10`;
  openApp(appKey);

  if (defusedSet.size === 10) {
    clearInterval(timerInterval);
    gameRunning = false;
    document.getElementById("bgm-nsmb").pause();
    document.getElementById("screen").style.filter = "none";
    document.getElementById("win-screen").style.display = "flex";
  }
}

// Кат-сцена проигрыша (по твоему наброску)
function triggerLossCutscene() {
  closeApp();
  document.getElementById("hud-timer").style.display = "none";
  document.getElementById("hud-bombs").style.display = "none";
  const cut = document.getElementById("cutscene-layer");
  const bigTimer = document.getElementById("big-red-timer");
  cut.style.display = "block";
  bigTimer.style.display = "block";

  let sec = 5;
  bigTimer.textContent = `0:0${sec}`;

  const finalTick = setInterval(() => {
    sec--;
    if (sec >= 1) {
      bigTimer.textContent = `0:0${sec}`;
    } else {
      clearInterval(finalTick);
      bigTimer.style.display = "none";

      // 00:05 — Пузырь экстренного выключения
      document.getElementById("shutdown-bubble").style.display = "block";

      // 00:06 — Трещина и тряска
      setTimeout(() => {
        document.getElementById("crack-svg").style.display = "block";
        document.getElementById("phone").classList.add("shake");
      }, 1000);

      // 00:07 — Оранжевая вспышка + звук "Путубах Путубах Бутубум"
      setTimeout(() => {
        document.getElementById("bgm-nsmb").pause();
        playExplosionSound();
        document.getElementById("fire-flash").style.display = "block";
      }, 2000);

      // 00:08 — Белая вспышка
      setTimeout(() => {
        document.getElementById("phone").classList.remove("shake");
        document.getElementById("white-flash").style.display = "block";
      }, 3000);

      // 00:09 — Надгробие с именем игрока и годом рождения
      setTimeout(() => {
        const uName = localStorage.getItem("note7_user_name") || "Лёша";
        const uYear = localStorage.getItem("note7_user_year") || "1998";
        document.getElementById("tombstone-text").innerHTML = `
          ${escapeHtml(uName)}<br>
          ${escapeHtml(uYear)} - 2016<br>
          Умер от:<br>
          Взрыва<br>
          телефона<br>
          R.I.P.
        `;
        document.getElementById("grave-scene").style.display = "block";
      }, 4000);

      // 00:15 — Сохранение блокировки и экран с летающими статьями
      setTimeout(() => {
        localStorage.setItem("note7_exploded", "true");
        showDeathLockScreen();
      }, 10000);
    }
  }, 1000);
}

// Звук взрыва (assets/boom.mp3 или резервный "Путубах-путубах-бутубум")
function playExplosionSound() {
  const sfx = document.getElementById("sfx-boom");
  sfx.play().catch(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.75].forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(idx === 2 ? 95 : 130, ctx.currentTime + delay);
        osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + delay + (idx === 2 ? 0.8 : 0.3));
        gain.gain.setValueAtTime(0.9, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + (idx === 2 ? 0.85 : 0.32));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.9);
      });
    } catch (e) {}
  });
}

// Постоянный экран смерти с летающими фото и статьями
function showDeathLockScreen() {
  document.getElementById("cutscene-layer").style.display = "none";
  const deathScreen = document.getElementById("death-lock-screen");
  deathScreen.style.display = "block";

  const newsItems = [
    { img: "assets/exploded_1.jpg", title: "Samsung отзывает 2,5 млн Galaxy Note 7 из-за взрывов" },
    { img: "assets/exploded_2.jpg", title: "Авиакомпании запретили провоз Note 7 на борту самолётов" },
    { img: "assets/exploded_3.jpg", title: "Сгоревший джип во Флориде: причиной стал зарядник Note 7" },
    { img: "assets/exploded_1.jpg", title: "Официально: Samsung полностью прекращает выпуск Galaxy Note 7" },
    { img: "assets/exploded_2.jpg", title: "Расследование: слишком тонкий корпус сжал батарею Note 7" }
  ];

  const container = document.getElementById("floating-container");
  container.innerHTML = "";

  newsItems.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "floating-card";
    card.style.left = `${(index * 45) % 180 + 10}px`;
    card.style.animationDuration = `${7 + (index % 4) * 2}s`;
    card.style.animationDelay = `${index * 1.6}s`;
    card.innerHTML = `<img src="${item.img}" onerror="this.style.display='none'"><div><b>BREAKING NEWS (2016):</b> ${item.title}</div>`;
    container.appendChild(card);
  });
}

function openUnlockModal() {
  document.getElementById("unlock-modal").style.display = "flex";
  document.getElementById("unlock-code-input").value = "";
  document.getElementById("unlock-error").textContent = "";
}

function closeUnlockModal() {
  document.getElementById("unlock-modal").style.display = "none";
}

async function verifySecretCode() {
  const code = document.getElementById("unlock-code-input").value.trim();
  const encoder = new TextEncoder();
  const data = encoder.encode(SALT + code);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

  if (hashHex === SECRET_HASH) {
    localStorage.removeItem("note7_exploded");
    location.reload();
  } else {
    document.getElementById("unlock-error").textContent = "Неверный код доступа";
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
