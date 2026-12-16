"""Capture unmodified V0.2 using its public player."""

from pathlib import Path
import sys
sys.path.insert(0, str(Path(".production").resolve()))
from playwright.sync_api import sync_playwright

dest = Path("renders/audit")
dest.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu"])
    page = browser.new_page(viewport={"width": 600, "height": 1200})
    page.on("pageerror", lambda e: print("ERROR", e))
    page.on("console", lambda m: print(m.type, m.text[:350], m.location))
    page.on("requestfailed", lambda r: print(r.url, r.failure))
    page.goto("http://localhost:8000/" + (sys.argv[1] if len(sys.argv) > 1 else "v02/"))
    page.wait_for_selector("canvas")
    for t in [0, 1.5, 2.97, 3, 13, 20, 28]:
        page.locator("#seek").fill(str(t))
        page.evaluate(
            "() => new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))"
        )
        page.locator("canvas").screenshot(path=dest / f"{t}.png")
    browser.close()
