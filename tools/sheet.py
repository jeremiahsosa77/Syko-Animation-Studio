from pathlib import Path
import sys

sys.path.insert(0, str(Path(".production").resolve()))
from PIL import Image, ImageDraw


def sheet(folder, frames, width=252, cols=5, name="sheet"):
    root = Path("renders") / folder
    height = width * 16 // 9
    board = Image.new(
        "RGB",
        (width * cols, (height + 21) * ((len(frames) + cols - 1) // cols)),
        "#12121d",
    )
    pen = ImageDraw.Draw(board)
    for j, f in enumerate(frames):
        with Image.open(root / f"{f:04}.png") as im:
            im.thumbnail((width, height))
            x, y = j % cols * width, j // cols * (height + 21)
            board.paste(im, (x, y))
            pen.text((x + 7, y + height + 3), f"{f:03}   {f / 30:.3f} s")
    board.save(root / (name + ".jpg"), quality=94)


if __name__ == "__main__":
    folder = sys.argv[1]
    frames = [int(s) for s in sys.argv[4:]] or sorted(
        int(f.stem)
        for f in (Path("renders") / folder).glob("????.png")
        if f.stem.isnumeric()
    )
    sheet(folder, frames, int(sys.argv[2]), int(sys.argv[3]))
