const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";
const EXT_STORE_URL = "https://chromewebstore.google.com/detail/ms-store-global-ratings/dfkilmiegljkopogceugcolkgbjjncco";

const I18N = {
  pl: {
    title: "🌍 MS & Xbox Global Ratings",
    subtitle: "Prawdziwe oceny globalne ze sklepu Microsoft Store połączone z opiniami graczy według kraju.",
    installBtn: "🧩 Zainstaluj wtyczkę",
    searchPlaceholder: "Szukaj gry lub aplikacji...",
    sortNewest: "Sortuj: Ostatnio dodane",
    sortRating: "Sortuj: Najwyższa ocena",
    sortVotes: "Sortuj: Najwięcej głosów",
    sortAZ: "Sortuj: Nazwa A–Z",
    sortZA: "Sortuj: Nazwa Z–A",
    votes: "głosów",
    backBtn: "← Wróć do listy gier",
    globalLabel: "Średnia globalna MS Store",
    marketsHeader: "Oficjalne oceny MS Store według kraju",
    commentsHint: "Średnia z komentarzy tekstowych (oficjalna ocena ukryta przez MS)",
    commentsLegend: "💬 — średnia wyliczona wyłącznie z pisemnych recenzji w tym kraju (oficjalna ocena gwiazdkowa jest jeszcze ukryta przez Microsoft Store).",
    noMarkets: "Brak jeszcze odczytanych rynków dla tego tytułu.",
    communityHeader: "Oceny naszej społeczności według kraju",
    noCommunity: "Brak jeszcze recenzji społeczności. Bądź pierwszy!",
    addReviewTitle: "Dodaj swoją ocenę i opinię",
    countryLabel: "Twój kraj",
    ratingLabel: "Ocena (1–5)",
    authorPlaceholder: "Twój nick (opcjonalnie)",
    commentPlaceholder: "Napisz kilka słów o grze...",
    submitBtn: "Wyślij ocenę",
    sending: "Wysyłanie...",
    loading: "Ładowanie...",
    noResults: "Nie znaleziono gier pasujących do wyszukiwania."
  },
  en: {
    title: "🌍 MS & Xbox Global Ratings",
    subtitle: "Real global ratings from Microsoft Store combined with community reviews by country.",
    installBtn: "🧩 Install Extension",
    searchPlaceholder: "Search game or app...",
    sortNewest: "Sort: Recently updated",
    sortRating: "Sort: Highest rating",
    sortVotes: "Sort: Most votes",
    sortAZ: "Sort: Name A–Z",
    sortZA: "Sort: Name Z–A",
    votes: "votes",
    backBtn: "← Back to games",
    globalLabel: "MS Store Global Average",
    marketsHeader: "Official MS Store ratings by country",
    commentsHint: "Average from written reviews (official score hidden by MS)",
    commentsLegend: "💬 — average calculated from written reviews in this country (official star rating is still hidden by Microsoft Store).",
    noMarkets: "No regional ratings collected for this title yet.",
    communityHeader: "Community ratings by country",
    noCommunity: "No community reviews yet. Be the first!",
    addReviewTitle: "Add your rating & review",
    countryLabel: "Your country",
    ratingLabel: "Rating (1–5)",
    authorPlaceholder: "Your nickname (optional)",
    commentPlaceholder: "Write a few words about the game...",
    submitBtn: "Submit review",
    sending: "Submitting...",
    loading: "Loading...",
    noResults: "No games found matching your search."
  },
  es: {
    title: "🌍 MS & Xbox Global Ratings",
    subtitle: "Calificaciones globales reales de Microsoft Store combinadas con reseñas por país.",
    installBtn: "🧩 Instalar extensión",
    searchPlaceholder: "Buscar juego o aplicación...",
    sortNewest: "Ordenar: Recientes",
    sortRating: "Ordenar: Mejor calificación",
    sortVotes: "Ordenar: Más votos",
    sortAZ: "Ordenar: Nombre A–Z",
    sortZA: "Ordenar: Nombre Z–A",
    votes: "votos",
    backBtn: "← Volver a la lista",
    globalLabel: "Promedio global de MS Store",
    marketsHeader: "Calificaciones oficiales por país",
    commentsHint: "Promedio de reseñas escritas (calificación oficial oculta)",
    commentsLegend: "💬 — promedio calculado solo a partir de reseñas escritas en este país (la calificación oficial sigue oculta por Microsoft Store).",
    noMarkets: "Aún no hay datos regionales para este título.",
    communityHeader: "Reseñas de la comunidad por país",
    noCommunity: "Aún no hay reseñas. ¡Sé el primero!",
    addReviewTitle: "Añade tu calificación y opinión",
    countryLabel: "Tu país",
    ratingLabel: "Calificación (1–5)",
    authorPlaceholder: "Tu apodo (opcional)",
    commentPlaceholder: "Escribe unas palabras sobre el juego...",
    submitBtn: "Enviar opinión",
    sending: "Enviando...",
    loading: "Cargando...",
    noResults: "No se encontraron juegos."
  },
  zh: {
    title: "🌍 MS & Xbox Global Ratings",
    subtitle: "来自 Microsoft Store 的真实全球评分与各国玩家评价。",
    installBtn: "🧩 安装扩展程序",
    searchPlaceholder: "搜索游戏或应用...",
    sortNewest: "排序：最近更新",
    sortRating: "排序：最高评分",
    sortVotes: "排序：最多评价",
    sortAZ: "排序：名称 A–Z",
    sortZA: "排序：名称 Z–A",
    votes: "票",
    backBtn: "← 返回列表",
    globalLabel: "MS Store 全球平均分",
    marketsHeader: "各国家/地区官方评分",
    commentsHint: "文字评论平均分（官方星级暂未公开）",
    commentsLegend: "💬 — 仅根据该国家/地区的文字评论计算的平均分（Microsoft Store 尚未公开官方星级）。",
    noMarkets: "暂无分地区数据。",
    communityHeader: "玩家社区分地区评价",
    noCommunity: "暂无社区评价，快来抢沙发！",
    addReviewTitle: "添加您的评分和评论",
    countryLabel: "国家/地区",
    ratingLabel: "评分 (1–5)",
    authorPlaceholder: "昵称（可选）",
    commentPlaceholder: "写下您对游戏的看法...",
    submitBtn: "提交评价",
    sending: "提交中...",
    loading: "加载中...",
    noResults: "未找到匹配的游戏。"
  },
  ru: {
    title: "🌍 MS & Xbox Global Ratings",
    subtitle: "Реальные глобальные оценки Microsoft Store и отзывы игроков по странам.",
    installBtn: "🧩 Установить расширение",
    searchPlaceholder: "Поиск игры или приложения...",
    sortNewest: "Сортировка: Недавние",
    sortRating: "Сортировка: Высокий рейтинг",
    sortVotes: "Сортировка: Больше голосов",
    sortAZ: "Сортировка: Название А–Я",
    sortZA: "Сортировка: Название Я–А",
    votes: "голосов",
    backBtn: "← Назад к списку",
    globalLabel: "Глобальный рейтинг MS Store",
    marketsHeader: "Официальные оценки MS Store по странам",
    commentsHint: "Среднее по текстовым отзывам (официальный рейтинг скрыт)",
    commentsLegend: "💬 — среднее значение по текстовым отзывам в этой стране (официальный рейтинг ещё скрыт в Microsoft Store).",
    noMarkets: "Данных по странам пока нет.",
    communityHeader: "Отзывы сообщества по странам",
    noCommunity: "Отзывов пока нет. Будьте первым!",
    addReviewTitle: "Добавить оценку и отзыв",
    countryLabel: "Ваша страна",
    ratingLabel: "Оценка (1–5)",
    authorPlaceholder: "Ваш ник (необязательно)",
    commentPlaceholder: "Напишите пару слов об игре...",
    submitBtn: "Отправить",
    sending: "Отправка...",
    loading: "Загрузка...",
    noResults: "Игры не найдены."
  }
};

let currentLang = localStorage.getItem("ms_lang") || "en";
let allProducts = [];
let mergedProducts = [];
let searchQuery = "";
let sortBy = "newest";

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

async function sbFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function formatVotes(n) {
  if (!n && n !== 0) return "0";
  return Number(n).toLocaleString("en-US").replace(/,/g, " ");
}

function formatMarketBadge(code, info) {
  const scoreTxt = (info && info.score !== null && info.score !== undefined) ? `${Number(info.score).toFixed(1)}★` : "—★";
  const votesTxt = (info && info.votes) ? formatVotes(info.votes) : "0";
  const commentTag = (info && info.isCommentsOnly) ? " 💬" : "";
  return `${code}${commentTag}: ${scoreTxt} (${votesTxt})`;
}

// Scalanie duplikatow o identycznym tytule (gdy edition_tag jest puste)
function mergeDuplicateProducts(rawList) {
  const groups = new Map();

  rawList.forEach(item => {
    const cleanTitle = (item.title || "").trim().toLowerCase();
    const tag = (item.edition_tag || "").trim().toLowerCase();
    // Jesli produkt ma wypelniony edition_tag (np. DELUXE, BUNDLE), zachowujemy go osobno
    const groupKey = tag ? `${cleanTitle}::${tag}` : cleanTitle;

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        ...item,
        merged_ids: [item.id],
        markets_data: { ...(item.markets_data || {}) }
      });
    } else {
      const existing = groups.get(groupKey);
      existing.merged_ids.push(item.id);

      // Wybierz jako glowny rekord ten z wieksza liczba glosow
      if ((item.ms_total_votes || 0) > (existing.ms_total_votes || 0)) {
        existing.id = item.id;
        existing.ms_global_score = item.ms_global_score;
        existing.ms_total_votes = item.ms_total_votes;
        existing.platform = item.platform || existing.platform;
      }

      if (item.updated_at && (!existing.updated_at || new Date(item.updated_at) > new Date(existing.updated_at))) {
        existing.updated_at = item.updated_at;
      }

      // Scalanie danych regionalnych (priorytet maja oficjalne gwiazdki nad komentarzami)
      const incomingMarkets = item.markets_data || {};
      Object.entries(incomingMarkets).forEach(([code, info]) => {
        if (!info || !info.votes) return;
        const prev = existing.markets_data[code];
        if (!prev) {
          existing.markets_data[code] = { ...info };
        } else if (prev.isCommentsOnly && !info.isCommentsOnly) {
          existing.markets_data[code] = { ...info };
        } else if (!prev.isCommentsOnly && info.isCommentsOnly) {
          // Zachowaj oficjalne gwiazdki
        } else if ((info.votes || 0) > (prev.votes || 0)) {
          existing.markets_data[code] = { ...info };
        }
      });
    }
  });

  return Array.from(groups.values());
}
function tagAlternateEditions(rawList) {
  const seenTitles = new Map();
  const sortedByVotes = [...rawList].sort((a, b) => (b.ms_total_votes || 0) - (a.ms_total_votes || 0));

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
  document.body.style.cssText = "margin:0; font-family:Segoe UI, system-ui, sans-serif; background:#111418; color:#f3f4f6;";
  document.body.innerHTML = `
    <header style="background:linear-gradient(135deg, #0b3b0b 0%, #107c10 100%); padding:28px 20px 32px; border-bottom:1px solid #1f2937; position:relative;">
      <div style="max-width:1100px; margin:0 auto; position:relative;">
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-bottom:12px;">
          <a href="${EXT_STORE_URL}" target="_blank" style="background:#072907; color:#facc15; border:1px solid #facc15; padding:6px 12px; border-radius:8px; text-decoration:none; font-size:13px; font-weight:600;">
            ${t("installBtn")}
          </a>
          <select id="lang-select" style="background:#072907; color:#fff; border:1px solid #4ade80; padding:6px 10px; border-radius:8px; font-size:13px; cursor:pointer;">
            <option value="pl" ${currentLang === "pl" ? "selected" : ""}>PL Polski</option>
            <option value="en" ${currentLang === "en" ? "selected" : ""}>EN English</option>
            <option value="es" ${currentLang === "es" ? "selected" : ""}>ES Español</option>
            <option value="zh" ${currentLang === "zh" ? "selected" : ""}>ZH 中文</option>
            <option value="ru" ${currentLang === "ru" ? "selected" : ""}>RU Русский</option>
          </select>
        </div>
        <div style="text-align:center;">
          <h1 style="margin:0 0 8px; font-size:28px; color:#fff;">${t("title")}</h1>
          <p style="margin:0 auto 20px; max-width:650px; color:#d1fae5; font-size:14px;">${t("subtitle")}</p>
          <div id="controls-bar" style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; max-width:720px; margin:0 auto;">
            <input id="search-input" type="text" value="${searchQuery}" placeholder="${t("searchPlaceholder")}"
              style="flex:1 1 320px; padding:11px 16px; border-radius:10px; border:1px solid #374151; background:#111827; color:#fff; font-size:14px; outline:none;" />
            <select id="sort-select" style="padding:11px 14px; border-radius:10px; border:1px solid #374151; background:#111827; color:#fff; font-size:14px; cursor:pointer;">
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

  document.getElementById("lang-select").onchange = (e) => {
    currentLang = e.target.value;
    localStorage.setItem("ms_lang", currentLang);
    route();
  };

  document.getElementById("search-input").oninput = (e) => {
    searchQuery = e.target.value;
    renderGrid();
  };

  document.getElementById("sort-select").onchange = (e) => {
    sortBy = e.target.value;
    renderGrid();
  };
}

function renderGrid() {
  const main = document.getElementById("app-main");
  const controls = document.getElementById("controls-bar");
  if (controls) controls.style.display = "flex";

  let filtered = mergedProducts.filter(p =>
    (p.title || "").toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  filtered.sort((a, b) => {
    if (sortBy === "rating") return (b.ms_global_score || 0) - (a.ms_global_score || 0);
    if (sortBy === "votes") return (b.ms_total_votes || 0) - (a.ms_total_votes || 0);
    if (sortBy === "az") return (a.title || "").localeCompare(b.title || "");
    if (sortBy === "za") return (b.title || "").localeCompare(a.title || "");
    return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
  });

  if (filtered.length === 0) {
    main.innerHTML = `<p style="color:#9ca3af; text-align:center; padding:40px 0;">${t("noResults")}</p>`;
    return;
  }

  main.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(310px, 1fr)); gap:16px;">
      ${filtered.map(p => {
        const score = Number(p.ms_global_score || 0).toFixed(1);
        const votes = formatVotes(p.ms_total_votes || 0);
        const plat = (p.platform || "xbox").toUpperCase();
        const tagBadge = p.edition_tag
          ? ` • <span style="background:#064e3b; color:#6ee7b7; border:1px solid #10b981; padding:1px 6px; border-radius:5px; font-size:11px; font-weight:700;">${p.edition_tag}</span>`
          : "";
        return `
          <div class="game-card" data-id="${p.id}"
            style="background:#181c22; border:1px solid #2a303c; border-radius:12px; padding:18px; cursor:pointer; transition:border-color 0.15s, transform 0.15s;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
              <h3 style="margin:0; font-size:16px; color:#f9fafb; line-height:1.35;">${p.title}</h3>
              <span style="background:#107c10; color:#fff; font-weight:700; font-size:13px; padding:4px 9px; border-radius:7px; white-space:nowrap;">
                ${score} ★
              </span>
            </div>
            <div style="margin-top:10px; font-size:13px; color:#9ca3af;">
              ${votes} ${t("votes")} • ${plat}${tagBadge}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;

  const tooltip = document.getElementById("hover-tooltip");

  document.querySelectorAll(".game-card").forEach(card => {
    const pid = card.getAttribute("data-id");
    const prod = mergedProducts.find(x => x.id === pid);

    card.onclick = () => {
      tooltip.style.display = "none";
      history.pushState(null, "", `?id=${pid}`);
      openProduct(pid);
    };

    card.onmouseenter = () => {
      card.style.borderColor = "#4ade80";
      const mData = (prod && prod.markets_data) ? prod.markets_data : {};
      const entries = Object.entries(mData);
      if (entries.length > 0) {
        tooltip.innerHTML = `
          <div style="font-weight:700; color:#4ade80; margin-bottom:5px;">🌍 ${t("marketsHeader")}:</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${entries.map(([code, info]) => `<span style="background:#111827; border:1px solid #374151; padding:2px 6px; border-radius:5px;">${formatMarketBadge(code, info)}</span>`).join("")}
          </div>
        `;
        tooltip.style.display = "block";
      }
    };

    card.onmousemove = (e) => {
      if (tooltip.style.display === "block") {
        tooltip.style.left = Math.min(window.innerWidth - 300, e.clientX + 14) + "px";
        tooltip.style.top = Math.min(window.innerHeight - 120, e.clientY + 14) + "px";
      }
    };

    card.onmouseleave = () => {
      card.style.borderColor = "#2a303c";
      tooltip.style.display = "none";
    };
  });
}

async function openProduct(productId) {
  const main = document.getElementById("app-main");
  const controls = document.getElementById("controls-bar");
  if (controls) controls.style.display = "none";
  main.innerHTML = `<p style="color:#9ca3af;">${t("loading")}</p>`;

  try {
    let prod = mergedProducts.find(p => p.id === productId || (p.merged_ids && p.merged_ids.includes(productId)));
    if (!prod) {
      const rows = await sbFetch(`products?id=eq.${productId}&select=*`);
      prod = rows && rows[0];
    }
    if (!prod) {
      renderGrid();
      return;
    }

    const idsToQuery = (prod.merged_ids && prod.merged_ids.length > 0) ? prod.merged_ids : [prod.id];
    let reviews = [];
    try {
      const idFilter = idsToQuery.map(id => `"${id}"`).join(",");
      reviews = await sbFetch(`reviews?product_id=in.(${idFilter})&select=*&order=created_at.desc`) || [];
    } catch (e) {
      reviews = [];
    }

    const mData = prod.markets_data || {};
    const marketEntries = Object.entries(mData);
    const hasCommentsOnly = marketEntries.some(([, info]) => info && info.isCommentsOnly);

    const byCountry = {};
    reviews.forEach(r => {
      const c = r.country_code || "UN";
      if (!byCountry[c]) byCountry[c] = { sum: 0, count: 0 };
      byCountry[c].sum += Number(r.rating || 0);
      byCountry[c].count += 1;
    });

    const tagBadge = prod.edition_tag
      ? ` • <span style="background:#064e3b; color:#6ee7b7; border:1px solid #10b981; padding:2px 8px; border-radius:6px; font-size:12px; font-weight:700;">${prod.edition_tag}</span>`
      : "";

    main.innerHTML = `
      <button id="back-btn" style="background:#1f2937; color:#f3f4f6; border:1px solid #374151; padding:8px 14px; border-radius:8px; cursor:pointer; font-size:13px; margin-bottom:18px;">
        ${t("backBtn")}
      </button>

      <div style="background:#181c22; border:1px solid #2a303c; border-radius:14px; padding:24px; margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <h2 style="margin:0 0 6px; font-size:24px; color:#fff;">${prod.title}</h2>
            <div style="color:#9ca3af; font-size:13px;">ID: ${prod.id} • ${(prod.platform || "xbox").toUpperCase()}${tagBadge}</div>
          </div>
          <div style="background:#107c10; padding:10px 16px; border-radius:10px; text-align:right;">
            <div style="font-size:22px; font-weight:800; color:#fff;">${Number(prod.ms_global_score || 0).toFixed(1)} / 5 ★</div>
            <div style="font-size:12px; color:#d1fae5;">${t("globalLabel")} (${formatVotes(prod.ms_total_votes || 0)} ${t("votes")})</div>
          </div>
        </div>

        <h3 style="margin:24px 0 12px; font-size:16px; color:#e5e7eb;">${t("marketsHeader")}</h3>
        ${marketEntries.length > 0 ? `
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            ${marketEntries.map(([code, info]) => {
              const titleAttr = (info && info.isCommentsOnly) ? ` title="${t("commentsHint")}"` : "";
              return `
                <div${titleAttr} style="background:#111827; border:1px solid #374151; padding:8px 12px; border-radius:8px; font-size:13px; font-weight:600; color:#f3f4f6;">
                  ${formatMarketBadge(code, info)}
                </div>
              `;
            }).join("")}
          </div>
          ${hasCommentsOnly ? `<div style="margin-top:10px; font-size:12px; color:#9ca3af;">${t("commentsLegend")}</div>` : ""}
        ` : `<p style="color:#9ca3af; font-size:13px;">${t("noMarkets")}</p>`}

        <h3 style="margin:24px 0 12px; font-size:16px; color:#e5e7eb;">${t("communityHeader")}</h3>
        ${Object.keys(byCountry).length > 0 ? `
          <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
            ${Object.entries(byCountry).map(([code, st]) => `
              <div style="background:#0f291e; border:1px solid #10b981; padding:8px 12px; border-radius:8px; font-size:13px; font-weight:600; color:#a7f3d0;">
                ${code}: ${(st.sum / st.count).toFixed(1)}★ (${st.count})
              </div>
            `).join("")}
          </div>
        ` : `<p style="color:#9ca3af; font-size:13px;">${t("noCommunity")}</p>`}

        <div style="margin-top:16px; display:flex; flex-direction:column; gap:10px;">
          ${reviews.map(r => `
            <div style="background:#111418; border:1px solid #262b36; border-radius:8px; padding:12px;">
              <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
                <strong style="color:#f9fafb;">${r.author_name || "Player"} (${r.country_code})</strong>
                <span style="color:#facc15; font-weight:700;">${"★".repeat(r.rating)}</span>
              </div>
              ${r.comment ? `<p style="margin:0; font-size:13px; color:#d1d5db;">${r.comment}</p>` : ""}
            </div>
          `).join("")}
        </div>
      </div>

      <div style="background:#181c22; border:1px solid #2a303c; border-radius:14px; padding:22px;">
        <h3 style="margin:0 0 14px; font-size:17px; color:#fff;">${t("addReviewTitle")}</h3>
        <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
          <select id="rev-country" style="padding:9px 12px; border-radius:8px; background:#111418; color:#fff; border:1px solid #374151;">
            <option value="PL">PL — Polska / Poland</option>
            <option value="US">US — USA</option>
            <option value="GB">GB — UK</option>
            <option value="DE">DE — Deutschland</option>
            <option value="ES">ES — España</option>
            <option value="FR">FR — France</option>
            <option value="AU">AU — Australia</option>
            <option value="OTHER">OTHER</option>
          </select>
          <select id="rev-rating" style="padding:9px 12px; border-radius:8px; background:#111418; color:#fff; border:1px solid #374151;">
            <option value="5">5 ★</option>
            <option value="4">4 ★</option>
            <option value="3">3 ★</option>
            <option value="2">2 ★</option>
            <option value="1">1 ★</option>
          </select>
          <input id="rev-author" type="text" placeholder="${t("authorPlaceholder")}"
            style="flex:1 1 200px; padding:9px 12px; border-radius:8px; background:#111418; color:#fff; border:1px solid #374151;" />
        </div>
        <textarea id="rev-comment" rows="3" placeholder="${t("commentPlaceholder")}"
          style="width:100%; box-sizing:border-box; padding:10px 12px; border-radius:8px; background:#111418; color:#fff; border:1px solid #374151; margin-bottom:10px; font-family:inherit;"></textarea>
        <button id="rev-submit" style="background:#107c10; color:#fff; border:none; padding:10px 18px; border-radius:8px; font-weight:700; cursor:pointer;">
          ${t("submitBtn")}
        </button>
      </div>
    `;

    document.getElementById("back-btn").onclick = () => {
      history.pushState(null, "", window.location.pathname);
      renderGrid();
    };

    document.getElementById("rev-submit").onclick = async () => {
      const btn = document.getElementById("rev-submit");
      btn.disabled = true;
      btn.textContent = t("sending");
      try {
        await sbFetch("reviews", {
          method: "POST",
          body: JSON.stringify({
            product_id: prod.id,
            country_code: document.getElementById("rev-country").value,
            rating: parseInt(document.getElementById("rev-rating").value, 10),
            author_name: document.getElementById("rev-author").value.trim() || "Player",
            comment: document.getElementById("rev-comment").value.trim()
          })
        });
        openProduct(prod.id);
      } catch (err) {
        alert(err.message);
        btn.disabled = false;
        btn.textContent = t("submitBtn");
      }
    };
  } catch (err) {
    main.innerHTML = `<p style="color:#f87171;">Error: ${err.message}</p>`;
  }
}

async function route() {
  renderShell();
  try {
    allProducts = await sbFetch("products?select=*&order=updated_at.desc") || [];
    mergedProducts = tagAlternateEditions(allProducts);
  } catch (err) {
    document.getElementById("app-main").innerHTML = `<p style="color:#f87171;">Supabase error: ${err.message}</p>`;
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const pid = params.get("id");
  if (pid) {
    openProduct(pid);
  } else {
    renderGrid();
  }
}

window.addEventListener("popstate", route);
route();
