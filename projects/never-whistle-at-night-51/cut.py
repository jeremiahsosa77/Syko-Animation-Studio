from edit import *
from PIL import ImageEnhance

parts = [
    ("road", 0, 315),
    ("lock", 315, 420),
    ("call", 420, 840),
    ("court", 840, 1170),
    ("check", 1170, 1410),
    ("sit", 1410, 1560),
    ("camera", 1560, 2025),
    ("turn", 2025, 2160),
    ("mother", 2160, 2460),
    ("outside", 2460, 2700),
]
frames = sum((paths(*x) for x in parts), [])
assert len(frames) == 2700 and all(x.is_file() for x in frames)
mix = sf.read(dest / "Review.wav")[0]


def image(i):
    im = Image.open(frames[i]).convert("RGB")
    W, H = im.size
    if 2229 <= i < 2284 or 2400 <= i < 2439:
        # Cut to what she carried over here, on the pause and the punch line.
        z = 1.41 if i < 2300 else 1.59
        x = 0.026 if i < 2300 else 0.015
        y = 0.214 if i < 2300 else 0.275
        im = im.crop(
            (int(x * W), int(y * H), int((x + 1 / z) * W), int((y + 1 / z) * H))
        ).resize((W, H), Image.Resampling.LANCZOS)
    if 630 <= i < 750 or 2060 <= i < 2104:
        im = ImageEnhance.Brightness(im).enhance(1.23)
    return im


def cut(a, b):
    return (image(i) for i in range(a, b))


if __name__ == "__main__":
    clip("Story", cut(0, 2700), mix, 324)
    st.media(
        "-i",
        work / "Story.video.mp4",
        "-i",
        dest / "Clean.wav",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "224k",
        "-movflags",
        "+faststart",
        dest / "Clean.mp4",
    )
    if not (dest / "Knock.mp4").exists():
        clip("Knock", cut(1980, 2700), mix[1980 * 1600 :], 540)
    for k in "ABC":
        if (dest / ("Hook" + k + ".mp4")).exists():
            continue
        if k == "B":
            ids = list(range(150))
            a = mix[: 150 * 1600]
        elif k == "A":
            ids = list(range(840, 917)) + list(range(77, 210))
            a = sf.read(work / "AHook.wav")[0]
            a[: 77 * 1600] -= sf.read(dest / "Stems/Pavement.wav", frames=77 * 1600)[0]
        else:
            ids = list(range(982, 1119)) + list(range(137, 165))
            a = sf.read(work / "CHook.wav", frames=165 * 1600)[0]
            a[: 137 * 1600] -= sf.read(dest / "Stems/Pavement.wav", frames=137 * 1600)[
                0
            ]
            a[: 137 * 1600] += sf.read(
                dest / "Stems/Current.wav", start=982 * 1600, frames=137 * 1600
            )[0]
        a = a.copy()
        a[-4900:] *= np.linspace(1, 0, 4900)[:, None]
        clip("Hook" + k, [frames[i] for i in ids], a, 360)
    sheet(
        {
            i: image(i)
            for i in [
                8,
                69,
                171,
                241,
                302,
                326,
                382,
                444,
                572,
                700,
                788,
                865,
                936,
                987,
                1072,
                1124,
                1210,
                1297,
                1368,
                1451,
                1520,
                1587,
                1639,
                1706,
                1755,
                1824,
                1912,
                1989,
                2015,
                2035,
                2081,
                2119,
                2218,
                2252,
                2291,
                2358,
                2417,
                2490,
                2555,
                2573,
                2610,
                2677,
            ]
        },
        6,
        198,
        "Boards.jpg",
    )

    def old(name, idx):
        v = st.ff.read_frames(str(prev / "exports/screening" / (name + ".mp4")))
        w, h = next(v)["source_size"]
        im = next(
            Image.frombytes("RGB", (w, h), b) for i, b in enumerate(v) if i == idx
        )
        v.close()
        return im

    sheet(
        {
            "5.0     /     COURT": old("Answer", 158),
            "5.1    /    BALCONY": image(973),
            "5.0    /    LAMP": old("Answer", 292),
            "5.1    /    LAMP": image(1058),
            "5.0    /    STAIRS": old("Story", 873),
            "5.1    /    STAIRS": image(227),
            "5.0    /    LOCK": old("Story", 1166),
            "5.1    /    LOCK": image(381),
        },
        4,
        306,
        "Environments.jpg",
    )
