const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";

const TRANSLATIONS = {
  en: {
    subtitle: "Real global ratings from Microsoft Store combined with community reviews by country.",
    searchPlaceholder: "Search game or app...",
    loading: "Loading...",
    noGames: "No games found in database yet.",
    globalScore: "Global MS Rating",
    votes: "votes",
    officialMarkets: "Official MS Store ratings by country",
    communityMarkets: "Community ratings by country",
    noMarkets: "No country breakdown recorded yet.",
    addReviewTitle: "Add your rating & comment",
    countryLabel: "Country",
    ratingLabel: "Rating (1-5)",
    commentPlaceholder: "Write a short review (optional)...",
    submitBtn: "Submit Review",
    backBtn: "← Back to all games",
    reviewsHeader: "Community Reviews",
    noReviews: "No community reviews yet. Be the first!"
  },
  pl: {
    subtitle: "Prawdziwe globalne oceny z Microsoft Store połączone z opiniami społeczności według krajów.",
    searchPlaceholder: "Szukaj gry lub aplikacji...",
    loading: "Ładowanie...",
    noGames: "Brak gier w bazie danych.",
    globalScore: "Globalna ocena MS",
    votes: "głosów",
    officialMarkets: "Oficjalne oceny MS Store według kraju",
    communityMarkets: "Oceny naszej społeczności według kraju",
    noMarkets: "Brak zapisanych danych dla poszczególnych krajów.",
    addReviewTitle: "Dodaj swoją ocenę i komentarz",
    countryLabel: "Kraj",
    ratingLabel: "Ocena (1-5)",
    commentPlaceholder: "Napisz krótką opinię (opcjonalnie)...",
    submitBtn: "Wyślij opinię",
    backBtn: "← Wróć do listy gier",
    reviewsHeader: "Opinie społeczności",
    noReviews: "Brak opinii społeczności. Bądź pierwszy!"
  }
};

let currentLang = "en";
let allProducts = [];

function t(key) {
  return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || key;
}

function formatVotes(n) {
  if (!n && n !== 0) return "0";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

function getMainContainer() {
  return (
    document.getElementById("app") ||
    document.getElementById("games-grid") ||
    document.getElementById("content") ||
    document.querySelector("main") ||
    document.body
  );
}

async function supabaseFetch(path, options = {}) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + SUPABASE_KEY,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  const res = await fetch(SUPABASE_URL + "/rest/v1/" + path, { ...options, headers });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HTTP ${res.status}: ${errText}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : [];
}

function renderList(products) {
  const container = getMainContainer();
  if (!products || products.length === 0) {
    container.innerHTML = `<p style="color:#9ca3af; text-align:center; padding:40px;">${t("noGames")}</p>`;
    return;
  }

  const cardsHtml = products.map(p => {
    const markets = p.markets_data || {};
    const marketBadges = Object.entries(markets).map(([code, info]) => {
      const scoreStr = (info && info.score !== null && info.score !== undefined) ? `${info.score}★` : "—★";
      const votesStr = (info && info.votes) ? formatVotes(info.votes) : "0";
      return `<span style="background:#1f2937; border:1px solid #374151; padding:3px 8px; border-radius:6px; font-size:12px; color:#e5e7eb;">${code}: ${scoreStr} (${votesStr})</span>`;
    }).join(" ");

    return `
      <div onclick="openProduct('${p.id}')" style="background:#161b22; border:1px solid #30363d; border-radius:12px; padding:18px; cursor:pointer; transition:0.2s;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <h3 style="margin:0; font-size:18px; color:#f3f4f6;">${p.title || p.id}</h3>
          <span style="background:#107C10; color:white; padding:4px 10px; border-radius:8px; font-weight:bold; font-size:14px; white-space:nowrap;">
            ${p.ms_global_score || 0} / 5 ★
          </span>
        </div>
        <div style="color:#9ca3af; font-size:13px; margin-top:6px;">
          ${t("globalScore")} • ${formatVotes(p.ms_total_votes || 0)} ${t("votes")}
        </div>
        ${marketBadges ? `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:12px;">${marketBadges}</div>` : ""}
      </div>
    `;
  }).join("");

  container.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:16px; max-width:1100px; margin:24px auto; padding:0 16px;">${cardsHtml}</div>`;
}

async function openProduct(productId) {
  const container = getMainContainer();
  container.innerHTML = `<p style="color:#9ca3af; text-align:center; padding:40px;">${t("loading")}</p>`;

  try {
    const rows = await supabaseFetch(`products?id=eq.${productId}&select=*`);
    const p = rows[0];
    if (!p) {
      renderList(allProducts);
      return;
    }

    let reviews = [];
    try {
      reviews = await supabaseFetch(`reviews?product_id=eq.${productId}&select=*&order=created_at.desc`);
    } catch (e) {}

    const markets = p.markets_data || {};
    const officialHtml = Object.keys(markets).length
      ? Object.entries(markets).map(([code, info]) => {
          const scoreStr = (info && info.score !== null && info.score !== undefined) ? `${info.score} ★` : "— ★";
          const votesStr = (info && info.votes) ? `${info.votes.toLocaleString()} ${t("votes")}` : "";
          return `
            <div style="background:#1f2937; border:1px solid #374151; border-radius:8px; padding:10px 14px; min-width:110px;">
              <div style="font-weight:bold; color:#facc15; font-size:14px;">${code}</div>
              <div style="font-size:16px; font-weight:bold; color:white; margin-top:2px;">${scoreStr}</div>
              <div style="font-size:12px; color:#9ca3af;">${votesStr}</div>
            </div>
          `;
        }).join("")
      : `<span style="color:#9ca3af; font-size:13px;">${t("noMarkets")}</span>`;

    const reviewsHtml = reviews.length
      ? reviews.map(r => `
          <div style="background:#161b22; border:1px solid #30363d; border-radius:8px; padding:12px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; font-size:13px; color:#facc15; font-weight:bold;">
              <span>${r.country || "GLOBAL"} • ${r.rating} / 5 ★</span>
              <span style="color:#6b7280; font-weight:normal;">${new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            ${r.comment ? `<p style="margin:6px 0 0; color:#e5e7eb; font-size:14px;">${r.comment}</p>` : ""}
          </div>
        `).join("")
      : `<p style="color:#9ca3af; font-size:13px;">${t("noReviews")}</p>`;

    container.innerHTML = `
      <div style="max-width:850px; margin:24px auto; padding:0 16px; color:#f3f4f6;">
        <button onclick="backToList()" style="background:#1f2937; color:white; border:1px solid #374151; padding:8px 14px; border-radius:8px; cursor:pointer; margin-bottom:16px;">${t("backBtn")}</button>
        <div style="background:#161b22; border:1px solid #30363d; border-radius:12px; padding:24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <h2 style="margin:0; font-size:24px;">${p.title}</h2>
            <span style="background:#107C10; color:white; padding:6px 14px; border-radius:10px; font-weight:bold; font-size:18px;">
              ${p.ms_global_score || 0} / 5 ★ (${formatVotes(p.ms_total_votes || 0)})
            </span>
          </div>

          <h4 style="margin:22px 0 10px; color:#d1d5db;">${t("officialMarkets")}</h4>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">${officialHtml}</div>

          <hr style="border:0; border-top:1px solid #30363d; margin:24px 0;">

          <h4 style="margin:0 0 12px; color:#d1d5db;">${t("addReviewTitle")}</h4>
          <form onsubmit="submitReview(event, '${p.id}')" style="display:flex; flex-direction:column; gap:10px; margin-bottom:24px;">
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <select id="rev-country" style="background:#0d1117; color:white; border:1px solid #30363d; padding:8px; border-radius:6px;">
                <option value="PL">PL (Poland)</option>
                <option value="US">US (USA)</option>
                <option value="GB">GB (UK)</option>
                <option value="DE">DE (Germany)</option>
                <option value="ES">ES (Spain)</option>
                <option value="FR">FR (France)</option>
              </select>
              <select id="rev-rating" style="background:#0d1117; color:white; border:1px solid #30363d; padding:8px; border-radius:6px;">
                <option value="5">5 ★</option>
                <option value="4">4 ★</option>
                <option value="3">3 ★</option>
                <option value="2">2 ★</option>
                <option value="1">1 ★</option>
              </select>
            </div>
            <textarea id="rev-comment" rows="2" placeholder="${t("commentPlaceholder")}" style="background:#0d1117; color:white; border:1px solid #30363d; padding:10px; border-radius:6px; font-family:inherit;"></textarea>
            <button type="submit" style="align-self:flex-start; background:#107C10; color:white; border:none; padding:10px 18px; border-radius:8px; font-weight:bold; cursor:pointer;">${t("submitBtn")}</button>
          </form>

          <h4 style="margin:0 0 12px; color:#d1d5db;">${t("reviewsHeader")}</h4>
          ${reviewsHtml}
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<p style="color:#f87171; text-align:center; padding:40px;">Error: ${err.message}</p>`;
  }
}

async function submitReview(e, productId) {
  e.preventDefault();
  const country = document.getElementById("rev-country").value;
  const rating = parseInt(document.getElementById("rev-rating").value, 10);
  const comment = document.getElementById("rev-comment").value.trim();

  try {
    await supabaseFetch("reviews", {
      method: "POST",
      body: JSON.stringify({ product_id: productId, country, rating, comment })
    });
    openProduct(productId);
  } catch (err) {
    alert("Error saving review: " + err.message);
  }
}

function backToList() {
  window.history.replaceState({}, "", window.location.pathname);
  renderList(allProducts);
}

async function initApp() {
  const container = getMainContainer();
  if (SUPABASE_KEY.includes("TUTAJ_WKLEJ")) {
    container.innerHTML = `<p style="color:#facc15; text-align:center; padding:40px; font-weight:bold;">Wklej swój klucz anon (eyJ...) w 2. linijce pliku app.js!</p>`;
    return;
  }

  const searchInput = document.querySelector("input[type='text'], input[type='search'], #search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = allProducts.filter(p => (p.title || "").toLowerCase().includes(q) || (p.id || "").toLowerCase().includes(q));
      renderList(filtered);
    });
  }

  const langSelect = document.querySelector("select");
  if (langSelect) {
    langSelect.addEventListener("change", (e) => {
      const val = e.target.value.toLowerCase();
      currentLang = val.startsWith("pl") ? "pl" : "en";
      renderList(allProducts);
    });
  }

  try {
    allProducts = await supabaseFetch("products?select=*&order=updated_at.desc");
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    if (idParam) {
      openProduct(idParam.toUpperCase());
    } else {
      renderList(allProducts);
    }
  } catch (err) {
    container.innerHTML = `<p style="color:#f87171; text-align:center; padding:40px;">Błąd połączenia z bazą: ${err.message}</p>`;
  }
}

window.openProduct = openProduct;
window.submitReview = submitReview;
window.backToList = backToList;

document.addEventListener("DOMContentLoaded", initApp);
if (document.readyState === "complete" || document.readyState === "interactive") {
  initApp();
}
