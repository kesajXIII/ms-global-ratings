const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";

const I18N = {
  en: {
    searchPlaceholder: "Search game or app...",
    loading: "Loading...",
    noResults: "No games found in database yet.",
    globalRating: "Global MS Store Rating",
    votes: "votes",
    regionalTitle: "Official MS Store Ratings by Country",
    noRegional: "No regional data yet. Visit a game page with the extension active to collect country stats.",
    communityTitle: "Community Reviews by Country",
    addReview: "Add Your Review",
    yourCountry: "Country code (e.g. PL, US, DE)",
    yourRating: "Your rating (1-5)",
    yourComment: "Your comment (optional)",
    submitBtn: "Submit Review",
    backBtn: "← Back to all games",
    keyMissing: "⚠️ Paste your Supabase anon key in line 2 of app.js!"
  },
  pl: {
    searchPlaceholder: "Szukaj gry lub aplikacji...",
    loading: "Ładowanie...",
    noResults: "Brak gier w bazie.",
    globalRating: "Globalna ocena MS Store",
    votes: "głosów",
    regionalTitle: "Oficjalne oceny MS Store według kraju",
    noRegional: "Brak danych regionalnych. Odwiedź kartę gry z włączoną wtyczką, aby zebrać dane z kraju.",
    communityTitle: "Oceny społeczności według kraju",
    addReview: "Dodaj swoją ocenę",
    yourCountry: "Kod kraju (np. PL, US, DE)",
    yourRating: "Twoja ocena (1-5)",
    yourComment: "Twój komentarz (opcjonalnie)",
    submitBtn: "Wyślij ocenę",
    backBtn: "← Powrót do listy gier",
    keyMissing: "⚠️ Wklej swój klucz Supabase anon w 2. linijce pliku app.js!"
  },
  de: {
    searchPlaceholder: "Spiel oder App suchen...",
    loading: "Laden...",
    noResults: "Noch keine Spiele in der Datenbank.",
    globalRating: "Globale MS Store Bewertung",
    votes: "Bewertungen",
    regionalTitle: "Offizielle MS Store Bewertungen nach Land",
    noRegional: "Noch keine regionalen Daten vorhanden.",
    communityTitle: "Community-Bewertungen nach Land",
    addReview: "Bewertung hinzufügen",
    yourCountry: "Ländercode (z.B. DE, US, PL)",
    yourRating: "Deine Bewertung (1-5)",
    yourComment: "Kommentar (optional)",
    submitBtn: "Bewertung senden",
    backBtn: "← Zurück zur Übersicht",
    keyMissing: "⚠️ Bitte Supabase anon key in Zeile 2 von app.js einfügen!"
  },
  es: {
    searchPlaceholder: "Buscar juego o aplicación...",
    loading: "Cargando...",
    noResults: "Aún no hay juegos en la base de datos.",
    globalRating: "Calificación global de MS Store",
    votes: "votos",
    regionalTitle: "Calificaciones oficiales de MS Store por país",
    noRegional: "Aún no hay datos regionales.",
    communityTitle: "Reseñas de la comunidad por país",
    addReview: "Añadir tu reseña",
    yourCountry: "Código de país (ej. ES, US, PL)",
    yourRating: "Tu calificación (1-5)",
    yourComment: "Tu comentario (opcional)",
    submitBtn: "Enviar reseña",
    backBtn: "← Volver a todos los juegos",
    keyMissing: "⚠️ ¡Pega tu clave anon de Supabase en la línea 2 de app.js!"
  }
};

let currentLang = "en";
let allProducts = [];

function getContainer() {
  return (
    document.getElementById("app") ||
    document.getElementById("games-container") ||
    document.getElementById("content") ||
    document.querySelector("main") ||
    document.body
  );
}

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderList(products) {
  const container = getContainer();
  if (!products || products.length === 0) {
    container.innerHTML = `<p style="color:#9ca3af; text-align:center; padding:40px;">${t("noResults")}</p>`;
    return;
  }

  const cardsHtml = products.map(p => {
    const score = p.ms_global_score != null ? Number(p.ms_global_score).toFixed(1) : "0.0";
    const votes = p.ms_total_votes || 0;
    const markets = p.markets_data && typeof p.markets_data === "object" ? Object.keys(p.markets_data) : [];
    const badges = markets.map(code => {
      const m = p.markets_data[code];
      const mScore = (m && m.score != null) ? `${Number(m.score).toFixed(1)}★` : "—★";
      const mVotes = (m && m.votes != null) ? m.votes : 0;
      return `<span style="background:#1f2937; border:1px solid #374151; padding:2px 7px; border-radius:6px; font-size:12px; color:#d1fae5;">${escapeHtml(code)}: ${mScore} (${mVotes})</span>`;
    }).join(" ");

    return `
      <div onclick="openProduct('${escapeHtml(p.id)}')" style="background:#161b22; border:1px solid #30363d; border-radius:12px; padding:18px; cursor:pointer; transition:transform 0.15s;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <h3 style="margin:0; font-size:18px; color:#f3f4f6;">${escapeHtml(p.title)}</h3>
          <span style="background:#107C10; color:white; font-weight:bold; padding:4px 10px; border-radius:8px; white-space:nowrap;">${score} ★</span>
        </div>
        <div style="color:#9ca3af; font-size:13px; margin-top:6px;">${votes.toLocaleString()} ${t("votes")} • ${escapeHtml((p.platform || "xbox").toUpperCase())}</div>
        ${badges ? `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:12px;">${badges}</div>` : ""}
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div style="max-width:1000px; margin:24px auto; padding:0 16px; display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:16px;">
      ${cardsHtml}
    </div>
  `;
}

async function openProduct(productId) {
  const container = getContainer();
  container.innerHTML = `<p style="color:#9ca3af; text-align:center; padding:40px;">${t("loading")}</p>`;

  const product = allProducts.find(p => p.id === productId);
  let reviews = [];
  try {
    const revRes = await fetch(`${SUPABASE_URL}/rest/v1/reviews?product_id=eq.${productId}&order=created_at.desc`, {
      headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` }
    });
    if (revRes.ok) reviews = await revRes.json();
  } catch (e) {}

  if (!product) {
    renderList(allProducts);
    return;
  }

  const markets = product.markets_data && typeof product.markets_data === "object" ? product.markets_data : {};
  const marketKeys = Object.keys(markets);

  const regionalHtml = marketKeys.length > 0
    ? `<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:12px; margin-top:12px;">
        ${marketKeys.map(code => {
          const m = markets[code];
          const mScore = (m && m.score != null) ? `${Number(m.score).toFixed(1)} ★` : "— ★";
          const mVotes = (m && m.votes != null) ? m.votes.toLocaleString() : "0";
          return `
            <div style="background:#1f2937; border:1px solid #374151; border-radius:10px; padding:12px; text-align:center;">
              <div style="font-weight:bold; color:#9ca3af; font-size:13px;">${escapeHtml(code)}</div>
              <div style="font-size:20px; font-weight:bold; color:#facc15; margin:4px 0;">${mScore}</div>
              <div style="font-size:12px; color:#d1d5db;">${mVotes} ${t("votes")}</div>
            </div>
          `;
        }).join("")}
      </div>`
    : `<p style="color:#9ca3af; font-size:14px;">${t("noRegional")}</p>`;

  const reviewsHtml = reviews.length > 0
    ? reviews.map(r => `
        <div style="background:#1f2937; border:1px solid #374151; border-radius:8px; padding:12px; margin-top:10px;">
          <div style="display:flex; justify-content:space-between; font-size:13px; color:#9ca3af;">
            <strong>${escapeHtml(r.country_code || "WORLD")}</strong>
            <span style="color:#facc15; font-weight:bold;">${r.rating} / 5 ★</span>
          </div>
          ${r.comment ? `<p style="margin:6px 0 0; color:#e5e7eb; font-size:14px;">${escapeHtml(r.comment)}</p>` : ""}
        </div>
      `).join("")
    : `<p style="color:#9ca3af; font-size:14px;">No community reviews yet.</p>`;

  container.innerHTML = `
    <div style="max-width:800px; margin:24px auto; padding:0 16px; color:#f3f4f6;">
      <button onclick="backToList()" style="background:#374151; color:white; border:none; padding:8px 14px; border-radius:8px; cursor:pointer; margin-bottom:16px;">${t("backBtn")}</button>
      <div style="background:#161b22; border:1px solid #30363d; border-radius:12px; padding:24px;">
        <h2 style="margin:0 0 8px;">${escapeHtml(product.title)}</h2>
        <div style="font-size:18px; color:#4ade80; font-weight:bold;">${t("globalRating")}: ${Number(product.ms_global_score || 0).toFixed(1)} / 5 ★ (${(product.ms_total_votes || 0).toLocaleString()} ${t("votes")})</div>

        <h3 style="margin:24px 0 8px; border-top:1px solid #30363d; padding-top:16px;">${t("regionalTitle")}</h3>
        ${regionalHtml}

        <h3 style="margin:24px 0 8px; border-top:1px solid #30363d; padding-top:16px;">${t("communityTitle")}</h3>
        ${reviewsHtml}

        <form id="review-form" style="margin-top:20px; border-top:1px solid #30363d; padding-top:16px; display:flex; flex-direction:column; gap:10px;">
          <strong>${t("addReview")}</strong>
          <input id="rev-country" placeholder="${t("yourCountry")}" maxlength="5" required style="padding:10px; border-radius:8px; border:1px solid #374151; background:#0d1117; color:white;">
          <input id="rev-rating" type="number" min="1" max="5" placeholder="${t("yourRating")}" required style="padding:10px; border-radius:8px; border:1px solid #374151; background:#0d1117; color:white;">
          <textarea id="rev-comment" placeholder="${t("yourComment")}" rows="3" style="padding:10px; border-radius:8px; border:1px solid #374151; background:#0d1117; color:white;"></textarea>
          <button type="submit" style="background:#107C10; color:white; border:none; padding:10px 16px; border-radius:8px; font-weight:bold; cursor:pointer;">${t("submitBtn")}</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById("review-form").onsubmit = async (e) => {
    e.preventDefault();
    const country_code = document.getElementById("rev-country").value.trim().toUpperCase() || "PL";
    const rating = parseInt(document.getElementById("rev-rating").value, 10);
    const comment = document.getElementById("rev-comment").value.trim();

    await fetch(`${SUPABASE_URL}/rest/v1/reviews`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ product_id: productId, country_code, rating, comment })
    });
    openProduct(productId);
  };
}

function backToList() {
  const url = new URL(window.location.href);
  url.searchParams.delete("id");
  window.history.replaceState({}, "", url.toString());
  renderList(allProducts);
}

async function initApp() {
  const container = getContainer();

  if (!SUPABASE_KEY || SUPABASE_KEY.includes("TUTAJ_WKLEJ")) {
    container.innerHTML = `<p style="color:#facc15; text-align:center; padding:40px; font-weight:bold;">${t("keyMissing")}</p>`;
    return;
  }

  const langSelect = document.getElementById("lang-select") || document.querySelector("select");
  if (langSelect) {
    currentLang = langSelect.value || "en";
    langSelect.addEventListener("change", (e) => {
      currentLang = e.target.value;
      const searchInput = document.getElementById("search-input") || document.querySelector("input");
      if (searchInput) searchInput.placeholder = t("searchPlaceholder");
      const params = new URLSearchParams(window.location.search);
      if (params.get("id")) {
        openProduct(params.get("id"));
      } else {
        renderList(allProducts);
      }
    });
  }

  const searchInput = document.getElementById("search-input") || document.querySelector("input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = allProducts.filter(p => (p.title || "").toLowerCase().includes(q) || (p.id || "").toLowerCase().includes(q));
      renderList(filtered);
    });
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=updated_at.desc`, {
      headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    allProducts = await res.json();

    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("id");
    if (targetId) {
      openProduct(targetId.toUpperCase());
    } else {
      renderList(allProducts);
    }
  } catch (err) {
    container.innerHTML = `<p style="color:#f87171; text-align:center; padding:40px;">Error loading data from Supabase (${escapeHtml(err.message)}). Check if your Supabase project is active or verify your anon key.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", initApp);
