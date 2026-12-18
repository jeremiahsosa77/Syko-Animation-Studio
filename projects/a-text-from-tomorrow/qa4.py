"""Verify the encoded Phase 4 review and assemble comparison material."""

from phase4 import st, p, out, root, size, grid, ff, scratch, clips
from studio import np, sf, Image
from scipy.signal import correlate
import json, sys, zipfile, hashlib

review = out / "Tomorrow.mp4"
if __name__ == "__main__" and "pack" in sys.argv:
    with zipfile.ZipFile(
        "REVIEW-PHASE4.zip", "x", compression=zipfile.ZIP_DEFLATED
    ) as z:
        for f in ["Tomorrow.mp4", "Shots.jpg", "Phase3-v-4.mp4"]:
            z.write(out / f, f)
        for clip in clips:
            z.write(out / (clip + ".mp4"), "Interactions/" + clip + ".mp4")
        for still in sorted(out.glob("Still-*.png")):
            img = Image.open(still).convert("RGB")
            img.save(still.with_suffix(".jpg"), quality=94, subsampling=0)
            z.write(still.with_suffix(".jpg"), "Stills/" + still.stem + ".jpg")
        for name in ["PHASE4.md", "QA4.md", "CHANGES4.md"]:
            z.write(root / name, "PROGRESS.md" if name == "PHASE4.md" else name)
    with zipfile.ZipFile("REVIEW-PHASE4.zip") as z:
        print(z.namelist())
        assert z.testzip() is None and len(z.namelist()) == 16
    sys.exit()

wave, r = sf.read(scratch)
assert r == 48000 and wave.shape == (1248000, 2)
residual = np.max(
    abs(
        sum(
            sf.read(scratch.parent / (n + ".wav"))[0]
            for n in ("effects", "dialogue", "rain")
        )
        - wave
    )
)
assert residual < 1e-6
print("stem residual", residual)
p.size = size
images, _ = st.inspect_video(p, review, wave)
black = np.flatnonzero(images.max(axis=(1, 2, 3)) < 6)
assert np.array_equal(black, np.arange(750, 780)), black
print("30 fps", len(images), "black", black[0], black[-1])
for name, (start, end) in dict(Tomorrow=(0, 780), **clips).items():
    mp = out / (name + ".mp4")
    count, duration = st.ff.count_frames_and_secs(str(mp))
    assert count == end - start
    a = np.frombuffer(
        st.media("-i", mp, "-map", "0:a", "-f", "f32le", "-"), "<f4"
    ).reshape(-1, 2)
    ref = wave[start * 1600 : end * 1600]
    lags = [
        int(correlate(x, y, method="fft").argmax() - len(y) + 1)
        for x, y in zip(a.T, ref.T)
    ]
    assert (
        len(ref) <= len(a) < len(ref) + 1024
        and lags == [0, 0]
        and np.max(abs(a)) < 0.99
    )
    print(name, count, len(a), lags, "peak", np.max(abs(a)))
ids = [
    0,
    20,
    46,
    59,
    64,
    85,
    105,
    145,
    155,
    196,
    218,
    265,
    287,
    325,
    375,
    389,
    399,
    435,
    461,
    506,
    540,
    578,
    602,
    624,
    642,
    677,
    697,
    742,
    750,
    760,
    770,
    779,
]
grid(
    [Image.fromarray(images[i]) for i in ids],
    [f"S{j // 4 + 1:02}     /     {i:03}" for j, i in enumerate(ids)],
    180,
    4,
    out / "Shots.jpg",
)
cuts = [60, 90, 150, 206, 270, 308, 350, 390, 510, 563, 588, 615, 630, 750]
ids = [j for i in cuts for j in (i - 1, i)] + [779, 0]
grid([Image.fromarray(images[i]) for i in ids], ids, 144, 6, out / "Cuts.jpg")
for k, v in json.load(open(root / "licenses.json")).items():
    assert hashlib.sha256((root / k).read_bytes()).hexdigest() == v["sha256"]
print("asset hashes verified")
comparison = out / "Phase3-v-4.mp4"
if not comparison.exists():
    ff(
        "-i",
        root / "exports/phase3/Animatic.mp4",
        "-i",
        review,
        "-filter_complex",
        "[0:v]scale=360:640,setsar=1[a];[1:v]scale=360:640,setsar=1[b];[a][b]hstack,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='PHASE 3':fontsize=13:x=16:y=612:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=5,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='PHASE 4':fontsize=13:x=376:y=612:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=5[v]",
        "-map",
        "[v]",
        "-map",
        "1:a",
        "-c:v",
        "libx264",
        "-crf",
        20,
        "-c:a",
        "copy",
        "-movflags",
        "+faststart",
        comparison,
    )
assert st.ff.count_frames_and_secs(str(comparison))[0] == 780
