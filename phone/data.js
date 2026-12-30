// --- ЭКОНОМИКА, МОДЕЛИ, МАГАЗИНЫ И ЛОКАЦИИ ---

const IPHONE_MODELS = [
  { tier: 0, name: "iPhone 7", baseSell: 6000 },
  { tier: 1, name: "iPhone 8", baseSell: 7200 },
  { tier: 2, name: "iPhone X", baseSell: 8400 },
  { tier: 3, name: "iPhone 11", baseSell: 9600 },
  { tier: 4, name: "iPhone 12", baseSell: 10800 },
  { tier: 5, name: "iPhone 13", baseSell: 12000 },
  { tier: 6, name: "iPhone 14", baseSell: 13200 }
];

const VARIANTS = [
  { id: "base", label: "", bonus: 0 },
  { id: "pro", label: " Pro", bonus: 400 },
  { id: "mini", label: " mini", bonus: 1500 },
  { id: "promax", label: " Pro Max", bonus: 6000 }
];

const IPAD_MODELS = [
  { gen: 1, name: "iPad 1", baseSell: 15000, breedable: false },
  { gen: 2, name: "iPad 2", baseSell: 8000, breedable: true },
  { gen: 3, name: "iPad 3", baseSell: 10800, breedable: true },
  { gen: 4, name: "iPad 4", baseSell: 13600, breedable: true }
];

const APPLE_STORE_ITEMS = [
  { type: "device", kind: "iphone", tier: 0, variant: "base", storage: 128, price: 7500, title: "iPhone 7 (128 ГБ)" },
  { type: "device", kind: "iphone", tier: 1, variant: "base", storage: 128, price: 8800, title: "iPhone 8 (128 ГБ)" },
  { type: "device", kind: "iphone", tier: 2, variant: "base", storage: 128, price: 10000, title: "iPhone X (128 ГБ)" },
  { type: "device", kind: "iphone", tier: 2, variant: "pro", storage: 256, price: 11200, title: "iPhone X Pro (256 ГБ)" },
  { type: "device", kind: "iphone", tier: 3, variant: "base", storage: 128, price: 12500, title: "iPhone 11 (128 ГБ)" },
  { type: "device", kind: "iphone", tier: 4, variant: "mini", storage: 128, price: 14500, title: "iPhone 12 mini (128 ГБ)" },
  { type: "device", kind: "iphone", tier: 5, variant: "promax", storage: 256, price: 22000, title: "iPhone 13 Pro Max (256 ГБ)" },
  { type: "device", kind: "iphone", tier: 6, variant: "promax", storage: 512, price: 26000, title: "iPhone 14 Pro Max (512 ГБ)" },
  { type: "device", kind: "ipad", gen: 2, storage: 64, price: 11500, title: "iPad 2 (64 ГБ)" },
  { type: "device", kind: "ipad", gen: 3, storage: 64, price: 14500, title: "iPad 3 (64 ГБ)" }
];

const TECH_SHOP_ITEMS = [
  { type: "magsafe", price: 4500, title: "🧲 Зарядка Apple MagSafe", desc: "Позволяет скрещивать не только iPhone, но и размножать iPad (2–4 поколения)!" },
  { type: "popsocket", price: 300, title: "🔘 Дизайнерский Попсокет", desc: "Клеится на спинку устройства в инвентаре (+500 ₽ к цене при продаже на Авито)." },
  { type: "repair_kit", price: 1800, title: "⚡ Экспресс-набор мастера", desc: "Мгновенно завершает текущий ремонт всех устройств на столе починки." }
];

const REPAIR_TIME_PER_ITEM_MS = 5 * 60 * 1000;
const DUMPSTER_COOLDOWN_MS = 45 * 1000;
const GRANDMA_COOLDOWN_MS = 3 * 60 * 1000;
const FRIEND_COOLDOWN_MS = 2 * 60 * 1000;
const BREED_DURATION_MS = 60 * 1000; // 1 минута на каждое размножение
const OVERHEAT_COOLDOWN_MS = 2 * 60 * 1000; // 2 минуты подзарядки после 4 размножений подряд

let state = {
  money: 20000,
  popsockets: 0,
  hasMagSafe: false,
  lightOff: false,
  inventory: [],
  slots: [null, null],
  repairQueue: [],
  avitoListings: [],
  dumpsterReadyAt: 0,
  grandmaReadyAt: 0,
  friendReadyAt: 0,
  homeBreedSession: null, // { endTime }
  streakCount: 0,         // Сколько размножений сделано подряд (макс 4)
  chargeCooldownUntil: 0, // Таймер остывания/подзарядки после 4 размножений
  gfPhone: null,
  gfSession: null,
  nextId: 1
};

function saveState() {
  localStorage.setItem("ibreeder_3d_v1", JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem("ibreeder_3d_v1");
  if (raw) {
    try {
      state = Object.assign(state, JSON.parse(raw));
    } catch (e) {}
  }
  if (!state.gfPhone) {
    state.gfPhone = createIphone(4, "pro", {
      storage: 256,
      cracked: false,
      brokenBt: false,
      caseOn: false,
      powerSave: false,
      btOn: true,
      isGfPhone: true
    });
  }
  if (!state.avitoListings || state.avitoListings.length === 0) {
    refreshAvitoListings();
  }
}

function resetGame() {
  if (!confirm("Сбросить весь прогресс и начать заново с 20 000 ₽?")) return;
  localStorage.removeItem("ibreeder_3d_v1");
  location.reload();
}

function formatMoney(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function getDeviceName(d) {
  if (!d) return "Неизвестно";
  if (d.kind === "ipad") return `iPad ${d.gen}`;
  const m = IPHONE_MODELS[d.tier];
  const v = VARIANTS.find(x => x.id === d.variant) || VARIANTS[0];
  return `${m.name}${v.label}`;
}

function getDeviceSellPrice(d) {
  let price = 0;
  if (d.kind === "ipad") {
    const ip = IPAD_MODELS.find(x => x.gen === d.gen);
    price = ip ? ip.baseSell : 8000;
  } else {
    const m = IPHONE_MODELS[d.tier];
    const v = VARIANTS.find(x => x.id === d.variant) || VARIANTS[0];
    price = m.baseSell + v.bonus;
  }
  if (d.cracked) price *= 0.45;
  if (d.brokenBt) price *= 0.65;
  // Дебафф износа от количества детей: каждый ребёнок снижает цену и состояние родителя
  const kids = d.childrenCount || 0;
  if (kids > 0) {
    price *= Math.max(0.25, 1 - kids * 0.15);
  }
  if (d.popsocket) price += 500;
  if (d.caseOn) price += 200;
  return Math.round(price / 10) * 10;
}

function createIphone(tier, variant = "base", opts = {}) {
  return {
    id: state.nextId++,
    kind: "iphone",
    tier: Math.max(0, Math.min(IPHONE_MODELS.length - 1, tier)),
    variant,
    storage: opts.storage || (Math.random() < 0.3 ? 64 : 128),
    cracked: !!opts.cracked,
    brokenBt: !!opts.brokenBt,
    caseOn: opts.caseOn !== undefined ? opts.caseOn : true,
    powerSave: opts.powerSave !== undefined ? opts.powerSave : false,
    btOn: opts.btOn !== undefined ? opts.btOn : false,
    popsocket: !!opts.popsocket,
    isChild: !!opts.isChild,
    isGfPhone: !!opts.isGfPhone,
    childrenCount: opts.childrenCount || 0,
    maxCharge: opts.maxCharge || 100
  };
}

function createIpad(gen, opts = {}) {
  return {
    id: state.nextId++,
    kind: "ipad",
    gen: Math.max(1, Math.min(4, gen)),
    storage: opts.storage || 64,
    cracked: !!opts.cracked,
    brokenBt: !!opts.brokenBt,
    caseOn: opts.caseOn !== undefined ? opts.caseOn : false,
    powerSave: false,
    btOn: opts.btOn !== undefined ? opts.btOn : false,
    popsocket: !!opts.popsocket,
    isChild: !!opts.isChild,
    childrenCount: opts.childrenCount || 0,
    maxCharge: opts.maxCharge || 100
  };
}

function applyParentDebuff(d) {
  if (!d) return;
  d.childrenCount = (d.childrenCount || 0) + 1;
  d.maxCharge = Math.max(15, (d.maxCharge || 100) - 25);

  // Чем больше детей, тем сильнее изнашиваются родители
  if (d.childrenCount >= 2 && !d.cracked && Math.random() < 0.45) {
    d.cracked = true;
  }
  if (d.childrenCount >= 3 && !d.brokenBt && Math.random() < 0.5) {
    d.brokenBt = true;
    d.btOn = false;
  }
  if (d.childrenCount >= 4) {
    d.cracked = true;
    d.brokenBt = true;
    d.btOn = false;
  }
}

function refreshAvitoListings() {
  const listings = [];
  if (Math.random() < 0.14) {
    listings.push({
      id: "avito_ipad1_" + Date.now() + "_" + Math.random(),
      price: 15,
      isLegend: true,
      city: "Волгоград, р-н Центральный",
      time: "Только что",
      note: "Нашел в серванте у деда, полностью рабочий, отдам за 15 рублей!",
      device: createIpad(1, { cracked: false, brokenBt: false, storage: 16 })
    });
  }

  const count = 8 - listings.length;
  for (let i = 0; i < count; i++) {
    const isIpadLot = Math.random() < 0.18;
    let d, baseVal;

    if (isIpadLot) {
      const gen = [2, 3, 4][Math.floor(Math.random() * 3)];
      const broken = Math.random() < 0.65;
      d = createIpad(gen, {
        cracked: broken,
        brokenBt: broken && Math.random() < 0.4,
        storage: 64
      });
      baseVal = IPAD_MODELS.find(x => x.gen === gen).baseSell;
    } else {
      const tier = Math.floor(Math.random() * IPHONE_MODELS.length);
      const r = Math.random();
      const variant = r < 0.58 ? "base" : (r < 0.78 ? "pro" : (r < 0.92 ? "mini" : "promax"));
      const broken = Math.random() < 0.68;
      d = createIphone(tier, variant, {
        cracked: broken ? Math.random() < 0.85 : false,
        brokenBt: broken ? Math.random() < 0.45 : false,
        storage: Math.random() < 0.4 ? 64 : 128
      });
      baseVal = IPHONE_MODELS[tier].baseSell + VARIANTS.find(v => v.id === variant).bonus;
    }

    const isBroken = d.cracked || d.brokenBt;
    const buyPrice = Math.round((isBroken ? baseVal * 0.42 : baseVal * 1.12) / 50) * 50;

    listings.push({
      id: "avito_" + i + "_" + Date.now() + "_" + Math.random(),
      price: buyPrice,
      isLegend: false,
      city: "Волгоград",
      time: `${Math.floor(Math.random() * 55) + 1} мин. назад`,
      note: isBroken ? "Разбит после падения, под восстановление на запчасти." : "Не вскрывался, любые проверки на месте.",
      device: d
    });
  }

  state.avitoListings = listings;
  saveState();
}

function showToast(text) {
  const el = document.getElementById("toast-banner");
  if (!el) return;
  el.innerHTML = text;
  el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, 4800);
}
