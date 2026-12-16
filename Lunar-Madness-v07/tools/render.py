"""Render from the live production canvas, independently of wall time."""

import argparse
import base64
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(".production").resolve()))
from playwright.sync_api import sync_playwright
import imageio_ffmpeg
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("--frames", type=int, nargs="+", default=[0, 30, 60, 89])
p.add_argument("--name", default="stills06")
p.add_argument("--video", type=int, choices=[3, 14, 30])
p.add_argument(
    "--replace-range",
    type=int,
    nargs=2,
    metavar=("FIRST", "LAST"),
    help="Render only the inclusive range and re-encode existing master PNGs",
)
p.add_argument(
    "--polish", action="store_true", help="Carry forward unchanged V06 frames"
)
p.add_argument("--record", action="store_true")
p.add_argument(
    "--review",
    action="store_true",
    help="Whole seconds and both sides of all film cuts",
)
p.add_argument("--url", default="http://localhost:8000/")
args = p.parse_args()
if args.review:
    from sequence import reviews

    args.frames = reviews
if not args.record:
    args.url += ("&" if "?" in args.url else "?") + "silent"
dest = Path("renders") / args.name
dest.mkdir(exist_ok=True, parents=True)
errors = []
if args.replace_range:
    lo, hi = args.replace_range
    if not args.video or not 0 <= lo <= hi < args.video * 30:
        p.error("Use a valid range in an existing video sequence")
    if any(
        not (dest / f"{i:04}.png").is_file()
        for i in range(args.video * 30)
        if not lo <= i <= hi
    ):
        p.error("Missing master PNGs outside the replacement interval")


def report(err):
    print("ERROR", err, flush=True)
    errors.append(str(err))


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        channel="chrome", args=["--enable-gpu", "--disable-background-timer-throttling"]
    )
    page = browser.new_page(viewport={"width": 660, "height": 1200})
    page.on("pageerror", report)
    page.on(
        "response", lambda r: report((r.status, r.url)) if r.status >= 400 else None
    )
    page.on(
        "console",
        lambda m: (
            report(m.text)
            if m.type == "error"
            else print(m.type, m.text[:240], flush=True)
        ),
    )
    page.goto(args.url)
    page.wait_for_function(
        "window.film || document.querySelector('#status').textContent.includes('failed')",
        timeout=60000,
    )
    print(page.locator("#status").inner_text(), flush=True)
    if errors:
        raise RuntimeError(errors)
    frames = range(args.video * 30) if args.video else args.frames
    if args.replace_range:
        frames = range(lo, hi + 1)
    for frame in frames:
        if args.polish and not (
            280 <= frame < 321 or 551 <= frame < 647 or frame >= 766
        ):
            import shutil

            shutil.copyfile(
                Path("renders/full06") / f"{frame:04}.png", dest / f"{frame:04}.png"
            )
            continue
        data = page.evaluate("(f)=>window.film.renderFrame(f)", frame)
        path = dest / f"{frame:04}.png"
        path.write_bytes(base64.b64decode(data))
        if frame in args.frames or not args.video:
            with Image.open(path) as im:
                assert im.size == (1080, 1920)
                im.thumbnail((540, 960))
                im.save(dest / f"preview-{frame}.png")
            print(path, flush=True)
    if args.video:
        for frame in (
            (899, 871, 831, 765, 684, 615, 478, 403, 289, 230, 183, 45, 0, 89)
            if args.video == 30
            else (45, 0, 89)
        ):
            repeat = base64.b64decode(
                page.evaluate("(f)=>window.film.renderFrame(f)", frame)
            )
            if (dest / f"{frame:04}.png").read_bytes() != repeat:
                # GPU resolve can round isolated channel values differently.
                import io
                import numpy as np

                a = np.array(Image.open(dest / f"{frame:04}.png"), dtype=np.int16)
                b = np.array(Image.open(io.BytesIO(repeat)), dtype=np.int16)
                delta = abs(a - b)
                print(
                    frame,
                    "max channel delta",
                    delta.max(),
                    "count",
                    np.count_nonzero(delta),
                )
                if delta.max() > 1 or np.count_nonzero(delta) > 32:
                    report(f"Non-deterministic PNG at {frame}")
            else:
                print("Repeat matches", frame, flush=True)
    if args.record:
        page.check("#loop")
        page.wait_for_function("Number(document.querySelector('#seek').value)>2.6")
        page.wait_for_function("Number(document.querySelector('#seek').value)<.6")
        page.uncheck("#loop")
        page.click("#replay")
        page.wait_for_function("Number(document.querySelector('#seek').value)>.35")
        page.click("#play")
        page.fill("#seek", "1.26")
        assert page.input_value("#seek") == "1.26"
        with page.expect_download(timeout=60000) as download:
            page.click("#record")
        download.value.save_as(dest / "realtime.webm")
    browser.close()
if errors:
    raise RuntimeError(errors)
if args.video:
    subprocess.run(
        [
            imageio_ffmpeg.get_ffmpeg_exe(),
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-framerate",
            "30",
            "-i",
            str(dest / "%04d.png"),
            "-frames:v",
            str(30 * args.video),
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "14",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(dest / "film.mp4"),
        ],
        check=True,
    )
