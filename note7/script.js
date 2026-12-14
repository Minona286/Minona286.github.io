const SECRET_HASH = "a1d5650b8281fefa1ffdba9ddf33798c591557eb66ef9a5f3f0ba1c9a5ee0015";
const SALT = "note7_minona286_";

let gameRunning = false;
let timeLeft = 300;
let timerInterval = null;
let defusedSet = new Set();

let dialNumber = "";
let calcExpr = "";
let hwDogFound = false;
let camFlashOn = true;
let camRecording = true;
let camVideoExists = true;
let brightnessVal = 100;
let wifiOn = true;
let btOn = true;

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

  const bgm = document.getElementById("bgm-nsmb");
  bgm.volume = 0.75;
  bgm.play().catch(() => {});

  timerInterval = setInterval(() => {
    timeLeft--;
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const secs = String(timeLeft % 60).padStart(2, "0");
    document.getElementById("hud-timer").textContent = `${mins}:${secs}`;
    if (timeLeft <= 60) {
      document.getElementById("screen").style.filter = "sepia(0.3) saturate(1.8)";
    }
    if (timeLeft === 5) {
      clearInterval(timerInterval);
      triggerLossCutscene();
    }
  }, 1000);
}

function markDefused(id, appKey) {
  if (!gameRunning || defusedSet.has(id)) return;
  defusedSet.add(id);
  document.getElementById("hud-bombs").textContent = `💣 ${defusedSet.size}/10`;
  if (appKey) openApp(appKey);

  if (defusedSet.size === 10) {
    clearInterval(timerInterval);
    gameRunning = false;
    document.getElementById("bgm-nsmb").pause();
    document.getElementById("screen").style.filter = "none";
    document.getElementById("win-screen").style.display = "flex";
  }
}

function closeApp() {
  if (gameRunning || document.getElementById("home-screen").classList.contains("active") || document.getElementById("app-window").classList.contains("active")) {
    showLayer("home-screen");
  }
}

function openApp(appKey) {
  if (!gameRunning && appKey !== "notesapp" && appKey !== "messages") return;
  const titleEl = document.getElementById("app-win-title");
  const body = document.getElementById("app-win-body");
  body.innerHTML = "";

  // 1. СООБЩЕНИЯ (SMS от Minona286 и Сервиса Samsung)
  if (appKey === "messages") {
    titleEl.textContent = "Сообщения (SMS)";
    const d1 = defusedSet.has(1);
    body.innerHTML = `
      <div class="sms-bubble"><b>Minona286:</b> Привет! Поздравляю с покупкой нового телефона! Только пожалуйста, не перегревай его, чтобы он дольше жил 🙏</div>
      <div class="sms-bubble" style="background:#fff3e0;"><b>Samsung Service:</b> ВНИМАНИЕ! Для сброса контроллера наберите в Телефоне код <b>*#0*#</b> и удалите сбойный тест. Также решите в Калькуляторе пример <b>2016 * 7 - 4000</b> для калибровки ЦП!</div>
      <div class="bomb-task ${d1 ? 'defused' : ''}">
        <div><b>Спам-бот (4821 SMS)</b><br><span style="font-size:11px;color:#555;">Модем перегревается от рассылки</span></div>
        <button class="task-btn" onclick="markDefused(1, 'messages')">${d1 ? 'Очищено' : 'Удалить спам'}</button>
      </div>
    `;
  }

  // 2. ТЕЛЕФОН (*#0*# с собакой)
  else if (appKey === "phoneapp") {
    titleEl.textContent = "Телефон";
    const d2 = defusedSet.has(2);
    if (dialNumber === "*#0*#" && !d2) {
      body.innerHTML = `
        <div style="font-size:12px; color:#555; text-align:center;">LCD TEST MODE (*#0*#)</div>
        <div class="hw-grid">
          <div class="hw-tile" style="background:#ffcdd2;">RED</div>
          <div class="hw-tile" style="background:#c8e6c9;">GREEN</div>
          <div class="hw-tile" style="background:#bbdefb;">BLUE</div>
          <div class="hw-tile">RECEIVER</div>
          <div class="hw-tile">VIBRATION</div>
          <div class="hw-tile" style="background:#ffe082; border-color:#d50000;" onclick="document.getElementById('dog-test-area').style.display='block'">SENSOR (Нажми)</div>
        </div>
        <div id="dog-test-area" class="dog-box" style="display:none;">
          <div style="font-size:48px;">🐕</div>
          <div style="font-weight:bold; color:#d50000; margin:6px 0;">IMAGE TEST: СБОЙ ДАТЧИКА!</div>
          <p style="font-size:11.5px; margin-bottom:8px;">Тест чихуахуа завис и греет плату на 98°C!</p>
          <button class="task-btn" onclick="dialNumber=''; markDefused(2, 'phoneapp')">Удалить неисправный тест</button>
        </div>
      `;
    } else {
      const keys = ["1","2","3","4","5","6","7","8","9","*","0","#"];
      body.innerHTML = `
        <div class="dial-display">${dialNumber || (d2 ? "ТЕСТ УДАЛЁН ✅" : "Введите код...")}</div>
        <div class="keypad-grid">
          ${keys.map(k => `<button class="key-btn" onclick="dialNumber+='${k}'; openApp('phoneapp')">${k}</button>`).join("")}
          <button class="key-btn" style="grid-column:span 3; background:#ffcdd2; font-size:13px;" onclick="dialNumber=''; openApp('phoneapp')">Стереть</button>
          <button class="call-btn" onclick="openApp('phoneapp')">📞 Вызов</button>
        </div>
      `;
    }
  }

  // 3. КАЛЬКУЛЯТОР (Задачка 2016 * 7 - 4000 = 10112)
  else if (appKey === "calc") {
    titleEl.textContent = "Калькулятор";
    const d3 = defusedSet.has(3);
    const btns = ["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"];
    body.innerHTML = `
      <div style="font-size:11.5px; color:#555; margin-bottom:6px;">${d3 ? "✅ Калибровка завершена!" : "Подсказка для калибровки в СМС"}</div>
      <div class="calc-screen">${calcExpr || "0"}</div>
      <div class="calc-grid">
        ${btns.map(b => `<button class="calc-btn ${isNaN(b) ? (b==='='?'eq':'op') : ''}" onclick="pressCalc('${b}')">${b}</button>`).join("")}
      </div>
    `;
  }
    // 4. ГАЛЕРЕЯ (пролистать вниз и удалить тяжёлое фото)
  else if (appKey === "gallery") {
    titleEl.textContent = "Галерея";
    const d4 = defusedSet.has(4);
    let photos = "";
    for (let i = 1; i <= 14; i++) {
      photos += `<div class="gal-item" style="background:#5c6bc0;">Фото #${i}<br>2.1 МБ</div>`;
    }
    photos += d4
      ? `<div class="gal-item" style="background:#43a047;">УДАЛЕНО ✅</div>`
      : `<div class="gal-item" style="background:#d50000; cursor:pointer;" onclick="markDefused(4, 'gallery')">🔥 RAW_4K.jpg<br>4.9 ГБ (Нажми)</div>`;
    body.innerHTML = `<div style="font-size:11.5px; color:#555; margin-bottom:8px;">Листайте вниз, чтобы найти тяжёлый файл</div><div class="gallery-grid">${photos}</div>`;
  }

  // 5. КАМЕРА (выключить видео, вспышку и удалить снятое видео)
  else if (appKey === "camera") {
    titleEl.textContent = "Камера";
    const d5 = defusedSet.has(5);
    body.innerHTML = `
      <div class="cam-viewfinder">
        <div class="cam-top-bar">
          <button class="cam-pill ${camFlashOn ? 'hot' : ''}" onclick="camFlashOn=!camFlashOn; checkCam()">⚡ Вспышка: ${camFlashOn ? 'ВКЛ' : 'ВЫКЛ'}</button>
          <span style="font-size:11px; color:${camRecording ? '#ff5252' : '#aaa'};">${camRecording ? '● REC 04:59' : 'Пауза'}</span>
        </div>
        <div style="text-align:center; font-size:13px; color:#ccc;">
          ${d5 ? '✅ Камера остыла' : 'Выключите вспышку, запись и удалите тяжёлое видео!'}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          ${camVideoExists
            ? `<button class="cam-pill hot" onclick="camVideoExists=false; checkCam()">🗑️ VID_4K.mp4 (3 ГБ)</button>`
            : `<span style="font-size:11px; color:#81c784;">Видео удалено</span>`}
          <button class="cam-pill ${camRecording ? 'hot' : ''}" onclick="camRecording=false; checkCam()">${camRecording ? '⏹ Стоп' : 'Снято'}</button>
        </div>
      </div>
    `;
  }

  // 6 и 7. НАСТРОЙКИ (яркость до 0% и выключить Wi-Fi / Bluetooth)
  else if (appKey === "settings") {
    titleEl.textContent = "Настройки";
    const d6 = defusedSet.has(6);
    const d7 = defusedSet.has(7);
    body.innerHTML = `
      <div class="set-row">
        <span>Яркость экрана: <b>${brightnessVal}%</b></span>
        <input type="range" min="0" max="100" value="${brightnessVal}" oninput="brightnessVal=Number(this.value); if(brightnessVal===0) markDefused(6, 'settings');">
      </div>
      <div class="set-row" onclick="wifiOn=!wifiOn; checkNet()">
        <span>Wi-Fi (Раздача 5 ГГц)</span>
        <b style="color:${wifiOn ? '#d50000' : '#43a047'};">${wifiOn ? 'ВКЛ' : 'ВЫКЛ'}</b>
      </div>
      <div class="set-row" onclick="btOn=!btOn; checkNet()">
        <span>Bluetooth (Поиск устройств)</span>
        <b style="color:${btOn ? '#d50000' : '#43a047'};">${btOn ? 'ВКЛ' : 'ВЫКЛ'}</b>
      </div>
      <div style="font-size:11.5px; color:#666; margin-top:10px;">
        ${d6 ? '✅ Яркость снижена' : '• Убавьте яркость до 0%'}<br>
        ${d7 ? '✅ Беспроводные модули отключены' : '• Отключите Wi-Fi и Bluetooth'}
      </div>
    `;
  }

  // 8. БАТАРЕЯ
  else if (appKey === "battery") {
    titleEl.textContent = "Батарея";
    const d8 = defusedSet.has(8);
    body.innerHTML = `
      <div class="bomb-task ${d8 ? 'defused' : ''}">
        <div><b>Battery Overclock (94%)</b><br><span style="font-size:11px;">Критическая нагрузка на контроллер</span></div>
        <button class="task-btn" onclick="markDefused(8, 'battery')">${d8 ? 'Остановлено' : 'Остановить'}</button>
      </div>
      <div class="set-row"><span>Экран</span><span>4%</span></div>
      <div class="set-row"><span>Система Android</span><span>2%</span></div>
    `;
  }

  // 9. МОИ ФАЙЛЫ
  else if (appKey === "files") {
    titleEl.textContent = "Мои файлы / Download";
    const d9 = defusedSet.has(9);
    body.innerHTML = `
      <div class="set-row"><span>📁 DCIM</span><span>14 файлов</span></div>
      <div class="set-row"><span>📁 Music</span><span>1 файл</span></div>
      <div class="bomb-task ${d9 ? 'defused' : ''}" style="margin-top:8px;">
        <div><b>note7_boom_patch.apk</b><br><span style="font-size:11px;">Вредоносный установщик</span></div>
        <button class="task-btn" onclick="markDefused(9, 'files')">${d9 ? 'Удалено' : 'Удалить'}</button>
      </div>
    `;
  }

  // 10. ОЗУ и ЗАМЕТКИ
  else if (appKey === "system" || appKey === "notesapp") {
    titleEl.textContent = appKey === "system" ? "Диспетчер ОЗУ" : "Samsung Notes";
    const d10 = defusedSet.has(10);
    if (!gameRunning) {
      body.innerHTML = "<p style='color:#666; font-size:14px;'>Заметка: Note 7. Нажмите на иконку с огнём внизу экрана, чтобы начать!</p>";
    } else {
      body.innerHTML = `
        <div class="bomb-task ${d10 ? 'defused' : ''}">
          <div><b>Аварийный предохранитель</b><br><span style="font-size:11px;">Разрыв цепи питания АКБ</span></div>
          <button class="task-btn" onclick="markDefused(10, '${appKey}')">${d10 ? 'Активирован' : 'Активировать'}</button>
        </div>
      `;
    }
  }

  showLayer("app-window");
}

function pressCalc(btn) {
  if (btn === "C") {
    calcExpr = "";
  } else if (btn === "=") {
    try {
      const res = Function('"use strict";return (' + calcExpr + ')')();
      calcExpr = String(res);
      if (res === 10112) markDefused(3, "calc");
    } catch (e) {
      calcExpr = "Ошибка";
    }
  } else {
    if (calcExpr === "Ошибка") calcExpr = "";
    calcExpr += btn;
  }
  openApp("calc");
}

function checkCam() {
  if (!camFlashOn && !camRecording && !camVideoExists) {
    markDefused(5, "camera");
  } else {
    openApp("camera");
  }
}

function checkNet() {
  if (!wifiOn && !btOn) {
    markDefused(7, "settings");
  } else {
    openApp("settings");
  }
}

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
      document.getElementById("shutdown-bubble").style.display = "block";

      setTimeout(() => {
        document.getElementById("crack-svg").style.display = "block";
        document.getElementById("phone").classList.add("shake");
      }, 1000);

      setTimeout(() => {
        document.getElementById("bgm-nsmb").pause();
        playExplosionSound();
        document.getElementById("fire-flash").style.display = "block";
      }, 2000);

      setTimeout(() => {
        document.getElementById("phone").classList.remove("shake");
        document.getElementById("white-flash").style.display = "block";
      }, 3000);

      setTimeout(() => {
        const uName = localStorage.getItem("note7_user_name") || "Лёша";
        const uYear = localStorage.getItem("note7_user_year") || "1998";
        document.getElementById("tombstone-text").innerHTML = `${escapeHtml(uName)}<br>${escapeHtml(uYear)} - 2016<br>Умер от:<br>Взрыва<br>телефона<br>R.I.P.`;
        document.getElementById("grave-scene").style.display = "block";
      }, 4000);

      setTimeout(() => {
        localStorage.setItem("note7_exploded", "true");
        showDeathLockScreen();
      }, 10000);
    }
  }, 1000);
}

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
