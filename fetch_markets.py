import os
import re
import json
import urllib.request
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright

SUPABASE_URL = "https://edrldvihfvldlcfewfmh.supabase.co"
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

MARKETS = [
    ("US", "en-US"),
    ("GB", "en-GB"),
    ("DE", "de-DE"),
    ("PL", "pl-PL"),
    ("ES", "es-ES")
]

def get_products():
    url = f"{SUPABASE_URL}/rest/v1/products?select=id,title&order=updated_at.desc&limit=30"
    req = urllib.request.Request(
        url,
        headers={
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}"
        }
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))

def update_product_markets(product_id, markets_data):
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
        return resp.status

def parse_aria_rating(aria_text):
    if not aria_text:
        return None
    # Szuka wzorców typu: "4.7 out of 5 ... 14250" lub "4,9 na 5 ... 305"
    score_match = re.search(r'(\d[.,]\d)\s*(?:out of|na|von|de)\s*5', aria_text, re.IGNORECASE)
    if not score_match:
        return None
    score = round(float(score_match.group(1).replace(',', '.')), 1)

    # Wyciąga fragment po "5 stars / 5 gwiazdek / 5 Sternen / 5 estrellas"
    after_five = aria_text[score_match.end():]
    votes_match = re.search(r'(\d[\d\s\u00a0.,]*\d|\d+)', after_five)
    if not votes_match:
        return None

    raw_votes = re.sub(r'[\s\u00a0.,]', '', votes_match.group(1))
    if not raw_votes.isdigit():
        return None

    votes = int(raw_votes)
    if votes > 0:
        return {"score": score, "votes": votes}
    return None

def scrape_market_page(page, product_id, code, locale):
    url = f"https://xbox.com{locale}/games/store/-/{product_id}"
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=25000)
        page.wait_for_timeout(2000)

        # Zamknięcie ewentualnego banera cookie
        for btn_text in ["Accept", "Akceptuj", "Alle akzeptieren", "Aceptar"]:
            btn = page.locator(f"button:has-text('{btn_text}')").first
            if btn.is_visible():
                btn.click()
                page.wait_for_timeout(500)
                break

        # Przejście przez bramkę wiekową (jeśli widoczna)
        year_select = page.locator("select[aria-label*='Year'], select[aria-label*='Rok'], select[name*='year']").first
        if year_select.is_visible():
            year_select.select_option("1990")
            submit_btn = page.locator("button[type='submit'], button:has-text('Submit'), button:has-text('Prześlij'), button:has-text('Continue')").first
            if submit_btn.is_visible():
                submit_btn.click()
                page.wait_for_timeout(1500)

        # Przewinięcie strony, aby wyrenderować sekcję ocen
        page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.6)")
        page.wait_for_timeout(1500)

        # Przeszukanie atrybutów aria-label z informacją o gwiazdkach
        aria_elements = page.locator("[aria-label*='5']").all()
        for el in aria_elements:
            aria = el.get_attribute("aria-label")
            parsed = parse_aria_rating(aria)
            if parsed:
                return parsed

        return None
    except Exception as e:
        print(f"  [{code}] Błąd ładowania: {e}")
        return None

def main():
    if not SUPABASE_KEY:
        print("Brak SUPABASE_KEY w zmiennych środowiskowych!")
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
            markets_map = {}

            for code, locale in MARKETS:
                res = scrape_market_page(page, pid, code, locale)
                if res:
                    markets_map[code] = res
                    print(f"  [{code}] {res['score']}★ ({res['votes']} głosów)")
                else:
                    print(f"  [{code}] brak lub ukryte")

            update_product_markets(pid, markets_map)
            print("")

        browser.close()
    print("Zakończono aktualizację danych rynkowych.")

if __name__ == "__main__":
    main()
