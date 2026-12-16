"""Original stereo foley for the review cut and five original tests. No dialogue, score or imported samples."""

from proof import out, st
import numpy as np
from scipy import signal

rate = 48000


def band(x, lo, hi):
    return signal.sosfilt(
        signal.butter(3, [lo, hi], fs=rate, btype="bandpass", output="sos"), x
    )


def scene(label, frames, seed, take=None):
    rng = np.random.default_rng(seed)
    count = frames * 1600
    review = label == "Review"
    names = (
        (
            "Rain",
            "Noah",
            "Other",
            "Shutters",
            "Phone",
            "Handling",
            "Pressure",
            "Contact",
        )
        if review
        else ("Weather", "Proximity", "Mechanism")
    )
    tracks = {name: np.zeros((count, 2)) for name in names}

    def clock(d):
        return np.arange(round(d * rate)) / rate

    def noise(t, lo, hi):
        x = band(rng.normal(size=len(t)), lo, hi)
        return x / max(1e-9, np.std(x))

    def spatial(track, start, x, pan=0, wet=0.09, delay=0):
        # Head shadow, interaural delay and mismatched early wall reflections.
        for side in (-1, 1):
            far = max(0, -side * pan)
            dry = (
                x
                if not far
                else (1 - 0.6 * far) * x
                + 0.6
                * far
                * signal.sosfilt(signal.butter(2, 3400, fs=rate, output="sos"), x)
            )
            for ms, g in [
                (0, 1),
                (14 + 3 * side, wet),
                (31 - 4 * side, 0.59 * wet),
                (55 + side * 9, 0.29 * wet),
                (98, 0.14 * wet),
            ]:
                i = round(start * 1600 + (ms * 0.001 + delay + far * 0.00061) * rate)
                end = min(len(x), count - i)
                if end > 0:
                    tracks[track][i : i + end, (side + 1) // 2] += (
                        dry[:end] * g * (1 - 0.34 * far)
                    )

    def shutter(f, pan, power):
        t = clock(0.33)
        for offset, k, pitch in [
            (0, 1, 970),
            (0.012, 0.64, 1830),
            (0.069, 0.9, 632),
            (0.086, 0.45, 1290),
        ]:
            if review and offset > 0.05:
                offset += 0.031
            x = 0.42 * noise(t, 650, 7800) * np.exp(-210 * t) + 0.5 * noise(
                t, 159, 780
            ) * np.exp(-103 * t)
            x += (
                0.59 * np.sin(2 * np.pi * (pitch * t - 2200 * t * t)) * np.exp(-155 * t)
            )
            x += 0.31 * np.sin(2 * np.pi * (216 * t - 321 * t * t)) * np.exp(-51 * t)
            if review:
                x = 0.69 * x + 0.27 * noise(t, 1850, 8130) * np.exp(-107 * t)
                x += (
                    0.094
                    * np.sin(2 * np.pi * (2920 * t + 2130 * t * t))
                    * np.exp(-57 * t)
                )
            spatial(
                "Shutters" if review else "Mechanism",
                f,
                x * power * k,
                pan,
                0.19,
                offset,
            )
        x = (
            0.018
            * noise(t, 3000, 5340)
            * np.exp(-14 * t)
            * (1 + np.cos(2 * np.pi * (206 * t - 248 * t * t)))
        )
        if review:
            # Sliding curtain and a spring release between the two detents.
            x += 0.047 * noise(t, 1350, 6800) * np.exp(-(((t - 0.035) / 0.028) ** 2))
            x += 0.02 * noise(t, 4000, 8620) * np.exp(-(((t - 0.107) / 0.042) ** 2))
        spatial(
            "Shutters" if review else "Mechanism",
            f,
            x,
            pan,
            0.1,
            0.019 if review else 0.065,
        )

    def receive(f):
        t = clock(0.36)
        env = np.minimum(1, t * 360) * np.exp(-16 * t)
        x = 0.115 * np.sin(2 * np.pi * (159 * t + 1.65 * np.sin(18 * t))) * env
        x += (
            0.041 * noise(t, 165, 510) * env
            + 0.058 * np.sin(2 * np.pi * 1178 * t) * env
            + 0.018 * np.sin(2 * np.pi * 1758 * t) * env
        )
        spatial("Phone" if review else "Mechanism", f, x, -0.15, 0.06)

    def breath(f, d, level, pan):
        t = clock(d)
        flutter = 1 + 0.12 * noise(t, 16, 38) + 0.16 * np.sin(t * 41)
        x = (
            0.46 * noise(t, 214, 486)
            + 0.3 * noise(t, 753, 1054)
            + 0.17 * noise(t, 2900, 4300)
        )
        env = np.sin(np.pi * (t / d) ** 0.78) ** 1.62
        spatial("Proximity", f, level * env * x * flutter, pan, 0.045)

    def floor(f, d, p, pan):
        t = clock(d)
        env = np.sin(np.pi * t / d) ** 2
        x = (
            0.48 * noise(t, 59, 88)
            + 0.18 * noise(t, 101, 156)
            + 0.08 * noise(t, 332, 611)
        )
        spatial("Pressure" if review else "Proximity", f, p * x * env, pan, 0.14)

    t = clock(frames / 30)
    for ch in (0, 1):
        tracks["Rain" if review else "Weather"][:, ch] = (
            0.0064 * noise(t, 750, 6800)
            + 0.0078 * noise(t, 150, 750)
            + 0.004 * noise(t, 50, 89)
        )
    for _ in range(frames * 2):
        t = clock(0.079)
        spatial(
            "Rain" if review else "Weather",
            rng.uniform(0, frames),
            0.019 * rng.random() ** 2 * noise(t, 1100, 4870) * np.exp(-118 * t),
            rng.uniform(-1, 1),
            0,
        )
    if review:
        # Breath turbulence through a changing airway. Irregular pauses, no periodic tremolo.
        def air(f, d, p, pan, inhale=True, other=False):
            t = clock(d)
            u = t / d
            env = np.interp(
                u,
                [0, 0.042, 0.13, 0.21, 0.36, 0.48, 0.69, 0.88, 1],
                [0, 0.12, 0.58, 0.95, 0.87, 1, 0.53, 0.15, 0]
                if inhale
                else [0, 0.51, 0.89, 1, 0.68, 0.52, 0.47, 0.14, 0],
            )
            env *= np.maximum(
                0.15, 1 + 0.094 * noise(t, 3, 13) + 0.051 * noise(t, 18, 57)
            )
            airflow = (
                0.15 * noise(t, 108, 890)
                + 0.25 * noise(t, 235, 477)
                + (0.08 + 0.14 * env) * noise(t, 490, 940)
                + (0.08 + 0.12 * (1 - u)) * noise(t, 1050, 2240)
                + (0.04 + 0.061 * env) * noise(t, 2340, 5650)
            )
            if inhale:
                airflow += 0.19 * noise(t, 1250, 1680) * env + 0.104 * noise(
                    t, 3300, 4450
                ) * (1 - u)
            else:
                airflow += (
                    0.25 * noise(t, 151, 312) * (1 - u) + 0.15 * noise(t, 671, 972) * u
                )
            # A little throat resonance at the onset of the caught breath.
            if inhale and not other:
                hz = 120 + 38 * env + 4 * noise(t, 6, 12)
                airflow += (
                    0.18
                    * np.sin(2 * np.pi * np.cumsum(hz) / rate)
                    * np.exp(-(((u - 0.12) / 0.088) ** 2))
                )
            if other:
                airflow += 0.123 * noise(t, 2090, 3100) * env**2
            else:
                airflow += 0.098 * noise(t, 660, 830) * (1 - u)
            spatial("Other" if other else "Noah", f, airflow * env * p, pan, 0.031)

        def rub(f, d, p, pan):
            t = clock(d)
            env = np.sin(np.pi * t / d) ** 2 * (1 + 0.2 * noise(t, 11, 23))
            spatial(
                "Handling",
                f,
                (noise(t, 195, 606) + 0.24 * noise(t, 730, 2900)) * p * env,
                pan,
                0.051,
            )

        def tap(f, p, pan):
            t = clock(0.11)
            x = noise(t, 255, 1150) * np.exp(-113 * t) + 0.52 * noise(
                t, 2100, 6000
            ) * np.exp(-250 * t)
            x += 0.62 * np.sin(2 * np.pi * 461 * t) * np.exp(-69 * t)
            spatial("Handling", f, x * p, pan, 0.041)

        def gain(channel, points):
            tracks[channel] *= np.interp(np.arange(count) / 1600, *zip(*points))[
                :, None
            ]

        gain(
            "Rain",
            [
                (0, 0.72),
                (17, 0.91),
                (64, 0.93),
                (85, 0.66),
                (103, 0.10),
                (124, 0.71),
                (166, 0.51),
                (213, 0.56),
                (250, 0.85),
                (277, 0.48),
                (305, 0.34),
                (317, 0),
                (330, 0),
                (353, 0.28),
                (372, 0.34),
                (387, 0),
                (411, 0),
                (439, 0.30),
                (482, 0.04),
                (490, 0),
                (503, 0),
                (510, 0.72),
            ],
        )
        air(0, 0.51, 0.038, 0.76, False, True)
        shutter(16, 0.58, 0.221)
        receive(21)
        floor(23, 1.35, 0.047, 0.41)
        air(32, 1.05, 0.036, -0.24)
        rub(58, 0.63, 0.014, -0.46)
        floor(69, 1.19, 0.083, -0.32)
        air(75, 0.95, 0.028, -0.23, False)
        shutter(109, 0.96, 0.306)
        air(112, 0.46, 0.063, -0.11)
        rub(116, 0.59, 0.014, -0.51)
        receive(134)
        floor(134, 2.21, 0.084, 0.44)
        air(158, 1.54, 0.047, 0.85, False, True)
        rub(192, 0.67, 0.011, -0.33)
        tap(217, 0.088, -0.4)
        rub(221, 0.58, 0.02, 0.19)
        air(231, 0.88, 0.025, -0.12)
        tap(266, 0.086, 0.38)
        rub(269, 0.48, 0.013, 0.22)
        air(284, 1.17, 0.045, -0.13)
        gain("Noah", [(0, 1), (313, 1), (316, 0), (333, 1)])
        floor(330, 1.76, 0.086, 0.23)
        air(338, 1.58, 0.04, 0.85, False, True)
        rub(357, 0.8, 0.007, 0.59)
        # Hold silence on the fingertip before allowing even the rain back.
        air(413, 0.53, 0.039, -0.16)
        floor(416, 2.36, 0.101, 0.48)
        air(435, 1.59, 0.041, 0.75, True, True)
        rub(459, 1, 0.022, 0.34)
        t = clock(0.36)
        contact = (0.094 * noise(t, 97, 360) + 0.039 * noise(t, 624, 3421)) * np.exp(
            -36 * t
        )
        contact += 0.21 * np.sin(2 * np.pi * (111 * t - 147 * t * t)) * np.exp(-21 * t)
        spatial("Contact", 489, contact, 0.14, 0.055)
        shutter(504, -0.49, 0.221)
        for layer in tracks.values():
            layer *= 1.40
        # Carry shutter release across the loop boundary.
        tail = tracks["Shutters"][-1920:].copy()
        tracks["Shutters"][:1920] += tail * np.linspace(1, 0, 1920)[:, None] * 0.22
        for layer in tracks.values():
            layer[:128] *= np.linspace(0, 1, 128)[:, None]
            layer[-128:] *= np.linspace(1, 0, 128)[:, None]
        folder = take / "stems"
        folder.mkdir(exist_ok=True, parents=True)
        for name, x in tracks.items():
            st.sf.write(folder / (name + ".wav"), x, rate, subtype="PCM_24")
        return sum(tracks.values())

    if label == "Reveal":
        # Local zero corresponds to source frame 420. Leave space before the gain opens.
        tracks["Weather"] *= np.interp(
            np.arange(count) / 1600,
            [0, 10, 22, 84, 111, 128, 130, 146, 150],
            [0, 0, 0.42, 0.34, 0.09, 0.03, 0, 0, 0.64],
        )[:, None]
        floor(12, 2.7, 0.078, 0.18)
        breath(23, 2.02, 0.055, 0.91)
        t = clock(1.08)
        dry = noise(t, 410, 1534) * (
            0.5 + 0.45 * np.sin(2 * np.pi * (45 * t - 11 * t * t))
        )
        spatial("Proximity", 55, dry * 0.021 * np.sin(np.pi * t / 1.08) ** 3, 0.75)
        breath(85, 0.61, 0.044, -0.25)
        floor(91, 1.42, 0.15, 0.46)
        t = clock(0.44)
        hit = (noise(t, 92, 288) * 0.102 + noise(t, 640, 3951) * 0.048) * np.exp(
            -30 * t
        )
        hit += 0.172 * np.sin(2 * np.pi * (96 * t - 123 * t * t)) * np.exp(-17 * t)
        spatial("Mechanism", 129, hit, 0.18)
        shutter(144, -0.48, 0.245)
    else:
        tracks["Weather"] *= np.interp(
            np.arange(count) / 1600,
            [0, 14, 60, 89, 117, 126, 131, 151, 208, 239],
            [0.63, 0.83, 0.81, 0.93, 0.41, 0.06, 0.12, 0.62, 0.5, 0.28],
        )[:, None]
        if label == "Opening":
            breath(0, 0.48, 0.041, 0.75)
            shutter(16, 0.69, 0.246)
            receive(21)
        elif label == "Hook-C":
            shutter(2, -0.77, 0.243)
            receive(16)
        else:
            receive(0)
        breath(29, 1.11, 0.032, -0.19)
        floor(21, 1.29, 0.054, 0.42)
        if frames > 60:
            floor(58, 1.09, 0.078, -0.36)
            t = clock(0.81)
            spatial(
                "Proximity",
                61,
                0.018 * noise(t, 512, 1520) * np.sin(np.pi * t / 0.81) ** 3,
                -0.49,
            )
            breath(76, 1.28, 0.027, -0.14)
            floor(87, 1.23, 0.113, 0.21)
            shutter(129, 0.96, 0.31)
            breath(135, 0.52, 0.049, -0.18)
            receive(160)
            floor(161, 2.5, 0.092, 0.42)
            breath(188, 1.58, 0.055, 0.79)
    for x in tracks.values():
        x[:90] *= np.linspace(0, 1, 90)[:, None]
        x[-512:] *= np.linspace(1, 0, 512)[:, None]
    folder = out / "stems" / label
    folder.mkdir(parents=True, exist_ok=True)
    for name, x in tracks.items():
        st.sf.write(folder / (name + ".wav"), x, rate, subtype="PCM_24")
    return sum(tracks.values())


if __name__ == "__main__":
    if (out / "Opening.mp4").exists():
        raise SystemExit(
            "Phase 4.5 is archived. Use cut46.py sound for a new review take."
        )
    cuts = {
        k: scene(k, f, seed)
        for k, f, seed in [
            ("Opening", 240, 302),
            ("Hook-A", 60, 493),
            ("Hook-C", 60, 249),
            ("Reveal", 150, 788),
        ]
    }
    cuts["Hook-B"] = cuts["Opening"][:96000].copy()
    cuts["Hook-B"][-480:] *= np.linspace(1, 0, 480)[:, None]
    for name, x in cuts.items():
        peak = np.max(np.abs(x))
        print(name, peak, np.std(x))
        assert peak < 0.98
        st.sf.write(out / (name + ".wav"), x, rate, subtype="PCM_24")
        st.media(
            "-i",
            out / (name + "-silent.mp4"),
            "-i",
            out / (name + ".wav"),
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
            out / (name + ".mp4"),
        )
