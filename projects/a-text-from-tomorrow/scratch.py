"""Phase 3 scratch sound. Run from repo root after the silent preview."""

import sys
from pathlib import Path

sys.path.insert(0, "tools")
import studio as st
from studio import sf, np
from scipy.signal import butter, sosfilt

root = Path("projects/a-text-from-tomorrow")
out = root / "exports/phase3"
sr = 48000
N = 780 * 1600
rand = np.random.default_rng(92)


def band(a, lo, hi):
    return sosfilt(butter(2, [lo, hi], fs=sr, btype="bandpass", output="sos"), a)


def unit(a):
    return a / np.max(abs(a))


def put(track, f, a, gain, pan=0):
    i = round(f * 1600)
    a = a[: N - i]
    track[i : i + len(a)] += a[:, None] * np.array([1 - pan, 1 + pan]) * gain


amb, fx, voice = np.zeros((3, N, 2))
for ch in range(2):
    a = rand.normal(size=N)
    amb[:, ch] = (0.022 * band(a, 350, 5800) + 0.06 * band(a, 60, 500)) * np.interp(
        np.arange(N) / 1600,
        [0, 390, 408, 508, 625, 748, 754, 779],
        [0.8, 0.76, 0.31, 0.42, 0.25, 0.15, 0, 0.6],
    )


def sound(path):
    a, r = sf.read(root / path)
    assert r == sr
    return a


hook = sound("exports/review02/temp.wav")
put(fx, 0, hook, 0.78)
for f in (270, 510):
    put(fx, f, hook[:23200], 0.53)
for f in [251, 265, 317, 335, 349, 361, 373, 385]:
    a = hook[32000:49200] * np.linspace(1, 0, 17200)
    if f == 385:
        a = a[:6300]
    put(fx, f, a, 0.53, 0.11)
for f in (312, 322, 331, 341, 351, 362):
    t = np.arange(12300) / sr
    thump = np.sin(2 * np.pi * (109 * t - 96 * t * t)) * np.exp(-28 * t)
    put(
        fx,
        f,
        thump + 0.55 * band(rand.normal(size=len(t)), 120, 2100) * np.exp(-17 * t),
        0.27,
    )
for f, power in [
    (372, 0.21),
    (385, 0.27),
    (389, 0.75),
    (397, 0.65),
    (592, 0.33),
    (602, 0.51),
    (613, 0.23),
]:
    t = np.arange(7200) / sr
    noise = rand.normal(size=len(t))
    click = band(noise, 350, 5200) * np.exp(-173 * t) + 1.4 * band(
        noise, 145, 1250
    ) * np.exp(-51 * t)
    if f in (389, 397, 602):
        u = np.maximum(t - 0.046, 0)
        click += (u > 0) * (
            band(noise, 220, 4100) * np.exp(-138 * u)
            + 0.31 * np.sin(2 * np.pi * 182 * u) * np.exp(-51 * u)
        )
    else:
        click += 0.31 * band(noise, 1210, 4600) * np.exp(-20 * t)
    put(fx, f, unit(click), power, 0.13)
for f, d, g, pan in [
    (144, 0.49, 0.066, 0),
    (421, 1.21, 0.134, 0),
    (614, 0.53, 0.16, 0.18),
    (701, 1.91, 0.203, 0.29),
]:
    t = np.arange(int(d * sr)) / sr
    a = rand.normal(size=len(t))
    breath = band(a, 330, 1310) + 0.28 * band(a, 1800, 4200) + 0.55 * band(a, 90, 340)
    put(
        fx,
        f,
        unit(breath * np.sin(np.pi * t / d) ** 1.6 * (1 + 0.12 * np.sin(t * 23))),
        g,
        pan,
    )
t = np.arange(9600) / sr
put(fx, 774, 0.15 * np.sin(2 * np.pi * 164 * (t - 0.2)) * t / 0.2, 0.82)
for f, span in [(376, 0.39), (590, 0.35)]:
    t = np.arange(int(span * sr)) / sr
    grit = rand.normal(size=len(t))
    put(
        fx,
        f,
        0.19
        * band(grit, 270, 1700)
        * np.sin(np.pi * t / span) ** 0.8
        * (0.6 + 0.36 * np.sin(t * 153)),
        0.81,
    )
put(voice, 101, sound("audio/auditions/reads/A-inside.wav"), 1)
outside = band(sound("audio/auditions/reads/A-outside.wav"), 110, 1750)
for f, g in [(183, 0.93), (184.2, 0.128), (186.3, 0.084)]:
    put(voice, f, outside, g, 0.05)
mix = voice + amb + fx
gain = 0.78 / np.max(abs(mix))
for name, wave in [
    ("rain", amb),
    ("effects", fx),
    ("dialogue", voice),
    ("scratch", mix),
]:
    sf.write(out / (name + ".wav"), wave * gain, sr, "PCM_24")
st.media(
    "-i",
    root / "exports/animatic03/preview.mp4",
    "-i",
    out / "scratch.wav",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    out / "Animatic.mp4",
)
