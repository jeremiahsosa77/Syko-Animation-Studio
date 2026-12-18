"""Local review actions. Run from repository root."""

import sys, subprocess, os
from pathlib import Path

sys.path.insert(0, "tools")
import studio as st
from PIL import Image, ImageDraw, ImageFont

root = Path("projects/a-text-from-tomorrow")
p = st.Project(root)
take = os.getenv("SYKO_TAKE", "animation04")
if not take or any(
    c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"
    for c in take
):
    raise ValueError("Use a local take name")
out = root / "exports/phase4" / take
out.mkdir(exist_ok=True)
scratch = root / "exports/phase3/scratch.wav"


def ff(*args):
    subprocess.run(
        [st.ff.get_ffmpeg_exe(), "-v", "error", "-n", *map(str, args)], check=True
    )


class Frames(list):
    def __init__(self, keys):
        super().__init__(sorted(set(keys)))
        self.start = min(self)
        self.stop = max(self) + 1


def grid(images, keys, w, n, dest):
    h = w * 16 // 9
    sheet = Image.new("RGB", (w * n, (h + 20) * ((len(keys) + n - 1) // n)), "#101923")
    d = ImageDraw.Draw(sheet)
    for j, (im, i) in enumerate(zip(images, keys)):
        x = w * (j % n)
        y = (h + 20) * (j // n)
        sheet.paste(im.convert("RGB").resize((w, h)), (x, y))
        d.text(
            (x + 6, y + h + 2),
            str(i),
            font=ImageFont.truetype("arial.ttf", 14),
            fill="#cce2ed",
        )
    sheet.save(dest, quality=93)


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "draft":
        keys = Frames(map(int, sys.argv[2:]))
        paths = st.render(p, keys, (270, 480), False)
        grid(map(Image.open, paths), keys, 216, min(len(keys), 6), out / "draft.jpg")

clips = {
    "Pickup": (55, 150),
    "Hall": (301, 354),
    "Bolt": (350, 407),
    "Trapped": (508, 630),
    "Reveal": (630, 756),
}
size = (540, 960)


def encode(paths, name, start):
    silent = out / (name + "-silent.mp4")
    target = out / (name + ".mp4")
    st.encode(paths, 30, silent)
    ff(
        "-i",
        silent,
        "-ss",
        start / 30,
        "-t",
        len(paths) / 30,
        "-i",
        scratch,
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        target,
    )
    print(target, st.ff.count_frames_and_secs(str(target)), flush=True)


if __name__ == "__main__" and mode == "clips":
    subset = sys.argv[2:] or list(clips)
    keys = Frames(i for name in subset for i in range(*clips[name]))
    files = {}
    for scene in p.scenes:
        span = [f for f in keys if scene["start"] <= f < scene["end"]]
        if span:
            files.update(zip(span, st.render(p, Frames(span), size, False)))
    for name in subset:
        a, b = clips[name]
        encode([files[i] for i in range(a, b)], name, a)
if __name__ == "__main__" and mode == "cut":
    paths = []
    for scene in p.scenes:
        print(scene["id"], flush=True)
        paths.extend(st.render(p, range(scene["start"], scene["end"]), size, False))
    encode(paths, "Tomorrow", 0)
    for name, (a, b) in clips.items():
        if not (out / (name + ".mp4")).exists():
            encode(paths[a:b], name, a)
if __name__ == "__main__" and mode == "stills":
    import shutil

    keys = Frames([85, 111, 375, 580, 734])
    for k, path in zip(keys, st.render(p, keys, (810, 1440), False)):
        shutil.copyfile(path, out / f"Still-{k}.png")
