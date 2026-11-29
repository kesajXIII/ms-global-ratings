const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";

const UI_STRINGS = {
  pl: {
    searchPlaceholder: "Szukaj gry lub aplikacji (np. Wiedźmin, GTA)...",
    allPlatforms: "Wszystkie platformy",
    globalRating: "Ocena globalna MS Store",
    votes: "głosów",
    marketTitle: "Oficjalne oceny MS Store według kraju",
    communityTitle: "Oceny naszej społeczności według kraju",
    addReviewTitle: "Dodaj swoją ocenę i opinię",
    countryLabel: "Twój kraj",
    ratingLabel: "Ocena (1-5)",
    commentPlaceholder: "Napisz krótką opinię...",
    submitBtn: "Wyślij opinię",
    backBtn: "← Wróć do listy",
    noReviews: "Brak opinii społeczności dla tego tytułu.",
    noMarkets: "Brak jeszcze zebranych danych dla poszczególnych krajów (otwórz grę w sklepie z wtyczką, aby dodać swój region)."
  },
  en: {
    searchPlaceholder: "Search games or apps (e.g. Witcher, GTA)...",
    allPlatforms: "All platforms",
    globalRating: "MS Store Global Rating",
    votes: "votes",
    marketTitle: "Official MS Store ratings by country",
    communityTitle: "Community ratings by country",
    addReviewTitle: "Add your rating & review",
    countryLabel: "Your country",
    ratingLabel: "Rating (1-5)",
    commentPlaceholder: "Write a short review...",
    submitBtn: "Submit review",
    backBtn: "← Back to list",
    noReviews: "No community reviews yet.",
    noMarkets: "No country breakdown data yet (open this title in the store with the extension to record your region)."
  }
};

let currentLang = "pl";
let allProducts = [];

function t(key) {
  return (UI_STRINGS[currentLang] && UI_STRINGS[currentLang][key]) || UI_STRINGS.en[key] || key;
}

function formatVotes(n) {
  if (!n && n !== 0) return "0";
  return Number(n).toLocaleString();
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
  if (!res.ok) throw new Error(await res.text());
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function loadProducts() {
  allProducts = await sbFetch("products?select=*&order=updated_at.desc&limit=100");
  renderList();
}

function renderList() {
  const app = document.getElementById("app");
  if (!app) return;

  const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const platform = document.getElementById("platformFilter")?.value || "all";

  const filtered = allProducts.filter(p => {
    const matchTitle = (p.title || "").toLowerCase().includes(query) || (p.id || "").toLowerCase().includes(query);
    const matchPlat = platform === "all" || p.platform === platform;
    return matchTitle && matchPlat;
  });

  app.innerHTML = `
    <div style="display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap;">
      <input id="searchInput" type="text" value="${query}" placeholder="${t("searchPlaceholder")}"
        style="flex:1; min-width:220px; padding:10px 14px; border-radius:8px; border:1px solid #334155; background:#1e293b; color:white;">
      <select id="platformFilter" style="padding:10px 14px; border-radius:8px; border:1px solid #334155; background:#1e293b; color:white;">
        <option value="all" ${platform === "all" ? "selected" : ""}>${t("allPlatforms")}</option>
        <option value="xbox" ${platform === "xbox" ? "selected" : ""}>Xbox</option>
        <option value="pc" ${platform === "pc" ? "selected" : ""}>PC</option>
      </select>
    </div>
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:16px;">
      ${filtered.map(p => {
        const mCount = Object.keys(p.markets_data || {}).length;
        return `
          <div onclick="openProduct('${p.id}')" style="background:#1e293b; border:1px solid #334155; border-radius:12px; padding:16px; cursor:pointer;">
            <div style="font-size:12px; color:#94a3b8; text-transform:uppercase; margin-bottom:4px;">${p.platform || "XBOX"} • ${p.id}</div>
            <div style="font-size:17px; font-weight:bold; color:#f8fafc; margin-bottom:10px;">${p.title}</div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="color:#4ade80; font-weight:bold; font-size:16px;">★ ${p.ms_global_score || 0} / 5</span>
              <span style="color:#cbd5e1; font-size:13px;">${formatVotes(p.ms_total_votes)} ${t("votes")}</span>
            </div>
            ${mCount > 0 ? `<div style="margin-top:8px; font-size:12px; color:#facc15;">🌍 ${mCount} region(s)</div>` : ""}
          </div>
        `;
      }).join("")}
    </div>
  `;

  document.getElementById("searchInput").oninput = renderList;
  document.getElementById("platformFilter").onchange = renderList;
}

async function openProduct(productId) {
  const app = document.getElementById("app");
  const rows = await sbFetch(`products?id=eq.${productId}&select=*`);
  const product = rows && rows[0];
  if (!product) return;

  const reviews = await sbFetch(`reviews?product_id=eq.${productId}&order=created_at.desc`);
  const markets = product.markets_data || {};
  const marketEntries = Object.entries(markets).sort((a, b) => (b[1].votes || 0) - (a[1].votes || 0));

  const communityByCountry = {};
  for (const r of (reviews || [])) {
    if (!communityByCountry[r.country]) communityByCountry[r.country] = [];
    communityByCountry[r.country].push(r.rating);
  }

  app.innerHTML = `
    <button onclick="renderList()" style="background:#334155; color:white; border:none; padding:8px 14px; border-radius:8px; cursor:pointer; margin-bottom:16px;">${t("backBtn")}</button>
    <div style="background:#1e293b; border:1px solid #334155; border-radius:12px; padding:20px; margin-bottom:20px;">
      <div style="font-size:13px; color:#94a3b8;">${product.platform?.toUpperCase()} • ID: ${product.id}</div>
      <h2 style="margin:6px 0 12px 0; color:white;">${product.title}</h2>
      <div style="font-size:20px; color:#4ade80; font-weight:bold;">
        ${t("globalRating")}: ★ ${product.ms_global_score || 0} / 5 (${formatVotes(product.ms_total_votes)} ${t("votes")})
      </div>
    </div>

    <div style="background:#1e293b; border:1px solid #334155; border-radius:12px; padding:20px; margin-bottom:20px;">
      <h3 style="margin-top:0; color:#facc15;">🌍 ${t("marketTitle")}</h3>
      ${marketEntries.length > 0 ? `
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          ${marketEntries.map(([code, info]) => {
            const scoreDisplay = (info.score !== null && info.score !== undefined) ? `★ ${info.score}` : `★ —`;
            return `
              <div style="background:#0f172a; border:1px solid #334155; border-radius:8px; padding:10px 14px; min-width:110px;">
                <div style="font-weight:bold; color:#38bdf8; font-size:14px;">${code}</div>
                <div style="color:#4ade80; font-weight:bold; font-size:16px;">${scoreDisplay}</div>
                <div style="color:#94a3b8; font-size:12px;">${formatVotes(info.votes)} ${t("votes")}</div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `<p style="color:#94a3b8; margin:0;">${t("noMarkets")}</p>`}
    </div>

    <div style="background:#1e293b; border:1px solid #334155; border-radius:12px; padding:20px; margin-bottom:20px;">
      <h3 style="margin-top:0; color:#38bdf8;">👥 ${t("communityTitle")}</h3>
      ${Object.keys(communityByCountry).length > 0 ? `
        <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          ${Object.entries(communityByCountry).map(([c, arr]) => {
            const avg = (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1);
            return `<div style="background:#0f172a; border:1px solid #334155; border-radius:8px; padding:8px 12px;"><b>${c}:</b> ★ ${avg} (${arr.length})</div>`;
          }).join("")}
        </div>
      ` : ""}
      ${(reviews || []).length > 0 ? reviews.map(r => `
        <div style="border-top:1px solid #334155; padding:10px 0;">
          <div style="font-size:13px; color:#facc15;"><b>${r.country}</b> • ★ ${r.rating}/5</div>
          <div style="color:#e2e8f0; margin-top:4px;">${r.comment || ""}</div>
        </div>
      `).join("") : `<p style="color:#94a3b8; margin:0;">${t("noReviews")}</p>`}
    </div>

    <div style="background:#1e293b; border:1px solid #334155; border-radius:12px; padding:20px;">
      <h3 style="margin-top:0; color:white;">✍️ ${t("addReviewTitle")}</h3>
      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
        <select id="revCountry" style="padding:8px 12px; border-radius:8px; background:#0f172a; color:white; border:1px solid #334155;">
          <option value="PL">PL</option><option value="US">US</option><option value="GB">GB</option>
          <option value="DE">DE</option><option value="ES">ES</option><option value="FR">FR</option>
          <option value="TR">TR</option><option value="BR">BR</option><option value="JP">JP</option>
        </select>
        <select id="revRating" style="padding:8px 12px; border-radius:8px; background:#0f172a; color:white; border:1px solid #334155;">
          <option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option>
          <option value="2">2 ★</option><option value="1">1 ★</option>
        </select>
      </div>
      <textarea id="revComment" rows="3" placeholder="${t("commentPlaceholder")}"
        style="width:100%; box-sizing:border-box; padding:10px; border-radius:8px; background:#0f172a; color:white; border:1px solid #334155; margin-bottom:10px;"></textarea>
      <button onclick="submitReview('${productId}')" style="background:#107C10; color:white; border:none; padding:10px 18px; border-radius:8px; font-weight:bold; cursor:pointer;">${t("submitBtn")}</button>
    </div>
  `;
}

async function submitReview(productId) {
  const country = document.getElementById("revCountry").value;
  const rating = parseInt(document.getElementById("revRating").value, 10);
  const comment = document.getElementById("revComment").value.trim();

  await sbFetch("reviews", {
    method: "POST",
    body: JSON.stringify({ product_id: productId, country, rating, comment })
  });
  openProduct(productId);
}

window.addEventListener("DOMContentLoaded", async () => {
  const langSelect = document.getElementById("langSelect");
  if (langSelect) {
    currentLang = langSelect.value || "pl";
    langSelect.onchange = () => {
      currentLang = langSelect.value;
      renderList();
    };
  }
  await loadProducts();
  const params = new URLSearchParams(window.location.search);
  const pid = params.get("id");
  if (pid) openProduct(pid.toUpperCase());
});
