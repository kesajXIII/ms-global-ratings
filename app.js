const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";

const WEB_I18N = {
  en: {
    subtitle: "Real global ratings from Microsoft Store combined with community reviews by country.",
    search: "Search game or app...",
    votesCard: (n) => `${n} global<br>votes`,
    globalLabel: "Global MS Store Rating",
    commLabel: "Community Rating",
    noVotes: "No votes",
    msMarketsTitle: "Official MS Store ratings by country:",
    noMsMarkets: "Official country breakdown is being updated or hidden by MS for this title.",
    countryBreakdown: "Community ratings by country:",
    noCountryData: "No country votes yet — be the first to rate from your country!",
    addRating: "Add your rating (1–5 ★)",
    nickPlaceholder: "Your nickname",
    selectCountry: "🌍 Select country (required)*",
    commentPlaceholder: "Your short review (optional)...",
    submitBtn: "Submit rating",
    reviewsHeader: "Player reviews:",
    noReviews: "Be the first to review this title!",
    alertCountry: "Please select your country before submitting a rating!"
  },
  pl: {
    subtitle: "Prawdziwe globalne oceny z Microsoft Store połączone z opiniami społeczności według kraju.",
    search: "Szukaj gry lub aplikacji...",
    votesCard: (n) => `${n} głosów<br>ze świata`,
    globalLabel: "Globalna ocena MS Store",
    commLabel: "Ocena społeczności",
    noVotes: "Brak głosów",
    msMarketsTitle: "Oficjalne oceny MS Store według kraju:",
    noMsMarkets: "Rozbicie na kraje w MS Store jest w trakcie aktualizacji lub ukryte przez Microsoft.",
    countryBreakdown: "Oceny naszej społeczności według kraju:",
    noCountryData: "Brak głosów z poszczególnych krajów — zagłosuj jako pierwszy!",
    addRating: "Dodaj swoją ocenę (1–5 ★)",
    nickPlaceholder: "Twój nick (np. Marek)",
    selectCountry: "🌍 Wybierz kraj (wymagane)*",
    commentPlaceholder: "Twoja krótka opinia (opcjonalnie)...",
    submitBtn: "Opublikuj ocenę",
    reviewsHeader: "Opinie graczy:",
    noReviews: "Bądź pierwszą osobą, która oceni ten tytuł!",
    alertCountry: "Wybierz swój kraj z listy przed dodaniem oceny!"
  },
  es: {
    subtitle: "Calificaciones globales reales de Microsoft Store combinadas con opiniones por país.",
    search: "Buscar juego o aplicación...",
    votesCard: (n) => `${n} votos<br>globales`,
    globalLabel: "Calificación global MS Store",
    commLabel: "Calificación comunidad",
    noVotes: "Sin votos",
    msMarketsTitle: "Calificaciones oficiales de MS Store por país:",
    noMsMarkets: "El desglose oficial por país se está actualizando o está oculto por MS.",
    countryBreakdown: "Calificaciones de la comunidad por país:",
    noCountryData: "Aún no hay votos por país — ¡sé el primero en calificar!",
    addRating: "Añade tu calificación (1–5 ★)",
    nickPlaceholder: "Tu apodo",
    selectCountry: "🌍 Selecciona país (obligatorio)*",
    commentPlaceholder: "Tu breve opinión (opcional)...",
    submitBtn: "Publicar calificación",
    reviewsHeader: "Opiniones de jugadores:",
    noReviews: "¡Sé el primero en opinar sobre este título!",
    alertCountry: "¡Por favor selecciona tu país antes de publicar!"
  },
  zh: {
    subtitle: "来自 Microsoft Store 的真实全球评分以及按国家/地区划分的玩家评价。",
    search: "搜索游戏或应用...",
    votesCard: (n) => `${n} 个全球<br>评分`,
    globalLabel: "MS Store 全球评分",
    commLabel: "社区评分",
    noVotes: "暂无评分",
    msMarketsTitle: "MS Store 各国家/地区官方评分：",
    noMsMarkets: "官方国家/地区评分正在更新中或已被微软隐藏。",
    countryBreakdown: "按国家/地区划分的社区评分：",
    noCountryData: "暂无国家评分数据 — 成为第一个评分的玩家！",
    addRating: "添加您的评分 (1–5 ★)",
    nickPlaceholder: "您的昵称",
    selectCountry: "🌍 选择国家/地区 (必填)*",
    commentPlaceholder: "简短评价（可选）...",
    submitBtn: "提交评分",
    reviewsHeader: "玩家评价：",
    noReviews: "成为第一个评价此作品的人！",
    alertCountry: "提交评分前请先选择您的国家/地区！"
  },
  ru: {
    subtitle: "Реальные глобальные оценки из Microsoft Store и отзывы сообщества по странам.",
    search: "Поиск игры или приложения...",
    votesCard: (n) => `${n} оценок<br>в мире`,
    globalLabel: "Глобальная оценка MS Store",
    commLabel: "Оценка сообщества",
    noVotes: "Нет оценок",
    msMarketsTitle: "Официальные оценки MS Store по странам:",
    noMsMarkets: "Официальная разбивка по странам обновляется или скрыта Microsoft.",
    countryBreakdown: "Оценки сообщества по странам:",
    noCountryData: "Пока нет оценок по странам — станьте первым!",
    addRating: "Добавить свою оценку (1–5 ★)",
    nickPlaceholder: "Ваш ник",
    selectCountry: "🌍 Выберите страну (обязательно)*",
    commentPlaceholder: "Ваш краткий отзыв (необязательно)...",
    submitBtn: "Опубликовать оценку",
    reviewsHeader: "Отзывы игроков:",
    noReviews: "Станьте первым, кто оценит эту игру!",
    alertCountry: "Пожалуйста, выберите вашу страну перед отправкой оценки!"
  }
};

let currentLang = "en";
let allProducts = [];
let currentProductId = null;

function initLang() {
  const saved = localStorage.getItem("ms_web_lang");
  const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
  currentLang = saved || (WEB_I18N[nav] ? nav : "en");
  document.getElementById("langSelect").value = currentLang;
  applyTranslations();
}

function changeLang(lang) {
  currentLang = lang;
  localStorage.setItem("ms_web_lang", lang);
  applyTranslations();
  renderGrid(allProducts);
  if (currentProductId) openModal(currentProductId);
}

function applyTranslations() {
  const t = WEB_I18N[currentLang];
  document.getElementById("tSubtitle").textContent = t.subtitle;
  document.getElementById("searchInput").placeholder = t.search;
  document.getElementById("tGlobalLabel").textContent = t.globalLabel;
  document.getElementById("tCommLabel").textContent = t.commLabel;
  document.getElementById("tCountryBreakdown").textContent = t.countryBreakdown;
  document.getElementById("tAddRatingTitle").textContent = t.addRating;
  document.getElementById("revAuthor").placeholder = t.nickPlaceholder;
  document.getElementById("revCountry").options.item(0).text = t.selectCountry;
  document.getElementById("revComment").placeholder = t.commentPlaceholder;
  document.getElementById("tSubmitBtn").textContent = t.submitBtn;
  document.getElementById("tReviewsHeader").textContent = t.reviewsHeader;
}

async function loadProducts() {
  const url = SUPABASE_URL + "/rest/v1/products?select=*&order=updated_at.desc";
  const res = await fetch(url, {
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
  });
  allProducts = await res.json();
  renderGrid(allProducts);

  const urlId = new URLSearchParams(window.location.search).get("id");
  if (urlId) openModal(urlId.toUpperCase());
}

function renderGrid(list) {
  const t = WEB_I18N[currentLang];
  const grid = document.getElementById("productsGrid");
  if (!list || list.length === 0) {
    grid.innerHTML = "<p>No products yet.</p>";
    return;
  }
  grid.innerHTML = list.map(p => `
    <div class="card" onclick="openModal('${p.id}')">
      <div>
        <span class="badge ${p.platform === 'xbox' ? 'xbox' : ''}">${p.platform || 'MS STORE'}</span>
        <h3>${p.title}</h3>
      </div>
      <div class="score-row">
        <div class="big-score">${p.ms_global_score || '0.0'} / 5 ★</div>
        <div class="votes">${t.votesCard(p.ms_total_votes || 0)}</div>
      </div>
    </div>
  `).join("");
}

function filterProducts() {
  const q = document.getElementById("searchInput").value.toLowerCase();
  const filtered = allProducts.filter(p => p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
  renderGrid(filtered);
}

async function openModal(id) {
  const p = allProducts.find(item => item.id === id);
  if (!p) return;
  currentProductId = id;
  const t = WEB_I18N[currentLang];

  document.getElementById("mPlatform").textContent = (p.platform || "MS STORE").toUpperCase();
  document.getElementById("mTitle").textContent = p.title;
  document.getElementById("mId").textContent = "ID: " + p.id;
  document.getElementById("mGlobalScore").textContent = `${p.ms_global_score || 0} / 5 ★ (${p.ms_total_votes || 0})`;

  let msBox = document.getElementById("mOfficialMarkets");
  if (!msBox) {
    msBox = document.createElement("div");
    msBox.id = "mOfficialMarkets";
    msBox.style.marginBottom = "18px";
    const target = document.getElementById("tCountryBreakdown");
    target.parentNode.insertBefore(msBox, target);
  }

  if (p.markets_data && Object.keys(p.markets_data).length > 0) {
    msBox.innerHTML = `
      <h4 style="margin-bottom:8px;">${t.msMarketsTitle}</h4>
      <div class="markets-grid">
        ${Object.entries(p.markets_data).map(([code, val]) => `
          <div class="market-pill">
            <div style="font-weight:bold; color:#facc15;">${code}</div>
            <div style="font-size:16px; font-weight:bold;">${Number(val.score).toFixed(1)} ★</div>
            <div style="font-size:11px; color:var(--muted);">${val.votes}</div>
          </div>
        `).join("")}
      </div>
    `;
  } else {
    msBox.innerHTML = `
      <h4 style="margin-bottom:6px;">${t.msMarketsTitle}</h4>
      <p style="color:var(--muted); font-size:13px;">${t.noMsMarkets}</p>
    `;
  }

  document.getElementById("modalBg").style.display = "block";
  loadReviews(id);
}

function closeModal() {
  document.getElementById("modalBg").style.display = "none";
  currentProductId = null;
}

async function loadReviews(productId) {
  const t = WEB_I18N[currentLang];
  const url = SUPABASE_URL + "/rest/v1/community_reviews?product_id=eq." + productId + "&select=*&order=created_at.desc";
  const res = await fetch(url, {
    headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
  });
  const reviews = await res.json();
  const listDiv = document.getElementById("mReviewsList");
  const commScoreDiv = document.getElementById("mCommScore");
  const mDiv = document.getElementById("mMarkets");

  if (!reviews || reviews.length === 0) {
    commScoreDiv.textContent = t.noVotes;
    mDiv.innerHTML = `<p style='color:var(--muted); font-size:13px; grid-column: 1/-1;'>${t.noCountryData}</p>`;
    listDiv.innerHTML = `<p style='color:var(--muted); font-size:13px; margin-top:8px;'>${t.noReviews}</p>`;
    return;
  }

  const avg = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  commScoreDiv.textContent = `${avg} / 5 ★ (${reviews.length})`;

  const byCountry = {};
  for (const r of reviews) {
    const c = r.country || "OTHER";
    if (!byCountry[c]) byCountry[c] = { sum: 0, count: 0 };
    byCountry[c].sum += r.rating;
    byCountry[c].count += 1;
  }

  mDiv.innerHTML = Object.entries(byCountry).map(([code, data]) => `
    <div class="market-pill">
      <div style="font-weight:bold; color:#4ade80;">${code}</div>
      <div style="font-size:16px; font-weight:bold;">${(data.sum / data.count).toFixed(1)} ★</div>
      <div style="font-size:11px; color:var(--muted);">${data.count}</div>
    </div>
  `).join("");

  listDiv.innerHTML = reviews.map(r => `
    <div class="review-item">
      <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
        <strong>${r.author_name || 'Gamer'} <span style="background:#262b36; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:6px; color:#4ade80;">${r.country || '🌐'}</span></strong>
        <span style="color:#facc15; font-weight:bold;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
      </div>
      ${r.comment ? `<p style="font-size:14px; color:#d1d5db;">${r.comment}</p>` : ""}
    </div>
  `).join("");
}

async function submitReview() {
  if (!currentProductId) return;
  const t = WEB_I18N[currentLang];
  const country = document.getElementById("revCountry").value;

  if (!country) {
    alert(t.alertCountry);
    document.getElementById("revCountry").focus();
    return;
  }

  const author = document.getElementById("revAuthor").value.trim() || "Gamer";
  const rating = parseInt(document.getElementById("revRating").value);
  const comment = document.getElementById("revComment").value.trim();

  const url = SUPABASE_URL + "/rest/v1/community_reviews";
  await fetch(url, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": "Bearer " + SUPABASE_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ product_id: currentProductId, author_name: author, country, rating, comment })
  });

  document.getElementById("revComment").value = "";
  loadReviews(currentProductId);
}

initLang();
loadProducts();
