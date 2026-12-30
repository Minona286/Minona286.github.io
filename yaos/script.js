const quickItems = [
  { type: "circle", title: "Петербург - 5 канал", short: "5", bg: "radial-gradient(circle at 30% 30%, #ff4785, #b80d48)", color: "#fff" },
  { type: "app", title: "Иви", short: "и", bg: "linear-gradient(135deg, #ff1e56, #c70039)", color: "#fff" },
  { type: "circle", title: "Звезда", short: "★", bg: "radial-gradient(circle at 30% 30%, #e62e2e, #8f0e0e)", color: "#fff" },
  { type: "app", title: "RUTUBE", short: "RUTUBE", fontSize: "15px", bg: "#10192b", color: "#fff" },
  { type: "circle", title: "Телекомпания НТВ", short: "НТВ", fontSize: "18px", bg: "radial-gradient(circle at 30% 30%, #2b6cb0, #163a63)", color: "#fff" },
  { type: "app", title: "VK Видео", short: "▶", bg: "linear-gradient(135deg, #ff4b8b, #6a5af9)", color: "#fff" },
  { type: "wide", title: "VK Видео • Дезертир / Сей...", short: "ПРОДОЛЖИТЬ", fontSize: "12px", bg: "linear-gradient(135deg, #2b5876, #4e4376)", color: "#fff" },
  { type: "app", title: "Okko", short: "ö", fontSize: "34px", bg: "linear-gradient(135deg, #4b2a99, #241254)", color: "#fff" },
  { type: "app", title: "Браузер", short: "Y", fontSize: "32px", bg: "#f5f7fa", color: "#ff3b30" }
];

const promoItems = [
  { title: "Кинопоиск • Премьеры недели", bg: "linear-gradient(90deg, #ff6a00, #ee0979)" },
  { title: "ТВ-программа • Сейчас в эфире", bg: "linear-gradient(90deg, #1e3c72, #2a5298)" },
  { title: "Яндекс Музыка • Моя волна", bg: "linear-gradient(90deg, #5f2c82, #49a09d)" }
];

const newYearShelves = [
  {
    shelfTitle: "Вселенная Гарри Поттера",
    movies: [
      { title: "Harry Potter", sub: "THE FIRST YEAR", rating: "8.7", year: "2026", genre: "фэнтези, драма", bg: "linear-gradient(180deg, #243b55, #141e30)" },
      { title: "Гарри Поттер", sub: "и Философский камень", rating: "8.3", year: "2001", genre: "фэнтези, приключения", bg: "linear-gradient(180deg, #1a4b8c, #0d2244)" },
      { title: "Гарри Поттер", sub: "и Тайная комната", rating: "8.1", year: "2002", genre: "фэнтези, приключения", bg: "linear-gradient(180deg, #193b68, #0b192c)" },
      { title: "Гарри Поттер", sub: "и Узник Азкабана", rating: "8.2", year: "2004", genre: "фэнтези, приключения", bg: "linear-gradient(180deg, #7c3f1d, #1f1c2c)" },
      { title: "Гарри Поттер", sub: "и Кубок огня", rating: "7.9", year: "2005", genre: "фэнтези, приключения", bg: "linear-gradient(180deg, #2b5876, #4e4376)" }
    ]
  },
  {
    shelfTitle: "Новогоднее настроение",
    movies: [
      { title: "Отпуск по обмену", sub: "", rating: "7.8", year: "2006", genre: "мелодрама, комедия", bg: "linear-gradient(180deg, #8baaaa, #4b6cb7)" },
      { title: "ЁЛКИ", sub: "", rating: "6.8", year: "2010", genre: "комедия", bg: "linear-gradient(180deg, #136a8a, #267871)" },
      { title: "ОДИН ДОМа", sub: "", rating: "8.2", year: "1990", genre: "комедия, семейный", bg: "linear-gradient(180deg, #1e3c72, #b21f1f)" },
      { title: "ОДИН ДОМа 2", sub: "Затерянный в Нью-Йорке", rating: "8.0", year: "1992", genre: "комедия, семейный", bg: "linear-gradient(180deg, #0f2027, #2c5364)" },
      { title: "Хроники Нарнии", sub: "Лев, колдунья и платяной шкаф", rating: "7.3", year: "2005", genre: "фэнтези, семейный", bg: "linear-gradient(180deg, #3a7bd5, #3a6073)" }
    ]
  }
];

function updateClock() {
  const clockEl = document.getElementById("clock");
  const now = new Date();
  clockEl.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}
updateClock();
setInterval(updateClock, 15000);

const quickShelf = document.getElementById("quick-shelf");
quickItems.forEach((item) => {
  const card = document.createElement("div");
  card.className = "tile-card";
  const visual = document.createElement("div");
  visual.className = `tile-visual ${item.type}`;
  visual.style.background = item.bg;
  visual.style.color = item.color;
  if (item.fontSize) visual.style.fontSize = item.fontSize;
  visual.textContent = item.short;

  const label = document.createElement("div");
  label.className = "tile-label";
  label.textContent = item.title;

  card.appendChild(visual);
  card.appendChild(label);
  card.addEventListener("click", () => openAppModal(item.title, `Запуск «${item.title}» в YaOS Web.`));
  quickShelf.appendChild(card);
});

const promoShelf = document.getElementById("promo-shelf");
promoItems.forEach((promo) => {
  const el = document.createElement("div");
  el.className = "promo-card";
  el.style.background = promo.bg;
  el.textContent = promo.title;
  el.addEventListener("click", () => openAppModal(promo.title, `Раздел «${promo.title}»...`));
  promoShelf.appendChild(el);
});

const nyContainer = document.getElementById("ny-shelves-container");
newYearShelves.forEach((shelf) => {
  const block = document.createElement("div");
  block.className = "ny-shelf-block";

  const title = document.createElement("h2");
  title.className = "ny-shelf-title";
  title.textContent = shelf.shelfTitle;
  block.appendChild(title);

  const row = document.createElement("div");
  row.className = "ny-posters-row";

  shelf.movies.forEach((movie) => {
    const card = document.createElement("div");
    card.className = "movie-card";

    card.innerHTML = `
      <div class="movie-poster" style="background: ${movie.bg}">
        <span class="poster-badge">КП ${movie.rating}</span>
        <div class="poster-title">${movie.title}</div>
        ${movie.sub ? `<div class="poster-sub">${movie.sub}</div>` : ""}
      </div>
      <div class="movie-meta"><span class="kp-dot">К</span> ${movie.rating} • ${movie.year}</div>
      <div class="movie-genre">${movie.genre}</div>
    `;

    card.addEventListener("click", () => {
      openAppModal(
        `${movie.title} (${movie.year})`,
        `<p style="margin-bottom:10px;">Рейтинг Кинопоиска: <b>${movie.rating}</b> • Жанр: ${movie.genre}</p>
         <div style="background:#000;border-radius:14px;padding:42px 20px;text-align:center;">
           ▶ Нажмите для запуска фильма из подборки «${shelf.shelfTitle}»
         </div>`
      );
    });

    row.appendChild(card);
  });

  block.appendChild(row);
  nyContainer.appendChild(block);
});

const sidebar = document.getElementById("sidebar");
const mainViews = document.querySelectorAll(".main-content");

sidebar.addEventListener("mouseenter", () => sidebar.classList.add("expanded"));
sidebar.addEventListener("mouseleave", () => sidebar.classList.remove("expanded"));

mainViews.forEach((view) => {
  view.addEventListener("click", () => sidebar.classList.remove("expanded"));
});

const navItems = document.querySelectorAll(".sidebar-top .nav-item");
const heroBg = document.getElementById("hero-bg");
const snowLayer = document.getElementById("snow-layer");
const heroVignette = document.getElementById("hero-vignette");
const ageBadge = document.getElementById("hero-age");
const viewHome = document.getElementById("view-home");
const viewNewYear = document.getElementById("view-newyear");

navItems.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!sidebar.classList.contains("expanded") && window.matchMedia("(pointer: coarse)").matches) {
      sidebar.classList.add("expanded");
      return;
    }

    const tab = btn.dataset.tab;
    navItems.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (tab === "newyear") {
      viewHome.classList.add("hidden");
      viewNewYear.classList.remove("hidden");
      heroBg.classList.add("ny-theme");
      snowLayer.classList.remove("hidden");
      heroVignette.classList.add("ny-vignette");
      ageBadge.classList.add("hidden");
      sidebar.classList.remove("expanded");
      return;
    }

    if (tab === "home") {
      viewNewYear.classList.add("hidden");
      viewHome.classList.remove("hidden");
      heroBg.classList.remove("ny-theme");
      snowLayer.classList.add("hidden");
      heroVignette.classList.remove("ny-vignette");
      ageBadge.classList.remove("hidden");
      sidebar.classList.remove("expanded");
      return;
    }

    sidebar.classList.remove("expanded");
    openAppModal(`Раздел: ${btn.querySelector(".nav-label").textContent}`, `Пришли фото этого раздела, чтобы добавить его полки и оформление.`);
  });
});

const aliceBar = document.getElementById("alice-bar");
document.getElementById("alice-btn").addEventListener("click", () => aliceBar.classList.remove("hidden"));
aliceBar.addEventListener("click", () => aliceBar.classList.add("hidden"));

document.getElementById("profile-btn").addEventListener("click", () => {
  openAppModal("Аккаунт Яндекс", "Профиль пользователя и подписка Яндекс Плюс.");
});

document.getElementById("settings-btn").addEventListener("click", () => {
  openAppModal("Настройки YaOS", "Пришли фото экрана настроек, и я перенесу все пункты сюда.");
});

document.getElementById("watch-btn").addEventListener("click", () => {
  openAppModal("Иви — Чудо-юдо (18+)", `<div style="background:#000;border-radius:14px;padding:48px 20px;text-align:center;">▶ Воспроизведение: Чудо-юдо</div>`);
});

const modalOverlay = document.getElementById("modal-overlay");
function openAppModal(title, htmlContent) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = htmlContent;
  modalOverlay.classList.remove("hidden");
}
document.getElementById("modal-close").addEventListener("click", () => modalOverlay.classList.add("hidden"));
modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) modalOverlay.classList.add("hidden"); });
