"""Review audio only. Run from repo root after the opening preview and reads auditions."""

import sys
import shutil
from pathlib import Path

sys.path.insert(0, "tools")
import studio as st
from studio import np, sf
from scipy.signal import butter, sosfilt

root = Path("projects/a-text-from-tomorrow")
out = root / "exports/review02"
src = root / "audio/auditions/reads"
if (out / "Opening.mp4").exists() or (root / "development/Phone.png").exists():
    raise FileExistsError("Choose new review output names before rebuilding.")
rate = 48000
rng = np.random.default_rng(17)


def filt(x, f):
    return sosfilt(butter(2, f, fs=rate, output="sos"), x)


def write(name, x):
    sf.write(out / name, x, rate, "PCM_24")


for key in "ABC":
    a, b = [sf.read(src / f"{key}-{role}.wav")[0] for role in ("inside", "outside")]
    door = filt(b, 1550)
    write(
        key + ".wav",
        np.r_[np.zeros(4800), a, np.zeros(22500), 0.84 * door, np.zeros(8500)],
    )
    print(key, len(a) / rate, len(b) / rate)
t = np.arange(96000) / rate
noise = rng.normal(size=len(t))
rain = 0.023 * filt(noise, 7300)
phase = 2 * np.pi * (164 * t - 1.3 * np.sin(t * 12))
buzz = (
    (
        0.15 * np.sin(phase)
        + 0.08 * np.sin(2 * phase)
        + 0.07 * np.sin(phase / 2)
        + 0.03 * noise
    )
    * np.clip(t * 105, 0, 1)
    * np.clip((0.46 - t) * 25, 0, 1)
)
fx = buzz + rain
for frame, pitch in zip((20, 33, 46), (1, 0.94, 1.04)):
    for delay, level in [(0, 1), (0.038, 0.16), (0.082, 0.07)]:
        u = np.maximum(t - frame / 30 - delay, 0)
        wave = sum(
            g * np.sin(2 * np.pi * f * pitch * u) * np.exp(-u * d)
            for g, f, d in [
                (0.42, 129, 25),
                (0.26, 313, 43),
                (0.25, 467, 53),
                (0.19, 818, 78),
                (0.12, 1443, 93),
            ]
        )
        fx += level * (u > 0) * (wave + 0.48 * noise * np.exp(-u * 210))
fx *= np.minimum(1, (2 - t) * 90)
write("temp.wav", fx * 0.8 / max(abs(fx)))
st.media(
    "-i",
    "preview.mp4",
    "-i",
    "temp.wav",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "Opening.mp4",
    cwd=out,
)
p = st.Project(root)
hero = st.render(p, range(32, 33), p.size, False)[0]

shutil.copyfile(hero, root / "development/Phone.png")
