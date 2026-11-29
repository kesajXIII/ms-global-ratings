import os
import re
import json
import urllib.request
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

def supabase_get_products():
    url = f"{SUPABASE_URL}/rest/v1/products?select=id,title&order=updated_at.desc&limit=30"
    req = urllib.request.Request(url, headers={
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}"
    })
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))

def supabase_update_markets(product_id, markets_data):
    url = f"{SUPABASE_URL}/rest/v1/products?id=eq.{product_id}"
    payload = json.dumps({"markets_data": markets_data}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, method="PATCH", headers={
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json"
    })
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.status

def extract_rating_from_page(page):
    try:
        page.wait_for_timeout(2500)
        text = page.inner_text("body")
        # Szuka wzorców typu "4.7" oraz liczby głosów w sekcji ocen/recenzji
        patterns = [
            r"([1-5]\.[0-9])\s+(?:Wszystkie recenzje|All reviews|Alle Bewertungen|Todas las opiniones|ratings|ocen)[:\s]*([0-9,\s]+)",
            r"([1-5]\.[0-9])\s*★?\s*\(?([0-9,]+)\s*(?:ratings|reviews|ocen|recenzji|Bewertungen|opiniones)\)?"
        ]
        for pat in patterns:
            m = re.search(pat, text, re.IGNORECASE)
            if m:
                score = float(m.group(1))
                votes_str = re.sub(r"[^0-9]", "", m.group(2))
                if votes_str:
                    votes = int(votes_str)
                    if 1.0 <= score <= 5.0 and votes > 0:
                        return {"score": score, "votes": votes}
    except Exception:
        pass
    return None

def main():
    if not SUPABASE_KEY:
        print("Brak zmiennej SUPABASE_KEY!")
        return

    products = supabase_get_products()
    print(f"Znaleziono {len(products)} gier do sprawdzenia.")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
        )
        page = context.new_page()

        for prod in products:
            pid = prod["id"]
            title = prod.get("title", pid)
            print(f"\nSprawdzam: {title} ({pid})")
            markets_result = {}

            for code, locale in MARKETS:
                url = f"https://www.xbox.com/{locale}/games/store/-/{pid}"
                try:
                    page.goto(url, wait_until="domcontentloaded", timeout=25000)
                    res = extract_rating_from_page(page)
                    if res:
                        markets_result[code] = res
                        print(f"  [{code}] {res['score']} ★ ({res['votes']})")
                    else:
                        print(f"  [{code}] brak lub ukryte")
                except Exception as e:
                    print(f"  [{code}] błąd: {e}")

            if markets_result:
                status = supabase_update_markets(pid, markets_result)
                print(f"  -> Zapisano rynki w Supabase (status: {status})")

        browser.close()

if __name__ == "__main__":
    main()
