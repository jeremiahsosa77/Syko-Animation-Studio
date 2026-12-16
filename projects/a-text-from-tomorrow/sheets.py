from pathlib import Path
import sys

sys.path.insert(0, ".production")
from PIL import Image, ImageDraw, ImageFont

root = Path("projects/a-text-from-tomorrow")
out = root / "exports/phase3"


def board(name, title, tiles, cols, w, h):
    rows = len(tiles) // cols
    im = Image.new("RGB", (cols * w + 32, 86 + rows * (h + 45)), "#101824")
    pen = ImageDraw.Draw(im)
    font = ImageFont.truetype("arial.ttf", 19)
    pen.text(
        (23, 22), title, font=ImageFont.truetype("arialbd.ttf", 27), fill="#e2edfb"
    )
    for i, (file, label) in enumerate(tiles):
        x, y = 16 + i % cols * w, 74 + i // cols * (h + 45)
        pic = Image.open(file).convert("RGB")
        pic.thumbnail((w - 12, h), Image.Resampling.LANCZOS)
        im.paste(pic, (x + (w - pic.width) // 2, y + (h - pic.height) // 2))
        pen.text((x + 8, y + h + 7), label, font=font, fill="#ffd29c")
    im.save(out / name, quality=92)


for name, items in [
    (
        "Noah",
        [("Neutral", "Neutral"), ("Fear", "Frightened"), ("Full", "Body and costume")],
    ),
    (
        "Entity",
        [("Entity", "Silhouette"), ("Side", "Neck flexion"), ("Head", "Eye placement")],
    ),
]:
    board(
        name + "-3D.jpg",
        name + "   /   3D rig studies   /   animatic assets",
        [(out / (k + ".png"), v) for k, v in items],
        3,
        430,
        640,
    )
board(
    "Comparison.jpg",
    "A Text From Tomorrow    /    visual development",
    [
        (folder / (file + ".png"), key + "   /   " + desc)
        for key, first, last in [
            ("Noah", "Expressions", "Fear"),
            ("Entity", "Entity", "Entity"),
            ("Apartment", "Apartment", "Room"),
            ("Reveal", "Reveal", "Frame719"),
        ]
        for folder, file, desc in [
            (root / "development", first, "approved concept art"),
            (out, last, "actual 3D render"),
        ]
    ],
    2,
    560,
    360,
)
