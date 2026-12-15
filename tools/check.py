"""Decode all deliverables, validate A/V alignment, build time-coded review sheets."""

from pathlib import Path
import json, subprocess, hashlib
from sound import sf, ff, ffmpeg, R, np, signal, loudness
from sequence import reviews, hooks, active, cuts
from sheet import sheet
from PIL import Image, ImageDraw


def read(p, *args):
    return subprocess.check_output([ffmpeg, "-v", "error", "-i", str(p), *args, "-"])


def stream(p):
    return read(p, "-map", "0:v", "-c:v", "copy", "-f", "hash", "-hash", "sha256")


def decoded(p, n):
    frames, seconds = ff.count_frames_and_secs(str(p))
    assert frames == n and seconds == n / 30, (p, frames, seconds)
    info = subprocess.run(
        [ffmpeg, "-hide_banner", "-i", str(p)], capture_output=True
    ).stderr
    assert b"1080x1920" in info and b"30 fps" in info and b"Subtitle:" not in info
    assert (b"Audio:" in info) == (p.name != "film.mp4")
    print(p, frames, seconds, flush=True)


def check_audio(p, name, n):
    a = np.frombuffer(read(p, "-map", "0:a", "-f", "f32le"), dtype="<f4").reshape(-1, 2)
    wave, r = sf.read("audio/" + name + ".wav")
    assert r == R and len(wave) == n * 1600 and len(wave) <= len(a) < len(wave) + 1024
    a = a[: len(wave)]
    lag = signal.correlation_lags(len(a), len(wave))[
        signal.correlate(a[:, 0], wave[:, 0], method="fft").argmax()
    ]
    assert abs(lag) < 2 and np.max(abs(a)) < 0.999 and np.isfinite(a).all()
    print("AAC peak dBFS", round(20 * np.log10(np.max(abs(a))), 2), "sample lag", lag)
    loudness(a)
    return a


def verify():
    frames = []
    for name in ["full05", *hooks]:
        folder = Path("renders") / name
        pic = folder / "film.mp4"
        main = name == "full05"
        final = folder / (("Lunar-Madness-v05" if main else name) + ".mp4")
        n = 900 if main else 90
        decoded(pic, n)
        decoded(final, n)
        assert stream(pic) == stream(final)
        a = check_audio(final, "mix" if main else name, n)
        if main:
            stem = sum(
                sf.read(f"audio/stems/{k}.wav")[0]
                for k in ["dialogue", "music", "ambience", "effects"]
            )
            assert np.max(abs(stem - sf.read("audio/mix.wav")[0])) < 0.000001
            assert (
                np.max(abs(sf.read("audio/stems/dialogue.wav")[0][14 * R : 21 * R]))
                == 0
            )
            print("Stems sum to master. Assembly has no speech.")
            # Inspect the encoded stream as well as the full-resolution image sequence.
            raw = read(
                final, "-vf", "scale=126:224", "-pix_fmt", "rgb24", "-f", "rawvideo"
            )
            film = np.frombuffer(raw, np.uint8).reshape(n, 224, 126, 3)
            assert np.min(film.mean((1, 2, 3))) > 4
            overview = Image.new("RGB", (1260, 1344))
            for j, i in enumerate(range(0, 900, 15)):
                overview.paste(
                    Image.fromarray(film[i]), (126 * (j % 10), 224 * (j // 10))
                )
            overview.save(folder / "encoded.jpg", quality=94)
            for f in reviews:
                with Image.open(folder / f"{f:04}.png") as im:
                    assert im.size == (1080, 1920)
            sheet(name, reviews, 234, 7, "contact")
        else:
            frames.extend([folder / f"{k:04}.png" for k in [0, 21, 40, 57, 74, 89]])
    b = Image.new("RGB", (6 * 192, 5 * 365), "#141522")
    d = ImageDraw.Draw(b)
    for i, p in enumerate(frames):
        with Image.open(p) as im:
            im.thumbnail((192, 341))
            x = i % 6 * 192
            y = i // 6 * 365
            b.paste(im, (x, y))
            d.text((x + 6, y + 344), f"{p.parent.name}   {int(p.stem) / 30:.2f} s")
    b.save("renders/hooks.jpg", quality=94)
    delta = []
    for i in range(90):
        p = Path("renders/full05") / f"{i:04}.png"
        q = Path("renders") / active / p.name
        if p.read_bytes() != q.read_bytes():
            diff = abs(
                np.asarray(Image.open(p)).astype(int) - np.asarray(Image.open(q))
            )
            delta.append((i, int(diff.max()), int(np.count_nonzero(diff))))
            assert diff.max() <= 1 and np.count_nonzero(diff) < 100
    print("Differences across independent opening renders", delta[:10], len(delta))
    print(len(reviews), "stills,", len(cuts) - 1, "shots")


if __name__ == "__main__":
    verify()
