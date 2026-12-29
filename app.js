const SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkcmxkdmloZnZsZGxjZmV3Zm1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzEzNjQsImV4cCI6MjExMTQ0NzM2NH0.JlvqeQKxTzp1tWQibNQcD94jYDmNwlcHPPibxk6WA5Q";

function getStoreUrl() {
  const ua = navigator.userAgent.toLowerCase();
  const chromeUrl = "https://chromewebstore.google.com/detail/ms-xbox-store-global-rati/dfkilmiegljkopogceegcolkgbjjncco";
  const edgeUrl = "https://microsoftedge.microsoft.com/addons/detail/ms-xbox-store-global-ra/npegkakkagljphdlgilmnlfchinfmche";
  const firefoxUrl = "https://addons.mozilla.org/firefox/addon/ms-xbox-store-global-ratings/";
  if (ua.includes("firefox")) return firefoxUrl;
  if (ua.includes("edg/")) return edgeUrl;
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
if (!["pl", "en", "es", "de", "fr", "zh", "ru", "pt"].includes(currentLang)) currentLang = "en";

let allProducts = [];
let hubWatchlist = new Set();
try { hubWatchlist = new Set(JSON.parse(safeStorageGet("hub_watchlist_ids") || "[]")); } catch {}
let hubCompareIds = [];
let hubQuickFilter = "all";
let hubMinVotes = Number(safeStorageGet("hub_min_votes")) || 100;

function toggleHubWatchlist(id, e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  if (hubWatchlist.has(id)) hubWatchlist.delete(id);
  else hubWatchlist.add(id);
  safeStorageSet("hub_watchlist_ids", JSON.stringify(Array.from(hubWatchlist)));
  if (document.querySelector(".qf-btn")) renderGrid();
}

function toggleHubCompare(id, e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  const idx = hubCompareIds.indexOf(id);
  if (idx !== -1) hubCompareIds.splice(idx, 1);
  else {
    if (hubCompareIds.length >= 2) hubCompareIds.shift();
    hubCompareIds.push(id);
  }
  renderCompareBar();
  if (document.querySelector(".qf-btn")) renderGrid();
}

function isHiddenGemProduct(p) {
  const m = p.markets_data || {};
  const localRegion = getLocaleParams().gl || "PL";
  const localVotes = Number((m[localRegion] && m[localRegion].votes) || (m["APP_" + localRegion] && m["APP_" + localRegion].votes) || 0);
  const totalVotes = Number(p.ms_total_votes || 0);
  const score = Number(p.ms_global_score || 0);
  return localVotes <= 2 && totalVotes >= 50 && score >= 4.2;
}

function renderCompareBar() {
  let bar = document.getElementById("hub-compare-bar");
  if (!hubCompareIds.length) { if (bar) bar.remove(); return; }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "hub-compare-bar";
    bar.style.cssText = "position:fixed; bottom:18px; left:50%; transform:translateX(-50%); background:#161b22; border:1px solid #22c55e; border-radius:14px; padding:10px 16px; display:flex; align-items:center; gap:10px; z-index:115; box-shadow:0 10px 30px rgba(0,0,0,0.85); color:#f3f4f6; font-size:13px; flex-wrap:wrap; max-width:92vw;";
    document.body.appendChild(bar);
  }
  const sel = hubCompareIds.map(id => allProducts.find(x => x.id === id)).filter(Boolean);
  const badges = sel.map(p => "<b>" + escapeHtml(p.title) + "</b>").join(" VS ");
  const action = sel.length === 2
    ? "<button type='button' id='btn-open-cmp' style='padding:5px 12px; border-radius:8px; border:1px solid #22c55e; background:#16a34a; color:#fff; font-weight:700; cursor:pointer;'>" + t("compareTitle") + " (2/2)</button>"
    : "<span>(" + sel.length + "/2)</span>";
  bar.innerHTML = badges + " " + action +
    " <button type='button' id='btn-clr-cmp' style='padding:5px 10px; border-radius:8px; border:1px solid #374151; background:#0f1318; color:#9ca3af; cursor:pointer;'>✕</button>";
  document.getElementById("btn-clr-cmp").onclick = () => { hubCompareIds = []; renderCompareBar(); if (document.querySelector(".qf-btn")) renderGrid(); };
  const openBtn = document.getElementById("btn-open-cmp");
  if (openBtn) openBtn.onclick = () => showCompareModal(sel[0], sel[1]);
}

function showCompareModal(p1, p2) {
  let modal = document.getElementById("hub-compare-modal");
  if (modal) modal.remove();
  modal = document.createElement("div");
  modal.id = "hub-compare-modal";
  modal.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.82); display:flex; align-items:center; justify-content:center; z-index:220; padding:16px;";
  const codes = ["PL", "US", "GB", "MX", "DE"];
  function cell(p, code) {
    const m = p.markets_data || {};
    const e = m[code] || m["APP_" + code];
    const r = getMarketRating(e);
    if (!e || !e.votes || r <= 0) return "—";
    return r.toFixed(1) + " ★ (" + formatVotes(e.votes) + ")";
  }
  const g1 = p1.ms_global_score > 0 ? Number(p1.ms_global_score).toFixed(2) + " ★" : "—";
  const g2 = p2.ms_global_score > 0 ? Number(p2.ms_global_score).toFixed(2) + " ★" : "—";
  const rowsHtml = codes.map(cCode =>
    "<tr><td style='padding:6px 10px; color:#9ca3af;'>" + cCode + "</td><td style='padding:6px 10px;'>" + cell(p1, cCode) + "</td><td style='padding:6px 10px;'>" + cell(p2, cCode) + "</td></tr>"
  ).join("");
  modal.innerHTML =
    "<div style='background:#161b22; border:1px solid #30363d; border-radius:16px; padding:20px; max-width:640px; width:100%; color:#f3f4f6; font-size:13px;'>" +
      "<div style='display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; padding-bottom:10px; border-bottom:1px solid #262d37;'>" +
        "<div style='display:flex; align-items:center; gap:10px; flex-wrap:wrap;'>" +
          "<h3 style='margin:0; font-size:16px; color:#fff;'>" + t("compareTitle") + "</h3>" +
          "<span style='display:inline-flex; align-items:center; gap:5px; background:rgba(6,78,59,0.55); border:1px solid #15803d; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; color:#86efac;'>" +
            "<img src='logo.jpg' alt='' style='width:14px; height:14px; border-radius:3px; object-fit:cover;' />" +
            "<span>MS &amp; Xbox Global Ratings</span>" +
          "</span>" +
        "</div>" +
        "<button type='button' id='close-cmp-m' style='background:#0f1318; border:1px solid #374151; color:#9ca3af; border-radius:8px; padding:4px 10px; cursor:pointer;'>✕</button>" +
      "</div>" +
      "<table style='width:100%; border-collapse:collapse;'>" +
        "<thead><tr><th style='text-align:left; padding:6px 10px; color:#9ca3af;'>#</th>" +
        "<th style='text-align:left; padding:6px 10px;'>" + escapeHtml(p1.title) + "</th>" +
        "<th style='text-align:left; padding:6px 10px;'>" + escapeHtml(p2.title) + "</th></tr></thead>" +
        "<tbody>" +
          "<tr><td style='padding:6px 10px; color:#9ca3af;'>Global</td><td style='padding:6px 10px;'>" + g1 + "</td><td style='padding:6px 10px;'>" + g2 + "</td></tr>" +
          "<tr><td style='padding:6px 10px; color:#9ca3af;'>" + t("votes") + "</td><td style='padding:6px 10px;'>" + formatVotes(p1.ms_total_votes) + "</td><td style='padding:6px 10px;'>" + formatVotes(p2.ms_total_votes) + "</td></tr>" +
          "<tr><td style='padding:6px 10px; color:#9ca3af;'>Platform</td><td style='padding:6px 10px;'>" + escapeHtml(String(p1.platform || "xbox").toUpperCase()) + "</td><td style='padding:6px 10px;'>" + escapeHtml(String(p2.platform || "xbox").toUpperCase()) + "</td></tr>" +
          rowsHtml +
        "</tbody>" +
      "</table>" +
    "</div>";
  document.body.appendChild(modal);
  document.getElementById("close-cmp-m").onclick = () => modal.remove();
  modal.onclick = (ev) => { if (ev.target === modal) modal.remove(); };
}
let searchQuery = "";
let sortBy = "top_pop";
let categoryFilter = "all";
let searchDebounceTimer = null;
let activeProductReqId = 0;

const I18N = {
  pl: {
    updatedLabel: "Zaktualizowano:",
    feedbackBtn: "🛠️ Błędy i Pomysły", fbPageTitle: "🛠️ Błędy, Uwagi i Pomysły Społeczności", fbPageSub: "Zgłoś błąd we wtyczce lub na stronie, zaproponuj nową funkcję i głosuj na najlepsze pomysły społeczności.", fbNewTitle: "Dodaj nowe zgłoszenie lub pomysł", fbCatBug: "🐛 Błąd / Bug", fbCatFeat: "💡 Pomysł / Funkcja", fbCatData: "📊 Błąd danych / Ocen", fbTargetExt: "Wtyczka (Extension)", fbTargetHub: "Strona HUB", fbTitlePh: "Krótki tytuł zgłoszenia (np. Brak oceny dla gry X)...", fbDescPh: "Opisz dokładnie problem lub swój pomysł...", fbSubmit: "Wyślij zgłoszenie", fbFilterAll: "Wszystkie", fbStatusOpen: "Otwarte", fbStatusPlanned: "W planach", fbStatusDone: "Wdrożone ✅", fbVotedTip: "Już zagłosowałeś", fbVoteTip: "Zagłosuj na ten wpis (+1)", fbEmpty: "Brak zgłoszeń w tej kategorii.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Odkryj prawdziwe globalne oceny oraz podział na kraje z Microsoft Store i Xbox",
    installBtn: "Pobierz wtyczkę",
    whatsNewBtn: "✨ Co nowego",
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
    regionalSumTip: "Microsoft nie podaje osobnej globalnej oceny dla tej edycji/pakietu — wynik to średnia ważona wyliczona ze wszystkich zebranych regionów.",
    backBtn: "← Wróć do listy",
    favFilter: "⭐ Obserwowane",
    gemsFilter: "💎 Perełki spoza PL",
    popularFilter: "🔥 100+ głosów",
    randomPick: "🎲 Losuj grę",
    compareBtn: "⚖️ Porównaj",
    compareTitle: "⚖️ Porównanie gier",
    shareGameBtn: "🔗 Kopiuj link",
    shareCopied: "✅ Skopiowano!",
    hintAll: "Pokaż wszystkie gry i aplikacje z katalogu",
    hintFav: "Gry i aplikacje zapisane na Twojej liście obserwowanych",
    hintGems: "Gry z maks. 2 głosami lokalnie, ale min. 50 głosami i oceną ≥ 4.2★ na świecie",
    hintPop: "Pokaż tylko pozycje z wybraną minimalną liczbą głosów",
    hintRnd: "Wylosuj i otwórz wysoko ocenianą grę (≥ 4.0★)",
    notFound: "Nie znaleziono produktu w bazie.",
    openXboxBtn: "Otwórz w Xbox Store ↗",
    openMsAppBtn: "Otwórz w MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Historia cen) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — oceny według krajów",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — oceny według krajów",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = ukryta średnia (<25 głosów) z oficjalnej puli API Xbox (może różnić się od archiwalnych komentarzy PC na dole strony)",
    unavailableLegend: "🚫 = karta produktu niedostępna w tym regionie (oceny pobrane z API)",
    noRegions: "Brak szczegółowego podziału na kraje dla tego wpisu.",
    reviewsTitle: "Opinie społeczności",
    addReviewTitle: "Dodaj swoją opinię",
    nickPlaceholder: "Twój nick (opcjonalnie)",
    reviewPlaceholder: "Napisz co sądzisz o tym produkcie...",
    submitReview: "Opublikuj opinię",
    noReviews: "Brak jeszcze opinii społeczności. Bądź pierwszy!",
    altEdition: "ALT EDITION", tagBaseGame: "BAZOWA GRA", tagApp: "APLIKACJA", tagDlc: "DLC", tagCurrency: "WALUTA", filterAll: "Wszystkie", filterGames: "Gry", filterDlc: "DLC / Dodatki", filterCurrency: "Waluta / Punkty", filterApps: "Aplikacje",
    errorLoad: "Nie udało się załadować danych. Spróbuj ponownie później.",
    errorReview: "Nie udało się dodać opinii. Spróbuj ponownie.", tvNewLabel: "OSTATNIO W BAZIE", tvStatsTitle: "STATYSTYKI BAZY", tvItems: "pozycji", tvTotalVotes: "ocen", tvPrevHint: "Poprzednia gra (◀)", tvNextHint: "Następna gra (▶)"
  },
  en: {
    updatedLabel: "Updated:",
    feedbackBtn: "🛠️ Bugs & Ideas", fbPageTitle: "🛠️ Bug Reports & Feature Ideas", fbPageSub: "Report an issue in the extension or Hub, suggest new features, and upvote community ideas.", fbNewTitle: "Submit a new report or idea", fbCatBug: "🐛 Bug Report", fbCatFeat: "💡 Feature Idea", fbCatData: "📊 Rating / Data Issue", fbTargetExt: "Browser Extension", fbTargetHub: "HUB Website", fbTitlePh: "Short summary (e.g. Missing rating for game X)...", fbDescPh: "Describe the issue or your feature idea in detail...", fbSubmit: "Submit Feedback", fbFilterAll: "All", fbStatusOpen: "Open", fbStatusPlanned: "Planned", fbStatusDone: "Done ✅", fbVotedTip: "Already upvoted", fbVoteTip: "Upvote this item (+1)", fbEmpty: "No feedback items in this category yet.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Discover true global ratings and country breakdowns from Microsoft Store & Xbox",
    installBtn: "Get Extension",
    whatsNewBtn: "✨ What's new",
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
    regionalSumTip: "Microsoft does not provide a separate global rating for this edition/bundle — this score is a weighted average calculated from all collected regions.",
    backBtn: "← Back to list",
    favFilter: "⭐ Watchlist",
    gemsFilter: "💎 Hidden Gems",
    popularFilter: "🔥 100+ votes",
    randomPick: "🎲 Random game",
    compareBtn: "⚖️ Compare",
    compareTitle: "⚖️ Game Comparison",
    shareGameBtn: "🔗 Copy link",
    shareCopied: "✅ Copied!",
    hintAll: "Show all games and apps in the catalog",
    hintFav: "Games and apps saved to your local watchlist",
    hintGems: "Games with ≤ 2 local votes, but ≥ 50 global votes and rating ≥ 4.2★",
    hintPop: "Show only entries meeting the selected minimum vote threshold",
    hintRnd: "Pick and open a random highly rated game (≥ 4.0★)",
    notFound: "Product not found in database.",
    openXboxBtn: "Open in Xbox Store ↗",
    openMsAppBtn: "Open in MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Price History) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Ratings by Country",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Ratings by Country",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = hidden average (<25 votes) from official Xbox API pool (may differ from archived PC comments shown at the bottom of the store page)",
    unavailableLegend: "🚫 = product page unavailable / delisted in this region (ratings read from API)",
    noRegions: "No detailed country breakdown available for this entry.",
    reviewsTitle: "Community Reviews",
    addReviewTitle: "Add Your Review",
    nickPlaceholder: "Your nickname (optional)",
    reviewPlaceholder: "Write what you think about this product...",
    submitReview: "Submit Review",
    noReviews: "No community reviews yet. Be the first!",
    altEdition: "ALT EDITION", tagBaseGame: "BASE GAME", tagApp: "APP", tagDlc: "DLC", tagCurrency: "CURRENCY", filterAll: "All types", filterGames: "Games", filterDlc: "DLC / Add-ons", filterCurrency: "Currency / Points", filterApps: "Apps",
    errorLoad: "Failed to load data. Please try again later.",
    errorReview: "Failed to submit review. Please try again.", tvNewLabel: "LATEST IN DB", tvStatsTitle: "DATABASE STATS", tvItems: "entries", tvTotalVotes: "ratings", tvPrevHint: "Previous game (◀)", tvNextHint: "Next game (▶)"
  },
  de: {
    updatedLabel: "Aktualisiert:",
    feedbackBtn: "🛠️ Fehler & Ideen", fbPageTitle: "🛠️ Fehlerberichte & Funktionsideen", fbPageSub: "Melde Fehler in der Erweiterung oder auf dem Hub, schlage Funktionen vor und stimme ab.", fbNewTitle: "Neuen Bericht oder Idee einreichen", fbCatBug: "🐛 Fehler / Bug", fbCatFeat: "💡 Funktionsidee", fbCatData: "📊 Bewertungs-/Datenfehler", fbTargetExt: "Browser-Erweiterung", fbTargetHub: "HUB-Webseite", fbTitlePh: "Kurzer Titel (z. B. Fehlende Bewertung für Spiel X)...", fbDescPh: "Beschreibe das Problem oder deine Idee genauer...", fbSubmit: "Absenden", fbFilterAll: "Alle", fbStatusOpen: "Offen", fbStatusPlanned: "Geplant", fbStatusDone: "Umgesetzt ✅", fbVotedTip: "Bereits abgestimmt", fbVoteTip: "Für diesen Eintrag stimmen (+1)", fbEmpty: "Noch keine Einträge in dieser Kategorie.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Entdecke echte globale Bewertungen und Länderübersichten aus Microsoft Store & Xbox",
    installBtn: "Erweiterung holen",
    whatsNewBtn: "✨ Neuigkeiten",
    searchPlaceholder: "Spiele oder Apps suchen (z. B. Cyberpunk, Excel)...",
    sortRating: "Beste Bewertung",
    sortTopPop: "Top bewertet (meiste Stimmen)",
    sortLowPop: "Schlechteste Bewertung (meiste Stimmen)",
    sortNewest: "Zuletzt aktualisiert",
    sortVotes: "Meiste Stimmen",
    sortAZ: "Name A–Z",
    sortZA: "Name Z–A",
    loading: "Katalog wird geladen...",
    empty: "Keine passenden Ergebnisse gefunden.",
    votes: "Stimmen",
    globalLabel: "Globaler Xbox Store Schnitt",
    msAppGlobalLabel: "MS Store (PC App) Schnitt",
    regionalSumLabel: "Summe der erfassten Regionen",
    regionalSumTip: "Microsoft gibt für diese Edition/dieses Paket keine eigene globale Bewertung an — dies ist der gewichtete Durchschnitt aller erfassten Regionen.",
    backBtn: "← Zurück zur Liste",
    favFilter: "⭐ Merkliste",
    gemsFilter: "💎 Geheimtipps",
    popularFilter: "🔥 100+ Stimmen",
    randomPick: "🎲 Zufallsspiel",
    compareBtn: "⚖️ Vergleichen",
    compareTitle: "⚖️ Spielvergleich",
    shareGameBtn: "🔗 Link kopieren",
    shareCopied: "✅ Kopiert!",
    hintAll: "Alle Spiele und Apps im Katalog anzeigen",
    hintFav: "In deiner Merkliste gespeicherte Spiele und Apps",
    hintGems: "Spiele mit ≤ 2 lokalen Stimmen, aber ≥ 50 weltweiten Stimmen und ≥ 4.2★",
    hintPop: "Nur Einträge mit der gewählten Mindestanzahl an Stimmen anzeigen",
    hintRnd: "Ein zufälliges gut bewertetes Spiel (≥ 4.0★) öffnen",
    notFound: "Produkt nicht in der Datenbank gefunden.",
    openXboxBtn: "Im Xbox Store öffnen ↗",
    openMsAppBtn: "Im MS Store (PC) öffnen ↗",
    xbDealsBtn: "🏷️ XB Deals (Preisverlauf) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Bewertungen nach Land",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Bewertungen nach Land",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = ausgeblendeter Durchschnitt (<25 Stimmen) aus offiziellem Xbox-API-Pool (kann von archivierten PC-Kommentaren abweichen)",
    unavailableLegend: "🚫 = Produktseite in dieser Region nicht verfügbar (Bewertungen aus API)",
    noRegions: "Keine Länderaufschlüsselung verfügbar.",
    reviewsTitle: "Community-Bewertungen",
    addReviewTitle: "Bewertung hinzufügen",
    nickPlaceholder: "Dein Nickname (optional)",
    reviewPlaceholder: "Schreibe deine Meinung...",
    submitReview: "Veröffentlichen",
    noReviews: "Noch keine Bewertungen. Sei der Erste!",
    altEdition: "ALT EDITION", tagBaseGame: "BASISSPIEL", tagApp: "APP", tagDlc: "DLC", tagCurrency: "WÄHRUNG",
    filterAll: "Alle Typen", filterGames: "Spiele", filterDlc: "DLC / Add-ons", filterCurrency: "Währung / Punkte", filterApps: "Apps",
    errorLoad: "Daten konnten nicht geladen werden.",
    errorReview: "Bewertung konnte nicht gesendet werden.",
    tvNewLabel: "NEU IN DER DB", tvStatsTitle: "DATENBANK-STATS", tvItems: "Einträge", tvTotalVotes: "Bewertungen", tvPrevHint: "Vorheriges (◀)", tvNextHint: "Nächstes (▶)"
  },
  fr: {
    updatedLabel: "Mis à jour :",
    feedbackBtn: "🛠️ Bugs & Idées", fbPageTitle: "🛠️ Signalement de Bugs & Idées", fbPageSub: "Signalez un bug sur extension ou Hub, proposez des idées et votez pour les meilleures.", fbNewTitle: "Soumettre un signalement ou une idée", fbCatBug: "🐛 Bug / Erreur", fbCatFeat: "💡 Idée / Fonction", fbCatData: "📊 Erreur de note / données", fbTargetExt: "Extension navigateur", fbTargetHub: "Site HUB", fbTitlePh: "Titre court (ex. Note manquante pour le jeu X)...", fbDescPh: "Décrivez le problème ou votre idée en détail...", fbSubmit: "Envoyer", fbFilterAll: "Tous", fbStatusOpen: "Ouvert", fbStatusPlanned: "Prévu", fbStatusDone: "Fait ✅", fbVotedTip: "Déjà voté", fbVoteTip: "Voter pour cette idée (+1)", fbEmpty: "Aucun élément dans cette catégorie.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Découvrez les vraies notes mondiales et par pays du Microsoft Store et Xbox",
    installBtn: "Installer l'extension",
    whatsNewBtn: "✨ Nouveautés",
    searchPlaceholder: "Rechercher un jeu ou une appli (ex. Cyberpunk, Excel)...",
    sortRating: "Mieux notés",
    sortTopPop: "Mieux notés (plus de votes)",
    sortLowPop: "Moins bien notés (plus de votes)",
    sortNewest: "Récemment mis à jour",
    sortVotes: "Plus de votes",
    sortAZ: "Nom A–Z",
    sortZA: "Nom Z–A",
    loading: "Chargement du catalogue...",
    empty: "Aucun résultat trouvé.",
    votes: "votes",
    globalLabel: "Moyenne mondiale Xbox Store",
    msAppGlobalLabel: "Moyenne MS Store (PC App)",
    regionalSumLabel: "Total des régions collectées",
    regionalSumTip: "Microsoft ne fournit pas de note mondiale distincte pour cette édition/ce pack — il s’agit de la moyenne pondérée des régions collectées.",
    backBtn: "← Retour à la liste",
    favFilter: "⭐ Favoris",
    gemsFilter: "💎 Pépites cachées",
    popularFilter: "🔥 100+ votes",
    randomPick: "🎲 Jeu aléatoire",
    compareBtn: "⚖️ Comparer",
    compareTitle: "⚖️ Comparaison de jeux",
    shareGameBtn: "🔗 Copier le lien",
    shareCopied: "✅ Copié !",
    hintAll: "Afficher tous les jeux et applications du catalogue",
    hintFav: "Jeux et applications enregistrés dans vos favoris",
    hintGems: "Jeux avec ≤ 2 votes locaux, mais ≥ 50 votes mondiaux et note ≥ 4.2★",
    hintPop: "Afficher uniquement les titres atteignant le seuil de votes choisi",
    hintRnd: "Choisir et ouvrir un jeu aléatoire bien noté (≥ 4.0★)",
    notFound: "Produit introuvable dans la base.",
    openXboxBtn: "Ouvrir dans Xbox Store ↗",
    openMsAppBtn: "Ouvrir dans MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Historique prix) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Notes par pays",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Notes par pays",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = moyenne masquée (<25 votes) issue de l'API Xbox officielle (peut différer des anciens avis PC affichés en bas de page)",
    unavailableLegend: "🚫 = fiche produit indisponible dans cette région (notes lues via API)",
    noRegions: "Aucune répartition par pays disponible.",
    reviewsTitle: "Avis de la communauté",
    addReviewTitle: "Ajouter votre avis",
    nickPlaceholder: "Votre pseudo (optionnel)",
    reviewPlaceholder: "Écrivez votre avis...",
    submitReview: "Publier l'avis",
    noReviews: "Aucun avis pour le moment. Soyez le premier !",
    altEdition: "ALT EDITION", tagBaseGame: "JEU DE BASE", tagApp: "APPLICATION", tagDlc: "DLC", tagCurrency: "MONNAIE",
    filterAll: "Tous les types", filterGames: "Jeux", filterDlc: "DLC / Extensions", filterCurrency: "Monnaie / Points", filterApps: "Applications",
    errorLoad: "Échec du chargement des données.",
    errorReview: "Échec de l'envoi de l'avis.",
    tvNewLabel: "DERNIERS AJOUTS", tvStatsTitle: "STATS BASE", tvItems: "entrées", tvTotalVotes: "notes", tvPrevHint: "Précédent (◀)", tvNextHint: "Suivant (▶)"
  },
  es: {
    updatedLabel: "Actualizado:",
    feedbackBtn: "🛠️ Errores e Ideas", fbPageTitle: "🛠️ Reporte de Errores e Ideas", fbPageSub: "Reporta errores en la extensión o en el Hub, sugiere funciones y vota por las mejores ideas.", fbNewTitle: "Enviar nuevo reporte o idea", fbCatBug: "🐛 Error / Bug", fbCatFeat: "💡 Idea / Función", fbCatData: "📊 Error de datos / notas", fbTargetExt: "Extensión", fbTargetHub: "Sitio HUB", fbTitlePh: "Título breve (ej. Falta nota para el juego X)...", fbDescPh: "Describe el problema o tu idea con detalle...", fbSubmit: "Enviar", fbFilterAll: "Todos", fbStatusOpen: "Abierto", fbStatusPlanned: "Planeado", fbStatusDone: "Hecho ✅", fbVotedTip: "Ya votaste", fbVoteTip: "Votar por esto (+1)", fbEmpty: "Aún no hay reportes en esta categoría.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Descubre las calificaciones globales reales por país de Microsoft Store y Xbox",
    installBtn: "Obtener extensión",
    whatsNewBtn: "✨ Novedades",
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
    regionalSumTip: "Microsoft no ofrece una calificación global separada para esta edición/paquete — es el promedio ponderado de todas las regiones recopiladas.",
    backBtn: "← Volver a la lista",
    favFilter: "⭐ Favoritos",
    gemsFilter: "💎 Joyas ocultas",
    popularFilter: "🔥 100+ votos",
    randomPick: "🎲 Juego aleatorio",
    compareBtn: "⚖️ Comparar",
    compareTitle: "⚖️ Comparación de juegos",
    shareGameBtn: "🔗 Copiar enlace",
    shareCopied: "✅ ¡Copiado!",
    hintAll: "Mostrar todos los juegos y aplicaciones del catálogo",
    hintFav: "Juegos y aplicaciones guardados en tu lista de favoritos",
    hintGems: "Juegos con ≤ 2 votos locales, pero ≥ 50 votos globales y nota ≥ 4.2★",
    hintPop: "Mostrar solo títulos con el mínimo de votos seleccionado",
    hintRnd: "Elegir y abrir un juego aleatorio bien valorado (≥ 4.0★)",
    notFound: "Producto no encontrado.",
    openXboxBtn: "Abrir en Xbox Store ↗",
    openMsAppBtn: "Abrir en MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Historial de precios) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Calificaciones por país",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Calificaciones por país",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = promedio oculto (<25 votos) del grupo oficial API de Xbox (puede diferir de comentarios archivados de PC en la página)",
    unavailableLegend: "🚫 = ficha no disponible en esta región (notas leídas desde API)",
    noRegions: "No hay desglose por países para este producto.",
    reviewsTitle: "Reseñas de la comunidad",
    addReviewTitle: "Añade tu reseña",
    nickPlaceholder: "Tu apodo (opcional)",
    reviewPlaceholder: "Escribe tu opinión...",
    submitReview: "Publicar reseña",
    noReviews: "Aún no hay reseñas. ¡Sé el primero!",
    altEdition: "ALT EDITION", tagBaseGame: "JUEGO BASE", tagApp: "APLICACIÓN", tagDlc: "DLC", tagCurrency: "MONEDA", filterAll: "Todos", filterGames: "Juegos", filterDlc: "DLC / Complementos", filterCurrency: "Moneda / Puntos", filterApps: "Aplicaciones",
    errorLoad: "No se pudieron cargar los datos. Inténtalo más tarde.",
    errorReview: "No se pudo enviar la reseña. Inténtalo de nuevo.", tvNewLabel: "ÚLTIMO EN BASE", tvStatsTitle: "ESTADÍSTICAS", tvItems: "entradas", tvTotalVotes: "votos", tvPrevHint: "Anterior (◀)", tvNextHint: "Siguiente (▶)"
  },
  zh: {
    updatedLabel: "更新于：",
    feedbackBtn: "🛠️ 反馈与建议", fbPageTitle: "🛠️ 问题反馈与功能建议", fbPageSub: "报告扩展或网站中的问题，提出新功能建议，并为社区想法投票。", fbNewTitle: "提交新问题或功能建议", fbCatBug: "🐛 错误报告", fbCatFeat: "💡 功能建议", fbCatData: "📊 评分/数据错误", fbTargetExt: "浏览器扩展", fbTargetHub: "HUB 网站", fbTitlePh: "简短标题（例如：游戏 X 缺少评分）...", fbDescPh: "请详细描述问题或您的建议...", fbSubmit: "提交反馈", fbFilterAll: "全部", fbStatusOpen: "待处理", fbStatusPlanned: "计划中", fbStatusDone: "已完成 ✅", fbVotedTip: "已投票", fbVoteTip: "支持此项 (+1)", fbEmpty: "该分类下暂无反馈。",
    title: "MS & Xbox Global Ratings",
    subtitle: "查看来自 Microsoft Store 和 Xbox 的真实全球评分与各地区分布",
    installBtn: "获取扩展",
    whatsNewBtn: "✨ 更新日志",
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
    regionalSumTip: "微软未对此版本/捆绑包提供单独的全球评分——该分数是根据所有已收集地区的评分计算的加权平均值。",
    backBtn: "← 返回列表",
    favFilter: "⭐ 收藏夹",
    gemsFilter: "💎 冷门佳作",
    popularFilter: "🔥 100+ 票",
    randomPick: "🎲 随机推荐",
    compareBtn: "⚖️ 对比",
    compareTitle: "⚖️ 游戏对比",
    shareGameBtn: "🔗 复制链接",
    shareCopied: "✅ 已复制！",
    hintAll: "显示目录中的所有游戏和应用",
    hintFav: "保存在本地收藏夹中的游戏和应用",
    hintGems: "本地评分 ≤ 2 票，但全球 ≥ 50 票且评分 ≥ 4.2★ 的佳作",
    hintPop: "仅显示达到所选最低投票数的项目",
    hintRnd: "随机打开一款高分游戏 (≥ 4.0★)",
    notFound: "未找到该产品。",
    openXboxBtn: "在 Xbox 商店中打开 ↗",
    openMsAppBtn: "在 MS 商店 (PC) 中打开 ↗",
    xbDealsBtn: "🏷️ XB Deals (价格历史) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — 按国家/地区划分的评分",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — 按国家/地区划分的评分",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = 隐藏平均分（少于 25 票，来自官方 Xbox API 评分池，可能与页面底部的旧版 PC 评论不同）",
    unavailableLegend: "🚫 = 该地区商店页面已下架或不可用（评分读取自 API）",
    noRegions: "暂无详细地区分布数据。",
    reviewsTitle: "社区评论",
    addReviewTitle: "添加您的评论",
    nickPlaceholder: "您的昵称（可选）",
    reviewPlaceholder: "写下您的评价...",
    submitReview: "提交评论",
    noReviews: "暂无评论，快来抢沙发！",
    altEdition: "ALT EDITION", tagBaseGame: "本体游戏", tagApp: "应用", tagDlc: "DLC", tagCurrency: "游戏货币", filterAll: "全部类型", filterGames: "完整游戏", filterDlc: "DLC / 扩展包", filterCurrency: "货币 / 点数", filterApps: "应用软件",
    errorLoad: "加载数据失败，请稍后重试。",
    errorReview: "提交评论失败，请重试。", tvNewLabel: "最新收录", tvStatsTitle: "数据库统计", tvItems: "款内容", tvTotalVotes: "条评分", tvPrevHint: "上一款 (◀)", tvNextHint: "下一款 (▶)"
  },
  ru: {
    updatedLabel: "Обновлено:",
    feedbackBtn: "🛠️ Баги и идеи", fbPageTitle: "🛠️ Сообщения о багах и идеи", fbPageSub: "Сообщите об ошибке в расширении или на сайте, предложите идею и голосуйте за лучшие.", fbNewTitle: "Добавить сообщение или идею", fbCatBug: "🐛 Ошибка / Баг", fbCatFeat: "💡 Идея / Функция", fbCatData: "📊 Ошибка в оценках", fbTargetExt: "Расширение", fbTargetHub: "Сайт HUB", fbTitlePh: "Краткий заголовок (напр. Нет оценки для игры X)...", fbDescPh: "Подробно опишите проблему или идею...", fbSubmit: "Отправить", fbFilterAll: "Все", fbStatusOpen: "Открыто", fbStatusPlanned: "В планах", fbStatusDone: "Готово ✅", fbVotedTip: "Вы уже голосовали", fbVoteTip: "Проголосовать (+1)", fbEmpty: "В этой категории пока нет записей.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Узнайте реальные глобальные оценки и статистику по странам из Microsoft Store и Xbox",
    installBtn: "Скачать расширение",
    whatsNewBtn: "✨ Что нового",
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
    regionalSumTip: "Microsoft не предоставляет отдельный глобальный рейтинг для этого издания/набора — это средневзвешенная оценка по всем собранным регионам.",
    backBtn: "← Назад к списку",
    favFilter: "⭐ Избранное",
    gemsFilter: "💎 Скрытые хиты",
    popularFilter: "🔥 100+ голосов",
    randomPick: "🎲 Случайная игра",
    compareBtn: "⚖️ Сравнить",
    compareTitle: "⚖️ Сравнение игр",
    shareGameBtn: "🔗 Копировать ссылку",
    shareCopied: "✅ Скопировано!",
    hintAll: "Показать все игры и приложения в каталоге",
    hintFav: "Игры и приложения, сохранённые в вашем избранном",
    hintGems: "Игры с ≤ 2 голосами локально, но ≥ 50 голосами в мире и оценкой ≥ 4.2★",
    hintPop: "Показать только позиции с выбранным минимумом голосов",
    hintRnd: "Открыть случайную игру с высоким рейтингом (≥ 4.0★)",
    notFound: "Продукт не найден в базе.",
    openXboxBtn: "Открыть в Xbox Store ↗",
    openMsAppBtn: "Открыть в MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (История цен) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Оценки по странам",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Оценки по странам",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = скрытый средний балл (<25 голосов) из официального пула Xbox API (может отличаться от архивных комментариев ПК внизу страницы)",
    unavailableLegend: "🚫 = страница товара недоступна в этом регионе (оценки из API)",
    noRegions: "Нет подробной разбивки по странам.",
    reviewsTitle: "Отзывы сообщества",
    addReviewTitle: "Оставить отзыв",
    nickPlaceholder: "Ваш ник (необязательно)",
    reviewPlaceholder: "Напишите ваше мнение...",
    submitReview: "Опубликовать",
    noReviews: "Отзывов пока нет. Будьте первым!",
    altEdition: "ALT EDITION", tagBaseGame: "ИГРА", tagApp: "ПРИЛОЖЕНИЕ", tagDlc: "DLC", tagCurrency: "ВАЛЮТА", filterAll: "Все типы", filterGames: "Игры", filterDlc: "DLC / Дополнения", filterCurrency: "Валюта / Очки", filterApps: "Приложения",
    errorLoad: "Не удалось загрузить данные. Попробуйте позже.",
    errorReview: "Не удалось отправить отзыв. Попробуйте снова.", tvNewLabel: "НОВОЕ В БАЗЕ", tvStatsTitle: "СТАТИСТИКА БАЗЫ", tvItems: "позиций", tvTotalVotes: "оценок", tvPrevHint: "Предыдущая (◀)", tvNextHint: "Следующая (▶)"
  },
  pt: {
    updatedLabel: "Atualizado:" ,
    feedbackBtn: "🛠️ Bugs e Ideias", fbPageTitle: "🛠️ Relato de Bugs e Ideias", fbPageSub: "Relate erros na extensão ou no Hub, sugira novidades e vote nas melhores ideias da comunidade.", fbNewTitle: "Enviar novo relato ou ideia", fbCatBug: "🐛 Bug / Erro", fbCatFeat: "💡 Ideia / Recurso", fbCatData: "📊 Erro de nota / dados", fbTargetExt: "Extensão", fbTargetHub: "Site HUB", fbTitlePh: "Título curto (ex. Falta nota para o jogo X)...", fbDescPh: "Descreva o problema ou sua ideia em detalhes...", fbSubmit: "Enviar", fbFilterAll: "Todos", fbStatusOpen: "Aberto", fbStatusPlanned: "Planejado", fbStatusDone: "Concluído ✅", fbVotedTip: "Já votado", fbVoteTip: "Votar neste item (+1)", fbEmpty: "Nenhum item nesta categoria ainda.",
    title: "MS & Xbox Global Ratings",
    subtitle: "Descubra as avaliações globais reais e por país da Microsoft Store e Xbox",
    installBtn: "Obter extensão",
    whatsNewBtn: "✨ Novidades",
    searchPlaceholder: "Buscar jogos ou aplicativos (ex. Cyberpunk, Excel)...",
    sortRating: "Mais bem avaliados",
    sortTopPop: "Melhores avaliados (mais votos)",
    sortLowPop: "Piores avaliados (mais votos)",
    sortNewest: "Atualizados recentemente",
    sortVotes: "Mais votos",
    sortAZ: "Nome A–Z",
    sortZA: "Nome Z–A",
    loading: "Carregando catálogo de jogos e apps...",
    empty: "Nenhum resultado encontrado.",
    votes: "votos",
    globalLabel: "Média global Xbox Store",
    msAppGlobalLabel: "Média MS Store (PC App)",
    regionalSumLabel: "Soma das regiões coletadas",
    regionalSumTip: "A Microsoft não fornece uma nota global separada para esta edição/pacote — esta pontuação é a média ponderada de todas as regiões coletadas.",
    backBtn: "← Voltar para a lista",
    favFilter: "⭐ Favoritos",
    gemsFilter: "💎 Joias escondidas",
    popularFilter: "🔥 100+ votos",
    randomPick: "🎲 Jogo aleatório",
    compareBtn: "⚖️ Comparar",
    compareTitle: "⚖️ Comparação de jogos",
    shareGameBtn: "🔗 Copiar link",
    shareCopied: "✅ Copiado!",
    hintAll: "Mostrar todos os jogos e aplicativos do catálogo",
    hintFav: "Jogos e aplicativos salvos na sua lista de favoritos",
    hintGems: "Jogos com ≤ 2 votos locais, mas ≥ 50 votos globais e nota ≥ 4.2★",
    hintPop: "Mostrar apenas itens com o mínimo de votos selecionado",
    hintRnd: "Escolher e abrir um jogo aleatório bem avaliado (≥ 4.0★)",
    notFound: "Produto não encontrado no banco de dados.",
    openXboxBtn: "Abrir na Xbox Store ↗",
    openMsAppBtn: "Abrir na MS Store (PC) ↗",
    xbDealsBtn: "🏷️ XB Deals (Histórico de preços) ↗",
    xboxRegionsTitle: "🎮 Xbox Store — Avaliações por país",
    msAppRegionsTitle: "💻 Microsoft Store (PC App) — Avaliações por país",
    tooltipXboxGroup: "🎮 Xbox Store",
    tooltipMsAppGroup: "💻 MS Store (PC App)",
    hiddenLegend: "💬 = média oculta (<25 votos) do pool oficial da API Xbox (pode diferir de comentários antigos de PC no rodapé da página)",
    unavailableLegend: "🚫 = página do produto indisponível nesta região (avaliações lidas da API)",
    noRegions: "Nenhum detalhamento por país disponível para este item.",
    reviewsTitle: "Avaliações da comunidade",
    addReviewTitle: "Adicionar sua avaliação",
    nickPlaceholder: "Seu apelido (opcional)",
    reviewPlaceholder: "Escreva o que você acha deste produto...",
    submitReview: "Publicar avaliação",
    noReviews: "Ainda não há avaliações da comunidade. Seja o primeiro!",
    altEdition: "ALT EDITION", tagBaseGame: "JOGO BASE", tagApp: "APLICATIVO", tagDlc: "DLC", tagCurrency: "MOEDA", filterAll: "Todos", filterGames: "Jogos", filterDlc: "DLC / Complementos", filterCurrency: "Moeda / Pontos", filterApps: "Aplicativos",
    errorLoad: "Falha ao carregar os dados. Tente novamente mais tarde.",
    errorReview: "Falha ao enviar avaliação. Tente novamente.",
    tvNewLabel: "RECENTES NO BANCO", tvStatsTitle: "ESTATÍSTICAS", tvItems: "itens", tvTotalVotes: "avaliações", tvPrevHint: "Jogo anterior (◀)", tvNextHint: "Próximo jogo (▶)"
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
    de: { hl: "de-DE", gl: "DE", path: "de-de" },
    fr: { hl: "fr-FR", gl: "FR", path: "fr-fr" },
    zh: { hl: "zh-CN", gl: "CN", path: "zh-cn" },
    ru: { hl: "ru-RU", gl: "RU", path: "ru-ru" },
    pt: { hl: "pt-BR", gl: "BR", path: "pt-br" }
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
  return ["https://www.xbox", ".com/", loc.path, "/games/store/game/", encodeURIComponent(String(productId || ""))].join("");
}

function buildMsStorePcUrl(title, productId) {
  const loc = getLocaleParams();
  const rawTitle = String(title || "");
  const isM365Suite = /\b(office|microsoft\s*365|visio|project)\b/i.test(rawTitle);
  if (isM365Suite) {
    const slug = slugifyTitle(rawTitle);
    return ["https://www.microsoft", ".com/", loc.path, "/microsoft-365/p/", slug, "/", String(productId || "").toLowerCase()].join("");
  }
  return ["https://apps.microsoft", ".com/detail/", encodeURIComponent(String(productId || "")), "?hl=", loc.hl, "&gl=", loc.gl].join("");
}

function buildXbDealsUrl(title, productId) {
  const storeSlugMap = {
    pl: "pl-store",
    en: "us-store",
    es: "es-store",
    de: "de-store",
    fr: "fr-store",
    zh: "hk-store",
    ru: "us-store",
    pt: "br-store"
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

const UTILITY_APP_KEYWORDS = [
  "microsoft office", "excel", "microsoft word", "powerpoint", "microsoft outlook", "onenote", "microsoft access", "publisher",
  "microsoft visio", "microsoft project", "microsoft 365", "microsoft365", "windows 10", "windows 11",
  "copilot", "hevc", "dolby", "dts", "netflix", "spotify", "whatsapp", "telegram",
  "discord", "itunes", "apple tv", "apple music", "prime video", "disney+", "hbo max",
  "vlc", "7-zip", "winrar", "adobe", "photoshop", "acrobat", "autocad", "blender", "obs studio"
];

function isNonGameUtilityApp(prod, xboxEntries, appEntries) {
  const hasXboxPlat = String(prod?.platform || "").toLowerCase().includes("xbox"); if (String(prod?.edition_tag || "").toUpperCase() === "APP") return true;
  const title = String(prod?.title || "").trim().toLowerCase();
  if (title === "xbox" || title === "xbox accessories" || title === "xbox game bar" || title === "xbox insider hub") return true;
  if (UTILITY_APP_KEYWORDS.some((kw) => new RegExp("(^|[^a-z0-9])" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z0-9]|$)", "i").test(title))) return true;
  if (!hasXboxPlat && xboxEntries.length === 0 && appEntries.length > 0) return true;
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

function sanitizeImageUrl(url) {
  const s = String(url || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (!s.startsWith("//") && !s.includes(":")) return s;
  return "";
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

async function sbFetch(path, options = {}) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + SUPABASE_KEY,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  let res;
  try {
    const signal = options.signal || (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined);
    res = await fetch(SUPABASE_URL + "/rest/v1/" + path, { ...options, headers, signal });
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
  const groups = {};
  allProducts.forEach((p) => {
    const norm = (p.title || "").trim().toLowerCase();
    if (!groups[norm]) groups[norm] = [];
    groups[norm].push(p);
  });

  Object.values(groups).forEach((items) => {
    items.sort((a, b) => {
      const aSpecial = a.edition_tag ? 1 : 0;
      const bSpecial = b.edition_tag ? 1 : 0;
      if (aSpecial !== bSpecial) return aSpecial - bSpecial;
      const votesDiff = (Number(b.ms_total_votes) || 0) - (Number(a.ms_total_votes) || 0);
      if (votesDiff !== 0) return votesDiff;
      return Object.keys(b.markets_data || {}).length - Object.keys(a.markets_data || {}).length;
    });

    items.forEach((p, idx) => {
      let autoTag = p.edition_tag || ""; if (autoTag.toUpperCase() === "APP" && String(p.platform || "").toLowerCase().includes("xbox") && !["xbox", "xbox accessories", "xbox game bar", "xbox insider hub"].includes(String(p.title || "").trim().toLowerCase())) autoTag = ""; if (autoTag.toUpperCase() === "BUNDLE" && /(dlc|season\s*pass|expansion\s*pass|add-?on)/i.test(p.title || "")) autoTag = "DLC BUNDLE";
      const allM = Object.entries(p.markets_data || {}).filter(([, v]) => v && v.votes > 0);
      const xEntries = allM.filter(([c]) => !isMsAppCode(c));
      const aEntries = allM.filter(([c]) => isMsAppCode(c));
      const isApp = isNonGameUtilityApp(p, xEntries, aEntries);

      if (!autoTag) {
        if (isApp) {
          autoTag = "APP";
        } else if (idx === 0) {
          autoTag = "BASE_GAME";
        } else if (!/(deluxe|ultimate|gold|complete|edition|bundle|pack|goty)/i.test(p.title || "")) {
          autoTag = "ALT EDITION";
        }
      }
      p.computed_tag = autoTag;
    });
  });
}

function getEditionBadgeHtml(tag, isOverlay = true) {
  if (!tag) return "";
  const up = String(tag).toUpperCase();
  let label = tag;
  let bg = isOverlay ? "rgba(120,53,15,0.92)" : "#78350f";
  let color = "#fde68a";
  let border = "#f59e0b";

  if (up === "DLC") {
    label = t("tagDlc");
    bg = isOverlay ? "rgba(88,28,135,0.92)" : "#581c87";
    color = "#e9d5ff";
    border = "#a855f7";
  } else if (up === "CURRENCY") {
    label = t("tagCurrency");
    bg = isOverlay ? "rgba(133,77,14,0.94)" : "#854d0e";
    color = "#fef08a";
    border = "#eab308";
  } else if (up === "APP") {
    label = t("tagApp");
    bg = isOverlay ? "rgba(14,116,144,0.92)" : "#155e75";
    color = "#a5f3fc";
    border = "#06b6d4";
  } else if (up === "BASE_GAME") {
    label = t("tagBaseGame");
    bg = isOverlay ? "rgba(6,78,59,0.92)" : "#064e3b";
    color = "#6ee7b7";
    border = "#10b981";
  } else if (up === "BUNDLE") {
    bg = isOverlay ? "rgba(30,58,138,0.92)" : "#1e3a8a";
    color = "#bfdbfe";
    border = "#3b82f6";
  }

  return isOverlay
    ? `<span style="background:${bg}; color:${color}; border:1px solid ${border}; font-size:10px; font-weight:700; padding:2px 6px; border-radius:5px;">${escapeHtml(label)}</span>`
    : `<span style="background:${bg}; color:${color}; border:1px solid ${border}; padding:2px 8px; border-radius:5px; font-weight:700;">${escapeHtml(label)}</span>`;
}

let tvCurrentIndex = 0;
let tvAutoRotateTimer = null;
let tvIntroPlayed = false;

function getLatestTvProducts() {
  if (!allProducts || !allProducts.length) return [];
  return [...allProducts]
    .sort((a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0))
    .slice(0, 8);
}

function getDatabaseTotals() {
  let totalItems = allProducts.length;
  let totalVotes = 0;
  allProducts.forEach((p) => {
    totalVotes += Number(p.ms_total_votes || 0);
  });
  return { totalItems, totalVotes };
}

function updateXboxTvScreen(stepDelta = 0, flashStatic = true) {
  const latest = getLatestTvProducts();
  const screenLink = document.getElementById("hub-tv-screen-link");
  const statsBox = document.getElementById("hub-tv-stats-box");
  if (!screenLink) return;

  const totals = getDatabaseTotals();
  if (statsBox) {
    statsBox.innerHTML = `
      <div style="font-size:10px; font-weight:700; letter-spacing:0.5px; color:#4ade80; text-transform:uppercase; margin-bottom:6px; text-align:center;">📡 ${t("tvStatsTitle")}</div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="background:rgba(6,78,59,0.45); border:1px solid #15803d; padding:4px 8px; border-radius:7px; font-size:11.5px; color:#ecfdf5; white-space:nowrap; text-align:center;">
          🎮 <strong style="color:#4ade80; font-size:13px;">${formatVotes(totals.totalItems)}</strong> ${t("tvItems")}
        </div>
        <div style="background:rgba(30,58,138,0.45); border:1px solid #2563eb; padding:4px 8px; border-radius:7px; font-size:11.5px; color:#eff6ff; white-space:nowrap; text-align:center;">
          🌍 <strong style="color:#facc15; font-size:13px;">${formatVotes(totals.totalVotes)}</strong> ${t("tvTotalVotes")}
        </div>
      </div>
    `;
  }

  if (!latest.length) return;
  tvCurrentIndex = (tvCurrentIndex + stepDelta + latest.length) % latest.length;
  const item = latest[tvCurrentIndex];
  const scoreStr = item.ms_global_score != null && item.ms_global_score > 0 ? Number(item.ms_global_score).toFixed(1) + " ★" : "— ★";
  const img = sanitizeImageUrl(item.image_url || item.cover_url || "");

  if (flashStatic) {
    screenLink.style.opacity = "0.25";
    setTimeout(() => { if (screenLink) screenLink.style.opacity = "1"; }, 120);
  }

  screenLink.href = "?id=" + encodeURIComponent(item.id);
  screenLink.dataset.pid = item.id;
  screenLink.title = (item.title || item.id) + " (" + scoreStr + ")";
  screenLink.innerHTML = `
    ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(item.title || "")}" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:1;" />` : ""}
    <div style="position:relative; z-index:2; display:flex; justify-content:space-between; align-items:flex-start; padding:5px 6px;">
      <span style="background:rgba(6, 78, 59, 0.92); border:1px solid #22c55e; color:#dcfce7; font-size:10px; font-weight:800; padding:1px 6px; border-radius:5px; box-shadow:0 2px 6px rgba(0,0,0,0.85);">${tvCurrentIndex + 1}/${latest.length}</span>
      <span style="background:rgba(10, 14, 18, 0.9); border:1px solid #facc15; color:#facc15; font-weight:900; font-size:13px; line-height:1.15; padding:2px 7px; border-radius:6px; box-shadow:0 2px 8px rgba(0,0,0,0.9);">${scoreStr}</span>
    </div>
  `;
}

const HUB_CHANGELOG_VER = "2.3";

function getHubChangelogItems() {
  if (currentLang === "pl") {
    return [
      {
        ver: "v2.3 — Język portugalski, suma regionów i tablica pomysłów",
        items: [
          "🛠️ Dodano podstronę „Błędy i Pomysły” — zgłaszaj uwagi do wtyczki lub strony i głosuj (▲) na propozycje społeczności.",
          "🇧🇷 Dodano pełne wsparcie języka portugalskiego (PT Português) oraz integrację z brazylijskim sklepem XB Deals.",
          "🌍 Rozróżnienie „Średnia globalna Xbox Store” vs „Suma zebranych regionów ⓘ” z dymkiem wyjaśniającym dla edycji specjalnych.",
          "💬 i 🚫 Doprecyzowana legenda ikon ukrytych ocen (<25 głosów z API) oraz regionów niedostępnych w sprzedaży.",
          "🔍 Ulepszone indeksowanie wyszukiwarek dzięki bezpośrednim linkom na kartach gier i dynamicznym meta-tagom.",
          "🕒 Dodano datę ostatniej aktualizacji danych przy każdym tytule na karcie szczegółów gry."
        ]
      },
      {
        ver: "v2.2 — Nowe funkcje katalogu i języki",
        items: [
          "⭐ Obserwowane: zapisuj wybrane gry na własnej liście (lokalnie w przeglądarce).",
          "💎 Perełki spoza PL: szybki filtr gier z małą liczbą ocen w Polsce, ale wysoką oceną na świecie.",
          "⚖️ Porównywarka VS: zaznacz dwie gry na kartach, aby porównać ich średnią i oceny według krajów.",
          "🎲 Losuj grę oraz 🔗 Kopiuj link na karcie szczegółów gry.",
          "🌍 Dodano obsługę języków niemieckiego (DE) oraz francuskiego (FR)."
        ]
      },
      {
        ver: "v2.1 — Cyber-Kot i Stacja Xbox TV",
        items: [
          "📺 Interaktywny monitor Xbox TV w nagłówku z podglądem najnowszych pozycji w bazie.",
          "🐱 Animowany Cyber-Kot reagujący na oceny gier oraz mini-gra z neonową piłką Xboxa.",
          "💻 Rozdzielenie ocen Xbox Store oraz Microsoft Store (PC App)."
        ]
      }
    ];
  }
  if (currentLang === "pt") {
    return [
      {
        ver: "v2.3 — Idioma Português, Soma de Regiões e Painel de Ideias",
        items: [
          "🛠️ Nova aba “Bugs e Ideias” — relate problemas na extensão ou no Hub e vote (▲) nas melhores sugestões.",
          "🇧🇷 Suporte completo ao idioma Português (PT) e links diretos para o XB Deals Brasil.",
          "🌍 Distinção clara entre “Média global Xbox Store” e “Soma das regiões coletadas ⓘ” com dica explicativa para edições especiais.",
          "💬 e 🚫 Legenda detalhada para notas ocultas (<25 votos via API) e regiões indisponíveis.",
          "🔍 Melhoria na indexação e compartilhamento direto com links nas capas dos jogos.",
          "🕒 Adicionada a data da última atualização dos dados em cada página de detalhes do jogo."
        ]
      },
      {
        ver: "v2.2 — Recursos do Catálogo e Novos Idiomas",
        items: [
          "⭐ Favoritos: salve seus jogos preferidos localmente no navegador sem precisar de conta.",
          "💎 Joias escondidas: filtre jogos com poucos votos locais, mas alta avaliação global.",
          "⚖️ Comparação VS: selecione dois jogos para comparar notas globais e por país lado a lado.",
          "🎲 Botão de jogo aleatório e 🔗 Copiar link direto nas páginas de produtos.",
          "🌍 Adicionados idiomas Alemão (DE) e Francês (FR)."
        ]
      },
      {
        ver: "v2.1 — Cyber-Gato e Estação Xbox TV",
        items: [
          "📺 Monitor interativo Xbox TV no cabeçalho exibindo as entradas mais recentes.",
          "🐱 Cyber-Gato animado reagindo às notas dos jogos + minijogo com a bola neon do Xbox.",
          "💻 Separação entre avaliações da Xbox Store e Microsoft Store (PC App)."
        ]
      }
    ];
  }
  if (currentLang === "es") {
    return [
      {
        ver: "v2.3 — Idioma Portugués, Suma de Regiones y Tablero de Ideas",
        items: [
          "🛠️ Nueva sección “Errores e Ideas” — reporta fallos en la extensión o el Hub y vota (▲) por las mejores propuestas.",
          "🇧🇷 Soporte completo para el idioma Portugués (PT) e integración con la tienda XB Deals Brasil.",
          "🌍 Distinción clara entre “Promedio global Xbox Store” y “Suma de regiones recopiladas ⓘ” con descripción para ediciones especiales.",
          "💬 y 🚫 Leyenda mejorada para promedios ocultos (<25 votos desde la API) y regiones no disponibles.",
          "🔍 Mejor indexación en buscadores con enlaces directos en las tarjetas y metaetiquetas SEO.",
          "🕒 Añadida la fecha de última actualización de datos en la ficha de cada juego."
        ]
      },
      {
        ver: "v2.2 — Mejoras del Catálogo y Nuevos Idiomas",
        items: [
          "⭐ Favoritos: guarda tus juegos preferidos localmente en el navegador sin crear cuenta.",
          "💎 Joyas ocultas: filtra juegos con pocos votos locales pero alta calificación mundial.",
          "⚖️ Comparador VS: selecciona dos juegos para comparar notas globales y por país lado a lado.",
          "🎲 Botón de juego aleatorio y 🔗 Copiar enlace directo en cada ficha.",
          "🌍 Añadidos los idiomas Alemán (DE) y Francés (FR)."
        ]
      },
      {
        ver: "v2.1 — Cyber-Gato y Estación Xbox TV",
        items: [
          "📺 Monitor interactivo Xbox TV en la cabecera con las últimas novedades de la base.",
          "🐱 Cyber-Gato animado que reacciona a las notas + minijuego con la pelota neón de Xbox.",
          "💻 Separación entre calificaciones de Xbox Store y Microsoft Store (PC App)."
        ]
      }
    ];
  }
  if (currentLang === "de") {
    return [
      {
        ver: "v2.3 — Portugiesisch, Regionssumme & Ideen-Board",
        items: [
          "🛠️ Neuer Bereich „Fehler & Ideen“ — melde Probleme zur Erweiterung oder zum Hub und stimme (▲) für Vorschläge ab.",
          "🇧🇷 Vollständige Unterstützung für Portugiesisch (PT) sowie Anbindung an XB Deals Brasilien.",
          "🌍 Klare Unterscheidung zwischen „Globaler Xbox Store Schnitt“ und „Summe der erfassten Regionen ⓘ“ mit Infotext für Sondereditionen.",
          "💬 & 🚫 Präzisere Legende für ausgeblendete Bewertungen (<25 Stimmen aus API) und nicht verfügbare Regionen.",
          "🔍 Verbesserte Suchmaschinen-Indexierung durch Direktlinks auf Spielkarten und dynamische SEO-Meta-Tags.",
          "🕒 Datum der letzten Datenaktualisierung auf jeder Spiel-Detailseite hinzugefügt."
        ]
      },
      {
        ver: "v2.2 — Katalog-Upgrades & Neue Sprachen",
        items: [
          "⭐ Merkliste: Speichere Lieblingsspiele lokal im Browser ohne Konto.",
          "💎 Geheimtipps: Filtere Spiele mit wenigen lokalen Stimmen, aber hoher weltweiter Bewertung.",
          "⚖️ VS-Vergleich: Wähle zwei Spiele aus, um globale Werte und Länderbewertungen zu vergleichen.",
          "🎲 Zufallsspiel-Button & 🔗 Direktlink kopieren auf Produktseiten.",
          "🌍 Deutsche (DE) und französische (FR) Oberfläche hinzugefügt."
        ]
      },
      {
        ver: "v2.1 — Cyber-Katze & Xbox TV Station",
        items: [
          "📺 Interaktiver Xbox-TV-Monitor im Header mit den neuesten Datenbankeinträgen.",
          "🐱 Animierte Cyber-Katze mit Reaktionen auf Bewertungen + Minispiel mit dem Neon-Xbox-Ball.",
          "💻 Getrennte Bewertungsübersicht für Xbox Store und Microsoft Store (PC App)."
        ]
      }
    ];
  }
  if (currentLang === "fr") {
    return [
      {
        ver: "v2.3 — Langue Portugaise, Total des Régions & Espace Idées",
        items: [
          "🛠️ Nouvelle page « Bugs & Idées » — signalez un souci sur l’extension ou le Hub et votez (▲) pour les suggestions.",
          "🇧🇷 Prise en charge complète du portugais (PT) et intégration avec XB Deals Brésil.",
          "🌍 Distinction claire entre « Moyenne mondiale Xbox Store » et « Total des régions collectées ⓘ » avec infobulle explicative.",
          "💬 et 🚫 Légende précisée pour les moyennes masquées (<25 votes via API) et les régions indisponibles.",
          "🔍 Meilleur référencement grâce aux liens directs sur les cartes et aux balises SEO dynamiques.",
          "🕒 Ajout de la date de dernière mise à jour des données sur chaque fiche de jeu."
        ]
      },
      {
        ver: "v2.2 — Nouveautés du Catalogue & Langues",
        items: [
          "⭐ Favoris : enregistrez vos jeux localement dans votre navigateur sans créer de compte.",
          "💎 Pépites cachées : filtrez les jeux peu notés localement mais très bien notés dans le monde.",
          "⚖️ Comparateur VS : sélectionnez deux jeux pour comparer leurs notes globales et par pays.",
          "🎲 Bouton jeu aléatoire et 🔗 Copier le lien direct sur les fiches produits.",
          "🌍 Ajout des langues Allemand (DE) et Français (FR)."
        ]
      },
      {
        ver: "v2.1 — Cyber-Chat & Station Xbox TV",
        items: [
          "📺 Moniteur interactif Xbox TV dans l’en-tête affichant les derniers ajouts.",
          "🐱 Cyber-Chat animé réagissant aux notes + mini-jeu avec la balle néon Xbox.",
          "💻 Séparation des notes entre Xbox Store et Microsoft Store (PC App)."
        ]
      }
    ];
  }
  if (currentLang === "zh") {
    return [
      {
        ver: "v2.3 — 葡萄牙语支持、地区总计说明与反馈建议板",
        items: [
          "🛠️ 新增“反馈与建议”页面——报告扩展或网站问题，并为社区创意投票 (▲)。",
          "🇧🇷 新增完整葡萄牙语 (PT) 支持及巴西 XB Deals 商店链接。",
          "🌍 明确区分“Xbox Store 全球平均分”与“已收集地区总计 ⓘ”，并为特别版提供悬停说明。",
          "💬 与 🚫 完善了隐藏评分（少于 25 票的官方 API 数据）及下架地区的图例说明。",
          "🔍 通过游戏卡片直链与动态 SEO 元标签优化搜索引擎索引。",
          "🕒 在每个游戏详情页新增数据最后更新时间显示。"
        ]
      },
      {
        ver: "v2.2 — 目录功能升级与新语言",
        items: [
          "⭐ 收藏夹：无需注册账号，直接在本地浏览器保存喜爱的游戏。",
          "💎 冷门佳作：筛选本地评分较少但全球高分（≥ 4.2★）的优质游戏。",
          "⚖️ VS 对比：选择两款游戏并排比较全球评分、投票数及各国评价。",
          "🎲 随机推荐按钮与 🔗 产品详情页一键复制链接。",
          "🌍 新增德语 (DE) 和法语 (FR) 界面支持。"
        ]
      },
      {
        ver: "v2.1 — 赛博猫与 Xbox TV 频道",
        items: [
          "📺 顶部交互式 Xbox TV 显示器，实时轮播最新收录的游戏。",
          "🐱 根据评分做出表情反应的赛博猫 + 霓虹 Xbox 弹球小游戏。",
          "💻 独立展示 Xbox Store 与 Microsoft Store (PC App) 的评分数据。"
        ]
      }
    ];
  }
  if (currentLang === "ru") {
    return [
      {
        ver: "v2.3 — Португальский язык, сумма регионов и доска идей",
        items: [
          "🛠️ Добавлен раздел «Баги и идеи» — сообщайте об ошибках расширения или сайта и голосуйте (▲) за предложения.",
          "🇧🇷 Полная поддержка португальского языка (PT) и интеграция с бразильским магазином XB Deals.",
          "🌍 Чёткое разделение «Глобальный рейтинг Xbox Store» и «Сумма собранных регионов ⓘ» с подсказкой для спец-изданий.",
          "💬 и 🚫 Уточнённая легенда для скрытых оценок (<25 голосов из API) и недоступных регионов.",
          "🔍 Улучшена индексация благодаря прямым ссылкам на карточках игр и динамическим SEO-тегам.",
          "🕒 На страницу каждой игры добавлена дата последнего обновления данных."
        ]
      },
      {
        ver: "v2.2 — Обновление каталога и новые языки",
        items: [
          "⭐ Избранное: сохраняйте игры локально в браузере без регистрации.",
          "💎 Скрытые хиты: фильтр игр с малым числом локальных оценок, но высоким мировым рейтингом.",
          "⚖️ Сравнение VS: выберите две игры для сравнения оценок по странам бок о бок.",
          "🎲 Случайная игра и 🔗 Копировать ссылку на странице товара.",
          "🌍 Добавлены немецкий (DE) и французский (FR) языки интерфейса."
        ]
      },
      {
        ver: "v2.1 — Кибер-Кот и станция Xbox TV",
        items: [
          "📺 Интерактивный монитор Xbox TV в шапке с показом новинок базы.",
          "🐱 Анимированный Кибер-Кот с реакциями на оценки + мини-игра с неоновым мячом Xbox.",
          "💻 Раздельный учёт оценок Xbox Store и Microsoft Store (PC App)."
        ]
      }
    ];
  }
  return [
    {
      ver: "v2.3 — Portuguese Language, Regional Sum Info & Feedback Board",
      items: [
        "🛠️ Added the “Bugs & Ideas” board — report issues for the extension or Hub and upvote (▲) community suggestions.",
        "🇧🇷 Added full Portuguese (PT) localization alongside Brazilian XB Deals store integration.",
        "🌍 Clear distinction between “Global Xbox Store Average” and “Collected Regions Sum ⓘ” with an explanatory tooltip for special editions.",
        "💬 & 🚫 Clarified legend for hidden averages (<25 votes from official Xbox API) and delisted/unavailable regions.",
        "🔍 Improved search engine indexing with direct product links on game cards and dynamic SEO meta tags.",
        "🕒 Added the last data update date on every game details page."
      ]
    },
    {
      ver: "v2.2 — Catalog Upgrades & New Languages",
      items: [
        "⭐ Watchlist: save your favorite games locally in your browser without creating an account.",
        "💎 Hidden Gems: filter games with few local votes but high global ratings.",
        "⚖️ VS Comparison: select two games to compare global scores, votes, and country ratings side by side.",
        "🎲 Random game button & 🔗 Copy direct link on product pages.",
        "🌍 Added German (DE) and French (FR) interface languages."
      ]
    },
    {
      ver: "v2.1 — Cyber-Cat & Xbox TV Station",
      items: [
        "📺 Interactive Xbox TV monitor in the header showcasing latest database entries.",
        "🐱 Animated Cyber-Cat reacting to game ratings plus interactive Xbox ball mini-game.",
        "💻 Separate rating breakdowns for Xbox Store and Microsoft Store (PC App)."
      ]
    }
  ];
}

function showHubChangelogModal() {
  safeStorageSet("hub_seen_changelog", HUB_CHANGELOG_VER);
  const dot = document.getElementById("hub-wn-dot");
  if (dot) dot.style.display = "none";

  let modal = document.getElementById("hub-changelog-modal");
  if (modal) modal.remove();
  modal = document.createElement("div");
  modal.id = "hub-changelog-modal";
  modal.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.82); display:flex; align-items:center; justify-content:center; z-index:230; padding:16px;";

  const sections = getHubChangelogItems().map(rel =>
    "<div style='background:#0d1117; border:1px solid #26323d; border-radius:12px; padding:14px 16px; margin-bottom:12px;'>" +
      "<div style='font-weight:800; font-size:14px; color:#4ade80; margin-bottom:8px;'>" + escapeHtml(rel.ver) + "</div>" +
      "<ul style='margin:0; padding-left:18px; color:#e5e7eb; font-size:13px; line-height:1.55;'>" +
        rel.items.map(it => "<li style='margin-bottom:4px;'>" + escapeHtml(it) + "</li>").join("") +
      "</ul>" +
    "</div>"
  ).join("");

  modal.innerHTML =
    "<div style='background:#161b22; border:1px solid #30363d; border-radius:16px; max-width:540px; width:100%; padding:20px; color:#f3f4f6; box-shadow:0 20px 50px rgba(0,0,0,0.9); max-height:88vh; overflow-y:auto;'>" +
      "<div style='display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;'>" +
        "<h3 style='margin:0; font-size:17px; color:#fff;'>" + t("whatsNewBtn") + "</h3>" +
        "<button type='button' id='close-wn-m' style='background:#21262d; border:1px solid #374151; color:#d1d5db; border-radius:8px; padding:4px 10px; cursor:pointer; font-weight:700;'>✕</button>" +
      "</div>" +
      sections +
    "</div>";

  document.body.appendChild(modal);
  document.getElementById("close-wn-m").onclick = () => modal.remove();
  modal.onclick = (ev) => { if (ev.target === modal) modal.remove(); };
}

function updatePageSeoMeta(prod) {
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement("meta");
    metaDesc.name = "description";
    document.head.appendChild(metaDesc);
  }
  if (!prod) {
    document.title = t("title") + " — Global Reviews & Country Breakdown";
    metaDesc.content = t("subtitle");
    return;
  }
  const score = prod.ms_global_score != null && prod.ms_global_score > 0 ? Number(prod.ms_global_score).toFixed(1) + "★" : "";
  const votes = Number(prod.ms_total_votes || 0) > 0 ? " (" + formatVotes(prod.ms_total_votes) + " " + t("votes") + ")" : "";
  const badge = score ? " [" + score + votes + "]" : "";
  document.title = (prod.title || prod.id) + badge + " — " + t("title");
  const regions = Object.keys(prod.markets_data || {}).filter(k => (prod.markets_data[k]?.votes || 0) > 0).slice(0, 8).join(", ");
  metaDesc.content = (prod.title || prod.id) + badge + ". " + t("subtitle") + (regions ? " (" + regions + ")" : "");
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
  let hdrEl = document.getElementById("app-header");
  if (!hdrEl) {
    hdrEl = document.createElement("header");
    hdrEl.id = "app-header";
    document.body.prepend(hdrEl);
  }
  hdrEl.style.cssText = "background:linear-gradient(rgba(7, 25, 12, 0.30), rgba(7, 25, 12, 0.42)), url('banner.jpg') center/100% 100% no-repeat; padding:14px 20px 18px; border-bottom:1px solid #1f2937; position:sticky; top:0; z-index:100; box-shadow:0 8px 24px rgba(0,0,0,0.65);";

  let mainEl = document.getElementById("app-main");
  if (!mainEl) {
    mainEl = document.createElement("main");
    mainEl.id = "app-main";
    mainEl.style.cssText = "max-width:1100px; margin:22px auto; padding:0 20px 60px;";
    hdrEl.insertAdjacentElement("afterend", mainEl);
  }
  if (!mainEl.innerHTML.trim()) {
    mainEl.innerHTML = `<p style="color:#9ca3af;">${t("loading")}</p>`;
  }

  let tipEl = document.getElementById("hover-tooltip");
  if (!tipEl) {
    tipEl = document.createElement("div");
    tipEl.id = "hover-tooltip";
    tipEl.style.cssText = "display:none; position:fixed; z-index:9999; background:#181d23; color:#f9fafb; border:1px solid #374151; border-radius:12px; padding:12px 14px; box-shadow:0 12px 28px rgba(0,0,0,0.75); font-size:12px; pointer-events:none; min-width:210px; max-width:290px;";
    document.body.appendChild(tipEl);
  }

  hdrEl.innerHTML = `
      <div style="max-width:1100px; margin:0 auto; position:relative;">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px;">
          
          <div style="flex:1 1 560px; max-width:635px; min-width:300px; text-align:left;">
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
              <h1 style="margin:0; font-size:22px; color:#fff; display:flex; align-items:center; gap:10px;">
                <img src="logo.jpg" alt="Logo" style="width:30px; height:30px; border-radius:7px; object-fit:cover; box-shadow:0 2px 8px rgba(0,0,0,0.5);" />
                <span>${t("title")}</span>
              </h1>
              <div style="display:flex; gap:8px;">
                <button type="button" id="btn-whats-new" style="position:relative; background:rgba(17, 24, 39, 0.9); color:#86efac; border:1px solid #22c55e; padding:4px 10px; border-radius:7px; font-size:12px; font-weight:600; cursor:pointer;">
                  ${t("whatsNewBtn")}
                  <span id="hub-wn-dot" style="display:${safeStorageGet("hub_seen_changelog") === HUB_CHANGELOG_VER ? "none" : "inline-block"}; width:7px; height:7px; background:#4ade80; border-radius:50%; margin-left:4px; vertical-align:middle; box-shadow:0 0 6px #4ade80;"></span>
                </button>
                <a href="?view=feedback" id="btn-nav-feedback" style="background:rgba(17, 24, 39, 0.9); color:#93c5fd; border:1px solid #3b82f6; padding:4px 10px; border-radius:7px; text-decoration:none; font-size:12px; font-weight:600;">${t("feedbackBtn")}</a>
                <a href="${EXT_STORE_URL}" target="_blank" style="background:rgba(7, 41, 7, 0.9); color:#facc15; border:1px solid #facc15; padding:4px 10px; border-radius:7px; text-decoration:none; font-size:12px; font-weight:600;">
                  ${t("installBtn")}
                </a>
                <select id="lang-select" style="background:rgba(7, 41, 7, 0.9); color:#fff; border:1px solid #4ade80; padding:4px 8px; border-radius:7px; font-size:12px; cursor:pointer;">
                  <option value="pl" ${currentLang === "pl" ? "selected" : ""}>PL Polski</option>
                  <option value="en" ${currentLang === "en" ? "selected" : ""}>EN English</option>
                  <option value="es" ${currentLang === "es" ? "selected" : ""}>ES Español</option>
                  <option value="de" ${currentLang === "de" ? "selected" : ""}>DE Deutsch</option>
                  <option value="fr" ${currentLang === "fr" ? "selected" : ""}>FR Français</option>
                  <option value="zh" ${currentLang === "zh" ? "selected" : ""}>ZH 中文</option>
                  <option value="ru" ${currentLang === "ru" ? "selected" : ""}>RU Русский</option>
                  <option value="pt" ${currentLang === "pt" ? "selected" : ""}>PT Português</option>
                </select>
              </div>
            </div>

            <p style="margin:0 0 10px; color:#d1fae5; font-size:12.5px; line-height:1.35;">${t("subtitle")}</p>

            <div id="controls-bar" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
              <input id="search-input" type="text" value="${escapeHtml(searchQuery)}" placeholder="${t("searchPlaceholder")}"
                style="flex:1 1 220px; padding:8px 12px; border-radius:8px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:13px; outline:none;" />
              <select id="category-select" style="padding:8px 10px; border-radius:8px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:13px; cursor:pointer;">
                <option value="all" ${categoryFilter === "all" ? "selected" : ""}>${t("filterAll")}</option>
                <option value="games" ${categoryFilter === "games" ? "selected" : ""}>${t("filterGames")}</option>
                <option value="dlc" ${categoryFilter === "dlc" ? "selected" : ""}>${t("filterDlc")}</option>
                <option value="currency" ${categoryFilter === "currency" ? "selected" : ""}>${t("filterCurrency")}</option>
                <option value="apps" ${categoryFilter === "apps" ? "selected" : ""}>${t("filterApps")}</option>
              </select>
              <select id="sort-select" style="padding:8px 10px; border-radius:8px; border:1px solid #374151; background:rgba(17, 24, 39, 0.92); color:#fff; font-size:13px; cursor:pointer;">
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

          <div id="hub-tv-station-wrap" style="display:flex; align-items:center; gap:14px; position:relative; flex-shrink:0;">
            <div id="hub-tv-console-box" style="position:relative; width:246px; height:150px; flex-shrink:0; user-select:none;">
              <div style="position:absolute; left:14px; top:-11px; z-index:25; background:rgba(6, 78, 59, 0.96); border:1px solid #4ade80; color:#dcfce7; font-size:9.5px; font-weight:800; letter-spacing:0.5px; padding:2px 8px; border-radius:6px; box-shadow:0 2px 8px rgba(0,0,0,0.85); pointer-events:none; white-space:nowrap;">
                🕒 ${t("tvNewLabel")}
              </div>
              <img src="hub-tv-xbox.png" alt="Xbox TV" style="width:246px; height:150px; display:block; pointer-events:none; filter:drop-shadow(0 6px 14px rgba(0,0,0,0.75));" />
              <a id="hub-tv-screen-link" href="./" style="position:absolute; left:9px; top:10px; width:152px; height:89px; border-radius:4px; overflow:hidden; text-decoration:none; transition:opacity 0.14s ease; display:block; background:#090d11;"></a>
              <div id="hub-tv-pad-desk" style="position:absolute; left:32px; bottom:-24px; width:106px; height:68px; z-index:20; opacity:0; pointer-events:none; transform:translateY(-12px) scale(0.78); transition:opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);">
                <img src="hub-xbox-pad.png" alt="Xbox Controller" style="width:106px; height:68px; display:block; pointer-events:none; filter:drop-shadow(0 5px 10px rgba(0,0,0,0.85));" />
                <button id="hub-pad-prev" type="button" title="${t("tvPrevHint")}" style="opacity:0; transition:opacity 0.2s; position:absolute; left:4px; top:14px; width:42px; height:40px; background:transparent; border:none; cursor:pointer; border-radius:50%; color:rgba(74,222,128,0.85); font-size:12px; font-weight:900; text-shadow:0 0 6px #000;">◀</button>
                <button id="hub-pad-next" type="button" title="${t("tvNextHint")}" style="opacity:0; transition:opacity 0.2s; position:absolute; right:4px; top:14px; width:42px; height:40px; background:transparent; border:none; cursor:pointer; border-radius:50%; color:rgba(74,222,128,0.85); font-size:12px; font-weight:900; text-shadow:0 0 6px #000;">▶</button>
              </div>
            </div>

            <div id="hub-tv-stats-box" style="background:rgba(13, 18, 24, 0.88); border:1px solid #26323d; border-radius:12px; padding:8px 10px; width:146px; box-sizing:border-box; flex-shrink:0; box-shadow:0 6px 16px rgba(0,0,0,0.5);"></div>
          </div>

        </div>
      </div>
  `;

  const wnBtn = document.getElementById("btn-whats-new");
  if (wnBtn) wnBtn.addEventListener("click", showHubChangelogModal);
  const fbNavBtn = document.getElementById("btn-nav-feedback"); if (fbNavBtn) fbNavBtn.onclick = (e) => { e.preventDefault(); history.pushState(null, "", "?view=feedback"); openFeedbackBoard(); };
  document.getElementById("lang-select").addEventListener("change", async (e) => {
    currentLang = e.target.value;
    safeStorageSet("msgr_lang", currentLang);
    recomputeComputedTags();
    renderShell();
    renderCompareBar();
    updateXboxTvScreen(0, false);
    if (tvIntroPlayed) {
      const pd = document.getElementById("hub-tv-pad-desk");
      const pp = document.getElementById("hub-pad-prev");
      const pn = document.getElementById("hub-pad-next");
      if (pd) { pd.style.opacity = "1"; pd.style.pointerEvents = "auto"; }
      if (pp) pp.style.opacity = "1";
      if (pn) pn.style.opacity = "1";
    }
    await route();
    if (typeof window.mountHubCyberCat === "function") window.mountHubCyberCat(null, "reset");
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

  document.getElementById("category-select").addEventListener("change", (e) => {
    categoryFilter = e.target.value;
    renderGrid();
  });

  const padPrevBtn = document.getElementById("hub-pad-prev");
  const padNextBtn = document.getElementById("hub-pad-next");
  const padDesk = document.getElementById("hub-tv-pad-desk");
  const tvScreenLink = document.getElementById("hub-tv-screen-link");

  if (padPrevBtn) {
    padPrevBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (padDesk) {
        padDesk.style.transform = "scale(0.95) rotate(-3deg)";
        setTimeout(() => { if (padDesk) padDesk.style.transform = "none"; }, 140);
      }
      updateXboxTvScreen(-1, true);
    });
  }
  if (padNextBtn) {
    padNextBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (padDesk) {
        padDesk.style.transform = "scale(0.95) rotate(3deg)";
        setTimeout(() => { if (padDesk) padDesk.style.transform = "none"; }, 140);
      }
      updateXboxTvScreen(1, true);
    });
  }
  if (tvScreenLink) {
    tvScreenLink.addEventListener("click", (e) => {
      const pid = tvScreenLink.dataset.pid;
      if (pid) {
        e.preventDefault();
        history.pushState(null, "", "?id=" + encodeURIComponent(pid));
        openProduct(pid);
      }
    });
  }


}

function normalizeProductStats(p) {
  const markets = p.markets_data || {};
  const xboxEntries = Object.entries(markets)
    .filter(([k, v]) => !isMsAppCode(k) && v && Number(v.votes) > 0)
    .map(([, v]) => v);
  const entries = xboxEntries.length > 0 ? xboxEntries : Object.values(markets).filter((v) => v && Number(v.votes) > 0);
  let score = p.ms_global_score != null ? Number(p.ms_global_score) : null;
  let totalVotes = Number(p.ms_total_votes || 0);
  let isRegionalSum = false;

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

  if ((score === null || score === 0 || totalVotes === 0) && sumV > 0) {
    score = sumWeighted / sumV;
    totalVotes = sumV;
    isRegionalSum = true;
  } else if (sumV > 0 && totalVotes === sumV) {
    isRegionalSum = true;
  }

  return {
    ...p,
    ms_global_score: score,
    ms_total_votes: totalVotes,
    is_regional_sum: isRegionalSum,
    computed_tag: p.computed_tag || ""
  };
}

async function loadProducts() {
  const pageSize = 1000;
  let offset = 0;
  let data = [];
  while (true) {
    const res = await sbFetch(`products?select=*&order=updated_at.desc,id.asc&limit=${pageSize}&offset=${offset}`);
    if (!res.ok || !Array.isArray(res.data)) {
      allProducts = [];
      return false;
    }
    data = data.concat(res.data);
    if (res.data.length < pageSize) break;
    offset += pageSize;
  }

  allProducts = data.map(normalizeProductStats);

  recomputeComputedTags();
  updateXboxTvScreen(0, false);
  return true;
}

function renderGrid() {
  updatePageSeoMeta(null);
  const main = document.getElementById("app-main");
  const tooltip = document.getElementById("hover-tooltip");
  if (tooltip) tooltip.style.display = "none";

  const q = searchQuery.trim().toLowerCase();
  let list = allProducts.filter((p) => {
    if (hubQuickFilter === "fav" && !hubWatchlist.has(p.id)) return false;
    if (hubQuickFilter === "gems" && !isHiddenGemProduct(p)) return false;
    if (hubQuickFilter === "popular" && Number(p.ms_total_votes || 0) < hubMinVotes) return false;
    const tagUp = String(p.computed_tag || p.edition_tag || "").toUpperCase();
    const isDlcItem = (tagUp === "DLC" || tagUp === "DLC BUNDLE");
    if (categoryFilter === "dlc" && !isDlcItem) return false;
    if (categoryFilter === "currency" && tagUp !== "CURRENCY") return false;
    if (categoryFilter === "apps" && tagUp !== "APP") return false;
    if (categoryFilter === "games" && (isDlcItem || tagUp === "CURRENCY" || tagUp === "APP")) return false;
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

  const quickBar = `
    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:16px;">
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        <button type="button" class="qf-btn" data-qf="all" title="${t("hintAll")}" style="padding:6px 12px; border-radius:999px; border:1px solid ${hubQuickFilter === "all" ? "#22c55e" : "#30363d"}; background:${hubQuickFilter === "all" ? "#16a34a" : "#181d23"}; color:#fff; font-size:12px; font-weight:700; cursor:pointer;">🌐 ${t("filterAll")}</button>
        <button type="button" class="qf-btn" data-qf="fav" title="${t("hintFav")}" style="padding:6px 12px; border-radius:999px; border:1px solid ${hubQuickFilter === "fav" ? "#22c55e" : "#30363d"}; background:${hubQuickFilter === "fav" ? "#16a34a" : "#181d23"}; color:#fff; font-size:12px; font-weight:700; cursor:pointer;">${t("favFilter")} (${hubWatchlist.size})</button>
        <button type="button" class="qf-btn" data-qf="gems" title="${t("hintGems")}" style="padding:6px 12px; border-radius:999px; border:1px solid ${hubQuickFilter === "gems" ? "#22c55e" : "#30363d"}; background:${hubQuickFilter === "gems" ? "#16a34a" : "#181d23"}; color:#fff; font-size:12px; font-weight:700; cursor:pointer;">${t("gemsFilter")}</button>
        <div style="display:inline-flex; align-items:center; border-radius:999px; border:1px solid ${hubQuickFilter === "popular" ? "#22c55e" : "#30363d"}; background:${hubQuickFilter === "popular" ? "#16a34a" : "#181d23"}; overflow:hidden;">
          <button type="button" class="qf-btn" data-qf="popular" title="${t("hintPop")}" style="padding:6px 8px 6px 12px; border:none; background:transparent; color:#fff; font-size:12px; font-weight:700; cursor:pointer;">🔥 ${formatVotes(hubMinVotes)}+ ${t("votes")}</button>
          <select id="qf-votes-select" aria-label="Min votes" style="padding:5px 8px 5px 2px; border:none; border-left:1px solid rgba(255,255,255,0.22); background:transparent; color:#fff; font-size:12px; font-weight:800; cursor:pointer; outline:none;">
            <option value="100" style="background:#181d23; color:#fff;" ${hubMinVotes === 100 ? "selected" : ""}>100+</option>
            <option value="1000" style="background:#181d23; color:#fff;" ${hubMinVotes === 1000 ? "selected" : ""}>1 000+</option>
            <option value="10000" style="background:#181d23; color:#fff;" ${hubMinVotes === 10000 ? "selected" : ""}>10 000+</option>
            <option value="100000" style="background:#181d23; color:#fff;" ${hubMinVotes === 100000 ? "selected" : ""}>100 000+</option>
          </select>
        </div>
      </div>
      <button type="button" id="btn-rnd-game" title="${t("hintRnd")}" style="padding:6px 13px; border-radius:999px; border:1px solid #facc15; background:rgba(250,204,21,0.12); color:#facc15; font-size:12px; font-weight:700; cursor:pointer;">${t("randomPick")}</button>
    </div>`;
  if (list.length === 0) {
    main.innerHTML = quickBar + `<p style="text-align:center; color:#9ca3af; padding:40px 0;">${t("empty")}</p>`;
    document.querySelectorAll(".qf-btn").forEach(b => b.onclick = () => { hubQuickFilter = b.dataset.qf; renderGrid(); });
    const vSelE = document.getElementById("qf-votes-select");
    if (vSelE) vSelE.onchange = (ev) => { hubMinVotes = Number(ev.target.value) || 100; safeStorageSet("hub_min_votes", String(hubMinVotes)); hubQuickFilter = "popular"; renderGrid(); };
    if (typeof window.mountHubCyberCat === "function") window.mountHubCyberCat();
    return;
  }

  main.innerHTML = quickBar + `
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(235px, 1fr)); gap:18px;">
      ${list
        .map((p) => {
          const scoreStr = p.ms_global_score != null && p.ms_global_score > 0 ? Number(p.ms_global_score).toFixed(1) : "—";
          const votesStr = formatVotes(p.ms_total_votes || 0);
          const img = sanitizeImageUrl(p.image_url || p.cover_url || "");
          const regionsCount = Object.keys(p.markets_data || {}).length;
          return `
            <div role="link" tabindex="0" class="game-card" data-id="${escapeHtml(p.id)}"
               style="display:flex; flex-direction:column; background:#181d23; border:1px solid #262d37; border-radius:14px; overflow:hidden; text-decoration:none; color:inherit; cursor:pointer; transition:transform 0.15s, border-color 0.15s;">
              <div style="position:relative; width:100%; height:145px; background:#0f1318; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                ${
                  img
                    ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.style.display='none'" style="width:100%; height:100%; object-fit:cover;" />`
                    : `<span style="font-size:32px; opacity:0.35;">🎮</span>`
                }
                <div style="position:absolute; top:8px; left:8px; display:flex; gap:4px; flex-wrap:wrap;">
                  ${getPlatformBadgeHtml(p.platform, true)}
                  ${getEditionBadgeHtml((String(p.computed_tag || "").toUpperCase() === "BUNDLE" && /(dlc|season\s*pass|expansion\s*pass|add-?on)/i.test(p.title || "")) ? "DLC BUNDLE" : p.computed_tag, true)}
                </div>
              </div>
              <div style="padding:14px; display:flex; flex-direction:column; flex:1; justify-content:space-between; gap:10px;">
                <a href="?id=${encodeURIComponent(p.id)}" style="font-weight:700; font-size:15px; line-height:1.3; color:#f9fafb; text-decoration:none; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                  ${escapeHtml(p.title || p.id)}
                </a>
                <div style="display:flex; align-items:center; justify-content:space-between; border-top:1px solid #262d37; padding-top:10px;">
                  <div style="display:flex; align-items:center; gap:6px;">
                    <span style="color:#facc15; font-weight:800; font-size:16px;">${scoreStr} ★</span>
                    <span style="color:#9ca3af; font-size:12px;">(${votesStr})</span>
                  </div>
                  ${regionsCount > 0 ? `<span style="font-size:11px; color:#6ee7b7; background:#064e3b; padding:2px 7px; border-radius:999px;">🌍 ${regionsCount}</span>` : ""}
                <button type="button" class="card-fav-btn" data-id="${escapeHtml(p.id)}" title="${t("favFilter")}" style="background:${hubWatchlist.has(p.id) ? "rgba(250,204,21,0.18)" : "#0f1318"}; color:${hubWatchlist.has(p.id) ? "#facc15" : "#9ca3af"}; border:1px solid ${hubWatchlist.has(p.id) ? "#eab308" : "#374151"}; border-radius:6px; padding:2px 6px; font-size:11px; font-weight:700; cursor:pointer;">${hubWatchlist.has(p.id) ? "★" : "☆"}</button>
                <button type="button" class="card-cmp-btn" data-id="${escapeHtml(p.id)}" title="${t("compareBtn")}" style="background:${hubCompareIds.includes(p.id) ? "rgba(34,197,94,0.2)" : "#0f1318"}; color:${hubCompareIds.includes(p.id) ? "#4ade80" : "#9ca3af"}; border:1px solid ${hubCompareIds.includes(p.id) ? "#22c55e" : "#374151"}; border-radius:6px; padding:2px 6px; font-size:11px; font-weight:700; cursor:pointer;">⚖️</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;

  document.querySelectorAll(".qf-btn").forEach(b => { b.onclick = () => { hubQuickFilter = b.dataset.qf; renderGrid(); }; });
  const vSel = document.getElementById("qf-votes-select");
  if (vSel) vSel.onchange = (ev) => { hubMinVotes = Number(ev.target.value) || 100; safeStorageSet("hub_min_votes", String(hubMinVotes)); hubQuickFilter = "popular"; renderGrid(); };
  const rndG = document.getElementById("btn-rnd-game");
  if (rndG) rndG.onclick = () => {
    const pool = allProducts.filter(x => Number(x.ms_global_score || 0) >= 4.0);
    const src = pool.length ? pool : allProducts;
    if (!src.length) return;
    const pick = src[Math.floor(Math.random() * src.length)];
    history.pushState(null, "", "?id=" + encodeURIComponent(pick.id));
    openProduct(pick.id);
  };
  document.querySelectorAll(".card-fav-btn").forEach(b => { b.onclick = (ev) => toggleHubWatchlist(b.dataset.id, ev); });
  document.querySelectorAll(".card-cmp-btn").forEach(b => { b.onclick = (ev) => toggleHubCompare(b.dataset.id, ev); });
  attachHoverTooltips();
  if (typeof window.mountHubCyberCat === "function") window.mountHubCyberCat();
}

function renderTooltipGroupRows(entries, isApp) {
  const codeColor = isApp ? "#60a5fa" : "#4ade80";
  return entries
    .map(([code, info]) => {
      const label = isApp ? formatAppRegionLabel(code) : formatRegionLabel(code);
      const tipIcon = info.unavailable ? " 🚫" : ((!isApp && (info.isCommentsOnly || info.hidden || (info.votes > 0 && info.votes < 25))) ? " 💬" : "");
      return `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; margin:3px 0; padding:2px 4px; border-radius:4px; background:${isApp ? "rgba(30, 58, 138, 0.22)" : "rgba(6, 78, 59, 0.22)"};">
          <span style="color:${codeColor}; font-weight:700;">${escapeHtml(label)}${tipIcon}</span>
          <span style="color:${codeColor}; font-weight:700;">${getMarketRating(info).toFixed(1)}★ <span style="color:#9ca3af; font-weight:400; font-size:11px;">(${formatVotes(info.votes)})</span></span>
        </div>
      `;
    })
    .join("");
}

function attachHoverTooltips() {
  const tooltip = document.getElementById("hover-tooltip");
  const main = document.getElementById("app-main");
  if (!tooltip || !main || main.dataset.tooltipBound === "1") return;
  main.dataset.tooltipBound = "1";

  let activeCard = null;

  main.addEventListener("mouseover", (e) => {
    if (!document.querySelector(".game-card")) { tooltip.style.display = "none"; return; }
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

  main.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.closest("button")) return;
    const card = e.target.closest(".game-card");
    if (!card) return;
    const id = card.getAttribute("data-id");
    if (id) {
      e.preventDefault();
      tooltip.style.display = "none";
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
      const regionIcon = info.unavailable ? " 🚫" : ((!isAppSection && (info.isCommentsOnly || info.hidden || (info.votes > 0 && info.votes < 25))) ? " 💬" : "");
      return `
        <div style="background:#181d23; border:1px solid ${isAppSection ? "#1e3a8a" : "#14532d"}; border-radius:10px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <span style="font-weight:700; color:${badgeColor};">${escapeHtml(label)}${regionIcon}</span>
          <span style="color:#facc15; font-weight:700;">${getMarketRating(info).toFixed(1)}★ <span style="color:#9ca3af; font-weight:400; font-size:12px;">(${formatVotes(info.votes)})</span></span>
        </div>
      `;
    })
    .join("");
}

async function openProduct(productId, skipCatMount = false) {
  const reqId = ++activeProductReqId;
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
    if (reqId !== activeProductReqId) return;
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      prod = normalizeProductStats(res.data[0]);
      if (!prod.computed_tag) {
        const allM = Object.entries(prod.markets_data || {}).filter(([, v]) => v && v.votes > 0);
        const xEntries = allM.filter(([c]) => !isMsAppCode(c));
        const aEntries = allM.filter(([c]) => isMsAppCode(c));
        const isSpecialTitle = /(deluxe|ultimate|gold|complete|edition|bundle|pack|goty)/i.test(prod.title || "");
        const isAppDirect = isNonGameUtilityApp(prod, xEntries, aEntries);
        const cleanEdTag = (String(prod.edition_tag || "").toUpperCase() === "APP" && !isAppDirect) ? "" : (prod.edition_tag || ""); prod.computed_tag = cleanEdTag || (isAppDirect ? "APP" : (!isSpecialTitle ? "BASE_GAME" : ""));
      }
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

  if (reqId !== activeProductReqId) return;
  const reviewsRes = await sbFetch("reviews?product_id=eq." + encodeURIComponent(String(prod.id || safeId)) + "&order=created_at.desc");
  if (reqId !== activeProductReqId) return;
  const reviews = reviewsRes.ok && Array.isArray(reviewsRes.data) ? reviewsRes.data : [];
  const reviewsLoadFailed = !reviewsRes.ok;

  updatePageSeoMeta(prod);
  const score = prod.ms_global_score != null && prod.ms_global_score > 0 ? Number(prod.ms_global_score).toFixed(1) : "—";
  const votes = formatVotes(prod.ms_total_votes || 0);
  const scoreHeaderLabel = prod.is_regional_sum ? t("regionalSumLabel") : t("globalLabel");
  const img = sanitizeImageUrl(prod.image_url || prod.cover_url || "");

  const isPcOnly = isPcPlatform(prod.platform);
  const allMarkets = Object.entries(prod.markets_data || {}).filter(([, v]) => v && v.votes > 0);
  const xboxEntries = isPcOnly ? [] : allMarkets.filter(([code]) => !isMsAppCode(code)).sort(compareMarketsByStars);
  const appEntries = isPcOnly ? allMarkets.sort(compareMarketsByStars) : allMarkets.filter(([code]) => isMsAppCode(code)).sort(compareMarketsByStars);
  const hasHiddenXbox = xboxEntries.some(([, info]) => !info.unavailable && (info.isCommentsOnly || info.hidden || (info.votes > 0 && info.votes < 25)));
  const hasUnavailableXbox = xboxEntries.some(([, info]) => Boolean(info.unavailable));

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
      <button type="button" id="btn-det-fav" style="background:#181d23; color:${hubWatchlist.has(prod.id) ? "#facc15" : "#e5e7eb"}; border:1px solid #374151; border-radius:8px; padding:6px 12px; font-size:12px; font-weight:700; cursor:pointer;">${hubWatchlist.has(prod.id) ? "★ " + t("favFilter") : "☆ " + t("favFilter")}</button>
      <button type="button" id="btn-det-share" style="background:#181d23; color:#e5e7eb; border:1px solid #374151; border-radius:8px; padding:6px 12px; font-size:12px; font-weight:700; cursor:pointer;">${t("shareGameBtn")}</button>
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
            <span>ID: ${escapeHtml(prod.id)}</span>${prod.updated_at ? `<span>• 🕒 ${t("updatedLabel")} ${escapeHtml(new Date(prod.updated_at).toLocaleDateString(getLocaleParams().hl))}</span>` : ""}
            ${getPlatformBadgeHtml(prod.platform, false)}
            ${getEditionBadgeHtml((String(prod.computed_tag || "").toUpperCase() === "BUNDLE" && /(dlc|season\s*pass|expansion\s*pass|add-?on)/i.test(prod.title || "")) ? "DLC BUNDLE" : prod.computed_tag, false)}
          </div>
          ${storeButtonsHtml}
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        ${
          (isPcOnly || isNonGameUtilityApp(prod, xboxEntries, appEntries) || (score === "—" && appAvgScore))
            ? `
              <div style="background:rgba(30, 58, 138, 0.35); border:1px solid #2563eb; border-radius:14px; padding:14px 24px; text-align:center; min-width:210px;">
                <div style="font-size:28px; font-weight:800; color:#60a5fa;">${score !== "—" ? score : (appAvgScore || "—")} / 5 ★</div>
                <div style="font-size:12px; color:#bfdbfe; margin-top:4px;">${t("msAppGlobalLabel")} (${score !== "—" ? votes : formatVotes(appTotalVotes)} ${t("votes")})</div>
              </div>
            `
            : `
              <div style="background:rgba(6, 78, 59, 0.35); border:1px solid #15803d; border-radius:14px; padding:14px 24px; text-align:center; min-width:210px;">
                <div style="font-size:28px; font-weight:800; color:#facc15;">${score} / 5 ★</div>
                <div ${prod.is_regional_sum ? `title="${escapeHtml(t("regionalSumTip"))}"` : ""} style="font-size:12px; color:#d1fae5; margin-top:4px; ${prod.is_regional_sum ? "cursor:help; text-decoration:underline dotted rgba(209,250,229,0.55); text-underline-offset:3px;" : ""}">${scoreHeaderLabel}${prod.is_regional_sum ? " ⓘ" : ""} (${votes} ${t("votes")})</div>
              </div>
              ${msAppBoxHtml}
            `
        }
      </div>
    </div>

    <section style="margin-bottom:30px;">
      ${(hasHiddenXbox || hasUnavailableXbox) ? `<div style="margin:0 0 16px; font-size:12px; color:#9ca3af; display:flex; flex-direction:column; gap:4px;">
        ${hasHiddenXbox ? `<span>${t("hiddenLegend")}</span>` : ""}
        ${hasUnavailableXbox ? `<span>${t("unavailableLegend")}</span>` : ""}
      </div>` : ""}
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

  const dFavBtn = document.getElementById("btn-det-fav");
  if (dFavBtn) dFavBtn.onclick = () => { toggleHubWatchlist(prod.id); dFavBtn.textContent = hubWatchlist.has(prod.id) ? "★ " + t("favFilter") : "☆ " + t("favFilter"); dFavBtn.style.color = hubWatchlist.has(prod.id) ? "#facc15" : "#e5e7eb"; };
  const dShrBtn = document.getElementById("btn-det-share");
  if (dShrBtn) dShrBtn.onclick = () => { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(window.location.href).then(() => { dShrBtn.textContent = t("shareCopied"); setTimeout(() => { dShrBtn.textContent = t("shareGameBtn"); }, 1800); }).catch(() => {}); } };
  document.getElementById("review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const submitBtn = formEl.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.disabled) return;

    const errEl = document.getElementById("review-error");
    if (errEl) errEl.style.display = "none";

    const author = (document.getElementById("rev-nick").value.trim() || "Player").slice(0, 40);
    const rating = Math.min(5, Math.max(1, Math.round(Number(document.getElementById("rev-rating").value) || 5)));
    const comment = document.getElementById("rev-text").value.trim().slice(0, 2000);
    if (!comment) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.6";
    }

    const res = await sbFetch("reviews", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ product_id: prod.id, author, rating, comment })
    });

    if (!res.ok) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
      }
      if (errEl) errEl.style.display = "block";
      return;
    }
    await openProduct(prod.id, true);
    if (typeof window.mountHubCyberCat === "function") window.mountHubCyberCat("thumbUp", "review");
  });

  const tipAfter = document.getElementById("hover-tooltip");
  if (tipAfter) { tipAfter.style.display = "none"; tipAfter.innerHTML = ""; }
  if (!skipCatMount && typeof window.mountHubCyberCat === "function") window.mountHubCyberCat(null, "detail");
}

let fbCatFilter = "all";
let fbUpvotedIds = new Set(JSON.parse(safeStorageGet("hub_fb_upvoted") || "[]"));

async function openFeedbackBoard() {
  const main = document.getElementById("app-main");
  const tooltip = document.getElementById("hover-tooltip");
  if (tooltip) tooltip.style.display = "none";
  document.title = t("fbPageTitle") + " — " + t("title");
  main.innerHTML = `<p style="color:#9ca3af;">${t("loading")}</p>`;

  const res = await sbFetch("feedback_items?select=*&order=votes_count.desc,created_at.desc&limit=200");
  const items = (res.ok && Array.isArray(res.data)) ? res.data : [];
  const filtered = items.filter(it => fbCatFilter === "all" || it.category === fbCatFilter);

  const badge = (txt, bg, brd, col, pill) => `<span style="background:${bg}; border:1px solid ${brd}; color:${col}; font-size:11px; font-weight:700; padding:2px 8px; border-radius:${pill ? "999px" : "6px"};">${txt}</span>`;
  const catB = c => c === "bug" ? badge(t("fbCatBug"), "rgba(153,27,27,0.5)", "#ef4444", "#fecaca") : (c === "data" ? badge(t("fbCatData"), "rgba(146,64,14,0.5)", "#f59e0b", "#fde68a") : badge(t("fbCatFeat"), "rgba(6,78,59,0.55)", "#22c55e", "#bbf7d0"));
  const tgtB = g => g === "hub" ? badge("🌐 " + t("fbTargetHub"), "#1e293b", "#475569", "#cbd5e1") : badge("🧩 " + t("fbTargetExt"), "#172554", "#3b82f6", "#93c5fd");
  const stB = s => s === "done" ? badge(t("fbStatusDone"), "rgba(22,163,74,0.25)", "#4ade80", "#4ade80", 1) : (s === "planned" ? badge("⏳ " + t("fbStatusPlanned"), "rgba(234,179,8,0.2)", "#facc15", "#fde047", 1) : badge(t("fbStatusOpen"), "rgba(107,114,128,0.2)", "#4b5563", "#9ca3af", 1));
  const flt = (cat, lbl, cnt) => `<button type="button" class="fb-flt-btn" data-cat="${cat}" style="padding:6px 13px; border-radius:999px; border:1px solid ${fbCatFilter === cat ? "#22c55e" : "#30363d"}; background:${fbCatFilter === cat ? "#16a34a" : "#181d23"}; color:#fff; font-size:12px; font-weight:700; cursor:pointer;">${lbl}${cnt != null ? " (" + cnt + ")" : ""}</button>`;

  const listHtml = filtered.length === 0 ? `<p style="color:#9ca3af; text-align:center; padding:30px 0;">${t("fbEmpty")}</p>` : filtered.map(it => {
    const v = fbUpvotedIds.has(Number(it.id));
    return `<div style="background:#181d23; border:1px solid #262d37; border-radius:14px; padding:16px; display:flex; align-items:flex-start; gap:16px;">
      <button type="button" class="fb-upvote-btn" data-id="${it.id}" data-votes="${it.votes_count || 0}" ${v ? "disabled" : ""} title="${v ? t("fbVotedTip") : t("fbVoteTip")}" style="min-width:54px; padding:8px 6px; border-radius:10px; border:1px solid ${v ? "#22c55e" : "#374151"}; background:${v ? "rgba(34,197,94,0.18)" : "#111418"}; color:${v ? "#4ade80" : "#e5e7eb"}; cursor:${v ? "default" : "pointer"}; display:flex; flex-direction:column; align-items:center; gap:2px; font-weight:800;">
        <span style="font-size:13px; line-height:1;">▲</span><span style="font-size:14px;">${Number(it.votes_count || 0)}</span>
      </button>
      <div style="flex:1; min-width:0;">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-bottom:6px;">${catB(it.category)}${tgtB(it.target)}${stB(it.status)}<span style="font-size:11px; color:#6b7280; margin-left:auto;">${escapeHtml(it.author || "Player")} • ${escapeHtml((it.created_at || "").slice(0, 10))}</span></div>
        <div style="font-weight:700; font-size:15px; color:#f9fafb; margin-bottom:5px;">${escapeHtml(it.title)}</div>
        <div style="font-size:13px; color:#d1d5db; line-height:1.45; white-space:pre-line;">${escapeHtml(it.description)}</div>
      </div>
    </div>`;
  }).join("");

  main.innerHTML = `<div style="max-width:900px; margin:0 auto; padding:10px 0;">
    <a href="./" id="fb-back-home" style="display:inline-block; margin-bottom:14px; color:#4ade80; text-decoration:none; font-size:14px; font-weight:600;">${t("backBtn")}</a>
    <h2 style="font-size:22px; font-weight:800; color:#f9fafb; margin:0 0 6px;">${t("fbPageTitle")}</h2>
    <p style="color:#9ca3af; font-size:13px; margin:0 0 22px; line-height:1.5;">${t("fbPageSub")}</p>
    <div style="background:#181d23; border:1px solid #262d37; border-radius:14px; padding:18px; margin-bottom:26px;">
      <h3 style="font-size:15px; font-weight:700; color:#f9fafb; margin:0 0 12px;">${t("fbNewTitle")}</h3>
      <form id="fb-submit-form" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <select id="fb-cat" style="flex:1 1 180px; padding:8px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px;"><option value="feature">${t("fbCatFeat")}</option><option value="bug">${t("fbCatBug")}</option><option value="data">${t("fbCatData")}</option></select>
          <select id="fb-target" style="flex:1 1 180px; padding:8px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px;"><option value="extension">${t("fbTargetExt")}</option><option value="hub">${t("fbTargetHub")}</option></select>
          <input id="fb-author" type="text" maxlength="40" placeholder="${t("nickPlaceholder")}" style="flex:1 1 160px; padding:8px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px;" />
        </div>
        <input id="fb-title" type="text" required minlength="3" maxlength="120" placeholder="${t("fbTitlePh")}" style="padding:9px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px;" />
        <textarea id="fb-desc" rows="3" required minlength="5" maxlength="1000" placeholder="${t("fbDescPh")}" style="padding:9px 12px; border-radius:8px; border:1px solid #374151; background:#111418; color:#fff; font-size:13px; resize:vertical;"></textarea>
        <button type="submit" style="align-self:flex-start; padding:9px 18px; border-radius:8px; border:1px solid #22c55e; background:#16a34a; color:#fff; font-size:13px; font-weight:700; cursor:pointer;">${t("fbSubmit")}</button>
      </form>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px;">${flt("all", t("fbFilterAll"), items.length)}${flt("feature", t("fbCatFeat"))}${flt("bug", t("fbCatBug"))}${flt("data", t("fbCatData"))}</div>
    <div style="display:flex; flex-direction:column; gap:12px;">${listHtml}</div>
  </div>`;

  document.getElementById("fb-back-home").onclick = e => { e.preventDefault(); history.pushState(null, "", "./"); renderGrid(); };
  document.querySelectorAll(".fb-flt-btn").forEach(b => b.onclick = () => { fbCatFilter = b.dataset.cat; openFeedbackBoard(); });
  document.querySelectorAll(".fb-upvote-btn").forEach(b => b.onclick = async () => {
    const id = Number(b.dataset.id);
    if (!id || fbUpvotedIds.has(id)) return;
    b.disabled = true;
    const up = await sbFetch("feedback_items?id=eq." + id, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ votes_count: Number(b.dataset.votes || 0) + 1 }) });
    if (up.ok) { fbUpvotedIds.add(id); safeStorageSet("hub_fb_upvoted", JSON.stringify(Array.from(fbUpvotedIds))); openFeedbackBoard(); } else b.disabled = false;
  });
  document.getElementById("fb-submit-form").onsubmit = async e => {
    e.preventDefault();
    if (Date.now() - Number(safeStorageGet("hub_fb_last_post") || 0) < 45000) return;
    e.currentTarget.querySelector("button").disabled = true;
    const ins = await sbFetch("feedback_items", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ category: document.getElementById("fb-cat").value, target: document.getElementById("fb-target").value, author: (document.getElementById("fb-author").value.trim() || "Player").slice(0, 40), title: document.getElementById("fb-title").value.trim().slice(0, 120), description: document.getElementById("fb-desc").value.trim().slice(0, 1000), votes_count: 1, status: "open" }) });
    if (ins.ok) { safeStorageSet("hub_fb_last_post", String(Date.now())); openFeedbackBoard(); } else { e.currentTarget.querySelector("button").disabled = false; alert(t("errorReview")); }
  };
}

async function route() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("view") === "feedback") { await openFeedbackBoard(); return; }
  const hash = location.hash || "";
  const match = hash.match(/product\/([a-zA-Z0-9_-]+)/i) || hash.match(/product=([a-zA-Z0-9_-]+)/i);
  const pid = params.get("id") || (match ? match[1].toUpperCase() : null);

  if (pid) {
    await openProduct(pid);
  } else {
    renderGrid();
  }
}

window.addEventListener("popstate", () => route().catch(console.error));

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

(function initHubCyberCat() {
  let catFlowTimer = null;
  let catBoredTimer = null;
  let catAnimTimer = null;
  let ballAnimFrame = null;
  let isScoutZipperActive = false;
  let isTvIntroActive = false;
  let isTilePatrolActive = false;
  let currentScoutSide = "right";
  let tileVisitsCount = 0;
  let lastTileIndex = -1;
  let lastEdgeKey = "";
  let maxMissesBeforeCatch = 2;
  let ballThrowCount = 0;
  let psPrankCount = 0; let bottomPrankBag = []; let bannerPrankBag = [];
  let targetBallCard = null;
  let targetBallSide = "right";
  const SCALE = 0.55;

  const CAT_STATES = {
    onlyWalk: {
      dx: 0, dy: 0,
      file: "cat-only-walk.png",
      frameW: 140, frameH: 140, frames: 3,
      cssClass: "",
      sequence: [0, 1, 2, 1],
      durations: [110, 110, 110, 110]
    },
    loungerSit: {
      dx: 0, dy: 0,
      file: "cat-lounger-sit.png",
      frameW: 190, frameH: 180, frames: 2,
      cssClass: "",
      sequence: [0, 1],
      durations: [150, 170]
    },
    loungerStandUp: {
      dx: 0, dy: 0,
      file: "cat-lounger-sit.png",
      frameW: 190, frameH: 180, frames: 2,
      cssClass: "",
      sequence: [1, 0],
      durations: [150, 140]
    },
    loungerGrumpy: {
      dx: 0, dy: 0,
      file: "cat-lounger-grumpy.png",
      frameW: 190, frameH: 180, frames: 2,
      cssClass: "",
      sequence: [0, 1, 1],
      durations: [220, 320, 280]
    },
    tvPortal: {
      dx: 0, dy: 0,
      file: "cat-tv-portal.png",
      frameW: 140, frameH: 150, frames: 4,
      cssClass: "",
      sequence: [0, 1, 2, 3],
      durations: [115, 125, 135, 165]
    },
    tvPortalClose: {
      dx: 0, dy: 0,
      file: "cat-tv-portal.png",
      frameW: 140, frameH: 150, frames: 4,
      cssClass: "",
      sequence: [3, 2, 1, 0],
      durations: [130, 125, 120, 115]
    },
    tvShockStand: {
      dx: 0, dy: 0,
      file: "cat-tv-shock.png",
      frameW: 140, frameH: 140, frames: 3,
      cssClass: "",
      sequence: [0, 1, 2, 1],
      durations: [260, 480, 520, 420]
    },
    tvWalk: {
      dx: 0, dy: 0,
      file: "cat-tv-walk.png",
      frameW: 140, frameH: 140, frames: 3,
      cssClass: "",
      sequence: [0, 1, 2, 1],
      durations: [110, 110, 110, 110]
    },
    tvGamepad: {
      dx: 0, dy: 0,
      file: "cat-tv-gamepad.png",
      frameW: 140, frameH: 140, frames: 4,
      cssClass: "",
      sequence: [0, 1, 2, 3, 2],
      durations: [190, 170, 190, 220, 180]
    },
    tvPutdown: {
      dx: 0, dy: 0,
      file: "cat-tv-putdown.png",
      frameW: 160, frameH: 140, frames: 2,
      cssClass: "",
      sequence: [0, 1],
      durations: [350, 450]
    },
    loungerAlert: {
      dx: 0, dy: 0,
      file: "cat-hub-scene.png",
      frameW: 190, frameH: 180, frames: 6,
      cssClass: "",
      sequence: [3, 5, 3, 5],
      durations: [260, 320, 260, 340]
    },
    ballJuggle: {
      dx: 0, dy: 0,
      file: "cat-ball-juggle.png",
      frameW: 140, frameH: 140, frames: 3,
      cssClass: "",
      sequence: [0, 1, 2, 1, 0],
      durations: [320, 300, 360, 300, 320]
    },
    ballCatch: {
      dx: 0, dy: 0,
      file: "cat-ball-catch.png",
      frameW: 140, frameH: 140, frames: 3,
      cssClass: "",
      sequence: [0, 1, 2, 2],
      durations: [420, 480, 650, 750]
    },
    sidePeekIn: {
      dx: 0, dy: 0,
      file: "cat-side-peek.png",
      frameW: 140, frameH: 140, frames: 8,
      cssClass: "",
      sequence: [0, 1, 2, 3],
      durations: [260, 280, 340, 1150]
    },
    sideShock: {
      dx: 0, dy: 0,
      file: "cat-side-peek.png",
      frameW: 140, frameH: 140, frames: 8,
      cssClass: "",
      sequence: [4, 3, 4],
      durations: [1750, 550, 1950]
    },
    sideChuckle: {
      dx: 0, dy: 0,
      file: "cat-side-peek.png",
      frameW: 140, frameH: 140, frames: 8,
      cssClass: "",
      sequence: [5, 3, 5],
      durations: [1750, 550, 1950]
    },
    sideYawn: {
      dx: 0, dy: 0,
      file: "cat-side-peek.png",
      frameW: 140, frameH: 140, frames: 8,
      cssClass: "",
      sequence: [6, 3, 6],
      durations: [1850, 600, 2050]
    },
    sidePurr: {
      dx: 0, dy: 0,
      file: "cat-side-peek.png",
      frameW: 140, frameH: 140, frames: 8,
      cssClass: "",
      sequence: [7, 3, 7],
      durations: [950, 320, 1100]
    },
    sidePeekOut: {
      dx: 0, dy: 0,
      file: "cat-side-peek.png",
      frameW: 140, frameH: 140, frames: 8,
      cssClass: "",
      sequence: [3, 2, 1, 0],
      durations: [260, 260, 240, 240]
    },
    sceneOpen: {
      dx: 0, dy: 0,
      file: "cat-hub-scene.png",
      frameW: 190, frameH: 180, frames: 6,
      cssClass: "",
      sequence: [0, 1, 2, 3],
      durations: [115, 125, 140, 160]
    },
    sceneChill: {
      dx: 0, dy: 0,
      file: "cat-lounger-chill.png",
      frameW: 190, frameH: 180, frames: 2,
      cssClass: "",
      sequence: new Array(0, 1, 0, 1),
      durations: new Array(1400, 1900, 1200, 2200)
    },
    sceneClose: {
      dx: 0, dy: 0,
      file: "cat-hub-scene.png",
      frameW: 190, frameH: 180, frames: 6,
      cssClass: "",
      sequence: [5, 1, 0],
      durations: [140, 125, 115]
    },
    peek: {
      dx: 0, dy: 0,
      file: "cat-peek.png",
      frameW: 140, frameH: 136, frames: 4,
      cssClass: "anim-breathe",
      sequence: [0, 1, 2, 3],
      durations: [120, 110, 110, 220]
    },
    lookDown: {
      dx: 0, dy: 0,
      file: "cat-look-down.png",
      frameW: 140, frameH: 136, frames: 4,
      cssClass: "",
      sequence: [0, 1, 2, 3],
      durations: [130, 150, 520, 520]
    },
    thumbUp: {
      dx: 1.4, dy: 0,
      file: "cat-thumb-up.png",
      frameW: 140, frameH: 136, frames: 4,
      cssClass: "anim-breathe",
      sequence: [0, 1, 2, 3, 2, 1],
      durations: [115, 130, 180, 820, 160, 130]
    },
    meh: {
      dx: 0, dy: 0.5,
      file: "cat-meh.png",
      frameW: 140, frameH: 136, frames: 4,
      cssClass: "anim-breathe",
      sequence: [0, 1, 2, 3],
      durations: [140, 520, 520, 200]
    },
    thumbDown: {
      dx: 0, dy: 0,
      file: "cat-thumb-down.png",
      frameW: 140, frameH: 136, frames: 4,
      cssClass: "",
      sequence: [0, 1, 2, 3, 2, 1],
      durations: [125, 140, 180, 820, 160, 130]
    },
    bored: {
      dx: 0, dy: 0,
      file: "cat-peek-bored.png",
      frameW: 168, frameH: 136, frames: 4,
      cssClass: "anim-breathe",
      sequence: [0, 1, 2, 3],
      durations: [520, 720, 520, 420]
    },
    sleep: {
      dx: 0, dy: 0,
      file: "cat-sleep.png",
      frameW: 168, frameH: 136, frames: 4,
      cssClass: "anim-breathe",
      sequence: [0, 1, 2, 0, 3, 3],
      durations: [1900, 180, 1500, 2100, 3000, 3000]
    }
  };

  function injectStyles() {
    if (document.getElementById("hub-cyber-cat-styles")) return;
    const style = document.createElement("style");
    style.id = "hub-cyber-cat-styles";
    style.textContent =
      "@keyframes hubCatBreathe { 0%, 100% { transform: translateX(-50%) rotate(0deg); } 35% { transform: translateX(-50%) rotate(1.1deg); } 75% { transform: translateX(-50%) rotate(-0.9deg); } }" +
      "@keyframes hubCatFramePop { 0% { margin-top: 1px; } 50% { margin-top: -1px; } 100% { margin-top: 0px; } }" +
      "@keyframes xboxBallPulse { 0%, 100% { transform: scale(1) rotate(0deg); box-shadow: 0 0 10px #4ade80, inset 0 0 6px #15803d; } 50% { transform: scale(1.08) rotate(12deg); box-shadow: 0 0 18px #4ade80, inset 0 0 8px #22c55e; } }" +
      "#hub-cyber-cat { position: absolute; left: 50%; transform: translateX(-50%); transform-origin: center bottom; background-repeat: no-repeat; pointer-events: auto; cursor: pointer; z-index: 25; backface-visibility: hidden; }" +
      "#hub-cyber-cat.frame-pop { animation: hubCatFramePop 0.14s ease-out; }" +
      "#hub-cyber-cat.anim-breathe { animation: hubCatBreathe 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }" +
      "#hub-xbox-ball { width: 32px; height: 32px; border-radius: 50%; background: url('xbox-ball.png') center/contain no-repeat; cursor: grab; z-index: 125; user-select: none; touch-action: none; animation: xboxBallPulse 2.2s ease-in-out infinite; }" +
      "#hub-xbox-ball:active { cursor: grabbing; animation: none; }" +
      ".hub-ps-portal { position: fixed; width: 64px; height: 64px; background: url('ps-portal.png') 0 0 / 256px 64px no-repeat; z-index: 120; pointer-events: none; }#hub-ps-mouse { position: fixed; width: 76px; height: 76px; background: url('ps-mouse.png') 0 0 / 304px 76px no-repeat; z-index: 130; pointer-events: none; }@media (max-width: 768px) { #hub-cyber-cat, #hub-xbox-ball, .hub-ps-portal, #hub-ps-mouse { display: none !important; } }";
    document.head.appendChild(style);
  }

  function preloadCatImages() {
    if (document.getElementById("hub-cat-cache")) return;
    const cacheBox = document.createElement("div");
    cacheBox.id = "hub-cat-cache";
    cacheBox.style.cssText = "position:fixed; width:1px; height:1px; overflow:hidden; opacity:0.01; pointer-events:none; z-index:-1;";
    Object.values(CAT_STATES).forEach((cfg) => {
      const img = new Image();
      img.src = cfg.file;
      if (typeof img.decode === "function") img.decode().catch(() => {});
      cacheBox.appendChild(img);
    });
    if (document.body) document.body.appendChild(cacheBox);
  }
  preloadCatImages();

  function removeXboxBall() {
    cancelAnimationFrame(ballAnimFrame);
    const oldBall = document.getElementById("hub-xbox-ball");
    if (oldBall) oldBall.remove();
    targetBallCard = null;
  }

  let currentLoungerZone = "bottom"; // "bottom" lub "banner"

  function getBannerFloorTop() {
    const header = document.querySelector("header");
    if (header) {
      const r = header.getBoundingClientRect();
      if (r.bottom > 80) return Math.max(8, Math.round(r.bottom - 118));
    }
    return 18;
  }

  function applySidePosition(catEl, side) {
    if (!catEl) return;
    const isLeft = side === "left";
    catEl.style.transform = isLeft ? "none" : "scaleX(-1)";
    if (currentLoungerZone === "banner") {
      catEl.style.top = getBannerFloorTop() + "px";
      catEl.style.bottom = "auto";
    } else {
      catEl.style.bottom = "22px";
      catEl.style.top = "auto";
    }
    if (isLeft) {
      catEl.style.left = "max(8px, calc(50% - 750px))";
      catEl.style.right = "auto";
    } else {
      catEl.style.right = "max(8px, calc(50% - 750px))";
      catEl.style.left = "auto";
    }
  }

  function pickRandomVisibleCard(excludeCard) {
    const cards = Array.from(document.querySelectorAll("#app-main .game-card"));
    if (!cards.length) return null;
    const vh = window.innerHeight;
    const visible = cards.map((el, idx) => ({ el, idx, rect: el.getBoundingClientRect() }))
      .filter(item => item.rect.top >= 70 && item.rect.bottom <= vh - 10);
    const pool = visible.length ? visible : cards.slice(0, 12).map((el, idx) => ({ el, idx, rect: el.getBoundingClientRect() }));

    const ballEl = document.getElementById("hub-xbox-ball");
    const ballRect = ballEl ? ballEl.getBoundingClientRect() : null;

    const validEdges = [];
    pool.forEach(item => {
      if (item.el === excludeCard) return;

      if (item.rect.right + 85 <= window.innerWidth) {
        const edgeKey = item.idx + "_right";
        const nearBall = ballRect && Math.abs(item.rect.right - ballRect.left) < 65 && Math.abs((item.rect.top + 116) - ballRect.top) < 65;
        if (!nearBall && edgeKey !== lastEdgeKey) validEdges.push({ card: item.el, idx: item.idx, side: "right", key: edgeKey });
      }
      if (item.rect.left - 85 >= 0) {
        const edgeKey = item.idx + "_left";
        const nearBall = ballRect && Math.abs(item.rect.left - ballRect.right) < 65 && Math.abs((item.rect.top + 116) - ballRect.top) < 65;
        if (!nearBall && edgeKey !== lastEdgeKey) validEdges.push({ card: item.el, idx: item.idx, side: "left", key: edgeKey });
      }
    });

    if (!validEdges.length) {
      const fallback = pool.find(item => item.el !== excludeCard) || pool[0];
      return { card: fallback.el, idx: fallback.idx, side: "right" };
    }
    const chosen = validEdges[Math.floor(Math.random() * validEdges.length)];
    lastTileIndex = chosen.idx;
    lastEdgeKey = chosen.key;
    return chosen;
  }

  function findAnchorAndReaction(mode) {
    const main = document.getElementById("app-main");
    if (mode === "review" && main) {
      const firstReviewCard = document.querySelector("#reviews-list > div");
      if (firstReviewCard) {
        return { anchor: firstReviewCard, reaction: "thumbUp", offsetLeft: "85%", hubMode: "single" };
      }
    }

    if (main) {
      const scoreCards = main.querySelectorAll("div");
      for (const el of scoreCards) {
        const txt = el.textContent || "";
        if (el.children.length === 2 && /\d+\.\d+\s*\/\s*5\s*★/.test(txt) && el.offsetHeight > 40 && el.offsetHeight < 130) {
          const match = txt.match(/(\d+\.\d+)\s*\/\s*5\s*★/);
          const score = match ? parseFloat(match[1]) : null;
          let reaction = "bored";
          if (score !== null && !Number.isNaN(score)) {
            if (score > 3.5) reaction = "thumbUp";
            else if (score >= 2.5) reaction = "meh";
            else reaction = "thumbDown";
          }
          return { anchor: el, reaction, offsetLeft: "50%", hubMode: "single" };
        }
      }
    }

    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      const hasQuery = searchQuery.trim().length > 0;
      if (!hasQuery) {
        if (window.innerWidth >= 1440) {
          return { anchor: document.body, reaction: "sceneChill", offsetLeft: "auto", hubMode: "playground" };
        }
        const sortSelect = document.getElementById("sort-select");
        if (sortSelect) {
          return { anchor: sortSelect.parentElement || sortSelect, reaction: "thumbUp", offsetLeft: "86%", hubMode: "single" };
        }
      }
      const hasEmptyMsg = main && main.querySelectorAll(".game-card").length === 0 && hasQuery;
      return {
        anchor: searchInput.parentElement || searchInput,
        reaction: hasEmptyMsg ? "thumbDown" : "thumbUp",
        offsetLeft: "6%",
        hubMode: "single"
      };
    }
    return null;
  }

  window.runDetailExitSprite = function(el, file, frameW, frameH, frames, scaleVal, seq, durations, loopOnce, onComplete) {
    if (window._hubCatExitAnimTimer) clearTimeout(window._hubCatExitAnimTimer);
    if (!document.body.contains(el)) return;
    const w = Math.round(frameW * scaleVal);
    const h = Math.round(frameH * scaleVal);
    el.style.transition = "none";
    el.style.opacity = "1";
    el.style.maskImage = "none";
    el.style.webkitMaskImage = "none";
    el.style.clipPath = "none";
    el.style.width = w + "px";
    el.style.height = h + "px";
    el.style.backgroundSize = (w * frames) + "px " + h + "px";
    el.style.backgroundPosition = "-" + (seq[0] * w) + "px 0px";
    el.style.backgroundImage = 'url("' + file + '")';

    let step = 0;
    function nextFrame() {
      if (!document.body.contains(el)) return;
      el.style.backgroundPosition = "-" + (seq[step] * w) + "px 0px";
      const delay = durations[step];
      step++;
      if (step >= seq.length) {
        if (loopOnce) {
          if (onComplete) onComplete();
          return;
        }
        step = 0;
      }
      window._hubCatExitAnimTimer = setTimeout(nextFrame, delay);
    }
    nextFrame();
  };

  window.playHubXboxPortal = function(portalEl, openMode, onDone) {
    const seq = openMode ? new Array(0, 1, 2, 3) : new Array(3, 2, 1, 0);
    let step = 0;
    function next() {
      if (!document.body.contains(portalEl)) { if (onDone) onDone(); return; }
      const w = parseFloat(portalEl.style.width) || 96;
      portalEl.style.backgroundPosition = "-" + (seq[step] * w) + "px 0px";
      step++;
      if (step >= seq.length) {
        if (onDone) onDone();
        return;
      }
      setTimeout(next, 85);
    }
    next();
  };

  window.mountHubCyberCat = function mountHubCyberCat(customReaction, mode) {
    injectStyles();
    preloadCatImages();

    const existingCat = document.getElementById("hub-cyber-cat");
    if (existingCat) {
      // Jeśli kot już działa na stronie głównej, nie przerywamy jego scenki ani timerów przy zmianie sortowania/filtrów
      if (mode !== "detail" && mode !== "reset" && existingCat.dataset.activeMode === "list") {
        return;
      }
    }

    clearTimeout(catFlowTimer);
    clearTimeout(catBoredTimer);
    clearTimeout(catAnimTimer);

    if (existingCat) {
      if (mode === "detail" && existingCat.dataset.leavingToDetail !== "1") {
        existingCat.dataset.leavingToDetail = "1";
        if (window._hubCatAnimTimer) clearTimeout(window._hubCatAnimTimer);
        if (window._hubCatFlowTimer) clearTimeout(window._hubCatFlowTimer);
        if (window._hubCatBoredTimer) clearTimeout(window._hubCatBoredTimer);
        if (window._hubCatExitAnimTimer) clearTimeout(window._hubCatExitAnimTimer);

        document.querySelectorAll("#hub-xbox-ball, .hub-ps-portal, #hub-ps-mouse, .hub-cat-portal-obj").forEach(el => el.remove());

        let r = existingCat.getBoundingClientRect();
        if ((r.width === 0 || r.height === 0) && window._lastKnownCatRect) {
          r = window._lastKnownCatRect;
        }
        const wasTv = (existingCat.dataset.zone === "tv") && (r.top < 220) && (r.left > window.innerWidth * 0.45);
        const isLeft = existingCat.dataset.flip === "0" && !wasTv;

        // Odpinamy kota z kafelka/kontenera na warstwę fixed w jego aktualnym miejscu
        existingCat.style.position = "fixed";
        existingCat.style.left = Math.round(r.left) + "px";
        existingCat.style.top = Math.round(r.top) + "px";
        existingCat.style.right = "auto";
        existingCat.style.bottom = "auto";
        existingCat.style.marginLeft = "0px";
        existingCat.style.zIndex = "127";
        document.body.appendChild(existingCat);

        function walkIntoSidePortal(portalX, portalY, walkScale, walkLeftDir) {
          const pExit = document.createElement("div");
          pExit.style.cssText = `position:fixed; left:${portalX}px; top:${portalY}px; width:96px; height:120px; background:url("cat-only-portal.png") 0 0 / 384px 120px no-repeat; z-index:125; pointer-events:none;`;
          document.body.appendChild(pExit);

          window.playHubXboxPortal(pExit, true, () => {
            if (!document.body.contains(existingCat)) { pExit.remove(); return; }
            const wH = Math.round(140 * walkScale);
            existingCat.style.top = Math.round(r.bottom - wH) + "px";
            existingCat.style.transform = walkLeftDir ? "scaleX(-1)" : "none";
            window.runDetailExitSprite(existingCat, "cat-only-walk.png", 140, 140, 3, walkScale, new Array(0, 1, 2, 1), new Array(105, 105, 105, 105), false);

            const startX = Math.round(r.left);
            const endX = portalX - 12;
            const catW = Math.round(140 * walkScale);
            const portalCenter = portalX + 48;
            let tWalk = null;

            function stepWalk(ts) {
              if (!document.body.contains(existingCat)) { pExit.remove(); return; }
              if (!tWalk) tWalk = ts;
              const p = Math.min(1, (ts - tWalk) / 560);
              const curX = Math.round(startX + (endX - startX) * p);
              existingCat.style.left = curX + "px";
              const outsidePx = walkLeftDir ? ((curX + catW) - portalCenter) : (portalCenter - curX);
              if (outsidePx < catW + 12) {
                const grad = `linear-gradient(to right, black ${Math.round(outsidePx - 12)}px, transparent ${Math.round(outsidePx + 12)}px)`;
                existingCat.style.maskImage = grad;
                existingCat.style.webkitMaskImage = grad;
              }
              if (p < 1) {
                requestAnimationFrame(stepWalk);
                return;
              }
              if (window._hubCatExitAnimTimer) clearTimeout(window._hubCatExitAnimTimer);
              let tFade = null;
              function fadeInPortal(tsF) {
                if (!document.body.contains(existingCat)) { pExit.remove(); return; }
                if (!tFade) tFade = tsF;
                const pf = Math.min(1, (tsF - tFade) / 320);
                existingCat.style.opacity = String((1 - pf).toFixed(2));
                const sc = (1 - pf * 0.22).toFixed(3);
                existingCat.style.transform = walkLeftDir ? `scaleX(-1) scale(${sc})` : `scale(${sc})`;
                if (pf < 1) {
                  requestAnimationFrame(fadeInPortal);
                  return;
                }
                existingCat.remove();
                window.playHubXboxPortal(pExit, false, () => {
                  pExit.remove();
                  window.mountHubCyberCat(customReaction, mode);
                });
              }
              requestAnimationFrame(fadeInPortal);
            }
            requestAnimationFrame(stepWalk);
          });
        }

        if (wasTv) {
          // Przy TV: kot odkłada pada na biurko, aktywuje pad i idzie w lewo do portalu obok monitora
          const tvBox = document.getElementById("hub-tv-console-box");
          const tvRect = tvBox ? tvBox.getBoundingClientRect() : r;
          const pX = Math.max(12, Math.round(tvRect.left - 78));
          const pY = Math.round(r.bottom - 115);

          window.runDetailExitSprite(existingCat, "cat-tv-putdown.png", 160, 140, 2, 0.68, new Array(0, 1), new Array(220, 260), true, () => {
            const pdShow = document.getElementById("hub-tv-pad-desk");
            const ppShow = document.getElementById("hub-pad-prev");
            const pnShow = document.getElementById("hub-pad-next");
            if (pdShow) { pdShow.style.display = "block"; pdShow.style.zIndex = "30"; pdShow.style.opacity = "1"; pdShow.style.pointerEvents = "auto"; pdShow.style.transform = "translateY(0px) scale(1)"; }
            if (ppShow) ppShow.style.opacity = "1";
            if (pnShow) pnShow.style.opacity = "1";
            walkIntoSidePortal(pX, pY, 0.68, true);
          });
        } else {
          // Na leżaku lub przy kafelku: sprawdzamy po której połowie ekranu stoi kot
          const screenLeftSide = (r.left + r.width / 2) < (window.innerWidth / 2);
          const pX = screenLeftSide ? Math.max(4, Math.round(r.left - 74)) : Math.min(window.innerWidth - 100, Math.round(r.right - 22));
          const pY = Math.round(r.bottom - 122);
          const isLoungerShape = existingCat.dataset.zone === "lounger" || r.width > 110;

          if (isLoungerShape) {
            window.runDetailExitSprite(existingCat, "cat-lounger-sit.png", 190, 180, 2, 0.68, new Array(1, 0), new Array(160, 160), true, () => {
              walkIntoSidePortal(pX, pY, 0.85, screenLeftSide);
            });
          } else {
            walkIntoSidePortal(pX, pY, 0.72, screenLeftSide);
          }
        }
        return;
      }
      existingCat.remove();
    }

    const target = findAnchorAndReaction(mode);
    if (!target) return;

    if (mode !== "reset" && existingCat && (isScoutZipperActive || isTilePatrolActive) && target.hubMode === "playground") {
      return;
    }
    document.querySelectorAll(".hub-ps-portal, #hub-ps-mouse").forEach(el => el.remove());

    removeXboxBall();
    if (existingCat) existingCat.remove();
    isScoutZipperActive = false;
    isTilePatrolActive = false;

    const anchor = target.anchor;
    if (target.hubMode === "single" && window.getComputedStyle(anchor).position === "static") {
      anchor.style.position = "relative";
    }

    const catEl = document.createElement("div");
    catEl.id = "hub-cyber-cat";
    catEl.dataset.activeMode = mode || "list";
    catEl.dataset.zone = "lounger";
    catEl.style.zIndex = "25";
    catEl.title = "Mrau! Rzuć mi neonową piłkę Xboxa!";

    function playSprite(stateName, scaleVal, loopOnce, onComplete) {
      if (typeof catEl !== "undefined" && catEl) {
        catEl.style.transition = "none";
        catEl.style.opacity = "1";
        if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
      }
      clearTimeout(catAnimTimer);
      const cfg = CAT_STATES[stateName];
      if (!cfg || !document.body.contains(catEl)) return;

      const w = Math.round(cfg.frameW * scaleVal);
      const h = Math.round(cfg.frameH * scaleVal);

      catEl.className = target.hubMode === "single" ? (cfg.cssClass || "") : "";
      catEl.style.width = w + "px";
      catEl.style.height = h + "px";
      if (target.hubMode === "single") {
        catEl.style.top = "-" + (h - 3 - (cfg.dy || 0)) + "px";
        catEl.style.marginLeft = (cfg.dx || 0) + "px";
      }
      catEl.style.backgroundSize = (w * cfg.frames) + "px " + h + "px";
      catEl.style.backgroundPosition = "-" + (cfg.sequence[0] * w) + "px 0px";
      catEl.style.backgroundImage = 'url("' + cfg.file + '")';

      let step = 0;
      function nextFrame() {
        if (!document.body.contains(catEl)) return;
        const liveR = catEl.getBoundingClientRect();
        if (liveR.width > 0 && liveR.height > 0) {
          window._lastKnownCatRect = { left: liveR.left, top: liveR.top, right: liveR.right, bottom: liveR.bottom, width: liveR.width, height: liveR.height };
        }
        const frameIndex = cfg.sequence[step];
        catEl.style.backgroundPosition = "-" + (frameIndex * w) + "px 0px";
        if (target.hubMode === "single") {
          catEl.classList.remove("frame-pop"); void catEl.offsetWidth; catEl.classList.add("frame-pop");
        }
        const delay = cfg.durations[step];
        step++;
        if (step >= cfg.sequence.length) {
          if (loopOnce) {
            if (onComplete) onComplete();
            return;
          }
          step = 0;
        }
        window._hubCatAnimTimer = catAnimTimer = setTimeout(nextFrame, delay);
      }
      nextFrame();
    }

    if (target.hubMode === "playground") {
      const EMOTIONS = ["sideShock", "sideChuckle", "sideYawn"];

      function launchBallAcrossTiles(ball, startX, startY) {
        const allCards = Array.from(document.querySelectorAll("#app-main .game-card"));
        const vh = window.innerHeight;
        const visibleCards = allCards.filter(c => {
          const r = c.getBoundingClientRect();
          return r.top >= 60 && r.bottom <= vh - 10;
        });
        const pool = visibleCards.length ? visibleCards : allCards;
        if (!pool.length) {
          ball.remove();
          return;
        }

        const hopsCount = Math.min(pool.length, 2);
        const hopTargets = [];
        let lastHopCard = null;
        for (let i = 0; i < hopsCount; i++) {
          const candidates = pool.length > 1 ? pool.filter(c => c !== lastHopCard) : pool;
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          lastHopCard = picked;
          const r = picked.getBoundingClientRect();
          const side = (r.right + 85 <= window.innerWidth && (r.left - 85 < 0 || Math.random() < 0.5)) ? "right" : "left";
          const tx = r.left + r.width * (0.25 + Math.random() * 0.5) - 16;
          const ty = r.top + r.height * 0.45 - 16;
          hopTargets.push({ card: picked, side, tx, ty, isBounce: false });
        }

        const finalCard = hopTargets[hopTargets.length - 1].card;
        const finalSide = hopTargets[hopTargets.length - 1].side;
        const fr = finalCard.getBoundingClientRect();
        const pad = 6;
        const minX = fr.left + pad;
        const maxX = fr.right - 32 - pad;
        const minY = fr.top + pad;
        const maxY = fr.bottom - 32 - pad;

        const wallPoints = [
          { x: minX + Math.random() * Math.max(10, maxX - minX), y: minY },
          { x: Math.random() < 0.5 ? maxX : minX, y: minY + Math.random() * Math.max(10, maxY - minY) },
          { x: minX + Math.random() * Math.max(10, maxX - minX), y: maxY }
        ];
        wallPoints.sort(() => Math.random() - 0.5);

        wallPoints.forEach((pt, idx) => {
          hopTargets.push({
            card: finalCard,
            side: finalSide,
            tx: pt.x,
            ty: pt.y,
            isBounce: true,
            bounceNum: idx + 1
          });
        });

        hopTargets.push({
          card: finalCard,
          side: finalSide,
          tx: finalSide === "right" ? fr.right - 34 : fr.left + 4,
          ty: fr.top + 116,
          isBounce: true,
          bounceNum: 4
        });

        let curX = startX;
        let curY = startY;
        let hopIdx = 0;
        let startTime = null;
        let catAlertedOnBounce = false;

        function animateHop(ts) {
          if (!document.body.contains(ball)) return;
          if (!startTime) startTime = ts;
          const stepData = hopTargets[hopIdx];

          if (stepData.isBounce && !catAlertedOnBounce) {
            catAlertedOnBounce = true;
            if (isScoutZipperActive && document.body.contains(catEl)) {
              const catRect = catEl.getBoundingClientRect();
              const cardCenterX = fr.left + fr.width / 2;
              const catCenterX = catRect.left + catRect.width / 2;
              catEl.style.transform = (cardCenterX >= catCenterX) ? "none" : "scaleX(-1)";
                          }
          }

          const duration = stepData.isBounce ? 210 : (hopIdx === 0 ? 320 : 280);
          const progress = Math.min(1, (ts - startTime) / duration);

          const arcHeight = stepData.isBounce ? 14 : 75;
          const nextX = curX + (stepData.tx - curX) * progress;
          const nextY = curY + (stepData.ty - curY) * progress - Math.sin(progress * Math.PI) * arcHeight;

          ball.style.left = nextX + "px";
          ball.style.top = nextY + "px";
          ball.style.transform = "rotate(" + Math.round((hopIdx * 240) + progress * 240) + "deg)";

          if (progress < 1) {
            ballAnimFrame = requestAnimationFrame(animateHop);
            return;
          }

          curX = stepData.tx;
          curY = stepData.ty;
          hopIdx++;
          startTime = null;

          if (hopIdx < hopTargets.length) {
            ballAnimFrame = requestAnimationFrame(animateHop);
            return;
          }

          if (window.getComputedStyle(finalCard).position === "static") {
            finalCard.style.position = "relative";
          }
          finalCard.style.overflow = "visible";

          ball.style.position = "absolute";
          ball.style.top = "116px";
          ball.style.bottom = "auto";
          ball.style.transform = "none";
          if (finalSide === "right") {
            ball.style.right = "4px";
            ball.style.left = "auto";
          } else {
            ball.style.left = "4px";
            ball.style.right = "auto";
          }
          ball.style.zIndex = "20";
          ball.style.animation = "xboxBallPulse 1.6s ease-in-out infinite";
          finalCard.appendChild(ball);

          targetBallCard = finalCard;
          targetBallSide = finalSide;
          wakeUpAndHuntBall();
        }

        ballAnimFrame = requestAnimationFrame(animateHop);
      }

      function spawnXboxBallNearLounger(side) {
        removeXboxBall();
        const ball = document.createElement("div");
        ball.id = "hub-xbox-ball";
        ball.title = "Złap i rzuć piłkę w stronę kafelków gier!";
        ball.innerHTML = "";
        ball.style.position = "fixed";
        const hdrEl = document.querySelector("header");
        if (currentLoungerZone === "banner" && hdrEl) {
          ball.style.position = "absolute";
          ball.style.top = (getBannerFloorTop() + 84) + "px";
          ball.style.bottom = "auto";
          ball.style.zIndex = "15";
        } else {
          ball.style.position = "fixed";
          ball.style.bottom = "22px";
          ball.style.top = "auto";
          ball.style.zIndex = "125";
        }
        if (side === "left") {
          ball.style.left = "max(132px, calc(50% - 635px))";
          ball.style.right = "auto";
        } else {
          ball.style.right = "max(132px, calc(50% - 635px))";
          ball.style.left = "auto";
        }
        if (currentLoungerZone === "banner" && hdrEl) {
          hdrEl.appendChild(ball);
        } else {
          document.body.appendChild(ball);
        }

        let dragging = false;
        let curBallX = 0, curBallY = 0;

        ball.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          cancelAnimationFrame(ballAnimFrame);
          dragging = true;
          const rect = ball.getBoundingClientRect();
          curBallX = rect.left;
          curBallY = rect.top;
          ball.style.position = "fixed";
          ball.style.zIndex = "125";
          ball.style.bottom = "auto";
          ball.style.right = "auto";
          ball.style.left = curBallX + "px";
          ball.style.top = curBallY + "px";
          ball.style.animation = "none";
          document.body.appendChild(ball);
        });

        function onWinMove(e) {
          if (!dragging) return;
          curBallX = e.clientX - 14;
          curBallY = e.clientY - 14;
          ball.style.left = curBallX + "px";
          ball.style.top = curBallY + "px";
        }

        function onWinUp() {
          if (!dragging) return;
          dragging = false;
          window.removeEventListener("pointermove", onWinMove);
          window.removeEventListener("pointerup", onWinUp);
          launchBallAcrossTiles(ball, curBallX, curBallY);
        }

        window.addEventListener("pointermove", onWinMove);
        window.addEventListener("pointerup", onWinUp);
      }

      function wakeUpAndHuntBall() {
        if (isTvIntroActive) return;
        clearTimeout(catFlowTimer);
        clearTimeout(catBoredTimer);
        clearTimeout(catAnimTimer);

        if (isScoutZipperActive) {
          isScoutZipperActive = false;
          playSprite("loungerGrumpy", 0.68, true, () => {
            playSprite("loungerStandUp", 0.68, true, () => {
              closeLoungerIntoXboxPortal(() => {
              catEl.style.display = "none";
              isTilePatrolActive = true;
              tileVisitsCount = 0;
              lastEdgeKey = "";
              maxMissesBeforeCatch = 1 + Math.floor(Math.random() * 3);
              window._hubCatFlowTimer = catFlowTimer = setTimeout(huntNextTile, 450);
              });
            });
          });
        } else {
          isTilePatrolActive = true;
          tileVisitsCount = 0;
          lastEdgeKey = "";
          maxMissesBeforeCatch = 1 + Math.floor(Math.random() * 3);
          huntNextTile();
        }
      }

      function huntNextTile() {
        if (!isTilePatrolActive) return;
        catEl.dataset.zone = "tile";

        const foundBallNow = (tileVisitsCount >= maxMissesBeforeCatch || !document.body.contains(targetBallCard)) && targetBallCard;
        let pick = null;

        if (foundBallNow) {
          pick = { card: targetBallCard, side: targetBallSide };
        } else {
          pick = pickRandomVisibleCard(targetBallCard);
        }

        if (!pick || !pick.card) {
          removeXboxBall();
          currentLoungerZone = "bottom";
          startLoungerCycle();
          return;
        }

        if (window.getComputedStyle(pick.card).position === "static") {
          pick.card.style.position = "relative";
        }
        pick.card.style.overflow = "visible";

        catEl.style.position = "absolute";
        catEl.style.zIndex = "26";
        catEl.style.top = "98px";
        catEl.style.bottom = "auto";
        catEl.style.marginLeft = "0px";
        catEl.style.display = "block";

        if (pick.side === "right") {
          catEl.style.left = "calc(100% - 2px)";
          catEl.style.right = "auto";
          catEl.dataset.flip = "0"; catEl.style.transform = "none";
        } else {
          catEl.style.right = "calc(100% - 2px)";
          catEl.style.left = "auto";
          catEl.dataset.flip = "1"; catEl.style.transform = "scaleX(-1)";
        }

        pick.card.appendChild(catEl);

        if (foundBallNow) {
          ballThrowCount++;
          const doJuggleTrick = (Math.random() < 0.5);

          playSprite("sidePeekIn", 0.60, true, () => {
            removeXboxBall();
            if (doJuggleTrick) {
              const dropBallDuringJuggle = (Math.random() < 0.35);
              playSprite("ballJuggle", 0.60, true, () => {
                if (dropBallDuringJuggle) {
                  const cardRect = pick.card.getBoundingClientRect();
                  const dropX = pick.side === "right" ? (cardRect.right + 16) : (cardRect.left - 44);
                  const dropY = cardRect.top + 96;

                  const droppedBall = document.createElement("div");
                  droppedBall.id = "hub-xbox-ball";
                  droppedBall.style.position = "fixed";
                  droppedBall.style.left = dropX + "px";
                  droppedBall.style.top = dropY + "px";
                  droppedBall.style.zIndex = "95";
                  document.body.appendChild(droppedBall);

                  launchBallAcrossTiles(droppedBall, dropX, dropY);

                  playSprite("sideShock", 0.60, true, () => {
                    playSprite("sidePeekOut", 0.60, true, () => {
                      catEl.style.display = "none";
                      tileVisitsCount = 0;
                      lastEdgeKey = "";
                      maxMissesBeforeCatch = 1 + Math.floor(Math.random() * 2);
                      window._hubCatFlowTimer = catFlowTimer = setTimeout(huntNextTile, 700);
                    });
                  });
                } else {
                  playSprite("ballCatch", 0.60, true, () => {
                    playSprite("sidePeekOut", 0.60, true, () => {
                      catEl.style.display = "none";
                      isTilePatrolActive = false;
                      window._hubCatFlowTimer = catFlowTimer = setTimeout(startLoungerCycle, 800);
                    });
                  });
                }
              });
            } else {
              playSprite("ballCatch", 0.60, true, () => {
                playSprite("sidePeekOut", 0.60, true, () => {
                  catEl.style.display = "none";
                  isTilePatrolActive = false;
                  window._hubCatFlowTimer = catFlowTimer = setTimeout(startLoungerCycle, 800);
                });
              });
            }
          });
        } else {
          const emotion = EMOTIONS[tileVisitsCount % EMOTIONS.length];
          tileVisitsCount++;
          playSprite("sidePeekIn", 0.60, true, () => {
            playSprite(emotion, 0.60, true, () => {
              playSprite("sidePeekOut", 0.60, true, () => {
                catEl.style.display = "none";
                window._hubCatFlowTimer = catFlowTimer = setTimeout(huntNextTile, 1200);
              });
            });
          });
        }
      }

      function cleanupPsActors() {
        document.querySelectorAll(".hub-ps-portal, #hub-ps-mouse").forEach(el => el.remove());
      }

      function animatePortal(portalEl, openMode, onDone) {
        const seq = openMode ? [0, 1, 2, 3] : [3, 2, 1, 0];
        let step = 0;
        function next() {
          if (!document.body.contains(portalEl)) return;
          portalEl.style.backgroundPosition = "-" + (seq[step] * 64) + "px 0px";
          step++;
          if (step >= seq.length) {
            setTimeout(() => { if (onDone) onDone(); }, 95);
            return;
          }
          setTimeout(next, 95);
        }
        next();
      }

      function triggerPsMousePrank() {
        if (!isScoutZipperActive || !document.body.contains(catEl)) return;
        const ballEl = document.getElementById("hub-xbox-ball");
        if (!ballEl) return;

        cleanupPsActors();

        const isLeftLounger = (currentScoutSide === "left");
        const isBannerZone = (currentLoungerZone === "banner");
        const oppositeSide = isLeftLounger ? "right" : "left";
        const ballRect = ballEl.getBoundingClientRect();

        // Wybór psikusa:
        // Jeśli jest na dole: 34% turlanie po dole, 33% wybicie na górny baner, 33% wybicie na kafelki
        // Jeśli jest na banerze: 50% turlanie po banerze na drugą stronę, 50% wybicie z banera na kafelki!
        let actionType;
        if (isBannerZone) { if (!bannerPrankBag.length) { bannerPrankBag = ["rollHorizontal", "kickVertical", "tiles"].sort(() => Math.random() - 0.5); } actionType = bannerPrankBag.pop(); } else { if (!bottomPrankBag.length) { bottomPrankBag = ["rollHorizontal", "kickVertical", "tiles"].sort(() => Math.random() - 0.5); } actionType = bottomPrankBag.pop(); }

        const actorBottomStyle = isBannerZone ? "auto" : "16px";
        const actorZIndex = isBannerZone ? "15" : "125";
        const actorTopStyle = isBannerZone ? (getBannerFloorTop() + 54) + "px" : "auto";
        const mouseTopStyle = isBannerZone ? (getBannerFloorTop() + 44) + "px" : "auto";
        const mouseBottomStyle = isBannerZone ? "auto" : "14px";

        const rawPortalX = (actionType === "rollHorizontal")
          ? (isLeftLounger ? ballRect.left - 165 : ballRect.right + 105)
          : (isLeftLounger ? ballRect.right + 16 : ballRect.left - 80);
        const startPortalX = Math.max(8, Math.min(window.innerWidth - 72, rawPortalX));

        const portal1 = document.createElement("div");
        portal1.className = "hub-ps-portal";
        portal1.style.bottom = actorBottomStyle;
        portal1.style.top = actorTopStyle;
        portal1.style.left = Math.round(startPortalX) + "px";
        portal1.style.zIndex = isBannerZone ? "14" : "120";
        const hdrPrank = document.querySelector("header");
        if (isBannerZone && hdrPrank) { portal1.style.position = "absolute"; portal1.style.zIndex = "14"; hdrPrank.appendChild(portal1); } else { document.body.appendChild(portal1); }

        const mouse = document.createElement("div");
        mouse.id = "hub-ps-mouse";
        mouse.style.bottom = mouseBottomStyle;
        mouse.style.top = mouseTopStyle;
        mouse.style.display = "none";
        mouse.style.zIndex = actorZIndex;
        if (isBannerZone && hdrPrank) { mouse.style.position = "absolute"; mouse.style.zIndex = "15"; hdrPrank.appendChild(mouse); } else { document.body.appendChild(mouse); }

        let runStep = 0;
        let runTimer = null;

        function startMouseRun(facingLeft, frameSet) {
          clearInterval(runTimer);
          mouse.style.display = "block";
          mouse.style.transform = facingLeft ? "none" : "scaleX(-1)";
          runTimer = setInterval(() => {
            if (!document.body.contains(mouse)) { clearInterval(runTimer); return; }
            const f = frameSet[runStep % frameSet.length];
            mouse.style.backgroundPosition = "-" + (f * 76) + "px 0px";
            runStep++;
          }, 85);
        }

        animatePortal(portal1, true, () => {
          if (!isScoutZipperActive || !document.body.contains(ballEl)) {
            cleanupPsActors();
            return;
          }

          if (actionType === "rollHorizontal") {
            // TURLANIE POZIOME (na dole LUB po górnym banerze!) na drugą stronę ekranu
            const mouseInitX = startPortalX;
            mouse.style.left = Math.round(mouseInitX) + "px";
            startMouseRun(!isLeftLounger, [0, 1, 2]);

            setTimeout(() => {
              animatePortal(portal1, false, () => portal1.remove());
            }, 220);

            const destBallX = isLeftLounger
              ? Math.min(window.innerWidth - 170, (window.innerWidth / 2) + 603)
              : Math.max(138, (window.innerWidth / 2) - 635);

            const destPortalX = isLeftLounger
              ? Math.min(window.innerWidth - 72, destBallX + 105)
              : Math.max(8, destBallX - 165);

            const portal2 = document.createElement("div");
            portal2.className = "hub-ps-portal";
            portal2.style.bottom = actorBottomStyle;
            portal2.style.top = actorTopStyle;
            portal2.style.left = Math.round(destPortalX) + "px";
            portal2.style.display = "none";
            portal2.style.zIndex = isBannerZone ? "14" : "120";
            const hdrPrank2 = document.querySelector("header");
            if (isBannerZone && hdrPrank2) { portal2.style.position = "absolute"; portal2.style.zIndex = "14"; hdrPrank2.appendChild(portal2); } else { document.body.appendChild(portal2); }

            let portal2Opened = false;
            const rollStartX = ballRect.left;
            let tApproach = null;
            let tRoll = null;
            const targetTouchMouseX = isLeftLounger ? (rollStartX - 58) : (rollStartX + 18);

            function approachToPush(ts) {
              if (!document.body.contains(ballEl)) { clearInterval(runTimer); cleanupPsActors(); return; }
              if (!tApproach) tApproach = ts;
              const p = Math.min(1, (ts - tApproach) / 420);
              mouse.style.left = Math.round(mouseInitX + (targetTouchMouseX - mouseInitX) * p) + "px";
              if (p < 1) { requestAnimationFrame(approachToPush); return; }

              const hdrRoll = document.querySelector("header");
              if (isBannerZone && hdrRoll) {
                ballEl.style.position = "absolute";
                ballEl.style.top = (getBannerFloorTop() + 84) + "px";
                ballEl.style.bottom = "auto";
                ballEl.style.zIndex = "15";
                hdrRoll.appendChild(ballEl);
              } else {
                ballEl.style.position = "fixed";
                ballEl.style.bottom = "22px";
                ballEl.style.top = "auto";
                ballEl.style.zIndex = "125";
                document.body.appendChild(ballEl);
              }
              ballEl.style.right = "auto";
              ballEl.style.left = Math.round(rollStartX) + "px";
              ballEl.style.animation = "none";

              function stepRoll(ts2) {
                if (!document.body.contains(ballEl)) { clearInterval(runTimer); cleanupPsActors(); return; }
                if (!tRoll) tRoll = ts2;
                const p2 = Math.min(1, (ts2 - tRoll) / 1750);
                const curBx = rollStartX + (destBallX - rollStartX) * p2;
                const curMx = isLeftLounger ? (curBx - 58) : (curBx + 18);
                ballEl.style.left = Math.round(curBx) + "px";
                ballEl.style.transform = "rotate(" + Math.round(p2 * 720 * (isLeftLounger ? 1 : -1)) + "deg)";
                mouse.style.left = Math.round(curMx) + "px";
                if (p2 > 0.72 && !portal2Opened) {
                  portal2Opened = true;
                  portal2.style.display = "block";
                  animatePortal(portal2, true);
                }
                if (p2 < 1) { requestAnimationFrame(stepRoll); return; }

                ballEl.style.transform = "none";
                ballEl.style.animation = "xboxBallPulse 2.2s ease-in-out infinite";

                let tExit = null;
                function runIntoPortal2(ts3) {
                  if (!tExit) tExit = ts3;
                  const p3 = Math.min(1, (ts3 - tExit) / 360);
                  mouse.style.left = Math.round(curMx + (destPortalX - curMx) * p3) + "px";
                  if (p3 < 1) { requestAnimationFrame(runIntoPortal2); return; }
                  clearInterval(runTimer);
                  mouse.remove();
                  animatePortal(portal2, false, () => {
                    portal2.remove();
                    isScoutZipperActive = false;
                    closeLoungerIntoXboxPortal(() => {
                        catEl.style.display = "none";
                        currentScoutSide = oppositeSide;
                        window._hubCatFlowTimer = catFlowTimer = setTimeout(() => {
                          startLoungerCycle(true);
                        }, 600);
                      });
                  });
                }
                requestAnimationFrame(runIntoPortal2);
              }
              requestAnimationFrame(stepRoll);
            }
            requestAnimationFrame(approachToPush);

          } else if (actionType === "kickVertical") {
            // WYBICIE PIŁKI Z DOŁU NA GÓRNY BANER HUB (losowo lewa lub prawa krawędź banera)
            const mouseOutX = isLeftLounger ? (startPortalX + 6) : (startPortalX - 10);
            const ballHitX = Math.max(8, Math.min(window.innerWidth - 84, isLeftLounger ? (ballRect.right - 14) : (ballRect.left - 44)));
            mouse.style.left = Math.round(mouseOutX) + "px";
            startMouseRun(isLeftLounger, [0, 1]);

            let t0 = null;
            function approachKickBanner(ts) {
              if (!document.body.contains(ballEl)) { clearInterval(runTimer); cleanupPsActors(); return; }
              if (!t0) t0 = ts;
              const p = Math.min(1, (ts - t0) / 360);
              mouse.style.left = Math.round(mouseOutX + (ballHitX - mouseOutX) * p) + "px";
              if (p < 1) { requestAnimationFrame(approachKickBanner); return; }
              clearInterval(runTimer);
              mouse.style.backgroundPosition = "-" + (3 * 76) + "px 0px";

              // Wybijamy piłkę wysokim łukiem na baner (losowa strona banera!)
              const bannerTargetSide = Math.random() < 0.5 ? "left" : "right";
              const targetBannerX = bannerTargetSide === "left"
                ? Math.max(138, (window.innerWidth / 2) - 635)
                : Math.min(window.innerWidth - 170, (window.innerWidth / 2) + 603);
              const targetZone = isBannerZone ? "bottom" : "banner"; const targetBannerY = targetZone === "banner" ? (getBannerFloorTop() + 84) : (window.innerHeight - 54);

              const startBx = ballRect.left;
              const startBy = ballRect.top;
              ballEl.style.position = "fixed";
              ballEl.style.bottom = "auto";
              ballEl.style.right = "auto";
              ballEl.style.left = startBx + "px";
              ballEl.style.top = startBy + "px";
              ballEl.style.animation = "none";

              let tFly = null;
              function flyToBanner(tsFly) {
                if (!document.body.contains(ballEl)) return;
                if (!tFly) tFly = tsFly;
                const pf = Math.min(1, (tsFly - tFly) / 850);
                const arcX = startBx + (targetBannerX - startBx) * pf + Math.sin(pf * Math.PI) * 60;
                const arcY = startBy + (targetBannerY - startBy) * pf - Math.sin(pf * Math.PI) * 90;
                ballEl.style.left = Math.round(arcX) + "px";
                ballEl.style.top = Math.round(arcY) + "px";
                ballEl.style.transform = "rotate(" + Math.round(pf * 720) + "deg)";
                if (pf < 1) { requestAnimationFrame(flyToBanner); return; }

                const hdrTarget = document.querySelector("header");
                if (targetZone === "banner" && hdrTarget) {
                  ballEl.style.position = "absolute";
                  ballEl.style.zIndex = "15";
                  hdrTarget.appendChild(ballEl);
                } else {
                  ballEl.style.position = "fixed";
                  ballEl.style.zIndex = "125";
                  document.body.appendChild(ballEl);
                }
                ballEl.style.left = Math.round(targetBannerX) + "px";
                ballEl.style.top = Math.round(targetBannerY) + "px";
                ballEl.style.transform = "none";
                ballEl.style.animation = "xboxBallPulse 2.2s ease-in-out infinite";

                // Kot zrywa się na dole, składa zamek i otwiera obóz na górnym banerze przy piłce!
                isScoutZipperActive = false;
                closeLoungerIntoXboxPortal(() => {
                    catEl.style.display = "none";
                    currentLoungerZone = targetZone;
                    currentScoutSide = bannerTargetSide;
                    window._hubCatFlowTimer = catFlowTimer = setTimeout(() => {
                      startLoungerCycle(true);
                    }, 600);
                  });
              }
              requestAnimationFrame(flyToBanner);

              // Mysz wraca do swojej dolnej śluzy i zamyka ją za sobą
              setTimeout(() => {
                startMouseRun(!isLeftLounger, [0, 1]);
                let tBack = null;
                function retreatToPortal(ts2) {
                  if (!tBack) tBack = ts2;
                  const p2 = Math.min(1, (ts2 - tBack) / 380);
                  mouse.style.left = Math.round(ballHitX + (mouseOutX - ballHitX) * p2) + "px";
                  if (p2 < 1) { requestAnimationFrame(retreatToPortal); return; }
                  clearInterval(runTimer);
                  mouse.remove();
                  animatePortal(portal1, false, () => portal1.remove());
                }
                requestAnimationFrame(retreatToPortal);
              }, 260);
            }
            requestAnimationFrame(approachKickBanner);

          } else {
            // WYBICIE PIŁKI NA KAFELKI GIER (z dołu LUB z górnego banera!)
            const mouseOutX = isLeftLounger ? (startPortalX + 6) : (startPortalX - 10);
            const ballHitX = Math.max(8, Math.min(window.innerWidth - 84, isLeftLounger ? (ballRect.right - 14) : (ballRect.left - 44)));
            mouse.style.left = Math.round(mouseOutX) + "px";
            startMouseRun(isLeftLounger, [0, 1]);

            let t0 = null;
            function approachBall(ts) {
              if (!document.body.contains(ballEl)) { clearInterval(runTimer); cleanupPsActors(); return; }
              if (!t0) t0 = ts;
              const p = Math.min(1, (ts - t0) / 360);
              mouse.style.left = Math.round(mouseOutX + (ballHitX - mouseOutX) * p) + "px";
              if (p < 1) { requestAnimationFrame(approachBall); return; }
              clearInterval(runTimer);
              mouse.style.backgroundPosition = "-" + (3 * 76) + "px 0px";

              const bx = ballRect.left;
              const by = ballRect.top;
              ballEl.style.position = "fixed";
              ballEl.style.bottom = "auto";
              ballEl.style.right = "auto";
              ballEl.style.left = bx + "px";
              ballEl.style.top = by + "px";
              ballEl.style.animation = "none";

              ballEl.style.zIndex = "125";
              document.body.appendChild(ballEl);
              launchBallAcrossTiles(ballEl, bx, by);

              setTimeout(() => {
                startMouseRun(!isLeftLounger, [0, 1]);
                let tBack = null;
                function retreatToPortal(ts2) {
                  if (!tBack) tBack = ts2;
                  const p2 = Math.min(1, (ts2 - tBack) / 380);
                  mouse.style.left = Math.round(ballHitX + (mouseOutX - ballHitX) * p2) + "px";
                  if (p2 < 1) { requestAnimationFrame(retreatToPortal); return; }
                  clearInterval(runTimer);
                  mouse.remove();
                  animatePortal(portal1, false, () => portal1.remove());
                }
                requestAnimationFrame(retreatToPortal);
              }, 260);
            }
            requestAnimationFrame(approachBall);
          }
        });
      }

      function applySoftPortalMask(el, curX, spriteW, portalCenter, isLeftSide, isEntering, progressAlpha) {
        if (isEntering) {
          const outsidePx = isLeftSide ? ((curX + spriteW) - portalCenter) : (portalCenter - curX);
          if (outsidePx >= spriteW + 12) {
            el.style.maskImage = "none";
            el.style.webkitMaskImage = "none";
          } else {
            const gStart = Math.round(outsidePx - 12);
            const gEnd = Math.round(outsidePx + 12);
            const grad = `linear-gradient(to right, black ${gStart}px, transparent ${gEnd}px)`;
            el.style.maskImage = grad;
            el.style.webkitMaskImage = grad;
          }
        } else {
          const insidePx = isLeftSide ? (portalCenter - curX) : ((curX + spriteW) - portalCenter);
          if (insidePx <= -12) {
            el.style.maskImage = "none";
            el.style.webkitMaskImage = "none";
          } else {
            const gStart = Math.round(insidePx - 12);
            const gEnd = Math.round(insidePx + 12);
            const grad = `linear-gradient(to right, transparent ${gStart}px, black ${gEnd}px)`;
            el.style.maskImage = grad;
            el.style.webkitMaskImage = grad;
          }
        }
        el.style.opacity = String(Math.max(0, Math.min(1, progressAlpha)).toFixed(2));
      }

      function clearSoftPortalMask(el) {
        el.style.maskImage = "none";
        el.style.webkitMaskImage = "none";
        el.style.clipPath = "none";
        el.style.opacity = "1";
      }

      

      function closeLoungerIntoXboxPortal(onFinished) {
        const isLeft = (currentScoutSide === "left");
        const baseRect = catEl.getBoundingClientRect();
        const portalX = isLeft ? Math.max(4, Math.round(baseRect.left - 74)) : Math.min(window.innerWidth - 100, Math.round(baseRect.right - 22));
        const portalY = Math.round(baseRect.bottom - 122);

        const pExit = document.createElement("div");
        pExit.className = "hub-cat-portal-obj";
        pExit.style.cssText = `position:fixed; left:${portalX}px; top:${portalY}px; width:96px; height:120px; background:url("cat-only-portal.png") 0 0 / 384px 120px no-repeat; z-index:125; pointer-events:none;`;
        document.body.appendChild(pExit);

        window.playHubXboxPortal(pExit, true, () => {
          if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
          catEl.style.zIndex = "127";
          catEl.style.opacity = "1";
          catEl.dataset.flip = isLeft ? "1" : "0";
          const baseFlip = isLeft ? "scaleX(-1)" : "none";
          catEl.style.transform = baseFlip;
          catEl.style.top = Math.round(baseRect.bottom - 119) + "px";
          playSprite("onlyWalk", 0.85, false);

          const startX = Math.round(baseRect.left);
          // Środek kota (119 px) trafia dokładnie w środek portalu (portalX + 48)
          const endX = portalX - 12;
          let tWalk = null;

          function stepOntoPortal(ts) {
            if (!document.body.contains(catEl)) { pExit.remove(); return; }
            if (!tWalk) tWalk = ts;
            const p = Math.min(1, (ts - tWalk) / 560);
            const curX = Math.round(startX + (endX - startX) * p);
            catEl.style.left = curX + "px";
            applySoftPortalMask(catEl, curX, 119, portalX + 48, isLeft, true, 1);

            if (p < 1) {
              requestAnimationFrame(stepOntoPortal);
              return;
            }

            // Kot stoi już widoczny na portalu -> teraz powoli zanika w jego wnętrzu
            let tFade = null;
            function fadeInsidePortal(tsF) {
              if (!document.body.contains(catEl)) { pExit.remove(); return; }
              if (!tFade) tFade = tsF;
              const pf = Math.min(1, (tsF - tFade) / 420);
              catEl.style.opacity = String((1 - pf).toFixed(2));
              const sc = (1 - pf * 0.22).toFixed(3);
              catEl.style.transform = isLeft ? `scaleX(-1) scale(${sc})` : `scale(${sc})`;

              if (pf < 1) {
                requestAnimationFrame(fadeInsidePortal);
                return;
              }
              if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
              catEl.style.display = "none";
              catEl.style.zIndex = "122";
              catEl.dataset.flip = "0";
              catEl.style.transform = "none";
              window.playHubXboxPortal(pExit, false, () => {
                pExit.remove();
                if (onFinished) onFinished();
              });
            }
            requestAnimationFrame(fadeInsidePortal);
          }
          requestAnimationFrame(stepOntoPortal);
        });
      }

      function startLoungerCycle(keepExistingBall) {
        clearTimeout(catFlowTimer);
        clearTimeout(catBoredTimer);
        clearTimeout(catAnimTimer);
        cleanupPsActors();
        isTilePatrolActive = false;
        isScoutZipperActive = true;
        catEl.dataset.zone = "lounger";

        const isLeft = (currentScoutSide === "left");
        catEl.style.position = "fixed";
        catEl.style.zIndex = "122";
        catEl.style.marginLeft = "0px";
        catEl.style.width = "129px";
        catEl.style.height = "122px";
        catEl.style.visibility = "hidden";
        catEl.style.display = "block";
        document.body.appendChild(catEl);
        applySidePosition(catEl, currentScoutSide);
        catEl.dataset.flip = isLeft ? "0" : "1";

        const baseRect = catEl.getBoundingClientRect();
        const targetLeft = Math.round(baseRect.left);
        const targetTop = Math.round(baseRect.top);
        const portalX = isLeft ? Math.max(4, Math.round(baseRect.left - 74)) : Math.min(window.innerWidth - 100, Math.round(baseRect.right - 22));
        const portalY = Math.round(baseRect.bottom - 122);
        catEl.style.display = "none";
        catEl.style.visibility = "visible";

        const pCamp = document.createElement("div");
        pCamp.className = "hub-cat-portal-obj";
        pCamp.style.cssText = `position:fixed; left:${portalX}px; top:${portalY}px; width:96px; height:120px; background:url("cat-only-portal.png") 0 0 / 384px 120px no-repeat; z-index:126; pointer-events:none;`;
        document.body.appendChild(pCamp);

        window.playHubXboxPortal(pCamp, true, () => {
          if (!isScoutZipperActive) { pCamp.remove(); return; }
          const startWalkX = isLeft ? (portalX + 12) : (portalX - 12);
          catEl.style.left = startWalkX + "px";
          catEl.style.top = Math.round(baseRect.bottom - 119) + "px";
          catEl.style.display = "block";
          playSprite("onlyWalk", 0.85, false);
          applySoftPortalMask(catEl, startWalkX, 119, portalX + 48, isLeft, false, 0);

          let tWalkCamp = null;
          function stepIntoChair(ts) {
            if (!document.body.contains(catEl) || !isScoutZipperActive) {
              pCamp.remove();
              return;
            }
            if (!tWalkCamp) tWalkCamp = ts;
            const p = Math.min(1, (ts - tWalkCamp) / 420);
            catEl.style.left = Math.round(startWalkX + (targetLeft - startWalkX) * p) + "px";
            applySoftPortalMask(catEl, Math.round(startWalkX + (targetLeft - startWalkX) * p), 119, portalX + 48, isLeft, false, p * 2.4);

            if (p < 1) {
              requestAnimationFrame(stepIntoChair);
              return;
            }
            if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
            applySidePosition(catEl, currentScoutSide);
            window.playHubXboxPortal(pCamp, false, () => pCamp.remove());

            playSprite("loungerSit", 0.68, true, () => {
              if (!isScoutZipperActive) return;
              playSprite("sceneChill", 0.68, false);
              if (!keepExistingBall || !document.getElementById("hub-xbox-ball")) {
                spawnXboxBallNearLounger(currentScoutSide);
              }
              window._hubCatBoredTimer = catBoredTimer = setTimeout(() => {
                triggerPsMousePrank();
              }, 16000);
            });
          }
          requestAnimationFrame(stepIntoChair);
        });
      }

      catEl.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (isScoutZipperActive && !isTvIntroActive) {
          playSprite("sceneChill", 0.68, false);
        }
      });

      function startTvIntroSequence() {
        const tvBox = document.getElementById("hub-tv-console-box");
        const padDesk = document.getElementById("hub-tv-pad-desk");
        const pPrevInit = document.getElementById("hub-pad-prev");
        const pNextInit = document.getElementById("hub-pad-next");

        if (!tvBox || tvIntroPlayed || window.innerWidth < 1100) {
          if (padDesk) {
            padDesk.style.display = "block";
            padDesk.style.zIndex = "30";
            padDesk.style.opacity = "1";
            padDesk.style.pointerEvents = "auto";
            padDesk.style.transform = "translateY(0px) scale(1)";
          }
          if (pPrevInit) pPrevInit.style.opacity = "1";
          if (pNextInit) pNextInit.style.opacity = "1";
          startLoungerCycle();
          return;
        }
        tvIntroPlayed = true;
        isScoutZipperActive = true;
        isTvIntroActive = true;
        catEl.dataset.zone = "tv";

        if (padDesk) {
          padDesk.style.opacity = "0";
          padDesk.style.pointerEvents = "none";
          padDesk.style.transform = "translateY(-12px) scale(0.78)";
        }
        if (pPrevInit) pPrevInit.style.opacity = "0";
        if (pNextInit) pNextInit.style.opacity = "0";

        const tvRect = tvBox.getBoundingClientRect();
        removeXboxBall();
        const ball = document.createElement("div");
        ball.id = "hub-xbox-ball";
        ball.style.position = "fixed";
        ball.style.left = Math.round(tvRect.right + 6) + "px";
        ball.style.top = Math.round(tvRect.bottom - 34) + "px";
        ball.style.zIndex = "125";
        document.body.appendChild(ball);

        const portalX = Math.max(12, Math.round(tvRect.left - 78));
        const floorY = Math.round(tvRect.bottom - 94);

        const pDiv = document.createElement("div");
        pDiv.className = "hub-cat-portal-obj";
        pDiv.style.cssText =
          "position:fixed; left:" + portalX + "px; top:" + (floorY - 6) + "px;" +
          "width:84px; height:105px;" +
          'background:url("cat-only-portal.png") 0 0 / 336px 105px no-repeat;' +
          "z-index:125; pointer-events:none;";
        document.body.appendChild(pDiv);

        catEl.className = "";
        catEl.style.position = "fixed";
        catEl.style.zIndex = "124";
        catEl.style.opacity = "1";
        catEl.style.filter = "none";
        catEl.style.left = (portalX + 14) + "px";
        catEl.style.top = floorY + "px";
        catEl.style.bottom = "auto";
        catEl.style.right = "auto";
        catEl.dataset.flip = "0";
        catEl.style.transform = "none";
        applySoftPortalMask(catEl, portalX + 14, 95, portalX + 42, true, false, 0);
        catEl.style.display = "block";
        document.body.appendChild(catEl);

        window.playHubXboxPortal(pDiv, true, function () {
          const standX = Math.round(tvRect.left + 28);
          const standY = Math.round(tvRect.bottom - 86);
          // Kot wychodzi z portalu z padem w łapkach (tvWalk, skala 0.68)
          playSprite("tvWalk", 0.68, false);

          let walkStart = null;
          function walkToTv(ts) {
            if (!document.body.contains(catEl)) { pDiv.remove(); return; }
            if (!walkStart) walkStart = ts;
            const p = Math.min(1, (ts - walkStart) / 680);
            const curX = Math.round((portalX + 14) + (standX - (portalX + 14)) * p);
            catEl.style.left = curX + "px";
            catEl.style.top = Math.round(floorY + (standY - floorY) * p) + "px";
            const portalCenter = portalX + 42;
            const clipLeft = Math.max(0, portalCenter - curX);
            catEl.style.clipPath = clipLeft > 0
              ? "inset(0 0 0 " + clipLeft + "px)"
              : "none";

            if (p > 0.45 && pDiv.dataset.closing !== "1") {
              pDiv.dataset.closing = "1";
              window.playHubXboxPortal(pDiv, false, function () { pDiv.remove(); });
            }

            if (p < 1) {
              requestAnimationFrame(walkToTv);
              return;
            }
            if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
            catEl.style.opacity = "1";

            // Kot stoi przed monitorem i przełącza 4 gry na ekranie TV
            playSprite("tvGamepad", 0.68, false);

            let channelSwitches = 0;
            const switchTimer = setInterval(function () {
              if (!document.body.contains(catEl) || !isScoutZipperActive) {
                clearInterval(switchTimer);
                return;
              }
              channelSwitches++;
              updateXboxTvScreen(1, true);

              if (channelSwitches < 4) return;

              clearInterval(switchTimer);

              const curBall = document.getElementById("hub-xbox-ball");
              if (curBall) {
                const bRect = curBall.getBoundingClientRect();
                const pMouse = document.createElement("div");
                pMouse.className = "hub-ps-portal";
                pMouse.style.left = Math.round(bRect.right + 18) + "px";
                pMouse.style.top = Math.round(bRect.top - 22) + "px";
                document.body.appendChild(pMouse);

                const mouseEl = document.createElement("div");
                mouseEl.id = "hub-ps-mouse";
                mouseEl.style.left = Math.round(bRect.right + 10) + "px";
                mouseEl.style.top = Math.round(bRect.top - 32) + "px";
                mouseEl.style.display = "none";
                document.body.appendChild(mouseEl);

                animatePortal(pMouse, true, function () {
                  mouseEl.style.display = "block";
                  mouseEl.style.backgroundPosition = "-" + (3 * 76) + "px 0px";
                  launchBallAcrossTiles(curBall, bRect.left, bRect.top);
                  setTimeout(function () {
                    mouseEl.remove();
                    animatePortal(pMouse, false, function () { pMouse.remove(); });
                  }, 420);
                });
              }

              playSprite("tvShockStand", 0.68, true, function () {
                playSprite("tvPutdown", 0.68, true, function () {
                  // Kot odkłada pada -> dopiero teraz pojawia się interaktywny pad pod monitorem
                  const pd = document.getElementById("hub-tv-pad-desk");
                  const pPrev = document.getElementById("hub-pad-prev");
                  const pNext = document.getElementById("hub-pad-next");
                  if (pd) {
                    pd.style.display = "block";
                    pd.style.zIndex = "30";
                    pd.style.filter = "none";
                    pd.style.pointerEvents = "auto";
                    requestAnimationFrame(function () {
                      pd.style.transform = "translateY(0px) scale(1)";
                      pd.style.opacity = "1";
                    });
                  }
                  if (pPrev) pPrev.style.opacity = "1";
                  if (pNext) pNext.style.opacity = "1";

                  // Kot wraca do portalu BEZ PADA (onlyWalk, skala 0.68)
                  const pClose = document.createElement("div");
                  pClose.className = "hub-cat-portal-obj";
                  pClose.style.cssText =
                    "position:fixed; left:" + portalX + "px; top:" + (floorY - 6) + "px;" +
                    "width:84px; height:105px;" +
                    'background:url("cat-only-portal.png") 0 0 / 336px 105px no-repeat;' +
                    "z-index:125; pointer-events:none;";
                  document.body.appendChild(pClose);
                  window.playHubXboxPortal(pClose, true);

                  catEl.dataset.flip = "1";
                  catEl.style.transform = "scaleX(-1)";
                  catEl.style.opacity = "1";
                  playSprite("onlyWalk", 0.68, false);

                  if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
                    catEl.style.zIndex = "127";
                    catEl.style.opacity = "1";
                    let backStart = null;
                    function walkBackToPortal(tsB) {
                      if (!document.body.contains(catEl)) { pClose.remove(); return; }
                      if (!backStart) backStart = tsB;
                      const pb = Math.min(1, (tsB - backStart) / 540);
                      const targetCenterX = portalX - 5;
                      const curBX = Math.round(standX + (targetCenterX - standX) * pb);
                      catEl.style.left = curBX + "px";
                      catEl.style.top = Math.round(standY + (floorY - standY) * pb) + "px";
                      applySoftPortalMask(catEl, curBX, 95, portalX + 42, true, true, 1);

                      if (pb < 1) {
                        requestAnimationFrame(walkBackToPortal);
                        return;
                      }
                      let fadeTvStart = null;
                      function fadeTvPortal(tsF) {
                        if (!document.body.contains(catEl)) { pClose.remove(); return; }
                        if (!fadeTvStart) fadeTvStart = tsF;
                        const pf = Math.min(1, (tsF - fadeTvStart) / 380);
                        catEl.style.opacity = String((1 - pf).toFixed(2));
                        catEl.style.transform = `scaleX(-1) scale(${(1 - pf * 0.22).toFixed(3)})`;
                        if (pf < 1) {
                          requestAnimationFrame(fadeTvPortal);
                          return;
                        }
                        if (typeof clearSoftPortalMask === "function") clearSoftPortalMask(catEl); else { catEl.style.maskImage = "none"; catEl.style.webkitMaskImage = "none"; catEl.style.clipPath = "none"; catEl.style.opacity = "1"; }
                        catEl.style.display = "none";
                        catEl.style.zIndex = "124";
                        catEl.dataset.flip = "0";
                        catEl.style.transform = "none";
                        window.playHubXboxPortal(pClose, false, () => {
                          pClose.remove();
                          isScoutZipperActive = false;
                          isTvIntroActive = false;
                          isTilePatrolActive = true;
                          tileVisitsCount = 0;
                          lastEdgeKey = "";
                          maxMissesBeforeCatch = 1 + Math.floor(Math.random() * 2);
                          window._hubCatFlowTimer = catFlowTimer = setTimeout(huntNextTile, 450);
                        });
                      }
                      requestAnimationFrame(fadeTvPortal);
                    }
                    requestAnimationFrame(walkBackToPortal);
                });
              });
            }, 1150);
          }
          requestAnimationFrame(walkToTv);
        });
      }

      startTvIntroSequence();
      return;
    }

    catEl.style.left = target.offsetLeft;
    anchor.appendChild(catEl);

    function goSleep() {
      clearTimeout(catBoredTimer);
      if (!document.body.contains(catEl)) return;
      playSprite("bored", SCALE, true, () => {
        if (document.body.contains(catEl)) playSprite("sleep", SCALE, false);
      });
    }

    function triggerLookAndReact(overrideReaction) {
      clearTimeout(catFlowTimer);
      clearTimeout(catBoredTimer);
      playSprite("lookDown", SCALE, true, () => {
        const reaction = overrideReaction || target.reaction;
        if (reaction === "bored") {
          goSleep();
        } else {
          playSprite(reaction, SCALE, true);
          window._hubCatBoredTimer = catBoredTimer = setTimeout(goSleep, 1650);
        }
      });
    }

    playSprite("peek", SCALE, true, () => triggerLookAndReact(customReaction));

    if (mode === "review") {
      clearTimeout(catBoredTimer);
      window._hubCatBoredTimer = catBoredTimer = setTimeout(() => {
        if (document.body.contains(catEl)) {
          window.mountHubCyberCat();
        }
      }, 4500);
    }

      catEl.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerLookAndReact();
    });
  };
})();

init();









