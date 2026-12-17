"""Review encoded streams and protected files. Use pack once, after adding screening notes."""

from edit import *
import re, subprocess, zipfile
from scipy.signal import correlate

spec = {
    "Story": (2700, 324),
    "Clean": (2700, 324),
    "HookA": (210, 360),
    "HookB": (150, 360),
    "HookC": (165, 360),
    "Balcony": (330, 540),
    "Knock": (720, 540),
}


def safe():
    before = st.read(work / "safe.json")
    for f, k in before.items():
        assert st.digest(Path(f)) == k, f
    print("Prior files unchanged", len(before))
    for file, digest in st.read(p / "credits.json")["sha256"].items():
        assert st.digest(Path(file)) == digest, file
    for f, v in st.read(p / "licenses.json").items():
        assert st.digest(p / f) == v["sha256"]


def streams():
    reports = {}
    layers = sorted((dest / "Stems").glob("*.wav"))
    assert len(layers) == 24
    mix = sf.read(dest / "Review.wav")[0]
    total = np.zeros_like(mix)
    for f in layers:
        x, r = sf.read(f)
        assert x.shape == mix.shape == (4320000, 2) and r == 48000
        total += x
    err = np.max(abs(mix - total))
    print("Stem error", err, flush=True)
    assert err < 0.00001 and not mix[1920 * 1600 : 1953 * 1600].any()
    assert (
        np.max(
            abs(
                mix
                - sf.read(dest / "Clean.wav")[0]
                - sf.read(dest / "Stems/Score.wav")[0]
            )
        )
        < 0.000001
    )
    samples = {}
    for name, (count, w) in spec.items():
        path = dest / (name + ".mp4")
        reader = st.ff.read_frames(str(path))
        meta = next(reader)
        assert (
            meta["source_size"] == (w, w * 16 // 9)
            and meta["fps"] == 30
            and abs(meta["duration"] - count / 30) < 0.004
            and meta["audio_codec"] == "aac"
        )
        black = []
        for i, data in enumerate(reader):
            if np.max(np.frombuffer(data, np.uint8)) < 8:
                black.append(i)
            if name == "Story" and any(
                i in (s["start"], s["end"] - 1) for s in proj.scenes
            ):
                samples[i] = Image.frombytes("RGB", meta["source_size"], data)
        assert i + 1 == count
        audio = np.frombuffer(
            st.media("-i", path, "-map", "0:a", "-f", "f32le", "-"), "<f4"
        ).reshape(-1, 2)
        ref = sf.read((dest if name == "Clean" else work) / (name + ".wav"))[0]
        assert len(ref) == count * 1600 <= len(audio) < len(ref) + 1024
        lag = [
            int(correlate(a, b, method="fft").argmax() - len(b) + 1)
            for a, b in zip(audio.T, ref.T)
        ]
        assert lag == [0, 0] and abs(audio).max() < 1
        reports[name] = dict(
            count=count,
            w=w,
            seconds=meta["duration"],
            black=black,
            lag=lag,
            peak=round(float(abs(audio).max()), 4),
        )
        print(name, reports[name], flush=True)
        if name in ["Clean", "Story"]:
            log = subprocess.run(
                [
                    st.ff.get_ffmpeg_exe(),
                    "-hide_banner",
                    "-i",
                    str(path),
                    "-af",
                    "ebur128=peak=true",
                    "-f",
                    "null",
                    "-",
                ],
                capture_output=True,
            ).stderr.decode(errors="replace")
            print(log[-464:], flush=True)
    sheet(samples, 7, 128, "Cuts.jpg")
    (work / "qa.json").write_text(json.dumps(reports, indent=2))


def pack():
    zipname = Path("REVIEW-PHASE5.1.zip")
    files = [dest / (k + ".mp4") for k in spec] + [
        dest / k
        for k in [
            "Story.srt",
            "Boards.jpg",
            "Environments.jpg",
            "CB.wav",
            "DD.wav",
            "Listening.m4a",
            "Window.jpg",
        ]
    ]
    files += [
        p / k
        for k in [
            "INDEX.html",
            "SCREENPLAY.md",
            "STORYBOARD.md",
            "timeline.json",
            "PROGRESS.md",
            "REFERENCES.md",
            "SOUND.md",
            "licenses.json",
            "credits.json",
        ]
    ]
    names = [f.name for f in files]
    for link in re.findall(
        '(?:href|src|poster|data-audio)="([^"]+)"',
        (p / "INDEX.html").read_text("utf-8-sig"),
    ):
        assert link in names, link
    with zipfile.ZipFile(zipname, "x", zipfile.ZIP_DEFLATED, compresslevel=2) as z:
        for f in files:
            z.write(f, f.name)
    with zipfile.ZipFile(zipname) as z:
        assert z.testzip() is None
        for f in files:
            assert f.read_bytes() == z.read(f.name)
        print("Archive", len(files), zipname.stat().st_size)


if __name__ == "__main__":
    safe()
    if "pack" in sys.argv:
        pack()
    else:
        streams()
