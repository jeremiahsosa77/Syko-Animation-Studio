"""Assemble actual stills for local creative review. Run from project directory."""

from pathlib import Path
import sys, zipfile, json, hashlib

sys.path.insert(0, "../../.production")
from PIL import Image, ImageDraw, ImageFont, ImageOps

out = Path("exports/fidelity")
old = Path("exports/phase3")
bench = Path(".cache/bench")
book = out / "review"
book.mkdir(exist_ok=True)


def still(n):
    if n.startswith("-"):
        return Image.open(old / (n[1:] + ".png")).convert("RGB")
    im = Image.open(out / (n + ".png"))
    for renderer in ["Cycles", "Eevee"]:
        if n.endswith(renderer):
            bg = Image.open(bench / (n.removesuffix(renderer) + "Plate.png")).convert(
                "RGBA"
            )
            im = Image.alpha_composite(bg, im.convert("RGBA"))
    return im.convert("RGB")


def put(im, n):
    im.save(book / (n + ".jpg"), quality=94, subsampling=0, optimize=True)


def sheet(name, title, items, cols, w, h):
    rows = len(items) // cols
    board = Image.new("RGB", (48 + cols * (w + 16), 114 + rows * (h + 65)), "#101922")
    d = ImageDraw.Draw(board)

    def label(x, y, t, size, col, bold=False):
        font = ImageFont.truetype(
            "C:/Windows/Fonts/arial" + ("bd" if bold else "") + ".ttf", size
        )
        d.text((x, y), t, font=font, fill=col)

    label(
        32,
        18,
        "A TEXT FROM TOMORROW    /    03.5     +     3D RENDER STUDIES",
        16,
        "#9bcbd5",
        True,
    )
    label(31, 43, title, 33, "#f1eee7", True)
    for i, (key, tag) in enumerate(items):
        x = 32 + i % cols * (w + 16)
        y = 99 + i // cols * (h + 65)
        pic = ImageOps.contain(still(key), (w, h), Image.Resampling.LANCZOS)
        board.paste(pic, (x + (w - pic.width) // 2, y + (h - pic.height) // 2))
        label(x, y + h + 12, tag, 21, "#ffc696" if key.startswith("-") else "#c3dde8")
    put(board, name)


for k in [
    "Body",
    "Apartment",
    "Frame719",
    "Portrait",
    "Reveal",
    "PortraitEevee",
    "PortraitCycles",
    "RevealEevee",
    "RevealCycles",
]:
    put(still(k), k)
sheet(
    "Noah",
    "Noah    /    Expression study",
    [
        (i, i if i != "Portrait" else "Neutral")
        for i in ["Portrait", "Confused", "Frightened", "Relieved"]
    ],
    2,
    612,
    918,
)
sheet(
    "Entity",
    "The Entity    /    Silhouette and eye line",
    [("Presence", "Rest"), ("Profile", "Forward bend"), ("Eyes", "Reflections")],
    3,
    512,
    768,
)
for name, title, keys, w, h in [
    (
        "Faces",
        "Noah",
        [("Neutral", "Portrait", "Neutral"), ("Fear", "Frightened", "Frightened")],
        482,
        734,
    ),
    (
        "Figures",
        "Body and silhouette",
        [("Full", "Body", "Noah"), ("Entity", "Presence", "Entity")],
        420,
        640,
    ),
    ("Rooms", "Apartment", [("Room", "Apartment", "Overview")], 839, 472),
    (
        "Payoff",
        "The second presence",
        [("Frame719", "Frame719", "Frame 719")],
        540,
        960,
    ),
]:
    sheet(
        "Compare-" + name,
        title,
        [
            (prefix + key, phase + "   /   " + tag)
            for a, b, tag in keys
            for prefix, key, phase in [("-", a, "Phase 3"), ("", b, "Phase 3.5")]
        ],
        2,
        w,
        h,
    )
for shot in ["Portrait", "Reveal"]:
    sheet(
        "Engines-" + shot,
        shot + "    /    Matched camera",
        [
            (shot + r, t)
            for r, t in [
                ("", "Three.js"),
                ("Eevee", "Eevee"),
                ("Cycles", "Cycles   /   OptiX"),
            ]
        ],
        3,
        540,
        810,
    )
if "pack" in sys.argv:
    archive = Path("../../REVIEW-PHASE3.5.zip")
    with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED) as z:
        for p in sorted(book.glob("*.jpg")):
            group = (
                "03-Renderers"
                if "Eevee" in p.stem
                or "Cycles" in p.stem
                or p.stem.startswith("Engines")
                else "02-Changes"
                if p.stem.startswith("Compare")
                else "01-Three"
            )
            z.write(p, group + "/" + p.name)
        z.write(out / "Expressions.mp4", "01-Three/Expressions.mp4")
        z.write("PHASE3.5.md", "PROGRESS.md")
        for f in ["PERFORMANCE.md", "SOURCES.md", "licenses.json", "mesh-inputs.json"]:
            z.write(f, f)
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        print(len(z.namelist()), archive.stat().st_size)
