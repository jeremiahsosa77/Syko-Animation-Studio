from pathlib import Path
import sys, subprocess, json

sys.path.insert(0, "tools")
import studio as st
from PIL import Image, ImageDraw

root = Path("projects/dont-turn-around")
out = root / "exports"


def render(hook, frames, size):
    p = st.Project(root)
    p.scenes[0]["hook"] = hook
    return st.render(p, frames, size, False)


def grid(files, labels, w, n, path):
    h = w * 16 // 9
    board = Image.new("RGB", (w * n, (h + 22) * ((len(files) + n - 1) // n)), "#14191c")
    for j, (item, label) in enumerate(zip(files, labels)):
        x, y = w * (j % n), (h + 22) * (j // n)
        im = Image.open(item) if isinstance(item, Path) else item
        board.paste(im.convert("RGB").resize((w, h)), (x, y))
        ImageDraw.Draw(board).text((x + 7, y + h + 2), str(label), fill="#aacace")
    board.save(path, quality=94)


class Frames(list):
    def __init__(self, keys):
        super().__init__(sorted(keys))
        self.start = min(self)
        self.stop = max(self) + 1


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "draft":
        (out / "phase46").mkdir(exist_ok=True)
        keys = Frames(map(int, sys.argv[3:]))
        grid(
            render(sys.argv[2], keys, (324, 576)),
            keys,
            252,
            min(len(keys), 5),
            out / "phase46" / "draft.jpg",
        )

    if mode == "picture":
        for hook, first, end, name in [
            ("B", 0, 240, "Opening"),
            ("A", 0, 60, "Hook-A"),
            ("C", 0, 60, "Hook-C"),
            ("B", 420, 570, "Reveal"),
        ]:
            if (out / (name + "-silent.mp4")).exists():
                continue
            print(name, flush=True)
            paths = render(hook, range(first, end), (540, 960))
            if name == "Opening" and not (out / "Hook-B-silent.mp4").exists():
                st.encode(paths[:60], 30, out / "Hook-B-silent.mp4")
            st.encode(paths, 30, out / (name + "-silent.mp4"))
