from pathlib import Path
import sys

sys.path.insert(0, "tools")
import studio as st
from studio import np, sf, Image, ImageDraw

from scipy import signal

root = Path("projects/a-text-from-tomorrow")
p = st.Project(root)
out = root / "exports/phase3"
mp4 = out / "Animatic.mp4"
reader = st.ff.read_frames(str(mp4))
meta = next(reader)
print(meta["fps"], meta["size"], meta["duration"])
assert meta["fps"] == 30 and meta["size"] == (360, 640) and meta["duration"] == 26
ids = [
    [0, 12, 33, 59],
    [60, 85, 109, 149],
    [150, 175, 203, 269],
    [270, 320, 346, 389],
    [390, 433, 460, 509],
    [510, 546, 589, 603],
    [630, 656, 686, 749],
    [750, 757, 771, 779],
]
board = Image.new("RGB", (4 * 180, 8 * 344), "#101823")
review = Image.new("RGB", (6 * 150, 9 * 267), "#101823")
black = []
for i, raw in enumerate(reader):
    im = Image.frombytes("RGB", (360, 640), raw)
    if im.getextrema()[0][1] < 5:
        black.append(i)
    if i % 15 == 0:
        review.paste(im.resize((150, 267)), (i // 15 % 6 * 150, i // 90 * 267))
    for j, row in enumerate(ids):
        if i in row:
            x = row.index(i) * 180
            y = j * 344
            board.paste(im.resize((180, 320)), (x, y))
            ImageDraw.Draw(board).text(
                (x + 4, y + 324), f"S0{j + 1}    /    {i:03}", fill="#cfe6ff"
            )
    if i in [85, 289, 541, 719]:
        im.save(out / f"Frame{i}.png")
assert i == 779 and black == list(range(750, 780)), black
board.save(out / "Shots.jpg", quality=92)
review.save(out / "Timing.jpg", quality=88)
p.size = (360, 640)
a, r = sf.read(out / "scratch.wav")
assert r == 48000 and a.shape == (1248000, 2)
assert (
    np.max(
        abs(
            sum(sf.read(out / (k + ".wav"))[0] for k in ("effects", "dialogue", "rain"))
            - a
        )
    )
    < 1e-6
)

data = np.frombuffer(
    st.media("-i", mp4, "-map", "0:a", "-f", "f32le", "-"), "<f4"
).reshape(-1, 2)
lags = [
    int(signal.correlate(x, y, method="fft").argmax() - len(y) + 1)
    for x, y in zip(data.T, a.T)
]
print("decoded samples", len(data), "peak", np.max(abs(data)), "lag", lags)
assert (
    len(a) <= len(data) < len(a) + 1024
    and max(abs(np.array(lags))) <= 1
    and np.max(abs(data)) < 0.99
)
st.inspect_video(p, mp4, a)
