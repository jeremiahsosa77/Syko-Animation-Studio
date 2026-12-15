"""Inspect decoded masters, cross-check the teaser, build cut and per-second sheets."""

import re, sys, subprocess, hashlib
from pathlib import Path

sys.path.insert(0, str(Path(".production").resolve()))
import imageio_ffmpeg as ff
from sheet import sheet
from PIL import Image, ImageStat, ImageChops

cuts = [
    int(v)
    for v in re.search(
        r"const cuts\s*=\s*\[([\d,\s]+)\]", Path("src/story.js").read_text()
    )
    .group(1)
    .split(",")
    if v.strip()
]
reviews = sorted(
    set(range(0, 900, 30)) | {k for n in cuts for k in [n - 1, n] if 0 <= k < 900}
)
demo = [0, 45, 60, 87, 112, 135, 160, 185, 214, 226, 240, 270, 298, 314, 385]


def check(name, n):
    root = Path("renders") / name
    movie = root / "film.mp4"
    frames, seconds = ff.count_frames_and_secs(str(movie))
    src = ff.read_frames(
        str(movie), output_params=["-vf", "scale=90:160", "-pix_fmt", "rgb24"]
    )
    info = next(src)
    print(name, frames, seconds, info)
    assert (frames, seconds, info["fps"], info["source_size"]) == (
        n,
        n / 30,
        30,
        (1080, 1920),
    )
    probe = subprocess.run(
        [ff.get_ffmpeg_exe(), "-hide_banner", "-i", str(movie)], capture_output=True
    )
    assert b"Audio:" not in probe.stderr
    prev = None
    jumps = []
    for i, buf in enumerate(src):
        image = Image.frombytes("RGB", (90, 160), buf)
        assert max(ImageStat.Stat(image).mean) > 4, ("black frame", i)
        if prev is not None and i not in cuts:
            jumps.append(
                (
                    round(
                        sum(ImageStat.Stat(ImageChops.difference(image, prev)).mean)
                        / 3,
                        2,
                    ),
                    i,
                )
            )
        prev = image
    assert i + 1 == n
    print(
        "Largest adjacent-frame changes outside film cuts",
        sorted(jumps, reverse=True)[:7],
    )
    if name == "full04":
        for f in range(90):
            file = f"{f:04}.png"
            assert (root / file).read_bytes() == (
                Path("renders/opening04") / file
            ).read_bytes(), f
        print("First 90 match. Review frames", len(reviews))
        for f in reviews:
            with Image.open(root / f"{f:04}.png") as im:
                assert im.size == (1080, 1920)
        sheet(name, reviews, 270, 6, "contact")
        sheet(name, [*range(0, 900, 30), 899], 234, 6, "seconds")
        for i in range(3):
            sheet(name, reviews[i * 20 : i * 20 + 20], 200, 5, f"cuts-{i + 1}")
    else:
        sheet(
            name,
            demo if n == 420 else [0, 12, 24, 36, 48, 60, 72, 89],
            260,
            5 if n == 420 else 4,
            "contact",
        )


if __name__ == "__main__":
    for entry in [("opening04", 90), ("product04", 420), ("full04", 900)]:
        check(*entry)
