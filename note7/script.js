const SECRET_HASH = "a1d5650b8281fefa1ffdba9ddf33798c591557eb66ef9a5f3f0ba1c9a5ee0015";
const SALT = "note7_minona286_";
let gameRunning = false, timeLeft = 150, timerInterval = null, defusedSet = new Set();
let dialNumber = "", calcExpr = "", camFlashOn = true, camRecording = true;
let brightnessVal = 100, wifiOn = true, btOn = true, ramSaverOn = false;
window.onload = () => {
  if (localStorage.getItem("note7_portal_found") === "true") {
    const pIcon = document.getElementById("portal-app-icon");
    if (pIcon) pIcon.style.display = "flex";
  }

  if (Math.random() < 0.01) {
    localStorage.setItem("note7_portal_found", "true");
    openGalaxyPortal();
    return;
  }

  if (localStorage.getItem("note7_exploded") === "true") return showDeathLockScreen();
  showLayer(localStorage.getItem("note7_user_name") ? "lock-screen" : "setup-screen");
};

function openGalaxyPortal() {
  const screen = document.getElementById("portal-screen");
  const canvas = document.getElementById("galaxy-portal");
  screen.style.display = "flex";
  const ctx = canvas.getContext("2d");
  let t = 0, collapsing = false, collapseScale = 1;

  setTimeout(() => {
    collapsing = true;
    setTimeout(() => location.reload(), 650);
  }, 10000);

  function drawGalaxy() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.fillRect(0, 0, 280, 280);
    t += 0.03;

    if (collapsing) collapseScale = Math.max(0, collapseScale - 0.045);
    const pulse = (1 + Math.sin(t * 1.8) * 0.12) * collapseScale;

    ctx.save();
    ctx.translate(140, 140);
    ctx.scale(pulse, pulse);

    const arms = 3 + Math.floor(Math.sin(t * 0.4) + 1.5);
    for (let i = 0; i < 110; i++) {
      const angle = i * 0.22 + t * (i % 2 === 0 ? 1.2 : -0.8);
      const radius = (i / 110) * 115 + Math.sin(t * 2 + i * 0.3) * 6;
      const armOffset = (i % arms) * ((Math.PI * 2) / arms);
      const x = Math.cos(angle + armOffset) * radius;
      const y = Math.sin(angle + armOffset) * radius * 0.72;
      const hue = (210 + i * 1.4 + Math.sin(t) * 45) % 360;

      ctx.fillStyle = `hsl(${hue}, 90%, ${65 - (i / 110) * 30}%)`;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.2, 3.2 - (i / 110) * 2), 0, Math.PI * 2);
      ctx.fill();
    }

    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
    core.addColorStop(0, "#ffffff");
    core.addColorStop(0.4, "#80d8ff");
    core.addColorStop(1, "transparent");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    if (collapseScale > 0) requestAnimationFrame(drawGalaxy);
  }
  drawGalaxy();
}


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
  const randomDelay = Math.floor(Math.random() * 11000) + 10000;
  setTimeout(() => {
    if (!gameRunning) triggerOverheatNow();
  }, randomDelay);
}

function triggerOverheatNow() {
  gameRunning = true;
  document.getElementById("alert-modal").style.display = "flex";
  document.getElementById("hud-timer").style.display = "inline-block";
  document.getElementById("hud-bombs").style.display = "inline-block";
  document.getElementById("hud-timer").textContent = "02:30";
  const bgm = document.getElementById("bgm-nsmb");
  bgm.volume = 0.75;
  bgm.play().catch(() => {});
  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById("hud-timer").textContent = `${String(Math.floor(timeLeft/60)).padStart(2,"0")}:${String(timeLeft%60).padStart(2,"0")}`;
    if (timeLeft <= 45) document.getElementById("screen").style.filter = "sepia(0.35) saturate(1.9)";
    if (timeLeft === 5) { clearInterval(timerInterval); triggerLossCutscene(); }
  }, 1000);
}

function dismissOverheatAlert() {
  document.getElementById("alert-modal").style.display = "none";
}

function markDefused(id, appKey) {
  if (!gameRunning || defusedSet.has(id)) return;
  defusedSet.add(id);
  document.getElementById("hud-bombs").textContent = `💣 ${defusedSet.size}/12`;
  if (appKey) openApp(appKey);
  if (defusedSet.size === 12) {
    clearInterval(timerInterval);
    gameRunning = false;
    document.getElementById("bgm-nsmb").pause();
    document.getElementById("screen").style.filter = "none";
    document.getElementById("win-screen").style.display = "flex";
  }
}

function closeApp() {
  viewingPhoto = null;
  chromeTabsOpen = false;
  chromeMenuOpen = false;
  if (document.getElementById("home-screen").classList.contains("active") || document.getElementById("app-window").classList.contains("active")) {
    showLayer("home-screen");
  }
}

function openApp(appKey) {
  const titleEl = document.getElementById("app-win-title"), body = document.getElementById("app-win-body");
  body.innerHTML = "";

  if (appKey === "settings") {
    titleEl.textContent = "Настройки";
    const d1 = defusedSet.has(1), d2 = defusedSet.has(2), d3 = defusedSet.has(3), d4 = defusedSet.has(4);
    body.innerHTML = `
      <div class="set-row"><span>Яркость экрана: <b>${brightnessVal}%</b></span><input type="range" min="0" max="100" value="${brightnessVal}" oninput="brightnessVal=Number(this.value);if(brightnessVal===0)markDefused(1,'settings')"></div>
      <div class="set-row" onclick="wifiOn=!wifiOn;checkNet()"><span>Wi-Fi</span><b style="color:${wifiOn?'#d50000':'#43a047'};">${wifiOn?'ВКЛ':'ВЫКЛ'}</b></div>
      <div class="set-row" onclick="btOn=!btOn;checkNet()"><span>Bluetooth</span><b style="color:${btOn?'#d50000':'#43a047'};">${btOn?'ВКЛ':'ВЫКЛ'}</b></div>
      <div class="set-row" onclick="ramSaverOn=true;markDefused(4,'settings')"><span>ОЗУ: Сохранение памяти</span><b style="color:${ramSaverOn?'#43a047':'#d50000'};">${ramSaverOn?'ВКЛ ✅':'ВЫКЛ'}</b></div>
      <div class="bomb-task ${d3?'defused':''}" style="margin-top:8px;">
        <div><b>Батарея: Overclock (94%)</b><br><span style="font-size:11px;">Критическая нагрузка АКБ</span></div>
        <button class="task-btn" onclick="markDefused(3,'settings')">${d3?'Остановлено':'Остановить'}</button>
      </div>
      <div style="font-size:11px;color:#555;">${d1?'✅ Яркость 0%':'• Снизьте яркость до 0%'} | ${d2?'✅ Сети выкл':'• Выкл Wi-Fi и BT'}</div>`;
  } else if (appKey === "messages") {
    titleEl.textContent = "Сообщения (SMS)";
    const d9 = defusedSet.has(9);
    body.innerHTML = `<div class="sms-bubble"><b>Minona286:</b> Привет! Поздравляю с покупкой нового телефона! Только пожалуйста, не перегревай его, чтобы он дольше жил 🙏</div>
      <div class="sms-bubble" style="background:#fff3e0;"><b>Samsung Service:</b> Наберите в Телефоне <b>*#0*#</b> и удалите сбойный тест. В Калькуляторе решите <b>2016 * 7 - 4000</b>!</div>
      ${gameRunning ? `<div class="bomb-task ${d9?'defused':''}"><div><b>Спам-бот (4821 SMS)</b><br><span style="font-size:11px;">Модем кипит от рассылки</span></div><button class="task-btn" onclick="markDefused(9,'messages')">${d9?'Очищено':'Удалить'}</button></div>` : ''}`;
  } else if (appKey === "phoneapp") {
    titleEl.textContent = "Телефон";
    const d10 = defusedSet.has(10);
    if (dialNumber === "*#0*#" && gameRunning && !d10) {
      body.innerHTML = `<div style="font-size:12px;text-align:center;">LCD TEST MODE (*#0*#)</div><div class="hw-grid">
        <div class="hw-tile" style="background:#ffcdd2;">RED</div><div class="hw-tile" style="background:#c8e6c9;">GREEN</div><div class="hw-tile" style="background:#bbdefb;">BLUE</div>
        <div class="hw-tile">RECEIVER</div><div class="hw-tile">VIBRATION</div><div class="hw-tile" style="background:#ffe082;border-color:#d50000;" onclick="document.getElementById('dog-area').style.display='block'">SENSOR (Жми)</div></div>
        <div id="dog-area" class="dog-box" style="display:none;"><div style="font-size:44px;">🐕</div><b style="color:#d50000;">IMAGE TEST: СБОЙ ЧИХУАХУА!</b><p style="font-size:11px;margin:6px 0;">Тест завис и греет плату!</p><button class="task-btn" onclick="dialNumber='';markDefused(10,'phoneapp')">Удалить тест</button></div>`;
    } else {
      const keys = ["1","2","3","4","5","6","7","8","9","*","0","#"];
      body.innerHTML = `<div class="dial-display">${dialNumber||(d10?"ТЕСТ УДАЛЁН ✅":"Введите код...")}</div><div class="keypad-grid">${keys.map(k=>`<button class="key-btn" onclick="dialNumber+='${k}';openApp('phoneapp')">${k}</button>`).join("")}
        <button class="key-btn" style="grid-column:span 3;background:#ffcdd2;font-size:13px;" onclick="dialNumber='';openApp('phoneapp')">Стереть</button><button class="call-btn" onclick="openApp('phoneapp')">📞 Вызов</button></div>`;
    }
  } else if (appKey === "calc") {
    titleEl.textContent = "Калькулятор";
    const d11 = defusedSet.has(11), btns = ["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"];
    body.innerHTML = `<div style="font-size:11.5px;margin-bottom:6px;">${d11?"✅ Калибровка завершена!":"Пример для калибровки в СМС"}</div><div class="calc-screen">${calcExpr||"0"}</div>
      <div class="calc-grid">${btns.map(b=>`<button class="calc-btn ${b==='='?'eq':''}" onclick="pressCalc('${b}')">${b}</button>`).join("")}</div>`;
  }

  else if (appKey === "gallery") {
    titleEl.textContent = "Галерея";
    const d7 = defusedSet.has(7), d8 = defusedSet.has(8);
    const showNewVid = !camFlashOn && !camRecording && !d8;

    if (viewingPhoto) {
      const isTarget = viewingPhoto.id === 7 || viewingPhoto.id === 8;
      body.innerHTML = `
        <div class="gal-full">
          <img src="${viewingPhoto.src}" onerror="this.style.background='#333'">
          <div style="font-weight:bold;font-size:13px;">${viewingPhoto.name}</div>
          <div style="font-size:12px;color:${isTarget ? '#d50000' : '#555'};margin:6px 0 12px;">Размер: ${viewingPhoto.size}</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <button class="close-app" onclick="viewingPhoto=null;openApp('gallery')">◀ Назад</button>
            ${isTarget ? `<button class="task-btn" onclick="const tid=viewingPhoto.id;viewingPhoto=null;markDefused(tid,'gallery')">🗑️ Удалить файл</button>` : ''}
          </div>
        </div>`;
    } else {
      let grid = "";
      if (showNewVid) {
        grid += `<div class="gal-item" style="background:#b71c1c;" onclick="viewingPhoto={id:8,name:'VID_20160902_NEW.mp4',size:'3.9 ГБ (Новое видео!)',src:'assets/yt_fireplace.jpg'};openApp('gallery')">
          <span>🎬 НОВОЕ ВИДЕО<br>3.9 ГБ</span></div>`;
      }
      for (let i = 1; i <= 14; i++) {
        const url = "https://picsum.photos_" + i + "/200/200";
        const sz = (1.1 + (i % 5) * 0.4).toFixed(1) + " МБ";
        grid += `<div class="gal-item" style="background:#455a64;" onclick="viewingPhoto={id:0,name:'IMG_2016090${i}.jpg',size:'${sz}',src:'${url}'};openApp('gallery')">
          <img src="${url}"><span style="position:relative;z-index:2;text-shadow:0 1px 3px #000;">Фото #${i}</span></div>`;
      }
      if (!d7) {
        grid += `<div class="gal-item" style="background:#e65100;" onclick="viewingPhoto={id:7,name:'kenny_chick_16K.png',size:'8.4 ГБ (Сверхвысокое разрешение!)',src:'assets/kenny_chick.jpg'};openApp('gallery')">
          <img src="assets/kenny_chick.jpg"><span style="position:relative;z-index:2;text-shadow:0 1px 3px #000;">16K Фото</span></div>`;
      }
      body.innerHTML = `<div style="font-size:11px;color:#555;margin-bottom:6px;">Нажмите на файл, чтобы открыть</div><div class="gallery-grid">${grid}</div>`;
    }
  } else if (appKey === "camera") {
    titleEl.textContent = "Камера";
    const d8 = defusedSet.has(8);
    body.innerHTML = `<div class="cam-viewfinder">
      <div style="display:flex;justify-content:space-between;">
        <button class="cam-pill ${camFlashOn?'hot':''}" onclick="camFlashOn=!camFlashOn;openApp('camera')">⚡ Вспышка: ${camFlashOn?'ВКЛ':'ВЫКЛ'}</button>
        <span style="font-size:11px;color:${camRecording?'#ff5252':'#aaa'};">${camRecording?'● REC 02:30':'Пауза'}</span>
      </div>
      <div style="text-align:center;font-size:12px;padding:0 8px;">
        ${d8 ? '✅ Камера остыла, видео удалено!' : (!camFlashOn && !camRecording ? '⚠️ Новое видео сохранено в самый верх Галереи! Удалите его там!' : 'Выключите вспышку и остановите запись видео!')}
      </div>
      <div style="display:flex;justify-content:center;">
        <button class="cam-pill ${camRecording?'hot':''}" onclick="camRecording=false;openApp('camera')">${camRecording?'⏹ Остановить запись':'✅ Запись остановлена'}</button>
      </div>
    </div>`;
  } else if (appKey === "youtube") {
    titleEl.textContent = "YouTube";
    const d5 = defusedSet.has(5);
    const isDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const bg = isDark ? "#0f0f0f" : "#ffffff";
    const fg = isDark ? "#f1f1f1" : "#111111";
    const sub = isDark ? "#aaaaaa" : "#606060";
    const brd = isDark ? "#272727" : "#e5e5e5";

    body.innerHTML = `
      <div style="background:${bg};color:${fg};margin:-12px;padding:12px;min-height:100%;">
        <div class="yt-top">
          <div style="display:flex;align-items:center;gap:6px;"><div class="yt-logo-box">▶</div><b style="font-size:16px;">YouTube</b></div>
          <button class="close-app" style="background:${brd};color:${fg};" onclick="closeApp()">Выйти</button>
        </div>
        <div class="yt-main-vid" style="border-color:${brd};">
          <img src="assets/yt_jerry.jpg" onerror="this.style.background='#333'">
          <div style="padding:8px;">
            <div style="font-weight:bold;font-size:12.5px;">iPhone Duo durability: destroyed</div>
            <div style="font-size:11px;color:${sub};margin-top:2px;">JerryRigEverything • 16M views</div>
          </div>
        </div>
        <div style="font-weight:bold;font-size:12px;margin-bottom:6px;">⚡ Shorts</div>
        <div class="yt-shorts-row">
          <div class="yt-short"><img src="assets/yt_poznavatel.jpg"><div style="padding:5px;font-weight:bold;">ПОЗНАВАТЕЛ...</div></div>
          <div class="yt-short"><img src="assets/yt_skullchef.jpg"><div style="padding:5px;font-weight:bold;">SkullChef Is Live</div></div>
        </div>
        ${!d5 ? `
        <div class="yt-mini-player">
          <img src="assets/yt_fireplace.jpg">
          <div style="flex:1;overflow:hidden;">
            <div style="font-size:11.5px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Камин 10 часов Full HD</div>
            <div style="font-size:10px;color:#ff8a80;">Греет видеочип в фоне!</div>
          </div>
          <button class="task-btn" style="padding:4px 8px;" onclick="markDefused(5,'youtube')">✕</button>
        </div>` : `<div style="text-align:center;font-size:12px;color:#43a047;font-weight:bold;padding:8px;">✅ Фоновый стрим закрыт</div>`}
      </div>`;
  } else if (appKey === "chrome") {
    titleEl.textContent = "Chrome";
    const d6 = defusedSet.has(6);
    if (!chromeTabsOpen) {
      body.innerHTML = `
        <div class="cr-bar">
          <span class="cr-url">🔒 crypto-miner-2016.net</span>
          <span class="cr-tab-btn" onclick="chromeTabsOpen=true;openApp('chrome')">${d6 ? '1' : '99'}</span>
          <span class="cr-menu-btn" onclick="chromeMenuOpen=!chromeMenuOpen;openApp('chrome')">⋮</span>
        </div>
        ${chromeMenuOpen ? `<div class="cr-dropdown"><div class="cr-drop-item" onclick="chromeTabsOpen=true;chromeMenuOpen=false;openApp('chrome')">Вкладки (${d6 ? 1 : 99})</div><div class="cr-drop-item" onclick="chromeMenuOpen=false;openApp('chrome')">История</div></div>` : ''}
        <div style="text-align:center;padding:35px 10px;color:#555;font-size:13px;">
          ${d6 ? '✅ Все лишние вкладки закрыты!' : '⚠️ Открыто 99 тяжёлых вкладок! Нажмите на значок вкладок в правом верхнем углу.'}
        </div>`;
    } else {
      body.innerHTML = `
        <div class="cr-bar" style="justify-content:space-between;">
          <b style="font-size:13px;">Открытые вкладки (${d6 ? 0 : 99})</b>
          <span class="cr-menu-btn" onclick="chromeMenuOpen=!chromeMenuOpen;openApp('chrome')">⋮</span>
        </div>
        ${chromeMenuOpen ? `<div class="cr-dropdown"><div class="cr-drop-item" style="color:#d50000;font-weight:bold;" onclick="chromeMenuOpen=false;chromeTabsOpen=false;markDefused(6,'chrome')">Закрыть все вкладки</div></div>` : ''}
        ${!d6 ? `
          <div class="cr-tab-card"><b>Вкладка #99:</b> WebGL GPU Stress Test (100% нагрузка)</div>
          <div class="cr-tab-card"><b>Вкладка #98:</b> Бесконечный майнер биткоинов 2016</div>
          <div class="cr-tab-card"><b>Вкладка #1–97:</b> Ещё 97 фоновых страниц...</div>
        ` : `<div style="text-align:center;padding:20px;color:#43a047;font-weight:bold;">Вкладок нет</div>`}`;
    }
  } else if (appKey === "files") {
    titleEl.textContent = "Мои файлы";
    const d12 = defusedSet.has(12);
    body.innerHTML = `<div class="bomb-task ${d12?'defused':''}"><div><b>note7_boom_patch.apk</b><br><span style="font-size:11px;">Папка Download</span></div><button class="task-btn" onclick="markDefused(12,'files')">${d12?'Удалено':'Удалить'}</button></div>`;
  } else {
    titleEl.textContent = "Samsung Notes";
    body.innerHTML = `<div class="sms-bubble" style="background:#fff9c4;"><b>Заметка: Note 7</b><br>Мой новый флагман! Главное — следить за температурой батареи и вовремя закрывать тяжёлые приложения.</div>`;
  }
  showLayer("app-window");
}

function pressCalc(btn) {
  if (btn === "C") calcExpr = "";
  else if (btn === "=") {
    try { const res = Function('"use strict";return (' + calcExpr + ')')(); calcExpr = String(res); if (res === 10112) markDefused(11, "calc"); } catch (e) { calcExpr = "Ошибка"; }
  } else { if (calcExpr === "Ошибка") calcExpr = ""; calcExpr += btn; }
  openApp("calc");
}

function checkNet() { if (!wifiOn && !btOn) markDefused(2, "settings"); else openApp("settings"); }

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
        document.getElementById("bgm-nsmb").pause();
        document.getElementById("sfx-boom").play().catch(() => {});
      }, 1000);

      setTimeout(() => {
        document.getElementById("fire-flash").style.display = "block";
      }, 2000);

      setTimeout(() => {
        document.getElementById("phone").classList.remove("shake");
        document.getElementById("white-flash").style.display = "block";
      }, 3000);

      setTimeout(() => {
        const uName = escapeHtml(localStorage.getItem("note7_user_name") || "Владелец Note 7");
        const uYear = escapeHtml(localStorage.getItem("note7_user_year") || "2000");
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
  const news = [
    ["assets/exploded_1.jpg", "Samsung отзывает 2,5 млн Galaxy Note 7 из-за взрывов"],
    ["assets/exploded_2.jpg", "Авиакомпании запретили провоз Note 7 на борту самолётов"],
    ["assets/exploded_3.jpg", "Сгоревший джип во Флориде: причиной стал зарядник Note 7"],
    ["assets/exploded_1.jpg", "Официально: Samsung прекращает выпуск Galaxy Note 7"]
  ];
  const box = document.getElementById("floating-container");
  box.innerHTML = "";
  news.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "floating-card";
    card.style.left = ((i * 45) % 180 + 10) + "px";
    card.style.animationDuration = (7 + (i % 4) * 2) + "s";
    card.style.animationDelay = (i * 1.6) + "s";
    const img = document.createElement("img");
    img.src = item[0];
    img.onerror = () => img.remove();
    const txt = document.createElement("div");
    txt.innerHTML = "<b>BREAKING NEWS (2016):</b> " + item[1];
    card.append(img, txt);
    box.appendChild(card);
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
