from edit import *
from scipy import signal
from collections import defaultdict

R = 48000
N = 2700 * 1600
rng = np.random.default_rng(295)
stem = defaultdict(lambda: np.zeros((N, 2), np.float32))


def t(d):
    return np.arange(int(R * d)) / R


def band(x, l, h):
    return signal.sosfilt(
        signal.butter(2, [l, h], fs=R, btype="bandpass", output="sos"), x
    )


def air(u, l, h):
    a = band(rng.standard_normal(len(u)), l, h)
    return a / (np.std(a) + 0.000001)


def add(k, f, x, amp=1, pan=0, echo=0):
    if x.ndim == 1:
        x = x[:, None] * np.sqrt([1 - pan, 1 + pan])
    for i, g in (
        [(0, 1), (0.031, echo), (0.073, echo * 0.61), (0.151, echo * 0.32)]
        if echo
        else [(0, 1)]
    ):
        start = 1600 * f + int(i * R)
        n = min(len(x), N - start)
        stem[k][start : start + n] += amp * g * (x[:n, ::-1] if i else x[:n])


def noise(k, f, d, a, l, h, pan=0):
    u = t(d)
    add(k, f, air(u, l, h) * np.sin(np.pi * u / d) ** 1.7, a, pan)


def hit(k, f, a, hz=140, d=0.23, pan=0, e=0.14):
    u = t(d)
    x = (
        (
            0.4 * air(u, 76, hz * 2)
            + 0.26 * air(u, 1000, 6810) * np.exp(-57 * u)
            + np.sin(6.283 * (hz * u - 49 * u * u))
            + 0.4 * np.sin(6.283 * hz * u * 1.83)
        )
        * np.exp(-6 * u / d)
        * np.minimum(1, 700 * u)
    )
    add(k, f, x, a, pan, e)


def src(name, start, num):
    return sf.read(
        prev.parent / "dont-turn-around/exports/phase46/stems" / (name + ".wav"),
        start=start * 1600,
        frames=num * 1600,
    )[0]


def wh(i, f, a):
    path = sorted((prev / "exports/screening/Whistles").glob("*.wav"))[i]
    add("Tune" + str(i), f, sf.read(path)[0], a)


def field():
    u = t(90)
    f = 30 * u
    env = np.interp(
        f,
        [
            0,
            175,
            210,
            310,
            343,
            414,
            736,
            756,
            897,
            916,
            937,
            958,
            1070,
            1090,
            1102,
            1180,
            1201,
            1760,
            1907,
            1980,
            2025,
            2090,
            2457,
            2471,
            2600,
            2688,
            2692,
        ],
        [
            0.9,
            1,
            0.6,
            0.31,
            0.17,
            0.12,
            0.13,
            1,
            1,
            0.19,
            0.1,
            0.79,
            0.84,
            0.16,
            0.53,
            0.6,
            0.11,
            0.12,
            0.03,
            0.21,
            0.045,
            0.15,
            0.16,
            1,
            0.69,
            0.4,
            0,
        ],
    )
    for side in (-1, 1):
        x = (
            air(u, 530, 6510) * 0.53
            + air(u, 77, 630) * 0.58
            + air(u, 3100, 10200) * 0.25
        ) * (0.76 + 0.14 * np.sin(0.92 * u + side))
        add("Rain", 0, x * env, 0.018, side)
        add(
            "Wind",
            0,
            air(u, 40, 175) * env * (0.55 + 0.36 * np.sin(1.68 * u + side)),
            0.011,
            side,
        )
    for f in [0, 54, 768, 1022, 2436]:
        noise("Traffic", f, 4.1, 0.009, 89, 412, -0.46)
        noise("Traffic", f + 21, 2.52, 0.0038, 840, 2430, 0.55)
    for f, d in [(207, 3.8), (768, 11.7), (1106, 2.38), (1249, 1.77), (2159, 7.6)]:
        u = t(d)
        add(
            "Current",
            f,
            (np.sin(754 * u) + 0.33 * np.sin(1508 * u) + air(u, 450, 800) * 0.16)
            * np.minimum(1, 50 * u)
            * np.minimum(1, 30 * (d - u)),
            0.006,
            0.36,
        )
    for f in [1067, 1077, 1091, 1106]:
        hit("Current", f, 0.069, 391, 0.11, 0.36)
        noise("Current", f - 1, 0.117, 0.016, 869, 4307, 0.32)
    for f, k in [
        (843, 0),
        (1004, 110),
        (1113, 284),
        (1825, 284),
        (2045, 110),
        (2382, 32),
    ]:
        add(
            "Breath",
            f,
            src("Noah" if k != 0 else "Other", k, 15 if k == 0 else 28),
            0.82,
        )
    for i, f, a in [
        (0, 858, 0.245),
        (1, 943, 0.178),
        (0, 1498, 0.185),
        (4, 1953, 0.267),
        (1, 2644, 0.19),
        (4, 2644, 0.107),
    ]:
        wh(i, f, a)


field()


def endmix(keys=None):
    total = sum(stem.values()) if keys is None else sum(stem[k] for k in keys)
    return total


if __name__ == "__main__" and sys.argv[1] == "bench":
    clip(
        "Balcony",
        paths("court", 840, 1170),
        endmix()[840 * 1600 : 1170 * 1600] * 1.52,
        540,
    )
    sys.exit()

stem["Current"] *= 0.69
stem["Breath"] *= 0.52
stem["Rain"] *= 0.88
auds = p / "audio/auditions"
captions = []
texts = {
    i["id"]: i["text"]
    for f in [p / "reads.json", p / "audio/cast.json"]
    for i in st.read(f)["lines"]
}


def read(tag):
    return sf.read(
        auds / ("balcony" if tag.startswith("D-") else "pickups") / (tag + ".wav")
    )[0]


def talk(f, tag, level, kind="Dialogue"):
    x = read(tag)
    if tag in ("D-Momhello", "D-Momwarn"):
        x = band(np.tanh(1.92 * x), 320, 4060)
        x /= max(abs(x))
    add(
        kind,
        f,
        x,
        level,
        -0.12 if "Mom" in tag or tag == "slipper" else 0.02,
        0 if kind == "Voiceover" else 0.078,
    )
    captions.append(dict(start=f, end=f + int(np.ceil(len(x) / 1600)), text=texts[tag]))


talk(4, "D-NoahB", 0.64, "Voiceover")
talk(176, "shift", 0.53, "Voiceover")
talk(462, "D-Momhello", 0.43)
talk(552, "D-Momwarn", 0.46)
talk(645, "D-Noahcall", 0.55)
talk(1378, "D-Noahdeny", 0.455)
talk(2200, "D-Noahmom", 0.42)
talk(2229, "D-Momjoke", 0.56)
talk(2285, "D-Momsmoke", 0.52)
talk(2335, "D-Noahwhat", 0.397)
talk(2400, "slipper", 0.642)
(p / "captions/events.json").write_text(json.dumps(captions, indent=2))
st.subtitles(st.Project(p), dest / "Story.srt")
for i, f in enumerate(
    list(range(1, 203, 16))
    + [
        213,
        229,
        245,
        261,
        277,
        294,
        310,
        323,
        350,
        361,
        735,
        752,
        1180,
        1196,
        1248,
        1273,
        1315,
        1334,
        1402,
        1419,
        2101,
        2116,
        2132,
        2146,
        2186,
        2213,
        2440,
    ]
):
    wet = f < 204
    stair = 205 < f < 320
    k = "Pavement" if wet else "Steps"
    a = 0.13 if wet else 0.092 if stair else 0.071
    pan = 0.27 * (-1) ** i
    hit(k, f, a, 86 + i % 5 * 5, 0.236, pan, 0.26 if stair else 0.07)
    hit(k, f + 2, a * 0.41, 172, 0.119, pan)
    noise(k, f - 1, 0.244, 0.019 if wet else 0.008, 560, 5900, pan)
    if wet:
        noise(k, f + 1, 0.145, 0.02, 2650, 9970, pan)
        for j in range(5):
            hit(k, f + 2 + j, 0.017, 1200 + 1150 * rng.random(), 0.035, pan)


def door(name, f, level, rate=1.0, pan=-0.25):
    x, sr = sf.read(
        work / ("qubodup-DoorSet/flac/qubodup-Door" + name + ".flac"), always_2d=True
    )
    a = signal.resample(x.mean(1), int(R * len(x) / sr / rate))
    a[:146] *= np.linspace(0, 1, 146)
    a[-1240:] *= np.linspace(1, 0, 1240)
    add("Hinge" if "Open" in name else "Door", f, a / abs(a).max(), level, pan, 0.12)


for name, f, g, rate in [
    ("Open05", 199, 0.21, 1),
    ("Close04", 347, 0.22, 0.91),
    ("Open03", 1150, 0.227, 0.624),
    ("Open01", 1226, 0.158, 0.88),
    ("Close01", 1331, 0.19, 1.1),
    ("Open06", 2158, 0.208, 0.97),
]:
    door(name, f, g, rate)
for f in [370, 1354, 2151]:
    door("Close05", f, 0.24, 0.95 if f != 2151 else 1.32)
    hit("Deadbolt", f + (12 if f != 2151 else 8), 0.121, 237, 0.134, -0.35)
for f in [382, 1367]:
    door("Open02", f, 0.19, 1.1)
noise("Hinge", 1161, 0.91, 0.012, 200, 2195, 0.34)
stem["Pavement"] *= 0.57
stem["Steps"] *= 0.64
for f in [422, 439, 1602, 2571]:
    u = t(0.396)
    add(
        "Phone",
        f,
        (np.sin(935 * u) + 0.42 * np.sin(1883 * u) + 0.133 * air(u, 165, 870))
        * np.sin(np.pi * u / 0.396) ** 0.69,
        0.111,
        -0.14,
    )
for f, hz in [
    (422, 780),
    (427, 968),
    (439, 780),
    (444, 968),
    (455, 507),
    (730, 535),
    (733, 455),
    (1603, 1051),
    (2572, 1051),
]:
    u = t(0.31)
    add(
        "Phone",
        f,
        np.sin(6.283 * u * hz) * np.exp(-u * 14) * np.minimum(1, 240 * u),
        0.079,
        -0.14,
        0.093,
    )
for f in (1592, 2579):
    noise("Phone", f, 0.18, 0.014, 350, 2700)
hit("Lighter", 775, 0.106, 2230, 0.047, 0.32)
noise("Lighter", 775, 0.124, 0.044, 2350, 10960, 0.26)
hit("Lighter", 777, 0.14, 670, 0.104, 0.3)
noise("Lighter", 778, 0.83, 0.023, 389, 1810)
noise("Lighter", 779, 0.6, 0.016, 3322, 7670)
hit("Lighter", 804, 0.085, 456, 0.13)
noise("Movement", 757, 1.0, 0.013, 210, 1781)
noise("Movement", 812, 0.72, 0.0079, 790, 5025)
noise("Movement", 1420, 1.54, 0.017, 117, 1450)
hit("Movement", 1452, 0.095, 72, 0.49)
hit("TV", 1476, 0.104, 454, 0.123, 0.3)
noise("TV", 1477, 0.55, 0.017, 1487, 7321, -0.38)
u = t(19.3)
add(
    "TV",
    1477,
    air(u, 534, 3700)
    * (0.52 + 0.12 * np.sin(11 * u) ** 2)
    * np.interp(
        u, [0, 0.04, 1.3, 2, 4, 12, 14, 19.3], [0, 1, 0.87, 0.39, 0.31, 0.24, 0.1, 0]
    ),
    0.015,
    -0.61,
    0.11,
)
for f in [1596, 1690, 1717, 1756]:
    hit("Handling", f, 0.048, 404, 0.119)
for f in (1590, 1685, 1723, 2041, 2102, 2339, 2577):
    noise("Handling", f, 0.493, 0.012, 330, 1920)
for f in (1592, 1722):
    add("Handling", f, src("Handling", 211, 10), 0.63)
for f in (1596, 2560):
    noise("Handling", f, 0.236, 0.012, 770, 3701)
for f in [1592, 1682]:
    noise("Breath", f, 0.72, 0.008, 464, 1895)
# The photographer's first match cut comes after a 2x stretch of the observer view.
for f in [1592, 2556]:
    add("Shutter", f, src("Shutters", 16, 15), 1.1)
add("Breath", 1744, src("Noah", 284, 32), 0.66)
add("Visitor", 1860, src("Other", 338, 49), 0.64)
noise("Visitor", 1992, 0.774, 0.025, 88, 495, 0.74)
for j, f in enumerate([2013, 2023, 2032, 2079, 2090, 2100]):
    door("Close04", f, 0.099, 0.88 + (j % 3) * 0.084)
    hit("Knocking", f, 0.345 if j < 3 else 0.285, 86 + 5 * (j % 3), 0.351, -0.23, 0.32)
    hit("Knocking", f, 0.134, 214, 0.167, -0.17, 0.26)
    noise("Knocking", f, 0.39, 0.02, 60, 214, 0.28)
add("Phone", 2037, src("Contact", 488, 16), 0.84)
hit("Phone", 2041, 0.176, 361, 0.191)
noise("Movement", 2042, 0.69, 0.024, 133, 1243)
for f in (2202, 2223, 2278, 2384, 2418):
    noise("Movement", f, 0.37, 0.004, 514, 2599, -0.49)
# Low original resonances, removed as a single stem in the clean edition.
for f, d, hz, g in [
    (0, 4.6, 65, 0.014),
    (349, 3, 67, 0.015),
    (752, 4.4, 94, 0.013),
    (965, 5.3, 48, 0.032),
    (1107, 7.7, 63, 0.023),
    (1239, 4.9, 67, 0.021),
    (1543, 4, 72, 0.014),
    (1594, 10.44, 50, 0.029),
    (1780, 4.1, 98, 0.023),
    (2460, 5.65, 63, 0.025),
]:
    u = t(d)
    add(
        "Score",
        f,
        (
            np.sin(6.283 * u * hz)
            + 0.78 * np.sin(6.31 * u * hz)
            + 0.28 * np.sin(12.567 * u * hz)
            + 0.15 * air(u, 39, 119)
        )
        * np.sin(np.pi * u / d) ** 1.29,
        g,
    )
for key, x in stem.items():
    for i, j in [(1920, 1953), (2689, 2700)]:
        x[(i - 5) * 1600 : i * 1600] *= np.linspace(1, 0, 8000)[:, None]
        x[i * 1600 : j * 1600] = 0
    x[:960] *= np.linspace(0, 1, 960)[:, None]
mix = endmix()
clean = mix - stem["Score"]
gain = min(1.6, 0.84 / max(np.max(abs(mix)), np.max(abs(clean))))
print("gain", gain, "rms", np.std(mix) * gain, "stems", len(stem))
folder = dest / "Stems"
folder.mkdir(exist_ok=True)
for name, x in stem.items():
    sf.write(folder / (name + ".wav"), x * gain, R, subtype="PCM_24")
for name, x in [("Review", mix), ("Clean", clean)]:
    sf.write(dest / (name + ".wav"), x * gain, R, subtype="PCM_24")
for name in "ABC":
    x = mix[: 210 * 1600].copy() - stem["Voiceover"][: 210 * 1600]
    v = read("D-Noah" + name)
    x[6400 : 6400 + len(v)] += 0.64 * v[:, None]
    sf.write(work / (name + "Hook.wav"), x * gain, R, subtype="PCM_24")
