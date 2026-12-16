"""Original 48 kHz stereo score and Foley. All offsets are locked to picture."""

from pathlib import Path
import sys
import json
import subprocess

sys.path.insert(0, ".production")
import numpy as np
import soundfile as sf
from scipy import signal, ndimage
import imageio_ffmpeg as ff
from sequence import data, hooks, active

R = 48000
root = Path("audio")
ffmpeg = ff.get_ffmpeg_exe()
pi = np.pi
sin = np.sin


def time(sec):
    return np.arange(round(R * sec)) / R


def env(t, a=0.005, r=0.04):
    return np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / r)


def norm(x):
    return x / max(0.000001, np.max(abs(x)))


def band(x, low, high):
    return signal.sosfilt(
        signal.butter(2, [low, high], btype="bandpass", fs=R, output="sos"), x
    )


def osc(freq):
    return sin(np.cumsum(freq) * (2 * pi / R))


def tone(t, f, fall=4):
    return sin(2 * pi * f * t) * np.exp(-t * fall)


def save(p, a):
    assert np.max(abs(a)) < 1 and np.isfinite(a).all(), p
    sf.write(p, a, R, "PCM_24")


def srt(seconds):
    sec, ms = divmod(round(seconds * 1000), 1000)
    return f"00:00:{sec:02},{ms:03}"


class Mix:
    def __init__(self, length, seed):
        self.n = length * R
        self.rng = np.random.default_rng(seed)
        self.bus = {
            k: np.zeros((self.n, 2))
            for k in ("dialogue", "effects", "ambience", "music")
        }
        self.duck = np.ones(self.n)
        self.cues = []

    def add(self, at, x, level=1, pan=0, b="effects"):
        i = round(at * R)
        assert i >= 0
        if i >= self.n:
            return
        a = x[: self.n - i, None] * level * np.sqrt([1 - pan, 1 + pan])
        self.bus[b][i : i + len(a)] += a

    def noise(self, t, low, high):
        return norm(band(self.rng.standard_normal(len(t)), low, high))

    def hit(self, at, g=0.2, f=65, pan=0):
        t = time(1.24)
        x = osc(f * (0.69 + 2.22 * np.exp(-38 * t))) * np.exp(-5 * t)
        x += 0.42 * tone(t, 1.45 * f, 6) + 0.36 * tone(t, 2.04 * f, 9)
        x += self.noise(t, 65, 790) * np.exp(-11 * t) + 1.2 * self.noise(
            t, 480, 8000
        ) * np.exp(-52 * t)
        self.add(at, np.tanh(x * 1.38) * env(t, 0.0015), g, pan)

    def ring(self, at, g, f, pan=0, decay=9):
        t = time(1.01)
        x = sum(
            tone(t, f * ratio, decay * ratio**0.51) / ratio**0.82
            for ratio in (1, 1.54, 2.74, 4.19)
        )
        self.add(
            at,
            norm(x + 0.33 * self.noise(t, 1200, 9100) * np.exp(-89 * t))
            * env(t, 0.001),
            g,
            pan,
        )

    def swoop(self, at, d, g, f=270, pan=0):
        t = time(d)
        u = t / d
        x = self.noise(t, f * 0.45, 3 * f) + 0.37 * self.noise(t, 2200, 6100)
        x += 0.16 * osc(f * (0.58 + 0.3 * sin(4 * u)))
        self.add(at, norm(x) * sin(pi * u) ** 2 * g, 1, pan)

    def scratch(self, at):
        t = time(0.394)
        u = t / 0.394
        freq = np.interp(
            u, [0, 0.1, 0.31, 0.39, 0.54, 0.74, 1], [320, 1150, 280, 115, 871, 374, 98]
        )
        grain = self.noise(t, 1300, 7400)
        x = osc(freq * (1 + 0.26 * grain)) + 0.52 * osc(freq * 1.98) + 0.77 * grain
        self.add(
            at,
            np.tanh(x) * env(t, 0.014, 0.12) * (0.67 + 0.33 * sin(4 * pi * u)),
            0.147,
        )

    def motor(self, at, end, f, pan=0):
        t = time(end - at)
        u = t / t[-1]
        rpm = f * (0.59 + 0.6 * sin(pi * u) ** 0.57 + 0.009 * sin(27 * t))
        x = (
            0.32 * osc(rpm)
            + 0.16 * osc(1.98 * rpm)
            + 0.05 * osc(6 * rpm)
            + 0.068 * osc(8.02 * rpm)
        )
        x += self.noise(t, 120, 1400) * (0.58 + 0.18 * sin(2 * pi * 19 * t))
        x += self.noise(t, 1900, 6300) * 0.27
        self.add(at, x * env(t, 0.14, 0.18), 0.139, pan)
        self.ring(at, 0.093, f * 4.3, -pan, 18)
        self.hit(end - 0.016, 0.24, f * 0.63, pan)
        self.ring(end + 0.048, 0.091, f * 6, pan, 16)
        # Two irregular clusters of resonances from the steel catches.
        for j, delay in enumerate([-0.041, 0.034, 0.113]):
            t = time(0.24)
            steel = sum(
                tone(t, h * (0.86 + f / 640), 28 + i * 6)
                for i, h in enumerate([235, 468, 930, 1371, 2276, 3760])
            )
            clack = 0.29 * steel + self.noise(t, 310, 8600) * np.exp(-29 * t) * 2.3
            self.add(
                end + delay,
                norm(clack) * env(t, 0.0006, 0.016),
                [0.096, 0.184, 0.117][j],
                pan * (-1) ** j,
            )
        self.ring(end + 0.108, 0.07, f * 8.23, pan, 22)

    def engine(self, at, d):
        t = time(d)
        u = t / d
        pitch = 57 + 56 * (u - 0.73) ** 2 + 42 * np.maximum(0, u - 0.83) * 5
        for s in [-1, 1]:
            p = pitch * (1 + s * 0.008)
            x = self.noise(t, 36, 350) + 0.52 * self.noise(t, 410, 2120)
            x += 0.32 * osc(p) + 0.18 * osc(2 * p) + 0.12 * osc(6.01 * p)
            self.add(
                at, x * env(t, 0.29, 0.39) * (0.74 + 0.26 * sin(16 * t)), 0.15, s * 0.74
            )

    def pad(self, at, d, notes, level=0.024, attack=0.31, release=0.47):
        t = time(d)
        for j, k in enumerate(notes):
            f = 440 * 2 ** ((k - 69) / 12)
            for s in [-1, 1]:
                x = (
                    sin(2 * pi * f * t + s * 0.61 * sin(2 * t + j))
                    + 0.38 * sin(4 * pi * f * t + 0.2 * j)
                    + 0.13 * sin(6 * pi * f * t)
                )
                self.add(at, x * env(t, attack, release), level / 2, s * 0.74, "music")

    def pluck(self, at, k, g=0.06, pan=0):
        t = time(1.6)
        f = 440 * 2 ** ((k - 69) / 12)
        x = (
            tone(t, f, 3.8)
            + 0.44 * tone(t, 2.005 * f, 6)
            + 0.26 * tone(t, 3 * f, 11)
            + 0.12 * tone(t, f * 5.01, 17)
        )
        self.add(at, x * env(t, 0.004), g, pan, "music")
        self.add(at + 0.21, x * env(t, 0.008), g * 0.19, -pan, "music")

    def speak(self, line):
        name = line["id"]
        a = line["frame"] / 30
        path = root / "lines" / name
        x, r = sf.read(path.with_suffix(".wav"))
        meta = json.loads(path.with_suffix(".json").read_text())
        assert r == R and len(x) == meta["samples"] and a + len(x) / R <= self.n / R
        assert [w["word"] for w in meta["words"]] == line["text"].split(), (
            "Regenerate " + name
        )
        human = line["speaker"] == "Astronaut"
        x = band(x, 85 if human else 60, 13300)
        if human:
            x = 0.86 * x + 0.225 * band(x, 330, 6750) + 0.04 * band(x, 1800, 3700)
            self.ring(max(0, a - 0.046), 0.032, 1390, 0.13, 82)
            self.ring(a + len(x) / R + 0.033, 0.042, 943, -0.12, 54)
            t = time(len(x) / R + 0.06)
            self.add(
                max(0, a - 0.03), self.noise(t, 580, 5800) * env(t, 0.007, 0.016), 0.016
            )
        else:
            x = x + 0.22 * band(x, 1400, 4800)
        # Gentle RMS compression followed by voice-specific early reflections.
        rms = np.sqrt(np.maximum(0, ndimage.uniform_filter1d(x * x, 2800)))
        x = x * (0.033 + rms) ** (-0.43)
        x = 0.55 * np.tanh(x * 0.137 / np.sqrt(np.mean(x * x)) / 0.55)
        self.add(a, x, 1, 0, "dialogue")
        if human:
            self.add(a + 0.018, band(x, 460, 4500), 0.035, -0.25, "dialogue")
        else:
            t = time(0.78)
            for s in [-1, 1]:
                ir = band(self.rng.standard_normal(len(t)), 190, 4350) * np.exp(-6 * t)
                ir /= np.linalg.norm(ir)
                self.add(
                    a + 0.041 + 0.012 * s,
                    signal.fftconvolve(x, ir),
                    0.115,
                    s * 0.95,
                    "dialogue",
                )
                self.add(
                    a + 0.096 + 0.024 * s, band(x, 77, 278), 0.103, s * 0.68, "dialogue"
                )
        end = a + len(x) / R
        u = np.arange(self.n) / R
        self.duck = np.minimum(
            self.duck, np.interp(u, [a - 0.095, a, end, end + 0.23], [1, 0.43, 0.43, 1])
        )
        words = [
            dict(
                word=w["word"],
                start=round(a + w["start"] / R, 4),
                end=round(a + w["end"] / R, 4),
            )
            for w in meta["words"]
        ]
        self.cues.append(
            dict(
                id=name,
                speaker=line["speaker"],
                text=line["text"],
                start=round(a, 4),
                end=round(end, 4),
                words=words,
            )
        )

    def space(self, at, d):
        t = time(d)
        for s in [-1, 1]:
            x = self.noise(t, 44, 165) * 0.053 + self.noise(t, 188, 658) * 0.018
            x += 0.007 * sin(2 * pi * t * (72 + s * 0.6) + sin(1.4 * t)) + 0.003 * sin(
                2 * pi * 222 * t + sin(t)
            )
            self.add(at, x * env(t, 0.25, 0.42), 1, s * 0.95, "ambience")

    def finish(self):
        for b, x in self.bus.items():
            if b != "dialogue":
                x *= self.duck[:, None]
            x *= env(time(self.n / R), 0.004, 0.003)[:, None]
        return self.bus


def opening(h):
    m = Mix(3, 71 + int(h["id"][1:]))
    m.speak(h)
    m.space(0, 3)
    fx = h["fx"]
    if fx == "distress":
        m.hit(0.002, 0.19, 77)
        m.pad(0, 2.12, [31, 37, 45, 64], 0.023, 0.092, 0.22)
        m.swoop(0.54, 0.66, 0.173, 430)
        m.hit(31 / 30, 0.253, 66)
        m.hit(1.59, 0.12, 69)
        m.ring(1.685, 0.072, 986, -0.36, 4)
        m.swoop(1.73, 0.47, 0.107, 150)
    elif fx == "impact":
        m.hit(0.008, 0.32, 71)
        m.pad(0, 2.98, [26, 33, 41, 54], 0.021)
        m.swoop(1.47, 0.54, 0.19, 221)
        m.hit(1.836, 0.235, 62)
        m.ring(1.853, 0.059, 740, 0.2, 3)
        m.swoop(2.34, 0.19, 0.079, 540)
    elif fx == "spring":
        m.pluck(0, 57, 0.105)
        m.swoop(0.44, 0.73, 0.174, 580)
        m.scratch(1.51)
        m.hit(1.63, 0.18, 111)
        m.pluck(1.71, 42, 0.115)
    elif fx == "glitch":
        m.ring(0.01, 0.106, 1280)
        m.scratch(1.068)
        m.hit(1.38, 0.33, 69)
        m.pad(1.38, 1.62, [26, 33, 39], 0.035)
    elif fx == "engine":
        m.engine(0.001, 2.97)
        m.pad(0, 3, [38, 45, 54], 0.019)
        m.swoop(1.18, 0.6, 0.18, 322)
        m.hit(2.72, 0.32, 59)
        m.ring(2.82, 0.15, 473)
    elif fx == "duel":
        m.ring(0.019, 0.118, 711)
        m.pluck(0.06, 74, 0.07)
        m.hit(1.04, 0.29, 68)
        m.swoop(1.76, 0.53, 0.18)
        m.hit(2.205, 0.33, 58)
        m.pad(1, 2, [31, 37, 48], 0.024)
    else:
        raise ValueError(fx)
    return m


def yell(m, version):
    # CC0 performances, with a clean unvoiced F from Grim's "Finally".
    def take(number):
        return np.frombuffer(
            subprocess.check_output(
                [
                    ffmpeg,
                    "-v",
                    "error",
                    "-i",
                    f"assets/{number}.mp3",
                    "-ar",
                    "48000",
                    "-ac",
                    "1",
                    "-f",
                    "f32le",
                    "-",
                ]
            ),
            dtype="<f4",
        )

    f = sf.read(root / "lines/D06.wav")[0][:4500]
    m.add(28.01, norm(f) * env(time(len(f) / R), 0.006, 0.012), 0.29)
    wave = take(656065)[13800:]
    t = time([0.79, 1.94, 1.44][version])
    idx = np.cumsum(
        np.interp(t, [0, 0.13, 0.72, 1.5], [1.03, 1.18, 0.955, 0.92])
        if version != 1
        else np.ones_like(t)
    )
    voice = np.interp(idx, np.arange(len(wave)), wave)
    voice = norm(voice) * env(t, 0.011, 0.135 if version != 1 else 0.006)
    m.add(28.089, voice, 0.285)
    for delay, level, pan in [
        (0.16, 0.049, -0.62),
        (0.328, 0.036, 0.63),
        (0.51, 0.024, 0),
    ]:
        m.add(28.089 + delay, voice, level, pan)
    if version == 0:
        for i in range(1, 4):
            m.add(28.089 + i * 0.347, voice, 0.148 * 0.71 ** (i - 1), (-1) ** i * 0.45)
    if version == 2:
        m.add(29.26, norm(take(353189)), 0.25, 0.24)
    m.hit(28.1, 0.155, 66)
    m.hit(29.64, 0.13, 63)


def main(version=2):
    m = Mix(30, 1215)
    for line in data["lines"]:
        m.speak(line)
    m.space(2.4, 3.73)
    m.space(9.34, 14.61)

    m.pad(1.94, 4.2, [26, 33, 41, 53], 0.024, 0.26, 0.19)
    m.swoop(2.09, 0.66, 0.18, 144)
    m.swoop(3.22, 1.43, 0.135, 106, -0.36)
    for t in [5.11, 5.73]:
        m.hit(t, 0.085, 124, -0.26)
        m.swoop(t - 0.145, 0.23, 0.095, 860, -0.3)
    m.scratch(6.098)
    m.hit(6.15, 0.083, 167)
    # Springs protesting, followed by a dry beat of silence.
    t = time(0.49)
    m.add(
        6.56,
        osc(181 + 103 * sin(t * 6) + 36 * sin(73 * t))
        * env(t, 0.038, 0.156)
        * (0.6 + 0.38 * sin(66 * t)),
        0.057,
        -0.23,
    )
    m.pluck(6.78, 45, 0.075, -0.21)
    m.swoop(7.7, 0.3, 0.078, 690)
    m.pluck(8.69, 36, 0.086)
    m.swoop(9.115, 0.49, 0.19, 360)
    m.ring(9.74, 0.102, 890, -0.26)
    m.ring(9.823, 0.115, 1335, 0.24)
    m.motor(9.862, 10.388, 167, 0.2)
    m.engine(10.421, 2.718)
    m.swoop(10.6, 0.74, 0.153, 239)
    m.swoop(11.59, 0.99, 0.113, 811, 0.45)
    m.hit(12.49, 0.32, 59)
    m.ring(12.56, 0.124, 466, -0.5)
    m.swoop(12.73, 0.52, 0.113, 483)
    m.ring(13.747, 0.068, 420, -0.22, 9)
    for args in [
        (14.533, 15.8, 99, -0.38),
        (15.83, 16.89, 126, -0.22),
        (16.94, 17.68, 161, 0.31),
        (17.73, 18.36, 139, 0.49),
        (18.39, 19.68, 87, -0.09),
    ]:
        m.motor(*args)
    m.ring(19.21, 0.134, 510)
    m.swoop(19.12, 0.61, 0.17, 336)
    m.ring(19.86, 0.087, 1046, -0.14, 4)
    m.ring(20.04, 0.069, 1318, 0.25, 4)
    for at, chord in [
        (9.354, [26, 33, 45]),
        (10.7, [29, 36, 45]),
        (14.51, [34, 41, 50]),
        (15.8, [29, 36, 48]),
        (16.95, [36, 43, 52]),
        (18.36, [38, 45, 53]),
        (19.71, [34, 41, 50, 57, 60]),
    ]:
        m.pad(at, 1.7, chord, 0.023)
    for j, n in enumerate(
        [50, 57, 62, 65, 60, 57, 53, 60, 62, 65, 69, 72, 69, 65, 64, 62]
    ):
        m.pluck(14.57 + 0.336 * j, n, 0.058 if j % 4 == 0 else 0.038, 0.25 * (-1) ** j)
    m.pad(21.35, 3.87, [41, 48, 57, 60, 67], 0.019)
    for j, k in enumerate([69, 72, 77, 76, 72, 69]):
        m.pluck(20.03 + 0.74 * j, k, 0.046)
    # Size-change spiral gives way to discrete tiny boot taps.
    t = time(1.21)
    m.add(
        21.65,
        (osc(130 * 2 ** (3.7 * t)) + osc(196 * 2 ** (3.67 * t)))
        * env(t, 0.22, 0.34)
        * (0.67 + 0.31 * sin(51 * t)),
        0.036,
    )
    m.swoop(21.62, 1.3, 0.11, 1260)
    m.ring(22.851, 0.077, 1320)
    m.swoop(22.76, 0.48, 0.063, 625, 0.36)
    for i, u in enumerate(np.linspace(0.16, 0.93, 9)):
        m.hit(22.87 + u * 1.18, 0.057, 185 + i * 9, 0.16 * (-1) ** i)
    t = time(3.79)
    for s in [-1, 1]:
        room = m.noise(t, 102, 790) * 0.02 + 0.007 * sin(2 * pi * (120 + s * 0.22) * t)
        m.add(23.96, room * env(t, 0.25, 0.45), 1, s * 0.84, "ambience")
    m.ring(24.085, 0.052, 392, 0.39, 18)
    m.ring(24.627, 0.131, 1285, -0.23, 6)
    m.ring(24.709, 0.088, 2193, -0.17, 7)
    m.swoop(24.935, 0.24, 0.056, 1760)
    for when, f in [(25.216, 214), (25.341, 196), (25.45, 205)]:
        t = time(0.139)
        wood = (
            tone(t, f, 37)
            + 0.47 * tone(t, f * 2.16, 44)
            + 1.62 * m.noise(t, 450, 3360) * np.exp(-106 * t)
        )
        m.add(when, norm(wood) * env(t, 0.001, 0.02), 0.221, 0.32)
    m.hit(25.54, 0.068, 115)
    m.pad(24.322, 3.88, [34, 41, 53, 57, 65], 0.027, 0.42, 0.2)
    for j, n in enumerate([65, 69, 72, 76, 77]):
        m.pluck(24.74 + 0.636 * j, n, 0.048)
    # Stop on the last voiced sample, leaving the breath before the reveal empty.
    end = round(m.cues[-1]["end"] * R)
    m.bus["music"][end - 110 : end] *= np.linspace(1, 0, 110)[:, None]
    m.bus["music"][end:] = 0
    m.swoop(27.72, 0.34, 0.048, 187)
    yell(m, version)
    return m


def transcript(name, cues):
    lines = []
    for i, c in enumerate(cues):
        assert not i or cues[i - 1]["end"] <= c["start"]
        assert all(
            c["start"] <= w["start"] < w["end"] <= c["end"] for w in c["words"]
        ), c
        lines.append(
            f"{i + 1}\n{srt(c['start'])} --> {srt(c['end'])}\n{c['speaker']}: {c['text']}\n"
        )
    (root / (name + ".srt")).write_text("\n".join(lines), encoding="utf8")
    (root / (name + ".json")).write_text(
        json.dumps(
            {
                "unit": "seconds",
                "wordTiming": "Kokoro predicted token durations, adjusted for delivery and trims",
                "cues": cues,
            },
            indent=2,
        ),
        encoding="utf8",
    )


def sum_stems(stems):
    return sum(stems.values())


def master(stems, gain):
    peak = np.max(abs(sum_stems(stems)), axis=1) * gain
    # One linked look-ahead gain keeps the exported stems summable.
    cap = ndimage.maximum_filter1d(peak, 2881)
    gain_curve = ndimage.uniform_filter1d(
        np.minimum(1, 0.795 / np.maximum(0.001, cap)), 2017
    )
    print(
        "gain",
        round(gain, 3),
        "peak reduction dB",
        round(-20 * np.log10(gain_curve.min()), 2),
    )
    return {k: v * gain * gain_curve[:, None] for k, v in stems.items()}


def loudness(a):
    result = subprocess.run(
        [
            ffmpeg,
            "-hide_banner",
            "-f",
            "f32le",
            "-ar",
            str(R),
            "-ac",
            "2",
            "-i",
            "pipe:0",
            "-af",
            "loudnorm=print_format=json",
            "-f",
            "null",
            "-",
        ],
        input=a.astype("<f4").tobytes(),
        capture_output=True,
        check=True,
    )
    info = json.loads(
        result.stderr[result.stderr.rfind(b"{") : result.stderr.rfind(b"}") + 1]
    )
    print("LUFS", info["input_i"], "dBTP", info["input_tp"], "LRA", info["input_lra"])
    return float(info["input_i"])


if __name__ == "__main__":
    (root / "stems").mkdir(exist_ok=True)
    show = main()
    buses = show.finish()
    previews = {}
    for id, h in hooks.items():
        take = opening(h)
        previews[id] = take.finish()
        transcript(id, take.cues)
        if id == active:
            for name, v in buses.items():
                v[: 3 * R] += previews[id][name]
            transcript("transcript", take.cues + show.cues)
    gain = 10 ** ((-15.2 - loudness(sum_stems(buses))) / 20)
    final = master(buses, gain)
    for name, b in final.items():
        save(root / "stems" / (name + ".wav"), b)
    mix = sum_stems(final)
    save(root / "mix.wav", mix)
    loudness(mix)
    (root / "endings").mkdir(exist_ok=True)
    for v, label in enumerate(["A-Echo", "B-Long", "C-Reply"]):
        alt = mix if v == 2 else sum_stems(master(main(v).finish(), gain))
        save(root / "endings" / (label + ".wav"), alt[round(25.5 * R) :])
    for id, buses in previews.items():
        save(root / (id + ".wav"), sum_stems(master(buses, gain)))
