"""Check actual review bitstreams, prior file hashes, stem sum and sample timing."""

from common import st, np, sf, root, out, work, signal, sys, Image
from picture import sheet
import zipfile
from pathlib import Path

take = out / "screening"
mix, rate = sf.read(take / "Stereo.wav")
assert mix.shape == (3504000, 2) and rate == 48000
for k, v in st.read(root / "dependencies.json").items():
    assert st.digest(Path(k)) == v, k
for k, v in st.read(work / "prior.json").items():
    assert st.digest(Path(k)) == v, k
for k, v in st.read(root / "licenses.json").items():
    assert st.digest(root / k) == v["sha256"]
layers = list((take / "Stems").glob("*.wav"))
assert len(layers) == 19
total = np.zeros_like(mix)
for f in layers:
    x, r = sf.read(f)
    assert x.shape == mix.shape and r == 48000
    total += x
print("Stems", len(layers), "sum error", abs(mix - total).max())
assert abs(mix - total).max() < 0.000003
assert not mix[1784 * 1600 : 1820 * 1600].any()
for f in sorted((take / "Whistles").glob("*.wav")):
    x, r = sf.read(f)
    peaks = []
    for a, b in [(1, 7), (13, 17), (23, 36)]:
        x1 = x[a * 1600 : b * 1600].mean(axis=1)
        y = np.abs(np.fft.rfft(np.hanning(len(x1)) * x1, n=48000))
        peaks.append(int(y.argmax()))
    assert max(abs(np.array(peaks) - [1175, 988, 1245])) < 27
    print(f.stem, peaks)
shots = {}
for name, start, stop, width in [
    ("Opening", 0, 165, 540),
    ("Answer", 390, 840, 540),
    ("Attack", 1680, 2190, 540),
    ("Story", 0, 2190, 288),
]:
    path = take / (name + ".mp4")
    vid = st.ff.read_frames(str(path))
    m = next(vid)
    n = stop - start
    assert (
        m["fps"] == 30
        and m["source_size"] == (width, width * 16 // 9)
        and abs(m["duration"] - n / 30) < 0.01
        and m["audio_codec"] == "aac"
    )
    black = []
    for i, b in enumerate(vid):
        if np.frombuffer(b, np.uint8).max() < 7:
            black.append(i + start)
        f = i + start
        if name == "Story" and f in [
            0,
            41,
            42,
            94,
            95,
            164,
            165,
            299,
            300,
            389,
            390,
            423,
            424,
            510,
            511,
            609,
            610,
            716,
            750,
            751,
            839,
            840,
            956,
            957,
            993,
            994,
            1079,
            1080,
            1133,
            1134,
            1186,
            1187,
            1242,
            1289,
            1290,
            1322,
            1469,
            1470,
            1591,
            1679,
            1680,
            1821,
            1874,
            1887,
            1904,
            1905,
            1919,
            1920,
            1984,
            1985,
            2180,
            2181,
        ]:
            shots[f] = Image.frombytes("RGB", m["source_size"], b)
    assert i + 1 == n
    assert black == (
        [*range(1905, 1920), *range(2181, 2190)] if stop == 2190 else []
    ), black
    audio = np.frombuffer(
        st.media("-i", path, "-map", "0:a", "-f", "f32le", "-"), "<f4"
    ).reshape(-1, 2)
    ref = mix[start * 1600 : stop * 1600]
    lag = [
        int(signal.correlate(a, b, method="fft").argmax() - len(b) + 1)
        for a, b in zip(audio.T, ref.T)
    ]
    print(name, n, m["duration"], len(audio), lag, round(float(abs(audio).max()), 3))
    assert (
        lag == [0, 0]
        and len(ref) <= len(audio) < len(ref) + 1024
        and abs(audio).max() < 0.98
    )
sheet(shots, 8, 126, "cuts.jpg")
if "pack" in sys.argv:
    files = [
        (take / f, f)
        for f in [
            "Opening.mp4",
            "Answer.mp4",
            "Attack.mp4",
            "Story.mp4",
            "Story.srt",
            "Boards.jpg",
            "Stereo.m4a",
            "Phone.m4a",
            "Clean.m4a",
        ]
    ]
    files += [
        (root / f, f)
        for f in [
            "PROGRESS.md",
            "SCREENPLAY.md",
            "STORYBOARD.md",
            "timeline.json",
            "RESEARCH.md",
            "SOUND.md",
            "CAST.md",
            "RUNTIME.md",
            "CUES.md",
            "SOURCES.md",
            "dependencies.json",
            "licenses.json",
            "INDEX.html",
        ]
    ]
    files += [
        (f, f.parent.name + "/" + f.name)
        for folder in [out / "Casting", take / "Whistles"]
        for f in sorted(folder.glob("*.wav"))
    ]
    import re

    links = re.findall(
        r'(?:href|src)="([^"]+)"', (root / "INDEX.html").read_text("utf-8-sig")
    )
    assert len(files) == len(set(k for f, k in files)) == 33
    assert set(links) <= {k for f, k in files}
    dest = Path("REVIEW-PHASE5.0.zip")
    with zipfile.ZipFile(dest, "x", zipfile.ZIP_DEFLATED, compresslevel=3) as archive:
        for path, name in files:
            archive.write(path, name)
    with zipfile.ZipFile(dest) as archive:
        assert archive.testzip() is None and len(files) == len(archive.namelist())
        for path, name in files:
            assert path.read_bytes() == archive.read(name)
        print(len(files), dest.stat().st_size)
