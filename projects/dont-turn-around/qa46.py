"""Review the actual delivery encodes. Run after playback46 from the studio root."""

from cut46 import p, root, out, st, size, grid
from PIL import Image, ImageFont, ImageDraw
from scipy.signal import correlate, resample_poly
from studio import np, sf
import json
import hashlib
import sys
import zipfile

frames = {}
captions = {
    12: "Behind the couch",
    44: "The same view",
    88: "The empty hall",
    110: "A second flash",
    155: "At his shoulder",
    205: "Camera shortcut",
    253: "Rear lens",
    295: "Front lens",
    352: "A second face",
    400: "Keep quiet",
    457: "The reach",
    488: "Contact",
}
extra = [
    0,
    16,
    20,
    21,
    59,
    60,
    108,
    109,
    119,
    120,
    134,
    142,
    209,
    210,
    218,
    229,
    230,
    266,
    277,
    278,
    299,
    300,
    374,
    388,
    419,
    420,
    440,
    478,
    489,
    490,
    504,
    509,
]
for file, info in p.licenses.items():
    assert st.digest(root / file) == info["sha256"]
master, rate = sf.read(out / "Mix.wav")
assert rate == 48000 and master.shape == (816000, 2)
stems = list((out / "stems").glob("*.wav"))
assert len(stems) == 8
total = np.zeros_like(master)
for s in stems:
    x, r = sf.read(s)
    assert r == rate and x.shape == master.shape
    total += x
    print(s.name, round(abs(x).max(), 3))
assert abs(total - master).max() < 1e-6
print(
    "Silent spans in mix",
    [
        (a, b, np.max(abs(master[a * 1600 : b * 1600])))
        for a, b in [(317, 330), (388, 411)]
    ],
)
digests = []
for name, count in [("Dont-Turn-Around", 510), ("Silent", 510), ("Tilt", 210)]:
    path = out / (name + ".mp4")
    offset = 510 - count
    video = st.ff.read_frames(str(path))
    meta = next(video)
    print(name, meta)
    assert (
        meta["source_size"] == size
        and meta["fps"] == 30
        and abs(meta["duration"] - count / 30) < 0.001
    )
    assert (name == "Silent") == ("audio_codec" not in meta)
    black = []
    digest = hashlib.sha256()
    for i, data in enumerate(video):
        digest.update(data)
        if np.frombuffer(data, np.uint8).max() <= 6:
            black.append(i + offset)
        if name == "Dont-Turn-Around" and (i in captions or i in extra):
            frames[i] = Image.frombytes("RGB", size, data)
    assert i + 1 == count and black == list(range(490, 510)), (i, black)
    digests.append(digest.hexdigest())
    if name != "Silent":
        x = np.frombuffer(
            st.media("-i", path, "-map", "0:a", "-f", "f32le", "-"), "<f4"
        ).reshape(-1, 2)
        ref = master[offset * 1600 :]
        lag = [
            int(correlate(a, b, method="fft").argmax() - len(b) + 1)
            for a, b in zip(x.T, ref.T)
        ]
        peak = max(abs(resample_poly(a, 4, 1)).max() for a in x.T)
        print("samples", len(x), "lag", lag, "peak dBTP (4x)", 20 * np.log10(peak))
        assert lag == [0, 0] and len(ref) <= len(x) < len(ref) + 1024 and peak < 0.89
    record = json.loads((out / f"{name}-played.json").read_text())
    print("Playback", record["total"], record["drops"], len(set(record["observed"])))
assert digests[0] == digests[1]
grid([frames[i] for i in extra], extra, 155, 8, out / "cuts.jpg")
board = Image.new("RGB", (1344, 2058), "#0a1014")
d = ImageDraw.Draw(board)


def label(x, y, t, pt, col="#e9eae4", bold=False):
    d.text(
        (x, y),
        t,
        font=ImageFont.truetype("arial" + ("bd" if bold else "") + ".ttf", pt),
        fill=col,
    )


label(38, 28, "DON'T TURN AROUND", 46, bold=True)
label(
    41,
    90,
    "CREATIVE REVIEW     /     04.6                                      17 SEC      +      30 FPS",
    18,
    "#99bfc3",
    True,
)
label(1139, 51, "SHOT INDEX", 23, "#d2b47b", True)
for j, (i, cap) in enumerate(captions.items()):
    x = 40 + 319 * (j % 4)
    y = 147 + 630 * (j // 4)
    board.paste(frames[i].resize((306, 544), Image.Resampling.LANCZOS), (x, y))
    label(x, y + 554, cap, 22, bold=True)
    label(
        x,
        y + 585,
        f"S{1 + j // 2:02}     /     F{i:03}     /     {i // 30:02}s {i % 30:02}f",
        16,
        "#99bfc3",
    )
board.save(out / "Shots.jpg", quality=94)
if "pack" in sys.argv:
    archive = "REVIEW-PHASE4.6.zip"
    files = [
        out / f for f in ("Dont-Turn-Around.mp4", "Silent.mp4", "Tilt.mp4", "Shots.jpg")
    ]
    files += [
        root / f for f in ("STORYBOARD.md", "timeline.json", "QA46.md", "PROGRESS.md")
    ]
    with zipfile.ZipFile(archive, "x", zipfile.ZIP_DEFLATED, compresslevel=3) as z:
        for f in files:
            z.write(f, f.name)
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None and len(z.namelist()) == len(files)
        for f in files:
            assert z.read(f.name) == f.read_bytes()
        print(z.namelist())
