from proof import st, out, root, grid, Image, ImageDraw
from PIL import ImageFont
from studio import np, sf
from scipy.signal import correlate
import sys, zipfile

tests = {
    "Hook-A": [0, 27],
    "Hook-B": [9, 32],
    "Hook-C": [3, 39],
    "Opening": [68, 104, 132, 160, 182, 234],
    "Reveal": [1, 34, 69, 95, 118, 128],
}
samples = {}
for name, indices in tests.items():
    count = 240 if name == "Opening" else 150 if name == "Reveal" else 60
    path = out / (name + ".mp4")
    source, sr = sf.read(out / (name + ".wav"))
    assert source.shape == (count * 1600, 2) and sr == 48000
    actual = np.frombuffer(
        st.media("-i", path, "-map", "0:a", "-f", "f32le", "-"), "<f4"
    ).reshape(-1, 2)
    assert len(source) <= len(actual) < len(source) + 1024
    lag = [
        correlate(a, b, method="fft").argmax() - len(b) + 1
        for a, b in zip(actual.T, source.T)
    ]
    assert lag == [0, 0] and np.abs(actual).max() < 0.95
    frames = st.ff.read_frames(str(path))
    meta = next(frames)
    assert (
        meta["source_size"] == (540, 960)
        and meta["fps"] == 30
        and abs(meta["duration"] - count / 30) < 0.002
    )
    black = []
    for i, raw in enumerate(frames):
        if i in indices:
            samples[name, i] = Image.frombytes("RGB", (540, 960), raw)
        if np.max(np.frombuffer(raw, np.uint8)) <= 6:
            black.append(i)
    print(black)
    assert i + 1 == count and black == (
        list(range(130, 150)) if name == "Reveal" else []
    )
    print(name, count, len(actual), lag, np.abs(actual).max())
grid(samples.values(), [f"{n} / {k}" for n, k in samples], 193, 6, out / "proof.jpg")
old = Image.open(
    root.parent / "a-text-from-tomorrow/exports/phase4/animation04/Still-734.png"
).convert("RGB")
board = Image.new("RGB", (1544, 1012), "#0b1115")
d = ImageDraw.Draw(board)


def text(x, y, msg, size, bold=False, col="#e9e9dc"):
    d.text(
        (x, y),
        msg,
        font=ImageFont.truetype("arial" + ("bd" if bold else "") + ".ttf", size),
        fill=col,
    )


text(34, 25, "DON'T TURN AROUND     /     CREATURE STUDY", 22, True, "#93b4b8")
text(34, 61, "What the camera sees", 43, True)
text(1228, 73, "RENDERED 3D     /     04.5", 18, True)
for i, (im, caption, sub) in enumerate(
    [
        (
            old,
            "04    /    Earlier silhouette",
            "A smooth head with two points of light.",
        ),
        (
            samples["Reveal", 69],
            "04.5    /    Recognition",
            "The sockets emerge as the exposure lifts.",
        ),
        (
            samples["Reveal", 118],
            "04.5    /    Reach",
            "The fingers move between the eye and lens.",
        ),
    ]
):
    x = 34 + i * 497
    board.paste(
        im.resize((476, 846), Image.Resampling.LANCZOS).crop((0, 44, 476, 799)),
        (x, 136),
    )
    text(x, 909, caption, 25, True)
    text(x, 954, sub, 20, False, "#b6c7c9")
board.save(out / "Creature.jpg", quality=94)
if "pack" in sys.argv:
    zpath = "REVIEW-PHASE4.5.zip"
    with zipfile.ZipFile(zpath, "x", zipfile.ZIP_DEFLATED) as z:
        for name in [*(k + ".mp4" for k in tests), "Creature.jpg"]:
            z.write(out / name, name)
        for name in ["STORYBOARD.md", "PROGRESS.md"]:
            z.write(root / name, name)
    with zipfile.ZipFile(zpath) as z:
        assert not z.testzip()
        print(z.namelist())
