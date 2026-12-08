const SB_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";
function getStoreUrl() {
  const ua = navigator.userAgent.toLowerCase();
  const chromeUrl = "https://chromewebstore.google.com/detail/ms-xbox-store-global-rati/dfkilmiegljkopogceegcolkgbjjncco";
  const edgeUrl = "https://microsoftedge.microsoft.com/addons/detail/ms-xbox-store-global-ra/npegkakkagljphdlgilmnlfchinfmche";
  const firefoxUrl = chromeUrl;

  if (ua.includes("firefox")) return firefoxUrl;
  if (ua.includes("edg/")) return edgeUrl;
  return chromeUrl;
}
const EXT_STORE_URL = getStoreUrl();

const I18N = {
  pl: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Odkryj prawdziwe globalne oceny oraz podział na kraje z Microsoft Store i Xbox",
    installBtn: "Pobierz wtyczkę",
    searchPlaceholder: "Szukaj gry po nazwie...",
    sortNewest: "Sortuj: Ostatnio zaktualizowane",
    sortRating: "Sortuj: Najwyższa ocena",
    sortVotes: "Sortuj: Najwięcej głosów",
    sortAZ: "Sortuj: Nazwa A–Z",
    sortZA: "Sortuj: Nazwa Z–A",
    loading: "Wczytywanie bazy gier...",
    noResults: "Brak wyników pasujących do wyszukiwania.",
    votes: "głosów",
    globalLabel: "Średnia globalna MS Store",
    regionalSumLabel: "Suma zebranych regionów",
    regionalSumShort: "suma regionów",
    backBtn: "← Wróć do listy gier",
    marketsHeader: "Oceny według krajów / regionów",
    commentsLegend: "💬 = ocena ukryta na stronie sklepu (odczytana z recenzji / API)",
    reviewsHeader: "Opinie społeczności",
    addReviewTitle: "Dodaj swoją opinię o grze",
    nickPlaceholder: "Twój nick (opcjonalnie)",
    reviewPlaceholder: "Napisz co sądzisz o tej grze...",
    submitReview: "Opublikuj opinię",
    noReviews: "Brak jeszcze opinii społeczności dla tej gry. Bądź pierwszy!",
    openInStore: "Zobacz w oficjalnym sklepie MS / Xbox ↗",
    notFound: "Nie znaleziono gry o podanym identyfikatorze."
  },
  en: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Discover true worldwide ratings and country-by-country breakdowns from Microsoft Store & Xbox",
    installBtn: "Get Extension",
    searchPlaceholder: "Search games by title...",
    sortNewest: "Sort: Recently Updated",
    sortRating: "Sort: Highest Rated",
    sortVotes: "Sort: Most Votes",
    sortAZ: "Sort: Title A–Z",
    sortZA: "Sort: Title Z–A",
    loading: "Loading games database...",
    noResults: "No games matching your search.",
    votes: "votes",
    globalLabel: "MS Store Global Average",
    regionalSumLabel: "Sum of collected regions",
    regionalSumShort: "regional sum",
    backBtn: "← Back to games list",
    marketsHeader: "Ratings by Country / Region",
    commentsLegend: "💬 = rating hidden on store page (extracted from reviews / API)",
    reviewsHeader: "Community Reviews",
    addReviewTitle: "Add your review",
    nickPlaceholder: "Your nickname (optional)",
    reviewPlaceholder: "Write what you think about this game...",
    submitReview: "Post Review",
    noReviews: "No community reviews yet. Be the first!",
    openInStore: "View in Official MS / Xbox Store ↗",
    notFound: "Game not found."
  },
  es: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Descubre las calificaciones globales reales y por país de Microsoft Store y Xbox",
    installBtn: "Obtener extensión",
    searchPlaceholder: "Buscar juegos por título...",
    sortNewest: "Ordenar: Recientes",
    sortRating: "Ordenar: Mejor valorados",
    sortVotes: "Ordenar: Más votos",
    sortAZ: "Ordenar: Nombre A–Z",
    sortZA: "Ordenar: Nombre Z–A",
    loading: "Cargando base de datos...",
    noResults: "No se encontraron juegos.",
    votes: "votos",
    globalLabel: "Promedio global de MS Store",
    regionalSumLabel: "Suma de regiones recopiladas",
    regionalSumShort: "suma regional",
    backBtn: "← Volver a la lista",
    marketsHeader: "Calificaciones por país / región",
    commentsLegend: "💬 = calificación oculta en la tienda (extraída de reseñas / API)",
    reviewsHeader: "Reseñas de la comunidad",
    addReviewTitle: "Añade tu reseña",
    nickPlaceholder: "Tu apodo (opcional)",
    reviewPlaceholder: "Escribe tu opinión sobre este juego...",
    submitReview: "Publicar reseña",
    noReviews: "Aún no hay reseñas de la comunidad.",
    openInStore: "Ver en la tienda oficial MS / Xbox ↗",
    notFound: "Juego no encontrado."
  },
  zh: {
    title: "MS & Xbox Global Ratings",
    subtitle: "查看 Microsoft Store 和 Xbox 的真实全球评分及各国家/地区评分明细",
    installBtn: "获取扩展",
    searchPlaceholder: "按游戏名称搜索...",
    sortNewest: "排序：最近更新",
    sortRating: "排序：最高评分",
    sortVotes: "排序：最多投票",
    sortAZ: "排序：名称 A–Z",
    sortZA: "排序：名称 Z–A",
    loading: "正在加载游戏数据库...",
    noResults: "未找到匹配的游戏。",
    votes: "票",
    globalLabel: "MS Store 全球平均分",
    regionalSumLabel: "已收集地区总计",
    regionalSumShort: "地区总计",
    backBtn: "← 返回游戏列表",
    marketsHeader: "按国家/地区划分的评分",
    commentsLegend: "💬 = 商店页面隐藏评分（提取自评论/API）",
    reviewsHeader: "社区评价",
    addReviewTitle: "添加您的评价",
    nickPlaceholder: "您的昵称（可选）",
    reviewPlaceholder: "写下您对这款游戏的看法...",
    submitReview: "发布评价",
    noReviews: "暂无社区评价，快来抢沙发吧！",
    openInStore: "在官方 MS / Xbox 商店中查看 ↗",
    notFound: "未找到该游戏。"
  },
  ru: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Узнайте реальные мировые рейтинги и оценки по странам из Microsoft Store и Xbox",
    installBtn: "Скачать расширение",
    searchPlaceholder: "Поиск игр по названию...",
    sortNewest: "Сортировка: Недавние",
    sortRating: "Сортировка: Высокий рейтинг",
    sortVotes: "Сортировка: Больше голосов",
    sortAZ: "Сортировка: Название А–Я",
    sortZA: "Сортировка: Название Я–А",
    loading: "Загрузка базы игр...",
    noResults: "Игры не найдены.",
    votes: "голосов",
    globalLabel: "Мировой рейтинг MS Store",
    regionalSumLabel: "Сумма собранных регионов",
    regionalSumShort: "сумма регионов",
    backBtn: "← Назад к списку игр",
    marketsHeader: "Оценки по странам и регионам",
    commentsLegend: "💬 = оценка скрыта на странице магазина (извлечена из отзывов / API)",
    reviewsHeader: "Отзывы сообщества",
    addReviewTitle: "Оставить свой отзыв",
    nickPlaceholder: "Ваш ник (необязательно)",
    reviewPlaceholder: "Напишите ваше мнение об игре...",
    submitReview: "Опубликовать отзыв",
    noReviews: "Пока нет отзывов сообщества. Будьте первым!",
    openInStore: "Открыть в официальном магазине MS / Xbox ↗",
    notFound: "Игра не найдена."
  }
};

const COUNTRY_NAMES = {
  US: "United States", GB: "United Kingdom", PL: "Poland", DE: "Germany",
  FR: "France", ES: "Spain", IT: "Italy", BR: "Brazil", JP: "Japan",
  AU: "Australia", CA: "Canada", MX: "Mexico", CZ: "Czechia", SK: "Slovakia",
  HU: "Hungary", NL: "Netherlands", SE: "Sweden", NO: "Norway", TR: "Turkey",
  KR: "South Korea", TW: "Taiwan", AR: "Argentina", IN: "India"
};

let currentLang = localStorage.getItem("hub_lang") || ((navigator.language || "").slice(0, 2) in I18N ? (navigator.language || "").slice(0, 2) : "en");
let allProducts = [];
let searchQuery = "";
let sortBy = "rating";

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatVotes(num) {
  return Number(num || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

async function sbFetch(path, options = {}) {
  const headers = {
    "apikey": SB_KEY,
    "Authorization": `Bearer ${SB_KEY}`,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, { ...options, headers });
  if (!res.ok) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function tagAlternateEditions(rawList) {
  const seenTitles = new Map();

  const enriched = rawList.map(item => {
    const mData = item.markets_data || {};
    let sumVotes = 0;
    let weightedScoreSum = 0;

    Object.values(mData).forEach(info => {
      if (info && info.votes > 0) {
        sumVotes += Number(info.votes);
        if (info.score > 0) {
          weightedScoreSum += Number(info.score) * Number(info.votes);
        }
      }
    });

    const rawVotes = Number(item.ms_total_votes || 0);
    if (sumVotes > rawVotes) {
      const calcScore = weightedScoreSum > 0 ? Number((weightedScoreSum / sumVotes).toFixed(1)) : item.ms_global_score;
      return {
        ...item,
        ms_total_votes: sumVotes,
        ms_global_score: calcScore,
        is_regional_sum: true
      };
    }
    return item;
  });

  const sortedByVotes = enriched.sort((a, b) => (b.ms_total_votes || 0) - (a.ms_total_votes || 0));

  return sortedByVotes.map(item => {
    const cleanTitle = (item.title || "").trim().toLowerCase();
    const existingTag = (item.edition_tag || "").trim();

    if (!existingTag) {
      if (seenTitles.has(cleanTitle)) {
        return { ...item, edition_tag: "ALT EDITION" };
      }
      seenTitles.set(cleanTitle, true);
    }
    return item;
  });
}

function renderShell() {
  let iconLink = document.querySelector('link[rel="icon"]');
  if (!iconLink) {
    iconLink = document.createElement("link");
    iconLink.rel = "icon";
    document.head.appendChild(iconLink);
  }
  iconLink.href = "logo.jpg";

  const cleanTitle = t("title").replace(/^🌍\s*/, "");

  document.body.style.cssText = "margin:0; font-family:Segoe UI, system-ui, sans-serif; background:#111418; color:#f3f4f6;";
  document.body.innerHTML = `
    <header style="background:linear-gradient(rgba(7, 25, 12, 0.72), rgba(7, 25, 12, 0.86)), url('banner.jpg') center/cover no-repeat; padding:28px 20px 32px; border-bottom:1px solid #1f2937; position:relative;">
      <div style="max-width:1100px; margin:0 auto; position:relative;">
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-bottom:12px;">
          <a href="${EXT_STORE_URL}" target="_blank" style="background:rgba(7, 41, 7, 0.9); color:#facc15; border:1px solid #facc15; padding:6px 12px; border-radius:8px; text-decoration:none; font-size:13px; font-weight:600;">
            ${t("installBtn")}
          </a>
          <select id="lang-select" style="background:rgba(7, 41, 7, 0.9); color:#fff; border:1px solid #4ade80; padding:6px 10px; border-radius:8px; font-size:13px; cursor:pointer;">
            <option value="pl" ${currentLang === "pl" ? "selected" : ""}>PL Polski</option>
            <option value="en" ${currentLang === "en" ? "selected" : ""}>EN English</option>
            <option value="es" ${currentLang === "es" ? "selected" : ""}>ES Español</option>
            <option value="zh" ${currentLang === "zh" ? "selected" : ""}>ZH 中文</option>
            <option value="ru" ${currentLang === "ru" ? "selected" : ""}>RU Русский</option>
          </select>
        </div>
        <div style="text-align:center;">
          <h1 style="margin:0 0 8px; font-size:28px; color:#fff; display:flex; align-items:center; justify-content:center; gap:12px;">
            <img src="logo.jpg" alt="Logo" style="width:36px; height:36px; border-radius:8px; object-fit:cover; box-shadow:0 2px 8px rgba(0,0,0,0.5);" />
            <span>${escapeHtml(cleanTitle)}</span>
          </h1>
          <p style="margin:0 auto 20px; max-width:650px; color:#d1fae5; font-size:14px;">${t("subtitle")}</p>
          <div id="controls-bar" style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; max-width:720px; margin:0 auto;">
            <input id="search-input" type="text" value="${escapeHtml(searchQuery)}" placeholder="${t("searchPlaceholder")}"
              style="flex:1 1 320px; padding:11px 16px; border-radius:10px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:14px; outline:none;" />
            <select id="sort-select" style="padding:11px 14px; border-radius:10px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:14px; cursor:pointer;">
              <option value="newest" ${sortBy === "newest" ? "selected" : ""}>${t("sortNewest")}</option>
              <option value="rating" ${sortBy === "rating" ? "selected" : ""}>${t("sortRating")}</option>
              <option value="votes" ${sortBy === "votes" ? "selected" : ""}>${t("sortVotes")}</option>
              <option value="az" ${sortBy === "az" ? "selected" : ""}>${t("sortAZ")}</option>
              <option value="za" ${sortBy === "za" ? "selected" : ""}>${t("sortZA")}</option>
            </select>
          </div>
        </div>
      </div>
    </header>
    <main id="app-main" style="max-width:1100px; margin:28px auto; padding:0 20px 60px;">
      <p style="color:#9ca3af;">${t("loading")}</p>
    </main>
    <div id="hover-tooltip" style="display:none; position:fixed; z-index:9999; background:#1f2937; color:#f9fafb; border:1px solid #4ade80; border-radius:10px; padding:10px 14px; box-shadow:0 10px 25px rgba(0,0,0,0.6); font-size:12px; pointer-events:none; max-width:280px;"></div>
  `;

  document.getElementById("lang-select").addEventListener("change", (e) => {
    currentLang = e.target.value;
    localStorage.setItem("hub_lang", currentLang);
    renderShell();
    route();
  });

  const searchInp = document.getElementById("search-input");
  if (searchInp) {
    searchInp.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderGrid();
    });
  }

  const sortSel = document.getElementById("sort-select");
  if (sortSel) {
    sortSel.addEventListener("change", (e) => {
      sortBy = e.target.value;
      renderGrid();
    });
  }
}

function renderMarketBadges(marketsData, limit = 5) {
  const entries = Object.entries(marketsData || {}).filter(([, v]) => v && v.votes > 0);
  if (entries.length === 0) return "";
  entries.sort((a, b) => (b[1].votes || 0) - (a[1].votes || 0));
  const shown = entries.slice(0, limit);
  const rest = entries.length - shown.length;

  let html = shown.map(([code, info]) => {
    const scoreStr = info.score != null ? `${Number(info.score).toFixed(1)}★` : "—★";
    const commentIcon = info.isCommentsOnly ? " 💬" : "";
    return `<span style="background:#1f2937; border:1px solid #374151; color:#e5e7eb; padding:3px 7px; border-radius:6px; font-size:11px; font-weight:600;">${escapeHtml(code)}${commentIcon}: ${scoreStr} (${formatVotes(info.votes)})</span>`;
  }).join(" ");

  if (rest > 0) {
    html += ` <span style="color:#9ca3af; font-size:11px; font-weight:600;">+${rest}</span>`;
  }
  return html;
}

function attachHoverTooltips() {
  const tooltip = document.getElementById("hover-tooltip");
  if (!tooltip) return;

  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("mouseenter", () => {
      const id = card.getAttribute("data-id");
      const prod = allProducts.find(p => p.id === id);
      if (!prod || !prod.markets_data) return;

      const entries = Object.entries(prod.markets_data).filter(([, v]) => v && v.votes > 0);
      if (entries.length === 0) return;
      entries.sort((a, b) => (b[1].votes || 0) - (a[1].votes || 0));

      const rows = entries.map(([code, info]) => {
        const cName = COUNTRY_NAMES[code] || code;
        const scoreStr = info.score != null ? `${Number(info.score).toFixed(1)} ★` : "— ★";
        const cIcon = info.isCommentsOnly ? " 💬" : "";
        return `<div style="display:flex; justify-content:space-between; gap:14px; padding:2px 0;">
          <span><b>${escapeHtml(code)}</b> (${escapeHtml(cName)})${cIcon}</span>
          <span style="color:#facc15; font-weight:700;">${scoreStr} <span style="color:#9ca3af; font-weight:400;">(${formatVotes(info.votes)})</span></span>
        </div>`;
      }).join("");

      tooltip.innerHTML = `<div style="font-weight:700; color:#4ade80; margin-bottom:6px; border-bottom:1px solid #374151; padding-bottom:4px;">${escapeHtml(prod.title)}</div>${rows}`;
      tooltip.style.display = "block";
    });

    card.addEventListener("mousemove", (e) => {
      const x = Math.min(e.clientX + 16, window.innerWidth - 300);
      const y = Math.min(e.clientY + 16, window.innerHeight - 220);
      tooltip.style.left = x + "px";
      tooltip.style.top = y + "px";
    });

    card.addEventListener("mouseleave", () => {
      tooltip.style.display = "none";
    });
      card.addEventListener("click", () => {
      tooltip.style.display = "none";
    });
  });
}

function renderGrid() {
  const main = document.getElementById("app-main");
  const controls = document.getElementById("controls-bar");
  if (controls) controls.style.display = "flex";

  let filtered = allProducts.filter(p =>
    (p.title || "").toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  filtered.sort((a, b) => {
    if (sortBy === "rating") return (b.ms_global_score || 0) - (a.ms_global_score || 0);
    if (sortBy === "votes") return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    if (sortBy === "az") {
      const cmp = (a.title || "").localeCompare(b.title || "");
      return cmp !== 0 ? cmp : (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    if (sortBy === "za") {
      const cmp = (b.title || "").localeCompare(a.title || "");
      return cmp !== 0 ? cmp : (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
  });

  if (filtered.length === 0) {
    main.innerHTML = `<p style="text-align:center; color:#9ca3af; padding:40px 0;">${t("noResults")}</p>`;
    return;
  }

  const cardsHtml = filtered.map(p => {
    const score = p.ms_global_score != null ? Number(p.ms_global_score).toFixed(1) : "—";
    const votes = formatVotes(p.ms_total_votes || 0);
    const regionalTag = p.is_regional_sum ? ` <span style="color:#6ee7b7; font-size:11px;">(${t("regionalSumShort")})</span>` : "";
    const platBadge = p.platform ? `<span style="background:#1e3a8a; color:#93c5fd; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:700; text-transform:uppercase;">${escapeHtml(p.platform)}</span>` : "";
    const edBadge = p.edition_tag ? `<span style="background:#065f46; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:700; text-transform:uppercase;">${escapeHtml(p.edition_tag)}</span>` : "";
    const imgHtml = p.image_url
      ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}" style="width:76px; height:76px; object-fit:cover; border-radius:10px; flex-shrink:0; background:#1f2937;" />`
      : `<div style="width:76px; height:76px; border-radius:10px; background:#1f2937; display:flex; align-items:center; justify-content:center; font-size:26px; flex-shrink:0;">🎮</div>`;

    return `
      <a href="#/product/${escapeHtml(p.id)}" class="product-card" data-id="${escapeHtml(p.id)}"
        style="display:flex; gap:14px; background:#181d23; border:1px solid #262e38; border-radius:14px; padding:14px; text-decoration:none; color:inherit; transition:border-color 0.15s, transform 0.15s;"
        onmouseover="this.style.borderColor='#4ade80'" onmouseout="this.style.borderColor='#262e38'">
        ${imgHtml}
        <div style="flex:1; min-width:0;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
            <div style="font-weight:700; font-size:16px; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;">${escapeHtml(p.title)}</div>
            ${platBadge}
            ${edBadge}
          </div>
          <div style="font-size:14px; font-weight:700; color:#facc15; margin-bottom:8px;">
            ${score} / 5 ★ <span style="color:#9ca3af; font-weight:400; font-size:12px;">(${votes} ${t("votes")})</span>${regionalTag}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${renderMarketBadges(p.markets_data, 5)}
          </div>
        </div>
      </a>
    `;
  }).join("");

  main.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(340px, 1fr)); gap:16px;">${cardsHtml}</div>`;
  attachHoverTooltips();
}

async function openProduct(productId) {
  const main = document.getElementById("app-main");
  const controls = document.getElementById("controls-bar");
  const tooltip = document.getElementById("hover-tooltip");
  if (controls) controls.style.display = "none";
  if (tooltip) tooltip.style.display = "none";

  let prod = allProducts.find(p => p.id.toUpperCase() === productId.toUpperCase());
  if (!prod) {
    const rows = await sbFetch(`products?id=eq.${encodeURIComponent(productId.toUpperCase())}`);
    if (rows && rows[0]) {
      const tagged = tagAlternateEditions(rows);
      prod = tagged[0];
    }
  }

  if (!prod) {
    main.innerHTML = `<a href="./" style="color:#4ade80; text-decoration:none; font-weight:600; font-size:14px;">${t("backBtn")}</a>`;
    return;
  }

  const reviews = await sbFetch(`reviews?product_id=eq.${encodeURIComponent(prod.id)}&order=created_at.desc`) || [];

  const score = prod.ms_global_score != null ? Number(prod.ms_global_score).toFixed(1) : "—";
  const votes = formatVotes(prod.ms_total_votes || 0);
 const storeUrl = prod.store_url || ["https://apps.microsoft", ".com/detail/", prod.id].join("");
  const scoreHeaderLabel = prod.is_regional_sum ? t("regionalSumLabel") : t("globalLabel");

  const marketsEntries = Object.entries(prod.markets_data || {}).filter(([, v]) => v && v.votes > 0);
  marketsEntries.sort((a, b) => (b[1].votes || 0) - (a[1].votes || 0));

  const marketsHtml = marketsEntries.length > 0
    ? marketsEntries.map(([code, info]) => {
        const cName = COUNTRY_NAMES[code] || code;
        const mScore = info.score != null ? `${Number(info.score).toFixed(1)} ★` : "— ★";
        const cIcon = info.isCommentsOnly ? " 💬" : "";
        return `
          <div style="background:#181d23; border:1px solid #262e38; border-radius:10px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-weight:700; color:#fff; font-size:14px;">${escapeHtml(code)}${cIcon}</div>
              <div style="font-size:12px; color:#9ca3af;">${escapeHtml(cName)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:800; color:#facc15; font-size:16px;">${mScore}</div>
              <div style="font-size:11px; color:#9ca3af;">${formatVotes(info.votes)} ${t("votes")}</div>
            </div>
          </div>
        `;
      }).join("")
    : `<p style="color:#9ca3af; font-size:13px;">—</p>`;

  const reviewsHtml = reviews.length > 0
    ? reviews.map(r => `
        <div style="background:#181d23; border:1px solid #262e38; border-radius:10px; padding:14px; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
            <strong style="color:#4ade80;">${escapeHtml(r.author || "Player")}</strong>
            <span style="color:#facc15; font-weight:700;">${"★".repeat(r.rating || 5)}</span>
          </div>
          <p style="margin:0; font-size:14px; color:#e5e7eb; line-height:1.5;">${escapeHtml(r.comment)}</p>
        </div>
      `).join("")
    : `<p style="color:#9ca3af; font-size:14px;">${t("noReviews")}</p>`;

  const imgHtml = prod.image_url
    ? `<img src="${escapeHtml(prod.image_url)}" alt="${escapeHtml(prod.title)}" style="width:120px; height:120px; object-fit:cover; border-radius:14px; background:#1f2937;" />`
    : `<div style="width:120px; height:120px; border-radius:14px; background:#1f2937; display:flex; align-items:center; justify-content:center; font-size:44px;">🎮</div>`;

  main.innerHTML = `
    <div style="margin-bottom:20px;">
      <a href="./" style="color:#4ade80; text-decoration:none; font-weight:600; font-size:14px;">${t("backBtn")}</a>
    </div>

    <div style="background:#181d23; border:1px solid #262e38; border-radius:16px; padding:22px; display:flex; flex-wrap:wrap; gap:20px; align-items:center; margin-bottom:28px;">
      ${imgHtml}
      <div style="flex:1; min-width:240px;">
        <h2 style="margin:0 0 8px; font-size:24px; color:#fff;">${escapeHtml(prod.title)}</h2>
        <div style="font-size:13px; color:#9ca3af; margin-bottom:14px;">
          ID: ${escapeHtml(prod.id)}
          ${prod.platform ? ` • <span style="color:#93c5fd; font-weight:700; text-transform:uppercase;">${escapeHtml(prod.platform)}</span>` : ""}
          ${prod.edition_tag ? ` • <span style="color:#6ee7b7; font-weight:700; text-transform:uppercase;">${escapeHtml(prod.edition_tag)}</span>` : ""}
        </div>
        <a href="${escapeHtml(storeUrl)}" target="_blank" style="display:inline-block; background:#107c10; color:#fff; padding:9px 16px; border-radius:8px; text-decoration:none; font-weight:600; font-size:13px;">
          ${t("openInStore")}
        </a>
      </div>
      <div style="background:#072907; border:1px solid #166534; border-radius:14px; padding:16px 22px; text-align:center;">
        <div style="font-size:32px; font-weight:800; color:#facc15;">${score} / 5 ★</div>
        <div style="font-size:12px; color:#d1fae5;">${scoreHeaderLabel} (${votes} ${t("votes")})</div>
      </div>
    </div>

    <h3 style="margin:0 0 6px; font-size:18px; color:#fff;">${t("marketsHeader")}</h3>
    <div style="font-size:12px; color:#9ca3af; margin-bottom:14px;">${t("commentsLegend")}</div>
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:12px; margin-bottom:32px;">
      ${marketsHtml}
    </div>

    <h3 style="margin:0 0 14px; font-size:18px; color:#fff;">${t("reviewsHeader")}</h3>
    <div style="background:#181d23; border:1px solid #262e38; border-radius:14px; padding:18px; margin-bottom:20px;">
      <div style="font-weight:700; margin-bottom:10px; font-size:15px;">${t("addReviewTitle")}</div>
      <div style="display:flex; gap:10px; margin-bottom:10px; flex-wrap:wrap;">
        <input id="rev-author" type="text" placeholder="${t("nickPlaceholder")}" style="flex:1 1 200px; padding:9px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px;" />
        <select id="rev-rating" style="padding:9px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#facc15; font-weight:700; font-size:13px;">
          <option value="5">★★★★★ (5)</option>
          <option value="4">★★★★☆ (4)</option>
          <option value="3">★★★☆☆ (3)</option>
          <option value="2">★★☆☆☆ (2)</option>
          <option value="1">★☆☆☆☆ (1)</option>
        </select>
      </div>
      <textarea id="rev-comment" rows="3" placeholder="${t("reviewPlaceholder")}" style="width:100%; box-sizing:border-box; padding:10px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px; margin-bottom:10px; font-family:inherit;"></textarea>
      <button id="rev-submit" style="background:#16a34a; color:#fff; border:none; padding:9px 18px; border-radius:8px; font-weight:700; font-size:13px; cursor:pointer;">${t("submitReview")}</button>
    </div>
    <div>${reviewsHtml}</div>
  `;

  document.getElementById("rev-submit").addEventListener("click", async () => {
    const author = document.getElementById("rev-author").value.trim() || "Player";
    const rating = Number(document.getElementById("rev-rating").value) || 5;
    const comment = document.getElementById("rev-comment").value.trim();
    if (!comment) return;

    await sbFetch("reviews", {
      method: "POST",
      body: JSON.stringify({ product_id: prod.id, author, rating, comment })
    });
    openProduct(prod.id);
  });
}

async function route() {
  if (allProducts.length === 0) {
    const rawRows = await sbFetch("products?select=*&order=updated_at.desc") || [];
    allProducts = tagAlternateEditions(rawRows);
  }
  const params = new URLSearchParams(window.location.search);
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/product\/([a-zA-Z0-9]+)/i) || hash.match(/product=([a-zA-Z0-9]+)/i);
  const pid = params.get("id") || (match ? match[1].toUpperCase() : null);
  if (pid) {
    await openProduct(pid);
  } else {
    renderGrid();
  }
}

window.addEventListener("hashchange", route);
renderShell();
route();
