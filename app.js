const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";

function getStoreUrl() {
  const ua = navigator.userAgent.toLowerCase();
  const chromeUrl = "https://chromewebstore.google.com/detail/ms-xbox-store-global-rati/dfkilmiegljkopogceegcolkgbjjncco";
  const edgeUrl = "https://microsoftedge.microsoft.com/addons/detail/ms-xbox-store-global-ra/npegkakkagljphdlgilmnlfchinfmche";
  if (ua.includes("edg/")) return edgeUrl;
  // Firefox: brak osobnego linku – fallback do Chrome Web Store (świadome)
  return chromeUrl;
}
const EXT_STORE_URL = getStoreUrl();

function safeStorageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeStorageSet(key, val) {
  try { localStorage.setItem(key, val); } catch { /* ignore */ }
}

let currentLang = safeStorageGet("msgr_lang") || (navigator.language || "en").slice(0, 2).toLowerCase();
if (!["pl", "en", "es", "zh", "ru"].includes(currentLang)) currentLang = "en";

let allProducts = [];
let searchQuery = "";
let sortBy = "top_pop";
let searchDebounceTimer = null;

const I18N = {
  pl: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Odkryj prawdziwe globalne oceny oraz podział na kraje z Microsoft Store i Xbox",
    installBtn: "Pobierz wtyczkę",
    searchPlaceholder: "Szukaj gry lub aplikacji (np. Cyberpunk, Excel)...",
    sortRating: "Najwyżej oceniane",
    sortTopPop: "Najwyżej oceniane (dużo głosów)",
    sortLowPop: "Najniżej oceniane (dużo głosów)",
    sortNewest: "Ostatnio zaktualizowane",
    sortVotes: "Najwięcej głosów",
    sortAZ: "Nazwa A–Z",
    sortZA: "Nazwa Z–A",
    loading: "Ładowanie katalogu gier i aplikacji...",
    empty: "Brak wyników pasujących do wyszukiwania.",
    votes: "głosów",
    globalLabel: "Średnia globalna Xbox Store",
    msAppGlobalLabel: "Średnia MS Store (PC App)",
    regionalSumLabel: "Suma zebranych regionów",
    backBtn: "← Wróć do listy",
    notFound: "Nie znaleziono produktu w bazie.",
    openXboxBtn: "Otwórz w Xbox Store ↗",
    openMsAppBtn: "Otwórz w MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Historia cen) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — oceny według krajów",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — oceny według krajów",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = ocena ukryta na stronie Xbox Store (odczytana z recenzji / API)",
    noRegions: "Brak szczegółowego podziału na kraje dla tego wpisu.",
    reviewsTitle: "Opinie społeczności",
    addReviewTitle: "Dodaj swoją opinię",
    nickPlaceholder: "Twój nick (opcjonalnie)",
    reviewPlaceholder: "Napisz co sądzisz o tym produkcie...",
    submitReview: "Opublikuj opinię",
    noReviews: "Brak jeszcze opinii społeczności. Bądź pierwszy!",
    altEdition: "ALT EDITION",
    errorLoad: "Nie udało się załadować danych. Spróbuj ponownie później.",
    errorReview: "Nie udało się dodać opinii. Spróbuj ponownie."
  },
  en: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Discover true global ratings and country breakdowns from Microsoft Store & Xbox",
    installBtn: "Get Extension",
    searchPlaceholder: "Search games or apps (e.g. Cyberpunk, Excel)...",
    sortRating: "Highest Rated",
    sortTopPop: "Top rated (most votes)",
    sortLowPop: "Lowest rated (most votes)",
    sortNewest: "Recently Updated",
    sortVotes: "Most Votes",
    sortAZ: "Name A–Z",
    sortZA: "Name Z–A",
    loading: "Loading games & apps directory...",
    empty: "No products matching your search.",
    votes: "votes",
    globalLabel: "Global Xbox Store Average",
    msAppGlobalLabel: "MS Store (PC App) Average",
    regionalSumLabel: "Collected Regions Sum",
    backBtn: "← Back to list",
    notFound: "Product not found in database.",
    openXboxBtn: "Open in Xbox Store ↗",
    openMsAppBtn: "Open in MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Price History) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Ratings by Country",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Ratings by Country",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = rating hidden on Xbox Store page (read from reviews / API)",
    noRegions: "No detailed country breakdown available for this entry.",
    reviewsTitle: "Community Reviews",
    addReviewTitle: "Add Your Review",
    nickPlaceholder: "Your nickname (optional)",
    reviewPlaceholder: "Write what you think about this product...",
    submitReview: "Submit Review",
    noReviews: "No community reviews yet. Be the first!",
    altEdition: "ALT EDITION",
    errorLoad: "Failed to load data. Please try again later.",
    errorReview: "Failed to submit review. Please try again."
  },
  es: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Descubre las calificaciones globales reales por país de Microsoft Store y Xbox",
    installBtn: "Obtener extensión",
    searchPlaceholder: "Buscar juegos o aplicaciones...",
    sortRating: "Mejor calificados",
    sortTopPop: "Mejor valorados (más votos)",
    sortLowPop: "Peor valorados (más votos)",
    sortNewest: "Actualizados recientemente",
    sortVotes: "Más votos",
    sortAZ: "Nombre A–Z",
    sortZA: "Nombre Z–A",
    loading: "Cargando catálogo...",
    empty: "No se encontraron resultados.",
    votes: "votos",
    globalLabel: "Promedio global Xbox Store",
    msAppGlobalLabel: "Promedio MS Store (PC App)",
    regionalSumLabel: "Suma de regiones recopiladas",
    backBtn: "← Volver a la lista",
    notFound: "Producto no encontrado.",
    openXboxBtn: "Abrir en Xbox Store ↗",
    openMsAppBtn: "Abrir en MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Historial de precios) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Calificaciones por país",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Calificaciones por país",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = calificación oculta en Xbox Store (leída de reseñas / API)",
    noRegions: "No hay desglose por países para este producto.",
    reviewsTitle: "Reseñas de la comunidad",
    addReviewTitle: "Añade tu reseña",
    nickPlaceholder: "Tu apodo (opcional)",
    reviewPlaceholder: "Escribe tu opinión...",
    submitReview: "Publicar reseña",
    noReviews: "Aún no hay reseñas. ¡Sé el primero!",
    altEdition: "ALT EDITION",
    errorLoad: "No se pudieron cargar los datos. Inténtalo más tarde.",
    errorReview: "No se pudo enviar la reseña. Inténtalo de nuevo."
  },
  zh: {
    title: "MS & Xbox Global Ratings",
    subtitle: "查看来自 Microsoft Store 和 Xbox 的真实全球评分与各地区分布",
    installBtn: "获取扩展",
    searchPlaceholder: "搜索游戏或应用...",
    sortRating: "最高评分",
    sortTopPop: "最高评分（高投票数）",
    sortLowPop: "最低评分（高投票数）",
    sortNewest: "最近更新",
    sortVotes: "最多投票",
    sortAZ: "名称 A–Z",
    sortZA: "名称 Z–A",
    loading: "正在加载目录...",
    empty: "未找到匹配的结果。",
    votes: "票",
    globalLabel: "Xbox Store 全球平均分",
    msAppGlobalLabel: "MS Store (PC App) 平均分",
    regionalSumLabel: "已收集地区总计",
    backBtn: "← 返回列表",
    notFound: "未找到该产品。",
    openXboxBtn: "在 Xbox 商店中打开 ↗",
    openMsAppBtn: "在 MS 商店 (PC) 中打开 ↗",
    xbDealsBtn: "🏷️ XB Deals (价格历史) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — 按国家/地区划分的评分",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — 按国家/地区划分的评分",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = Xbox 商店页面隐藏的评分（从评论/API读取）",
    noRegions: "暂无详细地区分布数据。",
    reviewsTitle: "社区评论",
    addReviewTitle: "添加您的评论",
    nickPlaceholder: "您的昵称（可选）",
    reviewPlaceholder: "写下您的评价...",
    submitReview: "提交评论",
    noReviews: "暂无评论，快来抢沙发！",
    altEdition: "ALT EDITION",
    errorLoad: "加载数据失败，请稍后重试。",
    errorReview: "提交评论失败，请重试。"
  },
  ru: {
    title: "MS & Xbox Global Ratings",
    subtitle: "Узнайте реальные глобальные оценки и статистику по странам из Microsoft Store и Xbox",
    installBtn: "Скачать расширение",
    searchPlaceholder: "Поиск игр и приложений...",
    sortRating: "Высокий рейтинг",
    sortTopPop: "Лучшие (много голосов)",
    sortLowPop: "Худшие (много голосов)",
    sortNewest: "Недавно обновленные",
    sortVotes: "Больше всего голосов",
    sortAZ: "Название А–Я",
    sortZA: "Название Я–А",
    loading: "Загрузка каталога...",
    empty: "Ничего не найдено.",
    votes: "голосов",
    globalLabel: "Глобальный рейтинг Xbox Store",
    msAppGlobalLabel: "Рейтинг MS Store (PC App)",
    regionalSumLabel: "Сумма собранных регионов",
    backBtn: "← Назад к списку",
    notFound: "Продукт не найден в базе.",
    openXboxBtn: "Открыть в Xbox Store ↗",
    openMsAppBtn: "Открыть в MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (История цен) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Оценки по странам",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Оценки по странам",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = оценка скрыта в Xbox Store (получена из отзывов / API)",
    noRegions: "Нет подробной разбивки по странам.",
    reviewsTitle: "Отзывы сообщества",
    addReviewTitle: "Оставить отзыв",
    nickPlaceholder: "Ваш ник (необязательно)",
    reviewPlaceholder: "Напишите ваше мнение...",
    submitReview: "Опубликовать",
    noReviews: "Отзывов пока нет. Будьте первым!",
    altEdition: "ALT EDITION",
    errorLoad: "Не удалось загрузить данные. Попробуйте позже.",
    errorReview: "Не удалось отправить отзыв. Попробуйте снова."
  }
};

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function getLocaleParams() {
  const map = {
    pl: { hl: "pl-PL", gl: "PL", path: "pl-pl" },
    en: { hl: "en-US", gl: "US", path: "en-us" },
    es: { hl: "es-ES", gl: "ES", path: "es-es" },
    zh: { hl: "zh-CN", gl: "CN", path: "zh-cn" },
    ru: { hl: "ru-RU", gl: "RU", path: "ru-ru" }
  };
  return map[currentLang] || map.en;
}

function slugifyTitle(title) {
  const s = String(title || "product")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "product";
}

function buildXboxStoreUrl(productId) {
  const loc = getLocaleParams();
  // celowo dzielone stringi – uniknięcie prostych filtrów adresów
  return ["https://www.xbox", ".com/", loc.path, "/games/store/game/", productId].join("");
}

function buildMsStorePcUrl(title, productId) {
  const loc = getLocaleParams();
  const rawTitle = String(title || "");
  const isM365Suite = /\b(office|microsoft\s*365|visio|project)\b/i.test(rawTitle);
  if (isM365Suite) {
    const slug = slugifyTitle(rawTitle);
    return ["https://www.microsoft", ".com/", loc.path, "/microsoft-365/p/", slug, "/", String(productId || "").toLowerCase()].join("");
  }
  return ["https://apps.microsoft", ".com/detail/", productId, "?hl=", loc.hl, "&gl=", loc.gl].join("");
}

function buildXbDealsUrl(title, productId) {
  const storeSlugMap = {
    pl: "pl-store",
    en: "us-store",
    es: "es-store",
    zh: "hk-store",
    ru: "us-store"
  };
  const slug = storeSlugMap[currentLang] || "us-store";
  const query = (title && title.trim() && title !== "Unknown Title") ? title.trim() : productId;
  return `https://xbdeals.net/${slug}/search?search_query=${encodeURIComponent(query)}`;
}

function isPcPlatform(platform) {
  const p = String(platform || "").trim().toLowerCase();
  return p === "pc" || p.includes("windows") || p.includes("desktop");
}

function getPlatformBadgeHtml(platform, isCardOverlay = false) {
  if (!platform) return "";
  const isPc = isPcPlatform(platform);
  if (isCardOverlay) {
    return isPc
      ? `<span style="background:rgba(17,24,39,0.9); color:#60a5fa; border:1px solid #3b82f6; font-size:10px; font-weight:700; padding:2px 6px; border-radius:5px;">${escapeHtml(platform)}</span>`
      : `<span style="background:rgba(17,24,39,0.88); color:#4ade80; border:1px solid #4ade80; font-size:10px; font-weight:700; padding:2px 6px; border-radius:5px;">${escapeHtml(platform)}</span>`;
  }
  return isPc
    ? `<span style="background:rgba(30, 58, 138, 0.55); color:#93c5fd; border:1px solid #3b82f6; padding:2px 8px; border-radius:5px; font-weight:700;">${escapeHtml(platform)}</span>`
    : `<span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:5px; font-weight:700;">${escapeHtml(platform)}</span>`;
}

// Refaktor: tablica zamiast mega-regexu – łatwiej rozszerzać
const UTILITY_APP_KEYWORDS = [
  "office", "excel", "word", "powerpoint", "outlook", "onenote", "access", "publisher",
  "visio", "project", "microsoft 365", "microsoft365", "windows 10", "windows 11",
  "copilot", "hevc", "dolby", "dts", "netflix", "spotify", "whatsapp", "telegram",
  "discord", "itunes", "apple tv", "apple music", "prime video", "disney+", "hbo max",
  "vlc", "7-zip", "winrar", "adobe", "photoshop", "acrobat", "autocad", "blender", "obs studio"
];

function isNonGameUtilityApp(prod, xboxEntries, appEntries) {
  const title = String(prod?.title || "").toLowerCase();
  if (UTILITY_APP_KEYWORDS.some((kw) => title.includes(kw))) return true;
  if (isPcPlatform(prod?.platform) && xboxEntries.length === 0 && appEntries.length > 0) return true;
  return false;
}

function formatVotes(n) {
  const loc = getLocaleParams().hl;
  try {
    return Number(n || 0).toLocaleString(loc);
  } catch {
    return String(Number(n || 0));
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isMsAppCode(code) {
  const low = String(code || "").toLowerCase();
  return low === "detail" || low.startsWith("app_");
}

function formatRegionLabel(code) {
  const up = String(code || "").toUpperCase();
  if (up === "DETAIL") return "💻 MS APP";
  if (up.startsWith("APP_")) return "💻 " + up.slice(4);
  return "🎮 " + up;
}

function formatAppRegionLabel(code) {
  const up = String(code || "").toUpperCase();
  if (up === "DETAIL") return "💻 MS APP";
  if (up.startsWith("APP_")) return "💻 " + up.slice(4);
  return "💻 " + up;
}

// POPRAWKA: ?? nie działa dla 0 – sprawdzamy jawnie > 0 i bierzemy pierwsze sensowne pole
function getMarketRating(info) {
  if (!info || typeof info !== "object") return 0;
  const candidates = [info.rating, info.score, info.avg, info.stars];
  for (const c of candidates) {
    const n = Number(c);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

function compareMarketsByStars(a, b) {
  const rb = getMarketRating(b[1]);
  const ra = getMarketRating(a[1]);
  if (rb !== ra) return rb - ra;
  return (Number(b[1]?.votes) || 0) - (Number(a[1]?.votes) || 0);
}

// POPRAWKA: jawne błędy zamiast cichego null
async function sbFetch(path, options = {}) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + SUPABASE_KEY,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  let res;
  try {
    res = await fetch(SUPABASE_URL + "/rest/v1/" + path, { ...options, headers });
  } catch (err) {
    console.error("[sbFetch] network error:", err);
    return { ok: false, status: 0, data: null, error: err };
  }
  if (!res.ok) {
    let errText = "";
    try { errText = await res.text(); } catch { /* ignore */ }
    console.error(`[sbFetch] HTTP ${res.status}:`, errText);
    return { ok: false, status: res.status, data: null, error: errText };
  }
  const text = await res.text();
  let data = [];
  if (text) {
    try { data = JSON.parse(text); } catch (e) {
      console.error("[sbFetch] JSON parse error:", e, text.slice(0, 200));
      return { ok: false, status: res.status, data: null, error: "parse_error" };
    }
  }
  return { ok: true, status: res.status, data, error: null };
}

function recomputeComputedTags() {
  // POPRAWKA: computed_tag zależy od języka – przeliczamy przy każdej zmianie
  const titleCounts = {};
  allProducts.forEach((p) => {
    const norm = (p.title || "").trim().toLowerCase();
    titleCounts[norm] = (titleCounts[norm] || 0) + 1;
  });
  allProducts.forEach((p) => {
    const normTitle = (p.title || "").trim().toLowerCase();
    const hasDuplicateTitle = titleCounts[normTitle] > 1;
    let autoTag = p.edition_tag || "";
    if (!autoTag && hasDuplicateTitle && !/(deluxe|ultimate|gold|complete|edition|bundle|pack|goty)/i.test(p.title || "")) {
      autoTag = t("altEdition");
    }
    p.computed_tag = autoTag;
  });
}

function renderShell() {
  if (!document.querySelector('link[rel="icon"]')) {
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = "logo.jpg";
    document.head.appendChild(link);
  }
  if (!document.querySelector('meta[name="viewport"]')) {
    const meta = document.createElement("meta");
    meta.name = "viewport";
    meta.content = "width=device-width, initial-scale=1";
    document.head.appendChild(meta);
  }
  document.documentElement.lang = currentLang;

  document.body.style.cssText = "margin:0; font-family:Segoe UI, system-ui, sans-serif; background:#111418; color:#f3f4f6;";
  document.body.innerHTML = `
    <header style="background:linear-gradient(rgba(7, 25, 12, 0.25), rgba(7, 25, 12, 0.35)), url('banner.jpg') center/100% 100% no-repeat; padding:28px 20px 32px; border-bottom:1px solid #1f2937; position:relative;">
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
            <span>${t("title")}</span>
          </h1>
          <p style="margin:0 auto 20px; max-width:650px; color:#d1fae5; font-size:14px;">${t("subtitle")}</p>
          <div id="controls-bar" style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; max-width:720px; margin:0 auto;">
            <input id="search-input" type="text" value="${escapeHtml(searchQuery)}" placeholder="${t("searchPlaceholder")}"
              style="flex:1 1 320px; padding:11px 16px; border-radius:10px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:14px; outline:none;" />
            <select id="sort-select" style="padding:11px 14px; border-radius:10px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:14px; cursor:pointer;">
              <option value="top_pop" ${sortBy === "top_pop" ? "selected" : ""}>${t("sortTopPop")}</option>
              <option value="low_pop" ${sortBy === "low_pop" ? "selected" : ""}>${t("sortLowPop")}</option>
              <option value="rating" ${sortBy === "rating" ? "selected" : ""}>${t("sortRating")}</option>
              <option value="newest" ${sortBy === "newest" ? "selected" : ""}>${t("sortNewest")}</option>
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
    <div id="hover-tooltip" style="display:none; position:fixed; z-index:9999; background:#181d23; color:#f9fafb; border:1px solid #374151; border-radius:12px; padding:12px 14px; box-shadow:0 12px 28px rgba(0,0,0,0.75); font-size:12px; pointer-events:none; min-width:210px; max-width:290px;"></div>
  `;

  document.getElementById("lang-select").addEventListener("change", (e) => {
    currentLang = e.target.value;
    safeStorageSet("msgr_lang", currentLang);
    recomputeComputedTags();
    renderShell();
    route();
    if (window.__cyberCatRemount) window.__cyberCatRemount();
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      renderGrid();
    }, 180);
  });

  document.getElementById("sort-select").addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderGrid();
  });
}

async function loadProducts() {
  const res = await sbFetch("products?select=*&order=updated_at.desc");
  if (!res.ok || !Array.isArray(res.data)) {
    allProducts = [];
    return false;
  }
  const data = res.data;

  const titleCounts = {};
  data.forEach((p) => {
    const norm = (p.title || "").trim().toLowerCase();
    titleCounts[norm] = (titleCounts[norm] || 0) + 1;
  });

  allProducts = data.map((p) => {
    const markets = p.markets_data || {};
    const entries = Object.values(markets).filter((v) => v && Number(v.votes) > 0);
    let score = p.ms_global_score != null ? Number(p.ms_global_score) : null;
    let totalVotes = Number(p.ms_total_votes || 0);
    let isRegionalSum = false;

    if ((score === null || score === 0 || totalVotes === 0) && entries.length > 0) {
      let sumWeighted = 0;
      let sumV = 0;
      entries.forEach((v) => {
        const r = getMarketRating(v);
        const vt = Number(v.votes || 0);
        if (r > 0 && vt > 0) {
          sumWeighted += r * vt;
          sumV += vt;
        }
      });
      if (sumV > 0) {
        score = sumWeighted / sumV;
        totalVotes = sumV;
        isRegionalSum = true;
      }
    }

    return {
      ...p,
      ms_global_score: score,
      ms_total_votes: totalVotes,
      is_regional_sum: isRegionalSum,
      computed_tag: ""
    };
  });

  recomputeComputedTags();
  return true;
}

function renderGrid() {
  const main = document.getElementById("app-main");
  const tooltip = document.getElementById("hover-tooltip");
  if (tooltip) tooltip.style.display = "none";

  const q = searchQuery.trim().toLowerCase();
  let list = allProducts.filter((p) => {
    if (!q) return true;
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.id || "").toLowerCase().includes(q) ||
      (p.platform || "").toLowerCase().includes(q)
    );
  });

  list.sort((a, b) => {
    if (sortBy === "top_pop") {
      const aBig = (a.ms_total_votes || 0) >= 1000 ? 1 : 0;
      const bBig = (b.ms_total_votes || 0) >= 1000 ? 1 : 0;
      if (aBig !== bBig) return bBig - aBig;
      const rb = b.ms_global_score || 0;
      const ra = a.ms_global_score || 0;
      if (rb !== ra) return rb - ra;
      return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    if (sortBy === "low_pop") {
      const aBig = (a.ms_total_votes || 0) >= 1000 ? 1 : 0;
      const bBig = (b.ms_total_votes || 0) >= 1000 ? 1 : 0;
      if (aBig !== bBig) return bBig - aBig;
      const va = a.ms_total_votes || 0;
      const vb = b.ms_total_votes || 0;
      if (va === 0 && vb > 0) return 1;
      if (vb === 0 && va > 0) return -1;
      const ra = a.ms_global_score || 0;
      const rb = b.ms_global_score || 0;
      if (ra !== rb) return ra - rb;
      return vb - va;
    }
    if (sortBy === "rating") {
      const ra = a.ms_global_score || 0;
      const rb = b.ms_global_score || 0;
      if (rb !== ra) return rb - ra;
      return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    if (sortBy === "votes") {
      return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    if (sortBy === "az") {
      const cmp = (a.title || "").localeCompare(b.title || "");
      if (cmp !== 0) return cmp;
      return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    if (sortBy === "za") {
      const cmp = (b.title || "").localeCompare(a.title || "");
      if (cmp !== 0) return cmp;
      return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    }
    return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
  });

  if (list.length === 0) {
    main.innerHTML = `<p style="text-align:center; color:#9ca3af; padding:40px 0;">${t("empty")}</p>`;
    return;
  }

  main.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(235px, 1fr)); gap:18px;">
      ${list
        .map((p) => {
          const scoreStr = p.ms_global_score != null && p.ms_global_score > 0 ? Number(p.ms_global_score).toFixed(1) : "—";
          const votesStr = formatVotes(p.ms_total_votes || 0);
          const img = p.image_url || p.cover_url || "";
          const regionsCount = Object.keys(p.markets_data || {}).length;
          return `
            <a href="?id=${encodeURIComponent(p.id)}" class="game-card" data-id="${escapeHtml(p.id)}"
               style="display:flex; flex-direction:column; background:#181d23; border:1px solid #262d37; border-radius:14px; overflow:hidden; text-decoration:none; color:inherit; transition:transform 0.15s, border-color 0.15s;">
              <div style="position:relative; width:100%; height:145px; background:#0f1318; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                ${
                  img
                    ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.style.display='none'" style="width:100%; height:100%; object-fit:cover;" />`
                    : `<span style="font-size:32px; opacity:0.35;">🎮</span>`
                }
                <div style="position:absolute; top:8px; left:8px; display:flex; gap:4px; flex-wrap:wrap;">
                  ${getPlatformBadgeHtml(p.platform, true)}
                  ${p.computed_tag ? `<span style="background:rgba(120,53,15,0.92); color:#fde68a; border:1px solid #f59e0b; font-size:10px; font-weight:700; padding:2px 6px; border-radius:5px;">${escapeHtml(p.computed_tag)}</span>` : ""}
                </div>
              </div>
              <div style="padding:14px; display:flex; flex-direction:column; flex:1; justify-content:space-between; gap:10px;">
                <div style="font-weight:700; font-size:15px; line-height:1.3; color:#f9fafb; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                  ${escapeHtml(p.title || p.id)}
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; border-top:1px solid #262d37; padding-top:10px;">
                  <div style="display:flex; align-items:center; gap:6px;">
                    <span style="color:#facc15; font-weight:800; font-size:16px;">${scoreStr} ★</span>
                    <span style="color:#9ca3af; font-size:12px;">(${votesStr})</span>
                  </div>
                  ${regionsCount > 0 ? `<span style="font-size:11px; color:#6ee7b7; background:#064e3b; padding:2px 7px; border-radius:999px;">🌍 ${regionsCount}</span>` : ""}
                </div>
              </div>
            </a>
          `;
        })
        .join("")}
    </div>
  `;

  attachHoverTooltips();
}

function renderTooltipGroupRows(entries, isApp) {
  const codeColor = isApp ? "#60a5fa" : "#4ade80";
  return entries
    .map(([code, info]) => {
      const label = isApp ? formatAppRegionLabel(code) : formatRegionLabel(code);
      const isHidden = !isApp && (info.isCommentsOnly || info.hidden || (info.votes > 0 && info.votes < 25));
      return `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; margin:3px 0; padding:2px 4px; border-radius:4px; background:${isApp ? "rgba(30, 58, 138, 0.22)" : "rgba(6, 78, 59, 0.22)"};">
          <span style="color:${codeColor}; font-weight:700;">${escapeHtml(label)}${isHidden ? " 💬" : ""}</span>
          <span style="color:${codeColor}; font-weight:700;">${getMarketRating(info).toFixed(1)}★ <span style="color:#9ca3af; font-weight:400; font-size:11px;">(${formatVotes(info.votes)})</span></span>
        </div>
      `;
    })
    .join("");
}

// Event delegation – jedno miejsce zamiast N listenerów
function attachHoverTooltips() {
  const tooltip = document.getElementById("hover-tooltip");
  const main = document.getElementById("app-main");
  if (!tooltip || !main || main.dataset.tooltipBound === "1") return;
  main.dataset.tooltipBound = "1";

  let activeCard = null;

  main.addEventListener("mouseover", (e) => {
    const card = e.target.closest(".game-card");
    if (!card || card === activeCard) return;
    activeCard = card;

    const id = card.getAttribute("data-id");
    const prod = allProducts.find((x) => x.id === id);
    if (!prod || !prod.markets_data) { tooltip.style.display = "none"; return; }

    const prodIsPc = isPcPlatform(prod.platform);
    const allValid = Object.entries(prod.markets_data).filter(([, v]) => v && v.votes > 0);
    const xboxEntries = prodIsPc ? [] : allValid.filter(([code]) => !isMsAppCode(code)).sort(compareMarketsByStars).slice(0, 5);
    const appEntries = prodIsPc ? allValid.sort(compareMarketsByStars).slice(0, 5) : allValid.filter(([code]) => isMsAppCode(code)).sort(compareMarketsByStars).slice(0, 5);

    if (xboxEntries.length === 0 && appEntries.length === 0) { tooltip.style.display = "none"; return; }

    let html = `<div style="font-weight:700; color:#f9fafb; margin-bottom:8px; border-bottom:1px solid #262d37; padding-bottom:5px;">${escapeHtml(prod.title)}</div>`;
    if (xboxEntries.length > 0) {
      html += `
        <div style="margin-bottom:${appEntries.length > 0 ? "8px" : "0"};">
          <div style="font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.4px; color:#4ade80; margin-bottom:3px;">${t("tooltipXboxGroup")}</div>
          ${renderTooltipGroupRows(xboxEntries, false)}
        </div>
      `;
    }
    if (appEntries.length > 0) {
      html += `
        <div>
          <div style="font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.4px; color:#60a5fa; margin-bottom:3px;">${t("tooltipMsAppGroup")}</div>
          ${renderTooltipGroupRows(appEntries, true)}
        </div>
      `;
    }
    tooltip.innerHTML = html;
    tooltip.style.display = "block";
  });

  main.addEventListener("mousemove", (e) => {
    if (tooltip.style.display !== "block") return;
    const rect = tooltip.getBoundingClientRect();
    const tipW = rect.width || 250;
    const tipH = rect.height || 180;
    tooltip.style.left = Math.min(window.innerWidth - tipW - 16, e.clientX + 14) + "px";
    tooltip.style.top = Math.min(window.innerHeight - tipH - 16, e.clientY + 14) + "px";
  });

  main.addEventListener("mouseout", (e) => {
    const card = e.target.closest(".game-card");
    if (!card) return;
    const related = e.relatedTarget;
    if (related && card.contains(related)) return;
    activeCard = null;
    tooltip.style.display = "none";
  });

  main.addEventListener("click", (e) => {
    const card = e.target.closest(".game-card");
    if (!card) return;
    tooltip.style.display = "none";
    const id = card.getAttribute("data-id");
    if (id) {
      e.preventDefault();
      history.pushState(null, "", "?id=" + encodeURIComponent(id));
      openProduct(id);
    }
  });
}

function renderMarketCards(entries, isAppSection = false) {
  return entries
    .map(([code, info]) => {
      const label = isAppSection ? formatAppRegionLabel(code) : formatRegionLabel(code);
      const badgeColor = isAppSection ? "#60a5fa" : "#4ade80";
      const showHiddenBubble = !isAppSection && (info.isCommentsOnly || info.hidden || (info.votes > 0 && info.votes < 25));
      return `
        <div style="background:#181d23; border:1px solid ${isAppSection ? "#1e3a8a" : "#14532d"}; border-radius:10px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <span style="font-weight:700; color:${badgeColor};">${escapeHtml(label)}${showHiddenBubble ? " 💬" : ""}</span>
          <span style="color:#facc15; font-weight:700;">${getMarketRating(info).toFixed(1)}★ <span style="color:#9ca3af; font-weight:400; font-size:12px;">(${formatVotes(info.votes)})</span></span>
        </div>
      `;
    })
    .join("");
}

async function openProduct(productId) {
  const main = document.getElementById("app-main");
  const tooltip = document.getElementById("hover-tooltip");
  if (tooltip) {
    tooltip.style.display = "none";
    tooltip.innerHTML = "";
  }

  const safeId = String(productId || "").toUpperCase();
  if (!safeId) {
    main.innerHTML = `<p style="color:#f87171;">${t("notFound")}</p><a href="./" style="color:#4ade80; text-decoration:none; font-weight:600;">${t("backBtn")}</a>`;
    return;
  }

  let prod = allProducts.find((p) => String(p.id || "").toUpperCase() === safeId);
  if (!prod) {
    const res = await sbFetch("products?id=eq." + encodeURIComponent(safeId));
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      prod = res.data[0];
    } else if (!res.ok) {
      main.innerHTML = `<p style="color:#f87171;">${t("errorLoad")}</p><a href="./" style="color:#4ade80; text-decoration:none; font-weight:600;">${t("backBtn")}</a>`;
      return;
    }
  }

  if (!prod) {
    main.innerHTML = `
      <p style="color:#f87171;">${t("notFound")}</p>
      <a href="./" style="color:#4ade80; text-decoration:none; font-weight:600;">${t("backBtn")}</a>
    `;
    return;
  }

  const reviewsRes = await sbFetch("reviews?product_id=eq." + encodeURIComponent(prod.id) + "&order=created_at.desc");
  const reviews = reviewsRes.ok && Array.isArray(reviewsRes.data) ? reviewsRes.data : [];
  const reviewsLoadFailed = !reviewsRes.ok;

  const score = prod.ms_global_score != null && prod.ms_global_score > 0 ? Number(prod.ms_global_score).toFixed(1) : "—";
  const votes = formatVotes(prod.ms_total_votes || 0);
  const scoreHeaderLabel = prod.is_regional_sum ? t("regionalSumLabel") : t("globalLabel");
  const img = prod.image_url || prod.cover_url || "";

  const isPcOnly = isPcPlatform(prod.platform);
  const allMarkets = Object.entries(prod.markets_data || {}).filter(([, v]) => v && v.votes > 0);
  const xboxEntries = isPcOnly ? [] : allMarkets.filter(([code]) => !isMsAppCode(code)).sort(compareMarketsByStars);
  const appEntries = isPcOnly ? allMarkets.sort(compareMarketsByStars) : allMarkets.filter(([code]) => isMsAppCode(code)).sort(compareMarketsByStars);
  const hasHiddenXbox = xboxEntries.some(([, info]) => info.isCommentsOnly || info.hidden || (info.votes > 0 && info.votes < 25));

  let appWeightedSum = 0;
  let appTotalVotes = 0;
  appEntries.forEach(([, info]) => {
    const r = getMarketRating(info);
    const v = Number(info.votes || 0);
    if (r > 0 && v > 0) {
      appWeightedSum += r * v;
      appTotalVotes += v;
    }
  });
  const appAvgScore = appTotalVotes > 0 ? (appWeightedSum / appTotalVotes).toFixed(1) : null;

  const xboxStoreUrl = buildXboxStoreUrl(prod.id);
  const msAppStoreUrl = buildMsStorePcUrl(prod.title, prod.id);
  const xbDealsUrl = buildXbDealsUrl(prod.title, prod.id);

  let primaryButtons = [];
  if (isPcOnly) {
    primaryButtons.push(`<a href="${escapeHtml(msAppStoreUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#1d4ed8; color:#fff; text-decoration:none; padding:8px 14px; border-radius:8px; font-size:13px; font-weight:600;">${t("openMsAppBtn")}</a>`);
  } else if (xboxEntries.length > 0 && appEntries.length > 0) {
    primaryButtons.push(`<a href="${escapeHtml(xboxStoreUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#15803d; color:#fff; text-decoration:none; padding:8px 14px; border-radius:8px; font-size:13px; font-weight:600;">${t("openXboxBtn")}</a>`);
    primaryButtons.push(`<a href="${escapeHtml(msAppStoreUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#1d4ed8; color:#fff; text-decoration:none; padding:8px 14px; border-radius:8px; font-size:13px; font-weight:600;">${t("openMsAppBtn")}</a>`);
  } else if (appEntries.length > 0 && xboxEntries.length === 0) {
    primaryButtons.push(`<a href="${escapeHtml(msAppStoreUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#1d4ed8; color:#fff; text-decoration:none; padding:8px 14px; border-radius:8px; font-size:13px; font-weight:600;">${t("openMsAppBtn")}</a>`);
  } else {
    primaryButtons.push(`<a href="${escapeHtml(xboxStoreUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#15803d; color:#fff; text-decoration:none; padding:8px 14px; border-radius:8px; font-size:13px; font-weight:600;">${t("openXboxBtn")}</a>`);
  }

  if (!isNonGameUtilityApp(prod, xboxEntries, appEntries)) {
    primaryButtons.push(`<a href="${escapeHtml(xbDealsUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background:#374151; border:1px solid #f59e0b; color:#fde68a; text-decoration:none; padding:8px 14px; border-radius:8px; font-size:13px; font-weight:600;">${t("xbDealsBtn")}</a>`);
  }

  const storeButtonsHtml = `<div style="display:flex; flex-wrap:wrap; gap:8px;">${primaryButtons.join("")}</div>`;

  let sectionsHtml = "";
  if (xboxEntries.length === 0 && appEntries.length === 0) {
    sectionsHtml = `<p style="color:#9ca3af; font-size:13px;">${t("noRegions")}</p>`;
  } else {
    if (xboxEntries.length > 0) {
      sectionsHtml += `
        <div style="margin-bottom:22px;">
          <h4 style="margin:0 0 10px; font-size:15px; color:#4ade80;">${t("xboxRegionsTitle")}</h4>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(180px, 1fr)); gap:10px;">
            ${renderMarketCards(xboxEntries, false)}
          </div>
        </div>
      `;
    }
    if (appEntries.length > 0) {
      sectionsHtml += `
        <div style="margin-bottom:10px;">
          <h4 style="margin:0 0 10px; font-size:15px; color:#60a5fa;">${t("msAppRegionsTitle")}</h4>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(180px, 1fr)); gap:10px;">
            ${renderMarketCards(appEntries, true)}
          </div>
        </div>
      `;
    }
  }

  const msAppBoxHtml = appAvgScore
    ? `
      <div style="background:rgba(30, 58, 138, 0.35); border:1px solid #2563eb; border-radius:14px; padding:12px 24px; text-align:center; min-width:210px;">
        <div style="font-size:24px; font-weight:800; color:#60a5fa;">${appAvgScore} / 5 ★</div>
        <div style="font-size:12px; color:#bfdbfe; margin-top:3px;">${t("msAppGlobalLabel")} (${formatVotes(appTotalVotes)} ${t("votes")})</div>
      </div>
    `
    : "";

  main.innerHTML = `
    <div style="margin-bottom:18px;">
      <a href="./" style="color:#4ade80; text-decoration:none; font-weight:600; font-size:14px;">${t("backBtn")}</a>
    </div>

    <div style="background:#181d23; border:1px solid #262d37; border-radius:16px; padding:22px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:20px; margin-bottom:26px;">
      <div style="display:flex; align-items:center; gap:18px; flex:1 1 340px;">
        ${
          img
            ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(prod.title)}" onerror="this.style.display='none'" style="width:92px; height:92px; border-radius:12px; object-fit:cover; border:1px solid #374151;" />`
            : `<div style="width:92px; height:92px; border-radius:12px; background:#0f1318; display:flex; align-items:center; justify-content:center; font-size:34px;">🎮</div>`
        }
        <div>
          <h2 style="margin:0 0 8px; font-size:22px; color:#fff;">${escapeHtml(prod.title || prod.id)}</h2>
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; font-size:12px; color:#9ca3af;">
            <span>ID: ${escapeHtml(prod.id)}</span>
            ${getPlatformBadgeHtml(prod.platform, false)}
            ${prod.computed_tag ? `<span style="background:#78350f; color:#fde68a; padding:2px 8px; border-radius:5px; font-weight:700;">${escapeHtml(prod.computed_tag)}</span>` : ""}
          </div>
          ${storeButtonsHtml}
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        ${
          (isPcOnly || (score === "—" && appAvgScore))
            ? `
              <div style="background:rgba(30, 58, 138, 0.35); border:1px solid #2563eb; border-radius:14px; padding:14px 24px; text-align:center; min-width:210px;">
                <div style="font-size:28px; font-weight:800; color:#60a5fa;">${score !== "—" ? score : (appAvgScore || "—")} / 5 ★</div>
                <div style="font-size:12px; color:#bfdbfe; margin-top:4px;">${t("msAppGlobalLabel")} (${score !== "—" ? votes : formatVotes(appTotalVotes)} ${t("votes")})</div>
              </div>
            `
            : `
              <div style="background:rgba(6, 78, 59, 0.35); border:1px solid #15803d; border-radius:14px; padding:14px 24px; text-align:center; min-width:210px;">
                <div style="font-size:28px; font-weight:800; color:#facc15;">${score} / 5 ★</div>
                <div style="font-size:12px; color:#d1fae5; margin-top:4px;">${scoreHeaderLabel} (${votes} ${t("votes")})</div>
              </div>
              ${msAppBoxHtml}
            `
        }
      </div>
    </div>

    <section style="margin-bottom:30px;">
      ${hasHiddenXbox ? `<p style="margin:0 0 16px; font-size:12px; color:#9ca3af;">${t("hiddenLegend")}</p>` : ""}
      ${sectionsHtml}
    </section>

    <section>
      <h3 style="margin:0 0 14px; font-size:17px; color:#f9fafb;">${t("reviewsTitle")}</h3>
      <form id="review-form" style="background:#181d23; border:1px solid #262d37; border-radius:14px; padding:18px; margin-bottom:18px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-weight:600; font-size:14px; color:#e5e7eb;">${t("addReviewTitle")}</div>
        <input id="rev-nick" type="text" maxlength="40" placeholder="${t("nickPlaceholder")}"
          style="padding:10px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px;" />
        <select id="rev-rating" style="padding:10px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#facc15; font-size:13px;">
          <option value="5">★★★★★ (5)</option>
          <option value="4">★★★★☆ (4)</option>
          <option value="3">★★★☆☆ (3)</option>
          <option value="2">★★☆☆☆ (2)</option>
          <option value="1">★☆☆☆☆ (1)</option>
        </select>
        <textarea id="rev-text" rows="3" required maxlength="2000" placeholder="${t("reviewPlaceholder")}"
          style="padding:10px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px; resize:vertical;"></textarea>
        <button type="submit" style="align-self:flex-start; background:#16a34a; color:#fff; border:none; padding:9px 18px; border-radius:8px; font-weight:600; font-size:13px; cursor:pointer;">
          ${t("submitReview")}
        </button>
        <div id="review-error" style="display:none; color:#f87171; font-size:12px;">${t("errorReview")}</div>
      </form>

      <div id="reviews-list" style="display:flex; flex-direction:column; gap:10px;">
        ${
          reviewsLoadFailed
            ? `<p style="color:#f87171; font-size:13px;">${t("errorLoad")}</p>`
            : reviews.length > 0
              ? reviews
                  .map((r) => {
                    const safeRating = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
                    return `
                      <div style="background:#181d23; border:1px solid #262d37; border-radius:12px; padding:14px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                          <strong style="color:#4ade80; font-size:13px;">${escapeHtml(r.author || "Player")}</strong>
                          <span style="color:#facc15; font-size:13px;">${"★".repeat(safeRating)}</span>
                        </div>
                        <p style="margin:0; font-size:13px; color:#e5e7eb; line-height:1.45;">${escapeHtml(r.comment || "")}</p>
                      </div>
                    `;
                  })
                  .join("")
              : `<p style="color:#9ca3af; font-size:13px;">${t("noReviews")}</p>`
        }
      </div>
    </section>
  `;

  document.getElementById("review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("review-error");
    if (errEl) errEl.style.display = "none";

    const author = (document.getElementById("rev-nick").value.trim() || "Player").slice(0, 40);
    const rating = Math.min(5, Math.max(1, Math.round(Number(document.getElementById("rev-rating").value) || 5)));
    const comment = document.getElementById("rev-text").value.trim().slice(0, 2000);
    if (!comment) return;

    const res = await sbFetch("reviews", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ product_id: prod.id, author, rating, comment })
    });

    if (!res.ok) {
      if (errEl) errEl.style.display = "block";
      return;
    }
    openProduct(prod.id);
  });
}

async function route() {
  const params = new URLSearchParams(window.location.search);
  const hash = location.hash || "";
  const match = hash.match(/product\/([a-zA-Z0-9]+)/i) || hash.match(/product=([a-zA-Z0-9]+)/i);
  const pid = params.get("id") || (match ? match[1].toUpperCase() : null);

  if (pid) {
    await openProduct(pid);
  } else {
    renderGrid();
  }
}

window.addEventListener("popstate", route);

async function init() {
  renderShell();
  const ok = await loadProducts();
  if (!ok) {
    const main = document.getElementById("app-main");
    if (main) main.innerHTML = `<p style="color:#f87171; text-align:center; padding:40px 0;">${t("errorLoad")}</p>`;
    return;
  }
  await route();
}

init();

// ============================================================================
// CYBER-CAT XBOX ANIMATION ENGINE (Wklejone bezpośrednio do app.js)
// ============================================================================
(function initCyberCatXbox() {
  if (document.getElementById('xbox-cyber-cat-canvas')) return;
  if (window.__cyberCatMounted) return;
  window.__cyberCatMounted = true;

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animId = null;
  let isVisible = true;

  function mountCat() {
    let bannerEl = document.querySelector('header');
    if (!bannerEl) bannerEl = document.body;

    if (window.getComputedStyle(bannerEl).position === 'static') {
      bannerEl.style.position = 'relative';
    }
    bannerEl.style.overflow = 'visible';

    const canvas = document.createElement('canvas');
    canvas.id = 'xbox-cyber-cat-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'absolute',
      bottom: '-38px',
      left: '0',
      width: '100%',
      height: '125px',
      pointerEvents: 'none',
      zIndex: '2'
    });
    bannerEl.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const groundYBase = 87;

    function resizeCanvas() {
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.offsetWidth || window.innerWidth;
      const cssH = canvas.offsetHeight || 125;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      width = cssW;
      height = cssH;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let canvasRect = canvas.getBoundingClientRect();
    function refreshRect() { canvasRect = canvas.getBoundingClientRect(); }
    window.addEventListener('resize', refreshRect, { passive: true });
    window.addEventListener('scroll', refreshRect, { passive: true });

    const rawImg = new Image();
    rawImg.src = 'cat.png';
    let processedCat = null;
    let imgReady = false;

    rawImg.onload = () => {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = rawImg.width;
      offCanvas.height = rawImg.height;
      const offCtx = offCanvas.getContext('2d');
      offCtx.drawImage(rawImg, 0, 0);

      const imgData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
      const data = imgData.data;
      let hasAlpha = false;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 250) { hasAlpha = true; break; }
      }

      if (!hasAlpha) {
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const maxCh = Math.max(r, g, b);
          const minCh = Math.min(r, g, b);
          const saturation = maxCh === 0 ? 0 : (maxCh - minCh) / maxCh;

          if (r > 225 && g > 225 && b > 225) {
            data[i + 3] = 0;
          } else if (saturation < 0.12 && minCh > 185) {
            const alphaFactor = (225 - minCh) / 40;
            data[i + 3] = Math.max(0, Math.min(255, Math.floor(data[i + 3] * alphaFactor)));
          }
        }
        offCtx.putImageData(imgData, 0, 0);
      }

      processedCat = offCanvas;
      const aspect = offCanvas.width / offCanvas.height;
      cat.h = 62;
      cat.w = Math.round(cat.h * aspect);
      imgReady = true;
    };

    rawImg.onerror = () => {
      cat.h = 62;
      cat.w = 76;
      imgReady = true;
    };

    const cat = {
      x: 110,
      dir: 1,
      speed: 85,
      state: 'PATROL',
      timer: 0,
      sleepThreshold: 7.5,
      walkPhase: 0,
      tailPhase: 0,
      glowPhase: 0,
      w: 76,
      h: 62
    };

    function setState(newState) {
      cat.state = newState;
      cat.timer = 0;
    }

    function wakeUp() {
      if (cat.state === 'SLEEPING') setState('STRETCHING');
    }

    window.addEventListener('mousemove', (e) => {
      const mx = e.clientX - canvasRect.left;
      const my = e.clientY - canvasRect.top;
      if (Math.abs(mx - cat.x) < 95 && Math.abs(my - groundYBase) < 95) wakeUp();
    }, { passive: true });

    window.addEventListener('click', (e) => {
      const mx = e.clientX - canvasRect.left;
      const my = e.clientY - canvasRect.top;
      if (Math.abs(mx - cat.x) < 70 && Math.abs(my - (groundYBase - 25)) < 65) wakeUp();
    }, { passive: true });

    window.addEventListener('scroll', () => { refreshRect(); wakeUp(); }, { passive: true });

    function drawXboxTail(c, isSleeping, glowIntensity) {
      c.save();
      const swing = Math.sin(cat.tailPhase) * (isSleeping ? 5 : 10);
      c.strokeStyle = '#262b33';
      c.lineWidth = 5.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-24, -18);
      let tipX, tipY;
      if (isSleeping) {
        tipX = -25 + swing * 1.2; tipY = 30;
        c.bezierCurveTo(-34, -2, -31 + swing, 16, tipX, tipY);
      } else {
        tipX = -35 + swing; tipY = -50;
        c.bezierCurveTo(-36, -26, -42 + swing * 0.5, -40, tipX, tipY);
      }
      c.stroke();
      c.strokeStyle = `rgba(0, 255, 102, ${0.45 + glowIntensity * 0.45})`;
      c.lineWidth = 1.6;
      c.stroke();
      c.shadowColor = '#00ff66';
      c.shadowBlur = 8 * glowIntensity;
      c.fillStyle = '#00ff66';
      c.beginPath();
      c.arc(tipX, tipY, 3.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    function safeRoundRect(c, x, y, w, h, r) {
      if (typeof c.roundRect === 'function') c.roundRect(x, y, w, h, r);
      else c.rect(x, y, w, h);
    }

    function drawFallbackXboxCat(c, scaleX, scaleY, glowIntensity) {
      c.save();
      c.scale(scaleX, scaleY);
      c.fillStyle = '#252a32';
      c.beginPath();
      safeRoundRect(c, -26, -30, 52, 28, 12);
      c.fill();
      c.beginPath();
      c.arc(22, -28, 15, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(13, -38); c.lineTo(17, -51); c.lineTo(24, -40);
      c.moveTo(24, -40); c.lineTo(31, -51); c.lineTo(33, -36);
      c.fill();
      c.fillStyle = `rgba(0, 255, 102, ${0.5 + glowIntensity * 0.5})`;
      c.beginPath();
      c.arc(20, -28, 5, 0, Math.PI * 2);
      c.fill();
      if (cat.state === 'SLEEPING') c.fillRect(26, -29, 7, 2);
      else {
        c.beginPath();
        c.arc(29, -29, 3.2, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    let lastTs = performance.now();

    function loop(ts) {
      animId = requestAnimationFrame(loop);
      if (!isVisible) { lastTs = ts; return; }
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts;
      ctx.clearRect(0, 0, width, height);
      if (!imgReady) return;

      cat.timer += dt;
      cat.tailPhase += dt * (cat.state === 'SLEEPING' ? 2.7 : 6.6);
      cat.glowPhase += dt * (cat.state === 'SLEEPING' ? 2.1 : 4.8);
      const glowIntensity = 0.55 + Math.sin(cat.glowPhase) * 0.45;

      let scaleX = 1, scaleY = 1, offsetY = 0;

      if (cat.state === 'PATROL') {
        if (!prefersReducedMotion) {
          cat.x += cat.speed * cat.dir * dt;
          cat.walkPhase += dt * 14.4;
          offsetY = -Math.abs(Math.sin(cat.walkPhase)) * 3.5;
          scaleY = 1 + Math.sin(cat.walkPhase * 2) * 0.025;
        }
        const margin = 65;
        if (cat.x > width - margin) { cat.x = width - margin; cat.dir = -1; }
        else if (cat.x < margin) { cat.x = margin; cat.dir = 1; }
        if (cat.timer > cat.sleepThreshold) setState('SLEEPING');
      } else if (cat.state === 'SLEEPING') {
        scaleY = 0.72 + Math.sin(cat.timer * 3) * 0.025;
        scaleX = 1.12;
        offsetY = 5;
      } else if (cat.state === 'STRETCHING') {
        const p = cat.timer / 1.25;
        if (p < 0.5) {
          scaleX = 1 + Math.sin(p * Math.PI) * 0.26;
          scaleY = 1 - Math.sin(p * Math.PI) * 0.16;
          offsetY = 2;
        } else {
          scaleX = 1 - Math.sin(p * Math.PI) * 0.08;
          scaleY = 1 + Math.sin(p * Math.PI) * 0.14;
          offsetY = -Math.sin((p - 0.5) * Math.PI * 2) * 4;
        }
        if (p >= 1) {
          cat.sleepThreshold = 8 + Math.random() * 5;
          setState('PATROL');
        }
      }

      ctx.save();
      ctx.translate(cat.x, groundYBase + offsetY);
      ctx.scale(cat.dir, 1);
      drawXboxTail(ctx, cat.state === 'SLEEPING', glowIntensity);
      if (processedCat) {
        ctx.save();
        ctx.scale(scaleX, scaleY);
        ctx.shadowColor = `rgba(0, 255, 102, ${0.35 * glowIntensity})`;
        ctx.shadowBlur = 10;
        ctx.drawImage(processedCat, -cat.w / 2, -cat.h, cat.w, cat.h);
        ctx.restore();
      } else {
        drawFallbackXboxCat(ctx, scaleX, scaleY, glowIntensity);
      }
      if (cat.state === 'SLEEPING') {
        ctx.save();
        ctx.scale(cat.dir, 1);
        const alpha = 0.4 + Math.sin(cat.timer * 4) * 0.45;
        ctx.fillStyle = `rgba(0, 255, 102, ${alpha})`;
        ctx.font = 'bold 12px monospace';
        const floatY = (cat.timer % 1.1) * 18;
        ctx.fillText('zZz', 16, -38 - floatY);
        ctx.restore();
      }
      ctx.restore();
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { isVisible = en.isIntersecting; });
      }, { threshold: 0 });
      io.observe(bannerEl);
    }

    window.addEventListener('pagehide', () => {
      if (animId) { cancelAnimationFrame(animId); animId = null; }
    });

    animId = requestAnimationFrame(loop);
  }

  // Uruchomienie z opóźnieniem, aby upewnić się, że app.js zdążył wyrenderować nagłówek
  setTimeout(mountCat, 300);

  // Publiczne API do re-mountu po zmianie języka
  window.__cyberCatRemount = function () {
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    const old = document.getElementById('xbox-cyber-cat-canvas');
    if (old && old.parentElement) old.parentElement.removeChild(old);
    window.__cyberCatMounted = false;
    setTimeout(() => {
        window.__cyberCatMounted = true;
        mountCat();
    }, 300);
  };
})();
