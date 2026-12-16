"""Smoke-test the extracted review room directly from disk."""

import sys
from pathlib import Path

sys.path.insert(0, ".production")
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    chrome = pw.chromium.launch(channel="chrome")
    page = chrome.new_page(viewport={"width": 1120, "height": 840})
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(Path("REVIEW.html").resolve().as_uri())
    page.wait_for_function("film.readyState>=2")
    page.get_by_text("Cockpit", exact=True).click()
    page.wait_for_function("film.currentTime>9.38 && !film.seeking")
    page.evaluate("film.pause()")
    t = page.evaluate("film.currentTime")
    page.get_by_text("Clean", exact=True).click()
    page.wait_for_function("film.readyState>=2 && !film.seeking")
    assert abs(page.evaluate("film.currentTime") - t) < 0.034
    page.screenshot(path="renders/full07/room.jpg")
    for b in page.locator("#cast button").all():
        b.click()
        page.wait_for_function("sound.currentTime>.02")
    page.get_by_text("Captioned", exact=True).click()
    page.wait_for_function("film.readyState>=2")
    page.get_by_text("Reveal", exact=True).click()
    page.wait_for_function("film.currentTime>29.6 && !film.seeking && sound.paused")
    print("Edition switch, three endings, cue jumps, auto-pause OK", errors)
    assert not errors
    page.set_viewport_size({"width": 360, "height": 640})
    page.evaluate(
        "film.pause();document.body.replaceChildren(film);film.style.cssText='width:360px;height:640px;max-height:none;border-radius:0';film.controls=false"
    )
    for f in [32, 300, 398, 721, 820, 852, 899]:
        page.evaluate("(f)=>film.currentTime=f/30", f)
        page.wait_for_function("film.readyState>=2 && !film.seeking")
        page.screenshot(path=f"renders/full07/mobile-{f}.jpg")
    chrome.close()
