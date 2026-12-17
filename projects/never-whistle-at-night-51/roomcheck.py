"""Check the offline package from a new extraction. Do not reuse an earlier review folder."""

from edit import *
import zipfile
from playwright.sync_api import sync_playwright

folder = dest / "room"
folder.mkdir(exist_ok=False)
with zipfile.ZipFile("REVIEW-PHASE5.1.zip") as z:
    assert all(Path(k).name == k for k in z.namelist())
    z.extractall(folder)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--mute-audio"])
    page = browser.new_page(viewport={"width": 1040, "height": 815})
    page.set_default_timeout(5200)
    page.goto((folder / "INDEX.html").resolve().as_uri())
    page.screenshot(path=work / "screen.jpg")
    for links, player in [("nav a", "video"), ("button", "audio")]:
        for button in page.locator(links).all():
            file = button.get_attribute("href") or button.get_attribute("data-audio")
            button.click()
            page.wait_for_function(
                "([p,f])=>{const a=document.querySelector(p);return a.currentSrc.endsWith(f)&&a.currentTime>0.04}",
                arg=[player, file],
            )
            print(file, flush=True)
    page.set_viewport_size({"width": 380, "height": 785})
    assert page.evaluate("document.body.scrollWidth") <= 380
    browser.close()
