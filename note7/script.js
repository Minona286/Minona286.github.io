const SECRET_HASH = "a1d5650b8281fefa1ffdba9ddf33798c591557eb66ef9a5f3f0ba1c9a5ee0015";
const SALT = "note7_minona286_";
let gameRunning = false, timeLeft = 300, timerInterval = null, defusedSet = new Set();
let dialNumber = "", calcExpr = "", camFlashOn = true, camRecording = true, camVideoExists = true;
let brightnessVal = 100, wifiOn = true, btOn = true, chromeTabs = 99, subLane = 1, subScore = 0, subLoop = null;

window.onload = () => {
  if (localStorage.getItem("note7_exploded") === "true") return showDeathLockScreen();
  showLayer(localStorage.getItem("note7_user_name") ? "lock-screen" : "setup-screen");
};

function showLayer(id) {
  document.querySelectorAll(".layer").forEach(el => el.classList.remove("active"));
  const t = document.getElementById(id);
  if (t) t.classList.add("active");
}

function completeSetup() {
  localStorage.setItem("note7_user_name", document.getElementById("input-name").value.trim() || "Владелец");
  localStorage.setItem("note7_user_year", document.getElementById("input-year").value.trim() || "2000");
  showLayer("lock-screen");
}

function unlockPhone() {
  showLayer("home-screen");
  setTimeout(() => {
    if (!gameRunning) document.getElementById("alert-modal").style.display = "flex";
  }, 15000);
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
    document.getElementById("hud-timer").textContent = `${String(Math.floor(timeLeft/60)).padStart(2,"0")}:${String(timeLeft%60).padStart(2,"0")}`;
    if (timeLeft <= 60) document.getElementById("screen").style.filter = "sepia(0.3) saturate(1.8)";
    if (timeLeft === 5) { clearInterval(timerInterval); triggerLossCutscene(); }
  }, 1000);
}

function markDefused(id, appKey) {
  if (!gameRunning || defusedSet.has(id)) return;
  defusedSet.add(id);
  document.getElementById("hud-bombs").textContent = `💣 ${defusedSet.size}/12`;
  if (appKey) openApp(appKey);
  if (defusedSet.size === 12) {
    clearInterval(timerInterval); gameRunning = false;
    document.getElementById("bgm-nsmb").pause();
    document.getElementById("screen").style.filter = "none";
    document.getElementById("win-screen").style.display = "flex";
  }
}

function closeApp() {
  if (document.getElementById("home-screen").classList.contains("active") || document.getElementById("app-window").classList.contains("active")) showLayer("home-screen");
}
function openApp(appKey) {
  const titleEl = document.getElementById("app-win-title"), body = document.getElementById("app-win-body");
  body.innerHTML = "";

  if (appKey === "messages") {
    titleEl.textContent = "Сообщения (SMS)";
    const d1 = defusedSet.has(1);
    body.innerHTML = `<div class="sms-bubble"><b>Minona286:</b> Привет! Поздравляю с покупкой нового телефона! Только пожалуйста, не перегревай его, чтобы он дольше жил 🙏</div>
      <div class="sms-bubble" style="background:#fff3e0;"><b>Samsung Service:</b> Для сброса контроллера наберите в Телефоне <b>*#0*#</b> и удалите сбойный тест. В Калькуляторе решите <b>2016 * 7 - 4000</b>!</div>
      ${gameRunning ? `<div class="bomb-task ${d1?'defused':''}"><div><b>Спам-бот (4821 SMS)</b><br><span style="font-size:11px;">Модем кипит от рассылки</span></div><button class="task-btn" onclick="markDefused(1,'messages')">${d1?'Очищено':'Удалить'}</button></div>` : ''}`;
  } else if (appKey === "phoneapp") {
    titleEl.textContent = "Телефон";
    const d2 = defusedSet.has(2);
    if (dialNumber === "*#0*#" && gameRunning && !d2) {
      body.innerHTML = `<div style="font-size:12px;text-align:center;">LCD TEST MODE (*#0*#)</div><div class="hw-grid">
        <div class="hw-tile" style="background:#ffcdd2;">RED</div><div class="hw-tile" style="background:#c8e6c9;">GREEN</div><div class="hw-tile" style="background:#bbdefb;">BLUE</div>
        <div class="hw-tile">RECEIVER</div><div class="hw-tile">VIBRATION</div><div class="hw-tile" style="background:#ffe082;border-color:#d50000;" onclick="document.getElementById('dog-area').style.display='block'">SENSOR (Жми)</div></div>
        <div id="dog-area" class="dog-box" style="display:none;"><div style="font-size:44px;">🐕</div><b style="color:#d50000;">IMAGE TEST: СБОЙ ЧИХУАХУА!</b><p style="font-size:11px;margin:6px 0;">Тест завис и греет плату!</p><button class="task-btn" onclick="dialNumber='';markDefused(2,'phoneapp')">Удалить тест</button></div>`;
    } else {
      const keys = ["1","2","3","4","5","6","7","8","9","*","0","#"];
      body.innerHTML = `<div class="dial-display">${dialNumber||(d2?"ТЕСТ УДАЛЁН ✅":"Введите код...")}</div><div class="keypad-grid">${keys.map(k=>`<button class="key-btn" onclick="dialNumber+='${k}';openApp('phoneapp')">${k}</button>`).join("")}
        <button class="key-btn" style="grid-column:span 3;background:#ffcdd2;font-size:13px;" onclick="dialNumber='';openApp('phoneapp')">Стереть</button><button class="call-btn" onclick="openApp('phoneapp')">📞 Вызов</button></div>`;
    }
  } else if (appKey === "calc") {
    titleEl.textContent = "Калькулятор";
    const d3 = defusedSet.has(3), btns = ["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"];
    body.innerHTML = `<div style="font-size:11.5px;margin-bottom:6px;">${d3?"✅ Калибровка завершена!":"Пример для калибровки в СМС"}</div><div class="calc-screen">${calcExpr||"0"}</div>
      <div class="calc-grid">${btns.map(b=>`<button class="calc-btn ${b==='='?'eq':''}" onclick="pressCalc('${b}')">${b}</button>`).join("")}</div>`;
  } else if (appKey === "gallery") {
    titleEl.textContent = "Галерея";
    const d4 = defusedSet.has(4);
    let photos = "";
    for (let i = 1; i <= 14; i++) photos += `<div class="gal-item" style="background:#5c6bc0;">Фото #${i}<br>2.1 МБ</div>`;
    if (gameRunning) photos += d4 ? `<div class="gal-item" style="background:#43a047;">УДАЛЕНО ✅</div>` : `<div class="gal-item" style="background:#d50000;cursor:pointer;" onclick="markDefused(4,'gallery')">🔥 RAW_4K.jpg<br>4.9 ГБ (Жми)</div>`;
    body.innerHTML = `<div style="font-size:11px;margin-bottom:6px;">Листайте в самый низ</div><div class="gallery-grid">${photos}</div>`;
  } else if (appKey === "camera") {
    titleEl.textContent = "Камера";
    const d5 = defusedSet.has(5);
    body.innerHTML = `<div class="cam-viewfinder"><div style="display:flex;justify-content:space-between;"><button class="cam-pill ${camFlashOn?'hot':''}" onclick="camFlashOn=!camFlashOn;checkCam()">⚡ Вспышка: ${camFlashOn?'ВКЛ':'ВЫКЛ'}</button>
      <span style="font-size:11px;color:${camRecording?'#ff5252':'#aaa'};">${camRecording?'● REC 04:59':'Стоп'}</span></div><div style="text-align:center;font-size:12.5px;">${d5?'✅ Камера остыла':'Выключите вспышку, видео и удалите ролик!'}</div>
      <div style="display:flex;justify-content:space-between;">${camVideoExists?`<button class="cam-pill hot" onclick="camVideoExists=false;checkCam()">🗑️ VID_4K.mp4</button>`:`<span>Удалено</span>`}
      <button class="cam-pill ${camRecording?'hot':''}" onclick="camRecording=false;checkCam()">${camRecording?'⏹ Стоп':'Снято'}</button></div></div>`;
  } else if (appKey === "settings") {
    titleEl.textContent = "Настройки";
    const d6 = defusedSet.has(6), d7 = defusedSet.has(7);
    body.innerHTML = `<div class="set-row"><span>Яркость: <b>${brightnessVal}%</b></span><input type="range" min="0" max="100" value="${brightnessVal}" oninput="brightnessVal=Number(this.value);if(brightnessVal===0)markDefused(6,'settings')"></div>
      <div class="set-row" onclick="wifiOn=!wifiOn;checkNet()"><span>Wi-Fi</span><b style="color:${wifiOn?'#d50000':'#43a047'};">${wifiOn?'ВКЛ':'ВЫКЛ'}</b></div>
      <div class="set-row" onclick="btOn=!btOn;checkNet()"><span>Bluetooth</span><b style="color:${btOn?'#d50000':'#43a047'};">${btOn?'ВКЛ':'ВЫКЛ'}</b></div>
      <div style="font-size:11px;margin-top:8px;">${d6?'✅ Яркость 0%':'• Снизьте яркость до 0%'}<br>${d7?'✅ Сети отключены':'• Выключите Wi-Fi и Bluetooth'}</div>`;
  } else if (appKey === "battery") {
    titleEl.textContent = "Батарея";
    const d8 = defusedSet.has(8);
    body.innerHTML = `<div class="bomb-task ${d8?'defused':''}"><div><b>Battery Overclock (94%)</b><br><span style="font-size:11px;">Перегрузка контроллера</span></div><button class="task-btn" onclick="markDefused(8,'battery')">${d8?'Остановлено':'Остановить'}</button></div>`;
  } else if (appKey === "files") {
    titleEl.textContent = "Мои файлы";
    const d9 = defusedSet.has(9);
    body.innerHTML = `<div class="bomb-task ${d9?'defused':''}"><div><b>note7_boom_patch.apk</b><br><span style="font-size:11px;">Папка Download</span></div><button class="task-btn" onclick="markDefused(9,'files')">${d9?'Удалено':'Удалить'}</button></div>`;
  } else if (appKey === "system") {
    titleEl.textContent = "Диспетчер ОЗУ";
    const d10 = defusedSet.has(10);
    body.innerHTML = `<div class="bomb-task ${d10?'defused':''}"><div><b>com.samsung.thermal.boom</b><br><span style="font-size:11px;">Нагрузка ЦП: 99%</span></div><button class="task-btn" onclick="markDefused(10,'system')">${d10?'Завершено':'Убить процесс'}</button></div>`;
  } else if (appKey === "youtube") {
    titleEl.textContent = "YouTube";
    const d11 = defusedSet.has(11);
    body.innerHTML = `<div style="background:#000;color:#fff;padding:24px 10px;border-radius:10px;text-align:center;margin-bottom:10px;">${d11?'⏸ Трансляция остановлена':'▶️ Стрим: Камин 10 часов в 8K HDR'}</div>
      <div class="bomb-task ${d11?'defused':''}"><div><b>Декодер видео 8K</b><br><span style="font-size:11px;">GPU раскалён до предела</span></div><button class="task-btn" onclick="markDefused(11,'youtube')">${d11?'Закрыто':'Остановить'}</button></div>`;
  } else if (appKey === "chrome") {
    titleEl.textContent = "Google Chrome";
    const d12 = defusedSet.has(12);
    body.innerHTML = `<div class="bomb-task ${d12?'defused':''}"><div><b>Открыто вкладок: ${d12?0:chromeTabs}</b><br><span style="font-size:11px;">Скрипт майнинга в фоне</span></div><button class="task-btn" onclick="chromeTabs=0;markDefused(12,'chrome')">${d12?'Закрыто':'Закрыть все'}</button></div>`;
  } else {
    titleEl.textContent = "Samsung Notes";
    body.innerHTML = `<div class="sms-bubble" style="background:#fff9c4;"><b>Заметка: Note 7</b><br>Мой новый флагман! Главное — следить за температурой батареи и вовремя закрывать тяжёлые приложения.</div>`;
  }
  showLayer("app-window");
}

function pressCalc(btn) {
  if (btn === "C") calcExpr = "";
  else if (btn === "=") {
    try { const res = Function('"use strict";return (' + calcExpr + ')')(); calcExpr = String(res); if (res === 10112) markDefused(3, "calc"); } catch (e) { calcExpr = "Ошибка"; }
  } else { if (calcExpr === "Ошибка") calcExpr = ""; calcExpr += btn; }
  openApp("calc");
}
function checkCam() { if (!camFlashOn && !camRecording && !camVideoExists) markDefused(5, "camera"); else openApp("camera"); }
function checkNet() { if (!wifiOn && !btOn) markDefused(7, "settings"); else openApp("settings"); }

function triggerLossCutscene() {
  closeApp();
  document.getElementById("hud-timer").style.display = "none";
  document.getElementById("hud-bombs").style.display = "none";
  const cut = document.getElementById("cutscene-layer");
  const bigTimer = document.getElementById("big-red-timer");
  cut.style.display = "block";
  bigTimer.style.display = "block";

  let sec = 5;
  bigTimer.textContent = "0:0" + sec;

  const finalTick = setInterval(() => {
    sec--;
    if (sec >= 1) {
      bigTimer.textContent = "0:0" + sec;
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
        document.getElementById("sfx-boom").play().catch(() => {});
        document.getElementById("fire-flash").style.display = "block";
      }, 2000);

      setTimeout(() => {
        document.getElementById("phone").classList.remove("shake");
        document.getElementById("white-flash").style.display = "block";
      }, 3000);

      setTimeout(() => {
        const uName = escapeHtml(localStorage.getItem("note7_user_name") || "Лёша");
        const uYear = escapeHtml(localStorage.getItem("note7_user_year") || "1998");
        document.getElementById("tombstone-top").innerHTML = uName + "<br>" + uYear + " - 2016";
        document.getElementById("tombstone-bottom").innerHTML = "Умер от:<br>Взрыва<br>телефона<br>R.I.P.";
        document.getElementById("grave-scene").style.display = "block";
      }, 4000);

      setTimeout(() => {
        localStorage.setItem("note7_exploded", "true");
        showDeathLockScreen();
      }, 10000);
    }
  }, 1000);
}

function showDeathLockScreen() {
  document.getElementById("cutscene-layer").style.display = "none";
  document.getElementById("death-lock-screen").style.display = "block";
  const newsItems = [
    { img: "assets/exploded_1.jpg", title: "Samsung отзывает 2,5 млн Galaxy Note 7 из-за взрывов" },
    { img: "assets/exploded_2.jpg", title: "Авиакомпании запретили провоз Note 7 на борту самолётов" },
    { img: "assets/exploded_3.jpg", title: "Сгоревший джип во Флориде: причиной стал зарядник Note 7" },
    { img: "assets/exploded_1.jpg", title: "Официально: Samsung прекращает выпуск Galaxy Note 7" }
  ];
  const container = document.getElementById("floating-container");
  container.innerHTML = "";
  newsItems.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "floating-card";
    card.style.left = ((i * 45) % 180 + 10) + "px";
    card.style.animationDuration = (7 + (i % 4) * 2) + "s";
    card.style.animationDelay = (i * 1.6) + "s";
    card.innerHTML = '<img src="' + item.img + '" onerror="this.style.display=\'none\'"><div><b>BREAKING NEWS (2016):</b> ' + item.title + '</div>';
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
  const data = new TextEncoder().encode(SALT + code);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashHex = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
  if (hashHex === SECRET_HASH) {
    localStorage.removeItem("note7_exploded");
    location.reload();
  } else {
    document.getElementById("unlock-error").textContent = "Неверный код доступа";
  }
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}
