import os
import re
import json
import time
import urllib.request
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://edrldvihfvldlcfewfmh.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

MARKETS = [
    {"code": "US", "locale": "en-US", "keywords": ["All reviews", "user ratings"]},
    {"code": "GB", "locale": "en-GB", "keywords": ["All reviews", "user ratings"]},
    {"code": "DE", "locale": "de-DE", "keywords": ["Alle Bewertungen", "Benutzerbewertungen"]},
    {"code": "PL", "locale": "pl-PL", "keywords": ["Wszystkie recenzje", "ocen użytkowników"]},
    {"code": "ES", "locale": "es-ES", "keywords": ["Todas las opiniones", "calificaciones de usuarios"]}
]

def get_products():
    url = f"{SUPABASE_URL}/rest/v1/products?select=id,title&order=updated_at.desc&limit=50"
    req = urllib.request.Request(
        url,
        headers={
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}"
        }
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))

def save_markets(product_id, markets_data):
    url = f"{SUPABASE_URL}/rest/v1/products?id=eq.{product_id}"
    payload = json.dumps({
        "markets_data": markets_data,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        method="PATCH",
        headers={
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}",
            "Content-Type": "application/json"
        }
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        pass

def handle_gates_and_scroll(page):
    # 1. Zamknij baner cookies jeśli wyskoczy
    for btn_text in ["Accept", "Akceptuj", "Akzeptieren", "Aceptar", "Agree"]:
        try:
            btn = page.locator(f"button:has-text('{btn_text}')").first
            if btn.is_visible(timeout=800):
                btn.click()
                page.wait_for_timeout(500)
                break
        except Exception:
            pass

    # 2. Obsłuż bramkę wiekową (PEGI / ESRB) ustawiając rok 1990
    try:
        year_select = page.locator("select[aria-label*='Year'], select[aria-label*='Rok'], select[aria-label*='Jahr'], select[aria-label*='Año'], select").all()
        for sel in year_select:
            options = sel.inner_text()
            if "1990" in options:
                sel.select_option("1990")
                page.wait_for_timeout(300)
                for submit_text in ["Submit", "Continue", "Prześlij", "Kontynuuj", "Weiter", "Continuar"]:
                    sbtn = page.locator(f"button:has-text('{submit_text}')").first
                    if sbtn.is_visible(timeout=500):
                        sbtn.click()
                        page.wait_for_timeout(1500)
                        break
                break
    except Exception:
        pass

    # 3. Kliknij zakładkę Recenzje / Reviews jeśli jest widoczna
    for tab_text in ["Reviews", "Recenzje", "Bewertungen", "Opiniones"]:
        try:
            tab = page.locator(f"[role='tab']:has-text('{tab_text}'), button:has-text('{tab_text}')").first
            if tab.is_visible(timeout=800):
                tab.click()
                page.wait_for_timeout(1500)
                break
        except Exception:
            pass

    # 4. Przewiń stronę w dół, aby wymusić załadowanie sekcji ocen
    for _ in range(4):
        page.evaluate("window.scrollBy(0, 1200)")
        page.wait_for_timeout(700)

def extract_rating_from_page(page, keywords):
    text = page.evaluate("document.body.innerText")
    # Szukaj wzorca typu: 4.7 ... Wszystkie recenzje: 265 lub All reviews: 1,234
    for kw in keywords:
        idx = text.find(kw)
        if idx != -1:
            snippet = text[max(0, idx - 120):min(len(text), idx + 120)]
            # Wyciągnij liczbę głosów po słowie kluczowym
            after = text[idx:min(len(text), idx + 80)]
            votes_match = re.search(r'[:\s]+([0-9][0-9\s.,]*)', after)
            # Wyciągnij ocenę 1.0 - 5.0 przed słowem kluczowym
            before = text[max(0, idx - 100):idx]
            score_match = re.findall(r'([1-5][.,]\d)', before)
            if votes_match and score_match:
                raw_votes = re.sub(r'[^0-9]', '', votes_match.group(1))
                votes = int(raw_votes) if raw_votes else 0
                score = float(score_match[-1].replace(',', '.'))
                if votes > 0 and 1.0 <= score <= 5.0:
                    return {"score": round(score, 1), "votes": votes}
    return None

def main():
    if not SUPABASE_KEY:
        print("BŁĄD: Brak zmiennej środowiskowej SUPABASE_KEY!")
        return

    products = get_products()
    print(f"Znaleziono {len(products)} gier do sprawdzenia.\n")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            viewport={"width": 1280, "height": 900}
        )
        page = context.new_page()

        for prod in products:
            pid = prod["id"]
            title = prod["title"]
            print(f"Sprawdzam: {title} ({pid})")
            markets_result = {}

            for m in MARKETS:
                code = m["code"]
                locale = m["locale"]
                url = f"https://www.xbox.com/{locale}/games/store/-/{pid}"
                try:
                    page.goto(url, wait_until="domcontentloaded", timeout=25000)
                    page.wait_for_timeout(2000)
                    handle_gates_and_scroll(page)
                    rating_data = extract_rating_from_page(page, m["keywords"])
                    if rating_data:
                        markets_result[code] = rating_data
                        print(f"  [{code}] {rating_data['score']} ★ ({rating_data['votes']} głosów)")
                    else:
                        print(f"  [{code}] brak lub ukryte")
                except Exception as e:
                    print(f"  [{code}] błąd ładowania: {e}")

            if markets_result:
                save_markets(pid, markets_result)
                print(f" -> Zapisano {len(markets_result)} rynków dla {title}\n")
            else:
                print(f" -> Brak nowych danych rynkowych dla {title}\n")

        browser.close()

if __name__ == "__main__":
    main()
