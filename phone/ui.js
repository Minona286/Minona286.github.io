// --- ИНТЕРФЕЙСЫ: АВИТО, МАГАЗИН APPLE, ДОМА, ЗАРЯДКА С MAGSAFE И ПОЧИНКА ---

let currentOverlay = null;
let avitoSearchFilter = "";

function openOverlay(type) {
  currentOverlay = type;
  document.getElementById("ui-overlay").classList.remove("hidden");
  renderOverlayContent();
}

function closeOverlay() {
  currentOverlay = null;
  document.getElementById("ui-overlay").classList.add("hidden");
}

function getDeviceVisualHTML(d) {
  if (!d) return "";
  const isIpad = d.kind === "ipad";
  const kids = d.childrenCount || 0;
  const face = d.cracked ? "x_x" : (kids >= 3 ? "O_o" : (d.powerSave ? "-_-" : (d.btOn ? "^_^" : "•_•")));
  const appleLogo = isIpad ? " CLASSIC" : "";
  return `
    <div class="dev-preview">
      <div class="dev-front ${isIpad ? "ipad" : ""} ${d.caseOn ? "has-case" : ""}">
        ${face}
        ${d.cracked ? '<div class="crack-line"></div>' : ""}
      </div>
      <div class="dev-back ${isIpad ? "ipad" : ""}" style="font-size:${isIpad ? "0.62rem" : "0.95rem"};">
        ${appleLogo}
        ${d.popsocket ? '<div class="pop-badge" title="Попсокет"></div>' : ""}
      </div>
    </div>
  `;
}

function getStatusBadgesHTML(d) {
  const tags = [];
  tags.push(`${d.storage} ГБ`);
  if (d.cracked) tags.push(`<span style="color:#ef4444;">💔 Битый экран</span>`);
  if (d.brokenBt) tags.push(`<span style="color:#ef4444;">📵 Сломан BT</span>`);
  if (!d.cracked && !d.brokenBt) tags.push(`<span style="color:#10b981;">✅ Целый</span>`);
  const kids = d.childrenCount || 0;
  if (kids > 0) {
    tags.push(`<span style="color:#f59e0b;">👶 Детей: ${kids} (макс. заряд ${d.maxCharge || 75}%)</span>`);
  }
  if (d.caseOn) tags.push(`<span style="color:#f472b6;">🛡️ В чехле</span>`);
  if (d.popsocket) tags.push(`<span style="color:#38bdf8;">🔘 Попсокет</span>`);
  return `<div style="font-size:0.78rem; color:#94a3b8; display:flex; flex-wrap:wrap; gap:6px;">${tags.join(" • ")}</div>`;
}

function updateHUD() {
  document.getElementById("hud-money").textContent = formatMoney(state.money);
  document.getElementById("hud-inv").textContent = state.inventory.length;
  document.getElementById("hud-pop").textContent = state.popsockets;
  document.getElementById("hud-magsafe").style.display = state.hasMagSafe ? "inline-block" : "none";

  const childrenCount = state.inventory.filter(d => d.isChild).length;
  const alimony = Math.min(75, childrenCount * 25);
  document.getElementById("hud-alimony").textContent = alimony;
}

// --- ЛОГИКА ДЕЙСТВИЙ ---

function buyAppleStoreItem(idx) {
  const item = APPLE_STORE_ITEMS[idx];
  if (!item || state.money < item.price) return;
  state.money -= item.price;

  let dev;
  if (item.kind === "ipad") {
    dev = createIpad(item.gen, { storage: item.storage, caseOn: true });
  } else {
    dev = createIphone(item.tier, item.variant, { storage: item.storage, caseOn: true });
  }
  state.inventory.push(dev);
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`🛍️ Куплено в Apple Store: <strong>${getDeviceName(dev)}</strong>!`);
}

function buyTechShopItem(idx) {
  const item = TECH_SHOP_ITEMS[idx];
  if (!item || state.money < item.price) return;

  if (item.type === "magsafe") {
    if (state.hasMagSafe) return;
    state.money -= item.price;
    state.hasMagSafe = true;
    showToast("🧲 Вы купили <strong>Apple MagSafe</strong>! Теперь на столе зарядки можно размножать iPad!");
  } else if (item.type === "popsocket") {
    state.money -= item.price;
    state.popsockets += 1;
    showToast("🔘 Попсокет добавлен в рюкзак!");
  } else if (item.type === "repair_kit") {
    if (state.repairQueue.length === 0) {
      showToast("На столе починки сейчас пусто!");
      return;
    }
    state.money -= item.price;
    state.repairQueue.forEach(item => { item.endTime = Date.now() - 1000; });
    checkCompletedRepairs();
    showToast("⚡ Мастер мгновенно восстановил все устройства со стола!");
  }

  saveState();
  updateHUD();
  renderOverlayContent();
}

function buyAvitoListing(id) {
  const idx = state.avitoListings.findIndex(x => x.id === id);
  if (idx === -1) return;
  const lot = state.avitoListings[idx];
  if (state.money < lot.price) {
    showToast("❌ Не хватает рублей для покупки этого объявления!");
    return;
  }
  state.money -= lot.price;
  state.inventory.push(lot.device);
  state.avitoListings.splice(idx, 1);
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`📦 Куплено на Авито: <strong>${getDeviceName(lot.device)}</strong> за ${formatMoney(lot.price)} ₽!`);
}

function sellDeviceOnAvito(devId) {
  const idx = state.inventory.findIndex(d => d.id === devId);
  if (idx === -1) return;
  const d = state.inventory[idx];
  const price = getDeviceSellPrice(d);
  state.money += price;
  state.inventory.splice(idx, 1);
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`💸 Вы продали <strong>${getDeviceName(d)}</strong> на Авито за <strong>${formatMoney(price)} ₽</strong>!`);
}

function toggleCase(devId) {
  const d = state.inventory.find(x => x.id === devId) || state.slots.find(x => x && x.id === devId);
  if (!d) return;
  d.caseOn = !d.caseOn;
  saveState();
  renderOverlayContent();
}

function toggleBt(devId) {
  const d = state.inventory.find(x => x.id === devId) || state.slots.find(x => x && x.id === devId);
  if (!d) return;
  if (d.brokenBt) {
    showToast("📵 Модуль Bluetooth сломан! Сначала отнесите на стол починки.");
    return;
  }
  d.btOn = !d.btOn;
  saveState();
  renderOverlayContent();
}

function togglePowerSave(devId) {
  const d = state.inventory.find(x => x.id === devId) || state.slots.find(x => x && x.id === devId);
  if (!d) return;
  d.powerSave = !d.powerSave;
  saveState();
  renderOverlayContent();
}

function attachPopsocket(devId) {
  if (state.popsockets <= 0) return;
  const d = state.inventory.find(x => x.id === devId);
  if (!d || d.popsocket) return;
  state.popsockets -= 1;
  d.popsocket = true;
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast("🔘 Попсокет приклеен! Цена продажи выросла на +500 ₽.");
}

// --- ЛОКАЦИИ: МУСОРКА, БАБУШКА, ДРУГ, ДЕВУШКА ---

function searchDumpster() {
  const now = Date.now();
  if (now < state.dumpsterReadyAt) return;
  state.dumpsterReadyAt = now + DUMPSTER_COOLDOWN_MS;

  const tier = Math.floor(Math.random() * 4);
  const dev = createIphone(tier, Math.random() < 0.2 ? "pro" : "base", {
    cracked: Math.random() < 0.85,
    brokenBt: Math.random() < 0.55,
    storage: 64
  });
  state.inventory.push(dev);
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`🗑️ В ящике мусора найден <strong>${getDeviceName(dev)}</strong>! Положите его на стол починки.`);
}

function lootGrandma() {
  const now = Date.now();
  if (now < state.grandmaReadyAt) return;
  state.grandmaReadyAt = now + GRANDMA_COOLDOWN_MS;

  let dev;
  if (Math.random() < 0.25) {
    dev = createIpad(2, { cracked: Math.random() < 0.4, brokenBt: false, storage: 64 });
  } else {
    dev = createIphone(Math.floor(Math.random() * 3), "base", {
      cracked: Math.random() < 0.4,
      brokenBt: Math.random() < 0.3,
      storage: 64
    });
  }
  state.inventory.push(dev);
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`👵 Бабушка отдала из серванта: <strong>${getDeviceName(dev)}</strong>!`);
}

function lootFriend() {
  const now = Date.now();
  if (now < state.friendReadyAt) return;
  state.friendReadyAt = now + FRIEND_COOLDOWN_MS;

  const tier = 1 + Math.floor(Math.random() * 5);
  const dev = createIphone(tier, Math.random() < 0.3 ? "mini" : "base", {
    cracked: true,
    brokenBt: Math.random() < 0.5,
    storage: 128
  });
  state.inventory.push(dev);
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`🎮 Друг подогнал под восстановление: <strong>${getDeviceName(dev)}</strong>!`);
}

// --- СТОЛ ПОЧИНКИ ---

function sendToRepair(devId) {
  if (state.repairQueue.length >= 5) {
    showToast("🛠️ На столе починки максимум 5 устройств одновременно!");
    return;
  }
  const idx = state.inventory.findIndex(d => d.id === devId);
  if (idx === -1) return;
  const d = state.inventory[idx];
  if (!d.cracked && !d.brokenBt) {
    showToast("✅ Это устройство полностью исправно!");
    return;
  }

  state.inventory.splice(idx, 1);
  const now = Date.now();
  const lastEnd = state.repairQueue.length > 0
    ? Math.max(now, state.repairQueue[state.repairQueue.length - 1].endTime)
    : now;

  state.repairQueue.push({
    device: d,
    endTime: lastEnd + REPAIR_TIME_PER_ITEM_MS
  });

  saveState();
  updateHUD();
  renderOverlayContent();
  showToast(`🛠️ <strong>${getDeviceName(d)}</strong> положен на стол починки (+5 минут).`);
}

function checkCompletedRepairs() {
  const now = Date.now();
  let finished = 0;
  const remaining = [];
  for (const item of state.repairQueue) {
    if (now >= item.endTime) {
      item.device.cracked = false;
      item.device.brokenBt = false;
      state.inventory.push(item.device);
      finished++;
    } else {
      remaining.push(item);
    }
  }
  if (finished > 0) {
    state.repairQueue = remaining;
    saveState();
    updateHUD();
    showToast(`✅ Ремонт завершён! Починено устройств: ${finished} шт.`);
  }
}

// --- РАЗМНОЖЕНИЕ НА ЗАРЯДКЕ (1 МИНУТА + ЛИМИТ 4 РАЗА + ДЕБАФФ РОДИТЕЛЕЙ) ---

function assignToChargeSlot(slotIdx, devId) {
  if (state.homeBreedSession) {
    showToast("⏳ Дождитесь завершения текущего сопряжения!");
    return;
  }
  const idx = state.inventory.findIndex(d => d.id === devId);
  if (idx === -1) return;
  if (state.slots[slotIdx]) {
    state.inventory.push(state.slots[slotIdx]);
  }
  state.slots[slotIdx] = state.inventory[idx];
  state.inventory.splice(idx, 1);
  saveState();
  updateHUD();
  renderOverlayContent();
}

function clearChargeSlot(slotIdx) {
  if (state.homeBreedSession) {
    showToast("⏳ Нельзя забирать телефоны во время сопряжения!");
    return;
  }
  if (!state.slots[slotIdx]) return;
  state.inventory.push(state.slots[slotIdx]);
  state.slots[slotIdx] = null;
  saveState();
  updateHUD();
  renderOverlayContent();
}

function validateAndComputeBaby(d1, d2) {
  const now = Date.now();
  if (now < (state.chargeCooldownUntil || 0)) {
    const sec = Math.ceil((state.chargeCooldownUntil - now) / 1000);
    return { ok: false, msg: `🪫 После 4 размножений подряд телефоны сели и перегрелись! Подождите подзарядку: <strong>${sec} сек.</strong>` };
  }

  const hasIpad = d1.kind === "ipad" || d2.kind === "ipad";
  if (hasIpad && !state.hasMagSafe) {
    return { ok: false, msg: "🧲 Для скрещивания iPad нужна зарядка <strong>Apple MagSafe</strong> (продаётся в магазине аксессуаров за дверью)!" };
  }
  if (d1.caseOn || d2.caseOn) {
    return { ok: false, msg: "🛡️ Снимите чехлы с обоих устройств! Иначе они «будут предохраняться»." };
  }
  if (d1.powerSave || d2.powerSave) {
    return { ok: false, msg: "🔋 Выключите режим энергосбережения! Иначе они «просто посмотрят рилсы и уснут»." };
  }
  if (d1.brokenBt || d2.brokenBt || !d1.btOn || !d2.btOn) {
    return { ok: false, msg: "🔵 Включите рабочий Bluetooth на обоих устройствах (если сломан — отнесите на стол починки)!" };
  }
  if (!state.lightOff) {
    return { ok: false, msg: "💡 Выключите свет в комнате (нажмите на жёлтый выключатель на стене)!" };
  }
  if (d1.storage === 64 && d2.storage === 64) {
    return { ok: false, msg: "🧠 У обоих по 64 ГБ — наутро они «вообще ничего не вспомнят»!" };
  }

  let baby;
  if (hasIpad) {
    const g1 = d1.kind === "ipad" ? d1.gen : 2;
    const g2 = d2.kind === "ipad" ? d2.gen : 2;
    const avgGen = Math.round((g1 + g2) / 2);
    const childGen = Math.min(4, Math.max(2, avgGen + (Math.random() < 0.4 ? 1 : 0)));
    baby = createIpad(childGen, {
      cracked: d1.cracked || d2.cracked,
      storage: 64,
      isChild: true
    });
  } else {
    if (d1.variant === "promax" && d2.variant === "promax" && Math.random() < 0.35) {
      baby = createIpad(2, { cracked: d1.cracked || d2.cracked, storage: 64, isChild: true });
    } else {
      const avgTier = Math.round((d1.tier + d2.tier) / 2);
      const shift = Math.random() < 0.3 ? 1 : (Math.random() < 0.2 ? -1 : 0);
      const childTier = Math.max(0, Math.min(IPHONE_MODELS.length - 1, avgTier + shift));
      const r = Math.random();
      let variant = "mini";
      if (r < 0.45) variant = "mini";
      else if (r < 0.72) variant = "base";
      else if (r < 0.90) variant = "pro";
      else variant = "promax";

      baby = createIphone(childTier, variant, {
        cracked: d1.cracked || d2.cracked,
        storage: 128,
        caseOn: false,
        isChild: true
      });
    }
  }

  return { ok: true, baby };
}

function registerStreakAndCooldown() {
  state.streakCount = (state.streakCount || 0) + 1;
  if (state.streakCount >= 4) {
    state.streakCount = 0;
    state.chargeCooldownUntil = Date.now() + OVERHEAT_COOLDOWN_MS;
    showToast("🪫 Сделано 4 размножения подряд! Телефоны сели — нужна подзарядка 2 минуты.");
  }
}

function startHomeBreeding() {
  if (state.homeBreedSession) return;
  const [d1, d2] = state.slots;
  if (!d1 || !d2) {
    showToast("Положите два устройства на беспроводную зарядку!");
    return;
  }
  const res = validateAndComputeBaby(d1, d2);
  if (!res.ok) {
    showToast(res.msg);
    return;
  }

  state.homeBreedSession = {
    endTime: Date.now() + BREED_DURATION_MS
  };
  saveState();
  renderOverlayContent();
  showToast("💞 Сопряжение запущено! Подождите 1 минуту до утра...");
}

function claimHomeBreeding() {
  if (!state.homeBreedSession || Date.now() < state.homeBreedSession.endTime) return;
  const [d1, d2] = state.slots;
  state.homeBreedSession = null;

  if (!d1 || !d2) {
    saveState();
    renderOverlayContent();
    return;
  }

  const prevLight = state.lightOff;
  state.lightOff = true;
  const res = validateAndComputeBaby(d1, d2);
  state.lightOff = prevLight;

  if (res.ok && res.baby) {
    state.inventory.push(res.baby);
    applyParentDebuff(d1);
    applyParentDebuff(d2);
    registerStreakAndCooldown();
    showToast(`🎉 Родился <strong>${getDeviceName(res.baby)}</strong>! Родители состарились (детей: ${d1.childrenCount} и ${d2.childrenCount}).`);
  }

  saveState();
  updateHUD();
  renderOverlayContent();
}

// Скрещивание у девушки дома (1 минута ожидания + дебафф на ваш телефон)
function startGfBreeding(userDevId) {
  if (state.gfSession) return;
  const idx = state.inventory.findIndex(d => d.id === userDevId);
  if (idx === -1) return;
  const userDev = state.inventory[idx];

  state.gfPhone.caseOn = false;
  state.gfPhone.btOn = true;
  state.gfPhone.powerSave = false;

  const check = validateAndComputeBaby(userDev, state.gfPhone);
  if (!check.ok) {
    showToast(check.msg);
    return;
  }

  state.inventory.splice(idx, 1);
  state.gfSession = {
    userDevice: userDev,
    endTime: Date.now() + BREED_DURATION_MS
  };
  saveState();
  updateHUD();
  renderOverlayContent();
  showToast("💖 Вы положили свой телефон рядом с iPhone девушки. Ждём 1 минуту!");
}

function claimGfBreeding() {
  if (!state.gfSession || Date.now() < state.gfSession.endTime) return;
  const userDev = state.gfSession.userDevice;
  state.gfPhone.caseOn = false;
  state.gfPhone.btOn = true;
  state.gfPhone.powerSave = false;

  const prevLight = state.lightOff;
  state.lightOff = true;
  const res = validateAndComputeBaby(userDev, state.gfPhone);
  state.lightOff = prevLight;

  applyParentDebuff(userDev);
  state.inventory.push(userDev);

  if (res.ok && res.baby) {
    state.inventory.push(res.baby);
    registerStreakAndCooldown();
    showToast(`👶 Девушка разбудила вас: родился <strong>${getDeviceName(res.baby)}</strong>! Ваш телефон износился.`);
  }
  state.gfSession = null;
  saveState();
  updateHUD();
  renderOverlayContent();
}

// --- ОТРИСОВКА МОДАЛЬНЫХ ОКОН ---

function renderOverlayContent() {
  if (!currentOverlay) return;
  const titleEl = document.getElementById("overlay-title");
  const bodyEl = document.getElementById("overlay-content");
  const now = Date.now();

  // Сброс счётчика подряд, если кулдаун прошёл
  if (state.chargeCooldownUntil && now >= state.chargeCooldownUntil) {
    state.chargeCooldownUntil = 0;
    saveState();
  }

  if (currentOverlay === "avito") {
    titleEl.textContent = "🌐 Браузер — Авито (Объявления о технике Apple)";
    const filtered = state.avitoListings.filter(l =>
      getDeviceName(l.device).toLowerCase().includes(avitoSearchFilter.toLowerCase())
    );

    bodyEl.innerHTML = `
      <div class="avito-browser">
        <div class="avito-topbar">
          <div class="avito-logo">
            <span class="avito-dots"><span class="d1"></span><span class="d2"></span><span class="d3"></span><span class="d4"></span></span>
            Авито
          </div>
          <button class="avito-cat-btn">☰ Все категории</button>
          <div class="avito-search-bar">
            <input type="text" placeholder="Поиск по объявлениям (например, iPhone X или iPad 1)" value="${avitoSearchFilter}" oninput="avitoSearchFilter=this.value; renderOverlayContent();">
            <button onclick="renderOverlayContent()">Найти</button>
          </div>
          <button class="btn btn-green" onclick="refreshAvitoListings(); renderOverlayContent(); showToast('🔄 Страница Авито обновлена! Появились свежие объявления.');">🔄 Обновить страницу (F5)</button>
        </div>
        <div class="avito-refresh-hint">
          <span>Рекомендации в Волгограде • Обновляйте страницу, чтобы поймать редкий рабочий <strong>iPad 1 за 15 ₽</strong></span>
          <span>Лотов на странице: ${filtered.length}</span>
        </div>
        <div class="avito-grid">
          ${filtered.map(lot => `
            <div class="avito-item ${lot.isLegend ? "legend" : ""}">
              <div>
                ${getDeviceVisualHTML(lot.device)}
                <div class="avito-title" style="margin-top:6px;">${lot.isLegend ? "⭐ ЛЕГЕНДА: " : ""}${getDeviceName(lot.device)}</div>
                <div class="avito-price">${formatMoney(lot.price)} ₽</div>
                <div class="avito-meta">${lot.note}</div>
                <div class="avito-meta" style="margin-top:4px;">${lot.city} • ${lot.time}</div>
              </div>
              <button class="avito-buy-btn" ${state.money < lot.price ? "disabled" : ""} onclick="buyAvitoListing('${lot.id}')">
                Купить за ${formatMoney(lot.price)} ₽
              </button>
            </div>
          `).join("")}
        </div>
      </div>

      <h3 style="margin-top:18px;">📤 Выставить свои устройства на продажу на Авито</h3>
      <div class="grid-cards">
        ${state.inventory.length === 0 ? '<p style="color:#94a3b8;">В рюкзаке пока пусто.</p>' : state.inventory.map(d => `
          <div class="card">
            <div>
              <strong>${getDeviceName(d)}</strong>
              ${getStatusBadgesHTML(d)}
            </div>
            <button class="btn btn-green" onclick="sellDeviceOnAvito(${d.id})">Продать за ${formatMoney(getDeviceSellPrice(d))} ₽</button>
          </div>
        `).join("")}
      </div>
    `;
  }

  else if (currentOverlay === "city_map") {
    titleEl.textContent = "🗺️ Выход за дверь — Выберите, куда отправиться";
    bodyEl.innerHTML = `
      <div class="grid-cards">
        <div class="card">
          <div>
            <h4>🏠 Моя комната (3D)</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Ваш ПК с Авито, стол починки на 5 устройств и беспроводная зарядка.</p>
          </div>
          <button class="btn" onclick="enterLocation('home')">Вернуться домой</button>
        </div>

        <div class="card">
          <div>
            <h4>🍏 Официальный Apple Store</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Новые целые iPhone и iPad с гарантией (от 7 500 ₽).</p>
          </div>
          <button class="btn btn-green" onclick="openOverlay('apple_store')">Зайти в Apple Store</button>
        </div>

        <div class="card">
          <div>
            <h4>🧲 Магазин аксессуаров и MagSafe</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Зарядка <strong>MagSafe</strong> для размножения iPad, попсокеты и наборы мастера.</p>
          </div>
          <button class="btn" onclick="openOverlay('tech_shop')">Зайти в магазин</button>
        </div>

        <div class="card">
          <div>
            <h4>🗑️ Ящик с мусором во дворе</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Бесплатно перекопать мусор ради случайного подбитого телефона.</p>
          </div>
          <button class="btn btn-outline" onclick="openOverlay('dumpster')">Подойти к ящику</button>
        </div>

        <div class="card">
          <div>
            <h4>👵 Дом бабушки (3D)</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Поискать завалявшиеся старые iPhone и iPad в серванте.</p>
          </div>
          <button class="btn" onclick="enterLocation('grandma')">Зайти к бабушке</button>
        </div>

        <div class="card">
          <div>
            <h4>🎮 Квартира друга (3D)</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Покопаться в коробке друга с разбитыми смартфонами.</p>
          </div>
          <button class="btn" onclick="enterLocation('friend')">Зайти к другу</button>
        </div>

        <div class="card" style="border-color:#ec4899;">
          <div>
            <h4>💖 Квартира девушки (3D)</h4>
            <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">У неё есть всегда целый <strong>iPhone 12 Pro</strong> — можно положить свой рядом и ждать 1 минуту!</p>
          </div>
          <button class="btn" style="background:#db2777;" onclick="enterLocation('girlfriend')">Пойти к девушке</button>
        </div>
      </div>
    `;
  }

  else if (currentOverlay === "apple_store") {
    titleEl.textContent = "🍏 Apple Store — Новая техника";
    bodyEl.innerHTML = `
      <button class="btn btn-outline" onclick="openOverlay('city_map')">← Назад в город</button>
      <div class="grid-cards">
        ${APPLE_STORE_ITEMS.map((item, idx) => `
          <div class="card">
            <div>
              <strong>${item.title}</strong>
              <p style="font-size:0.82rem; color:#94a3b8; margin-top:4px;">Новый, в заводском чехле, 100% рабочий.</p>
            </div>
            <button class="btn btn-green" ${state.money < item.price ? "disabled" : ""} onclick="buyAppleStoreItem(${idx})">
              Купить за ${formatMoney(item.price)} ₽
            </button>
          </div>
        `).join("")}
      </div>
    `;
  }

  else if (currentOverlay === "tech_shop") {
    titleEl.textContent = "🧲 Магазин аксессуаров и MagSafe";
    bodyEl.innerHTML = `
      <button class="btn btn-outline" onclick="openOverlay('city_map')">← Назад в город</button>
      <div class="grid-cards">
        ${TECH_SHOP_ITEMS.map((item, idx) => {
          const owned = item.type === "magsafe" && state.hasMagSafe;
          return `
            <div class="card">
              <div>
                <strong>${item.title}</strong>
                <p style="font-size:0.84rem; color:#94a3b8; margin-top:6px;">${item.desc}</p>
              </div>
              <button class="btn btn-green" ${(state.money < item.price || owned) ? "disabled" : ""} onclick="buyTechShopItem(${idx})">
                ${owned ? "✅ Уже куплено" : `Купить за ${formatMoney(item.price)} ₽`}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  else if (currentOverlay === "dumpster") {
    titleEl.textContent = "🗑️ Ящик с мусором во дворе";
    const left = Math.max(0, Math.ceil((state.dumpsterReadyAt - now) / 1000));
    bodyEl.innerHTML = `
      <button class="btn btn-outline" onclick="openOverlay('city_map')">← Назад в город</button>
      <div class="card" style="margin-top:14px;">
        <p>Здесь можно бесплатно откопать старый iPhone. Почти наверняка у него будет битый экран или Bluetooth — не забудьте отнести его на стол починки!</p>
        <button class="btn btn-green" ${left > 0 ? "disabled" : ""} onclick="searchDumpster()">
          ${left > 0 ? `⏳ Подождите ${left} сек...` : "🔍 Перекопать ящик с мусором"}
        </button>
      </div>
    `;
  }

  else if (currentOverlay === "grandma_interact") {
    titleEl.textContent = "👵 Бабушка и старый сервант";
    const left = Math.max(0, Math.ceil((state.grandmaReadyAt - now) / 1000));
    bodyEl.innerHTML = `
      <div class="card">
        <p>«Внучок, посмотри в серванте, там лежали какие-то старые телефоны и планшеты, мне они ни к чему!»</p>
        <button class="btn btn-green" ${left > 0 ? "disabled" : ""} onclick="lootGrandma()">
          ${left > 0 ? `⏳ Бабушка пьёт чай (осталось ${left} сек.)` : "🎁 Заглянуть в сервант"}
        </button>
      </div>
    `;
  }

  else if (currentOverlay === "friend_interact") {
    titleEl.textContent = "🎮 Друг и его коробка со старой техникой";
    const left = Math.max(0, Math.ceil((state.friendReadyAt - now) / 1000));
    bodyEl.innerHTML = `
      <div class="card">
        <p>«Здарова! У меня в шкафу валяется коробка с разбитыми айфонами после апгрейдов. Забирай один, если починишь — пригодится!»</p>
        <button class="btn btn-green" ${left > 0 ? "disabled" : ""} onclick="lootFriend()">
          ${left > 0 ? `⏳ Друг ищет в шкафу (${left} сек.)` : "📦 Взять телефон из коробки"}
        </button>
      </div>
    `;
  }

  else if (currentOverlay === "gf_interact") {
    titleEl.textContent = "💖 Квартира девушки — Совместная зарядка (1 мин.)";
    const gf = state.gfPhone;
    const sess = state.gfSession;
    const cdLeft = Math.max(0, Math.ceil(((state.chargeCooldownUntil || 0) - now) / 1000));
    let sessHTML = "";

    if (sess) {
      const left = Math.max(0, Math.ceil((sess.endTime - now) / 1000));
      sessHTML = `
        <div class="card" style="border-color:#ec4899; margin-top:12px;">
          <h4>⏳ Идёт ночное сопряжение у девушки (1 минута)...</h4>
          <p>Ваш <strong>${getDeviceName(sess.userDevice)}</strong> лежит рядом с её <strong>${getDeviceName(gf)}</strong>.</p>
          <button class="btn btn-green" ${left > 0 ? "disabled" : ""} onclick="claimGfBreeding()">
            ${left > 0 ? `⏳ Осталось ждать: ${left} сек...` : "🌅 Забрать телефоны и малыша!"}
          </button>
        </div>
      `;
    } else if (cdLeft > 0) {
      sessHTML = `
        <div class="card" style="border-color:#ef4444; margin-top:12px;">
          <h4>🪫 Перегрев после 4 размножений подряд!</h4>
          <p>Телефоны должны зарядиться и остыть. Осталось: <strong>${cdLeft} сек.</strong></p>
        </div>
      `;
    } else {
      const eligible = state.inventory.filter(d => d.kind === "iphone");
      sessHTML = `
        <h4 style="margin-top:14px;">Выберите свой iPhone (серия: ${state.streakCount || 0}/4 до подзарядки):</h4>
        <div class="grid-cards">
          ${eligible.length === 0 ? '<p style="color:#94a3b8;">У вас нет iPhone в рюкзаке.</p>' : eligible.map(d => `
            <div class="card">
              <div>
                <strong>${getDeviceName(d)}</strong>
                ${getStatusBadgesHTML(d)}
                <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">
                  <button class="btn btn-outline" onclick="toggleCase(${d.id})">${d.caseOn ? "Снять чехол" : "Надеть чехол"}</button>
                  <button class="btn btn-outline" onclick="toggleBt(${d.id})">${d.btOn ? "Выкл BT" : "Вкл BT"}</button>
                  <button class="btn btn-outline" onclick="togglePowerSave(${d.id})">${d.powerSave ? "Выкл Энергосбер." : "Вкл Энергосбер."}</button>
                </div>
              </div>
              <button class="btn" style="background:#db2777;" onclick="startGfBreeding(${d.id})">💖 Положить на зарядку (1 мин.)</button>
            </div>
          `).join("")}
        </div>
      `;
    }

    bodyEl.innerHTML = `
      <div class="card" style="border-color:#f472b6;">
        <strong>📱 Телефон девушки: ${getDeviceName(gf)} (Всегда целый, 256 ГБ, без чехла, BT включён)</strong>
        <p style="font-size:0.84rem; color:#94a3b8; margin-top:4px;">Не забудьте выключить свет в её комнате и снять чехол со своего телефона. С каждым ребёнком ваш телефон будет изнашиваться!</p>
      </div>
      ${sessHTML}
    `;
  }

  else if (currentOverlay === "repair") {
    titleEl.textContent = `🛠️ Стол починки (${state.repairQueue.length}/5 мест • по 5 минут на устройство)`;
    bodyEl.innerHTML = `
      <p style="font-size:0.86rem; color:#94a3b8;">Положите до 5 сломанных или изношенных после размножения устройств. Таймер идёт в реальном времени.</p>
      <div class="grid-cards">
        ${state.repairQueue.map(item => {
          const leftSec = Math.max(0, Math.ceil((item.endTime - now) / 1000));
          const min = Math.floor(leftSec / 60);
          const sec = (leftSec % 60).toString().padStart(2, "0");
          return `
            <div class="card" style="border-color:#f59e0b;">
              <strong>🔧 ${getDeviceName(item.device)}</strong>
              <span style="color:#fbbf24; font-weight:700;">⏳ Осталось: ${min}:${sec}</span>
            </div>
          `;
        }).join("")}
      </div>

      <h4 style="margin-top:18px;">Сломанные устройства в вашем рюкзаке:</h4>
      <div class="grid-cards">
        ${state.inventory.filter(d => d.cracked || d.brokenBt).map(d => `
          <div class="card">
            <div>
              <strong>${getDeviceName(d)}</strong>
              ${getStatusBadgesHTML(d)}
            </div>
            <button class="btn btn-green" ${state.repairQueue.length >= 5 ? "disabled" : ""} onclick="sendToRepair(${d.id})">
              Положить на стол (+5 мин)
            </button>
          </div>
        `).join("") || '<p style="color:#94a3b8;">В рюкзаке нет сломанных устройств.</p>'}
      </div>
    `;
  }

  else if (currentOverlay === "charging") {
    titleEl.textContent = state.hasMagSafe
      ? "🧲 Беспроводная станция Apple MagSafe (iPhone и iPad)"
      : "⚡ Обычная беспроводная зарядка (Только iPhone)";

    const cdLeft = Math.max(0, Math.ceil(((state.chargeCooldownUntil || 0) - now) / 1000));
    const sess = state.homeBreedSession;

    let actionBtnHTML = "";
    if (sess) {
      const left = Math.max(0, Math.ceil((sess.endTime - now) / 1000));
      actionBtnHTML = `
        <button class="btn btn-green" ${left > 0 ? "disabled" : ""} onclick="claimHomeBreeding()">
          ${left > 0 ? `⏳ Идёт сопряжение: ${left} сек...` : "🌅 Забрать малыша!"}
        </button>
      `;
    } else if (cdLeft > 0) {
      actionBtnHTML = `
        <button class="btn btn-red" disabled>
          🪫 Перегрев (4/4)! Подзарядка: ${cdLeft} сек.
        </button>
      `;
    } else {
      actionBtnHTML = `
        <button class="btn btn-green" onclick="startHomeBreeding()">
          💞 Разрешить сопряжение (1 мин. • Серия: ${state.streakCount || 0}/4)
        </button>
      `;
    }

    const renderSlot = idx => {
      const d = state.slots[idx];
      if (!d) return `<div class="card"><p style="color:#94a3b8;">Слот ${idx + 1} пуст</p></div>`;
      return `
        <div class="card" style="border-color:#38bdf8;">
          <div>
            <strong>Слот ${idx + 1}: ${getDeviceName(d)}</strong>
            ${getDeviceVisualHTML(d)}
            ${getStatusBadgesHTML(d)}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn btn-outline" onclick="toggleCase(${d.id})">${d.caseOn ? "Снять чехол" : "Надеть чехол"}</button>
            <button class="btn btn-outline" onclick="toggleBt(${d.id})">${d.btOn ? "Выкл BT" : "Вкл BT"}</button>
            <button class="btn btn-outline" onclick="togglePowerSave(${d.id})">${d.powerSave ? "Выкл Энергосбер." : "Вкл Энергосбер."}</button>
            <button class="btn btn-red" onclick="clearChargeSlot(${idx})">Убрать</button>
          </div>
        </div>
      `;
    };

    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
        <span>Свет в комнате: <strong>${state.lightOff ? "🌑 Выключен" : "💡 Включён (нужно выключить!)"}</strong></span>
        ${actionBtnHTML}
      </div>
      <div style="font-size:0.82rem; color:#fbbf24; margin-bottom:10px;">
        ⚠️ Каждое размножение длится 1 минуту. Чем больше детей у телефона, тем быстрее он изнашивается (падает цена, трескается экран и ломается Bluetooth). После 4 размножений подряд требуется 2 минуты подзарядки.
      </div>
      <div class="grid-cards">
        ${renderSlot(0)}
        ${renderSlot(1)}
      </div>

      <h4 style="margin-top:18px;">Выберите устройства из рюкзака для укладки на зарядку:</h4>
      <div class="grid-cards">
        ${state.inventory.map(d => `
          <div class="card">
            <div>
              <strong>${getDeviceName(d)}</strong>
              ${getStatusBadgesHTML(d)}
            </div>
            <div style="display:flex; gap:6px;">
              <button class="btn" onclick="assignToChargeSlot(0, ${d.id})">В слот 1</button>
              <button class="btn" onclick="assignToChargeSlot(1, ${d.id})">В слот 2</button>
            </div>
          </div>
        `).join("") || '<p style="color:#94a3b8;">Рюкзак пуст.</p>'}
      </div>
    `;
  }

  else if (currentOverlay === "inventory") {
    titleEl.textContent = `🎒 Рюкзак (${state.inventory.length} устройств • Попсокетов: ${state.popsockets})`;
    bodyEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <span>Зарядка MagSafe: <strong>${state.hasMagSafe ? "✅ Куплена" : "❌ Нет"}</strong></span>
        <button class="btn btn-red" onclick="resetGame()">🗑️ Сбросить сохранение</button>
      </div>
      <div class="grid-cards">
        ${state.inventory.map(d => `
          <div class="card">
            <div>
              <strong>${getDeviceName(d)}</strong>
              ${getDeviceVisualHTML(d)}
              ${getStatusBadgesHTML(d)}
              <div style="font-size:0.82rem; color:#34d399; margin-top:4px;">Оценка на Авито: ~${formatMoney(getDeviceSellPrice(d))} ₽</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button class="btn btn-outline" onclick="toggleCase(${d.id})">${d.caseOn ? "Снять чехол" : "Надеть чехол"}</button>
              ${(!d.popsocket && state.popsockets > 0) ? `<button class="btn" onclick="attachPopsocket(${d.id})">🔘 Приклеить попсокет</button>` : ""}
              <button class="btn btn-green" onclick="sellDeviceOnAvito(${d.id})">Продать на Авито</button>
            </div>
          </div>
        `).join("") || '<p style="color:#94a3b8;">В рюкзаке пока нет устройств.</p>'}
      </div>
    `;
  }
}

// --- ЗАПУСК ИГРЫ ---
loadState();
updateHUD();
checkCompletedRepairs();

setInterval(() => {
  checkCompletedRepairs();
  if (currentOverlay && ["repair", "dumpster", "grandma_interact", "friend_interact", "gf_interact", "charging"].includes(currentOverlay)) {
    renderOverlayContent();
  }
}, 1000);

requestAnimationFrame(gameLoop);
