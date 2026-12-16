"""Compare five voice directions with the same hook and comeback."""

import voices as v
from voices import np, sf, Path
from scipy.signal import butter, sosfilt

profiles = [
    ("01-Glide", {"am_michael": 0.78, "am_puck": 0.22}, 1.082, 1.03),
    ("02-Quick", {"am_liam": 0.71, "am_puck": 0.29}, 1.015, 1.01),
    ("03-Orbit", {"am_eric": 0.48, "am_michael": 0.36, "am_fenrir": 0.16}, 1.063, 0.97),
    ("04-Arc", {"am_echo": 0.59, "am_michael": 0.41}, 1.09, 1.03),
    ("05-Beam", {"am_puck": 0.48, "am_michael": 0.39, "am_liam": 0.13}, 1.07, 0.95),
]
test = [
    ("Elon, we got a problem.", "ˈilɑn, wi ɡˈɑɾ ə pɹˈɑbləm."),
    ("Suffered from what?", "sˈʌfɚd fɹəm wˈʌt?"),
    ("Watch.", "wˈɑʧ."),
]
if __name__ == "__main__":
    dest = Path("audio/casting")
    dest.mkdir(exist_ok=True)
    demo = []
    v.config = v.lunar_config()
    e = v.session()
    for name, styles, rate, speed in profiles:
        v.config["voices"]["Astronaut"] = dict(styles=styles, rate=rate)
        audio = []
        for i, (text, phones) in enumerate(test):
            x, _ = v.generate(
                e,
                dict(
                    id=name,
                    speaker="Astronaut",
                    text=text,
                    phones=phones,
                    speed=speed,
                    lift=0.13 if i == 1 else 0,
                ),
                False,
            )
            if name == "02-Quick" and i == 0:
                # Remove the spurious sibilant after the final /m/.
                x = x[: round(1.333 * 48000)]
                x[-1600:] *= np.linspace(1, 0, 1600)
            x = sosfilt(
                butter(2, [78, 13700], btype="bandpass", fs=48000, output="sos"), x
            )
            audio.extend(
                [0.66 * np.tanh(x * 0.144 / np.std(x) / 0.66), np.zeros(11040)]
            )
        wave = np.concatenate(audio)
        sf.write(dest / (name + ".wav"), wave, 48000, "PCM_24")
        demo.extend([wave, np.zeros(14000)])
    sf.write(dest / "All-five.wav", np.concatenate(demo), 48000, "PCM_24")
