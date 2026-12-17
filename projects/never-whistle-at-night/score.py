"""Frame-locked rough sound cut. All cues in 30 fps source frames."""

from common import root, work, out, st, signal, np, sf, voice, wav, old, json

out = out / "screening"
R = 48000
N = 2190 * 1600
rng = np.random.default_rng(517)


def time(d):
    return np.arange(round(d * R)) / R


def filt(x, l, h):
    return signal.sosfilt(
        signal.butter(3, [l, h], fs=R, btype="bandpass", output="sos"), x, axis=0
    )


def noise(t, l, h):
    a = filt(rng.normal(size=t.shape), l, h)
    return a / (np.std(a) + 1e-9)


def stereo(x, pan=0, wet=0, tail=0.35):
    a = np.zeros((len(x) + int(tail * R), 2))
    for k, s in enumerate([-1, 1]):
        far = max(0, -pan * s)
        y = x * (1 - 0.39 * far)
        n = int(0.00059 * R * far)
        a[n : n + len(x), k] += y
        if wet:
            t = time(tail)
            ir = noise(t, 280, 5800) * np.exp(-6 * t / tail) * (t > 0.023)
            ir /= np.linalg.norm(ir)
            ir[int((0.034 + 0.006 * s) * R)] += 0.52
            ir[int(0.093 * R)] += 0.33
            a[:-1, k] += wet * signal.fftconvolve(x, ir)
    return a


tracks = {}


def place(key, f, a):
    if key not in tracks:
        tracks[key] = np.zeros((N, 2))
    i = int(f * 1600)
    tracks[key][i : i + len(a)] += a[: N - i]


def cue(key, f, x, pan=0, wet=0.09, tail=0.38):
    place(key, f, stereo(x, pan, wet, tail))


def samples(name, start, end):
    return sf.read(
        old / "stems" / (name + ".wav"), start=start * 1600, stop=end * 1600
    )[0]


def env(t, v):
    return np.interp(t / t[-1], *zip(*v))


def melody(j):
    t = time(1.38)
    a = t * 0
    # Falling minor third, then an unresolved half step above the first pitch.
    for k, (f, length, pitch) in enumerate(
        [(0, 0.278, 1174.66), (12, 0.187, 987.77), (21, 0.579, 1244.51)]
    ):
        u = time(length)
        g = env(u, [(0, 0), (0.094, 1), (0.3, 0.86), (0.79, 0.79), (1, 0)])
        hz = pitch * (
            1
            - 0.046 * np.exp(-57 * u)
            + 0.0027 * np.sin(33 * u)
            - 0.015 * (u / length) ** 6
        )
        phase = 2 * np.pi * np.cumsum(hz) / R
        air = noise(u, 850, 3750)
        y = np.sin(phase) + 0.049 * np.sin(2 * phase) + 0.029 * air
        if j > 0:
            y += 0.048 * j * np.sin(phase * (1.002 + j * 0.0008))
        if j == 4:
            y += 0.123 * np.sin(phase * 0.5) + 0.034 * noise(u, 220, 940)
        a[f * 1600 : f * 1600 + len(g)] += y * g * [0.97, 0.71, 0.89][k]
    pan, wet, tail, lo, hi = [
        (-0.07, 0.044, 0.3, 210, 10500),
        (0.45, 0.37, 1.47, 600, 2350),
        (-0.47, 0.58, 1.72, 440, 3000),
        (0.25, 0.19, 0.52, 470, 2200),
        (0.92, 0.028, 0.25, 90, 12500),
    ][j]
    z = stereo(filt(a, lo, hi), pan, wet, tail)
    return 0.55 * z / np.max(abs(z))


for j, (name, fr, level) in enumerate(
    zip(
        ["Noah", "Courtyard", "Stairs", "Door", "Ear"],
        [440, 558, 864, 1021, 1820],
        [0.22, 0.15, 0.185, 0.19, 0.26],
    )
):
    v = melody(j)
    wav(out / "Whistles" / f"0{j + 1}-{name}.wav", v)
    place("Whistle-" + name, fr, level * v)
    if j == 4:
        place("Whistle-" + name, 2133, 0.116 * v[:, ::-1])
c = []


def line(who, tag, f, level, kind):
    a = voice(who + "-" + tag)
    if who == "MomB":
        a = filt(np.tanh(a * 2.3), 285, 3660)
    if tag == "deny":
        # Shape turbulent air with the line's moving spectral envelope.
        breath = np.zeros_like(a)
        edges = np.geomspace(155, 8300, 30)
        local = np.random.default_rng(67)
        for lo, hi in zip(edges, edges[1:]):
            shaped = filt(a, lo, hi)
            amp = np.sqrt(
                np.maximum(
                    0, signal.fftconvolve(shaped**2, np.ones(580) / 580, mode="same")
                )
            )
            nc = filt(local.normal(size=len(a)), lo, hi)
            breath += amp * nc / nc.std()
        a = 0.33 * a + 0.74 * filt(breath, 240, 7800)
    a *= level / max(abs(a))
    cue(
        kind,
        f,
        a,
        -0.13 if who == "MomB" else 0.03,
        0.046 if kind == "Narration" else 0.089,
    )
    line = next(
        i["text"]
        for i in st.read(root / "audio/cast.json")["lines"]
        if i["id"] == who + "-" + tag
    )
    c.append(dict(start=f, end=f + int(np.ceil(len(a) / 1600)), text=line))


line("NoahC", "rule", 3, 0.38, "Narration")
line("NoahC", "doubt", 83, 0.38, "Narration")
line("MomB", "warn", 166, 0.4, "Dialogue")
line("NoahC", "call", 302, 0.44, "Dialogue")
line("NoahC", "deny", 1199, 0.224, "Dialogue")
line("MomB", "message", 1998, 0.41, "Dialogue")
print(c)
(root / "captions/events.json").write_text(json.dumps(c, indent=2))
t = time(73)
weather = np.array(
    [0.008 * noise(t, 730, 7340) + 0.008 * noise(t, 113, 720) for _ in range(2)]
).T
weather *= np.interp(
    t * 30,
    [
        0,
        70,
        100,
        383,
        430,
        505,
        544,
        610,
        779,
        793,
        870,
        1120,
        1300,
        1640,
        1735,
        1773,
        1920,
        1980,
        2130,
        2184,
    ],
    [
        1.1,
        1,
        0.48,
        0.42,
        1.28,
        1.4,
        0.23,
        1.2,
        1.2,
        0.26,
        0.39,
        0.35,
        0.5,
        0.46,
        0.25,
        0.18,
        0.26,
        0.49,
        0.34,
        0,
    ],
)[:, None]
place("Weather", 0, weather)
del weather, t


def pulse(key, f, pan, level, d=0.16, hz=170, wet=0.18):
    t = time(d)
    x = (
        noise(t, 110, 480) * 0.28
        + 0.17 * noise(t, 720, 5100)
        + 0.5 * np.sin(6.283 * (hz * t - 145 * t * t))
    ) * np.exp(-6 * t / d)
    cue(key, f, x * level, pan, wet, 0.68)


def rub(f, pan, d, amp, l=140, h=1390):
    t = time(d)
    cue("Movement", f, noise(t, l, h) * np.sin(np.pi * t / d) ** 2 * amp, pan, 0.12)


def tone(f, freq, d, amp, pan=0):
    t = time(d)
    cue(
        "Phone",
        f,
        np.sin(6.283185 * freq * t) * np.minimum(1, t * 220) * np.exp(-6 * t / d) * amp,
        pan,
    )


for f in (391, 394):
    tone(f, 491, 0.11, 0.067)
rub(398, 0.38, 0.82, 0.026)
pulse("Fittings", 423, 0.2, 0.16)
rub(752, -0.1, 1.21, 0.036, 275, 1920)
for f, p, hz in [
    (699, 0.28, 400),
    (704, 0.28, 390),
    (715, 0.28, 361),
    (786, -0.23, 121),
    (810, 0.13, 661),
    (813, 0.13, 210),
    (848, -0.5, 96),
    (1163, 0.28, 513),
    (1166, 0.28, 146),
]:
    pulse("Fittings", f, p, 0.14, 0.23, hz)
for j, f in enumerate(
    [828, 851, 876, 915, 936, 956, 977, 997, 1012, 1083, 1104, 1180, 1203, 1227, 1251]
):
    stairs = 2 <= j < 9
    pulse(
        "Footfalls",
        f,
        (-0.75 + j * 0.151 if stairs else (-1) ** j * 0.25),
        0.078 + j * 0.005,
        0.32,
        93,
        0.49 if stairs else 0.096,
    )
    rub(f - 4, 0.17, 0.20, 0.011)
for start, end, g, k in [
    (0, 15, 0.86, 4),
    (32, 64, 0.92, 509),
    (110, 129, 1.04, 612),
    (157, 211, 0.79, 924),
    (284, 316, 0.92, 1080),
    (32, 64, 0.94, 1244),
    (110, 129, 0.92, 1482),
    (284, 316, 1, 1665),
    (338, 387, 0.84, 1725),
    (413, 432, 1, 1860),
]:
    place(
        "Breath",
        k,
        g * samples("Other" if start in (0, 157, 338) else "Noah", start, end),
    )
for name, source, dest, count in [
    ("Shutters", 16, 1316, 14),
    ("Phone", 21, 1324, 15),
    ("Shutters", 109, 1470, 16),
    ("Phone", 134, 1498, 16),
    ("Handling", 212, 1580, 21),
    ("Handling", 258, 1626, 26),
    ("Pressure", 330, 1720, 50),
    ("Other", 435, 1859, 43),
    ("Contact", 488, 1904, 16),
]:
    place(
        name if name != "Other" else "Creature",
        dest,
        0.91 * samples(name, source, source + count),
    )
rub(1862, 0.53, 0.75, 0.05, 95, 1105)
pulse("Creature", 1874, 0.63, 0.26, 0.34, 67)
pulse("Contact", 1911, -0.34, 0.23, 0.141, 650)
pulse("Contact", 1916, 0.14, 0.11, 0.107, 420)
for f in [1925, 1945, 1966]:
    tone(f, 688, 0.49, 0.075, -0.25)
    tone(f + 3, 916, 0.42, 0.054, -0.25)
    tone(f, 144, 0.54, 0.116)
tone(1991, 866, 0.237, 0.082)
# Original temporary score. Widely spaced struck wire and resonant room modes.
for f, hz, d, amp in [
    (0, 73.4, 5, 0.026),
    (105, 220, 2, 0.012),
    (614, 146.8, 5, 0.024),
    (710, 77.78, 4, 0.029),
    (818, 73.4, 7, 0.028),
    (959, 155.56, 3.2, 0.018),
    (1122, 220, 3, 0.013),
    (1290, 73.4, 5.4, 0.03),
    (1511, 155.56, 4, 0.022),
    (1685, 73.4, 3, 0.021),
]:
    t = time(d)
    a = sum(
        g * np.sin(2 * np.pi * (hz * k * t + 0.009 * np.sin(3 * t)))
        for k, g in [(1, 0.75), (1.009, 0.38), (2.013, 0.32), (3.019, 0.19)]
    )
    cue(
        "Music",
        f,
        amp * a * np.minimum(1, t * 9) * np.exp(-4 * t / d),
        -0.33,
        0.37,
        1.8,
    )
# Let the shell of a shutter tick at the crossing before we hear it fire.
place("Shutters", 1278, 0.18 * samples("Shutters", 16, 18))
rub(1327, 0.71, 2.67, 0.008, 73, 272)
rub(1396, -0.3, 1.13, 0.01, 230, 910)
for k, a in tracks.items():
    for i, j in [(538, 556), (1784, 1820), (2181, 2190)]:
        a[(i - 5) * 1600 : i * 1600] *= np.linspace(1, 0, 8000)[:, None]
        a[i * 1600 : j * 1600] = 0
    a[:960] *= np.linspace(0, 1, 960)[:, None]
peak = np.abs(sum(tracks.values())).max()
gain = min(1.65, 0.82 / peak)
for name, x in tracks.items():
    x *= gain
    wav(out / "Stems" / (name + ".wav"), x)
mix = sum(tracks.values())
wav(out / "Stereo.wav", mix)
wav(out / "Clean.wav", mix - tracks["Music"])
phone = filt(mix.mean(axis=1), 195, 8650)
phone = np.tanh(phone * 2.15) * 0.83
wav(out / "Phone.wav", phone)
for name in ["Stereo", "Phone", "Clean"]:
    path = out / (name + ".m4a")
    if not path.exists():
        st.media("-i", out / (name + ".wav"), "-c:a", "aac", "-b:a", "192k", path)
st.subtitles(st.Project(root), out / "Story.srt")
print(peak, gain, np.std(mix))
