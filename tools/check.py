"""Decode all deliverables, validate A/V alignment, build time-coded review sheets."""

from pathlib import Path
import json
import subprocess
from sound import sf, ff, ffmpeg, R, np, signal, loudness
from sequence import reviews, cuts
from deliver import folder, clean, final
from PIL import Image, ImageDraw


def read(p, *args):
    return subprocess.check_output([ffmpeg, "-v", "error", "-i", str(p), *args, "-"])


def stream(p):
    return read(p, "-map", "0:v", "-c:v", "copy", "-f", "hash", "-hash", "sha256")


def decoded(p, n):
    frames, seconds = ff.count_frames_and_secs(str(p))
    assert frames == n and seconds == n / 30, (p, frames, seconds)
    info = subprocess.run(
        [ffmpeg, "-hide_banner", "-i", str(p)], capture_output=True
    ).stderr
    assert b"1080x1920" in info and b"30 fps" in info and b"Subtitle:" not in info
    assert (b"Audio:" in info) == (p.name != "film.mp4")
    print(p, frames, seconds, flush=True)


def check_audio(p, name, n):
    a = np.frombuffer(read(p, "-map", "0:a", "-f", "f32le"), dtype="<f4").reshape(-1, 2)
    wave, r = sf.read("audio/" + name + ".wav")
    assert r == R and len(wave) == n * 1600 and len(wave) <= len(a) < len(wave) + 1024
    a = a[: len(wave)]
    lag = signal.correlation_lags(len(a), len(wave))[
        signal.correlate(a[:, 0], wave[:, 0], method="fft").argmax()
    ]
    assert abs(lag) < 2 and np.max(abs(a)) < 0.999 and np.isfinite(a).all()
    print("AAC peak dBFS", round(20 * np.log10(np.max(abs(a))), 2), "sample lag", lag)
    loudness(a)
    return a


def board(film, frames, cols, name):
    h, w = film.shape[1:3]
    b = Image.new(
        "RGB", (w * cols, (h + 21) * ((len(frames) + cols - 1) // cols)), "#141522"
    )
    d = ImageDraw.Draw(b)
    for j, i in enumerate(frames):
        x, y = j % cols * w, j // cols * (h + 21)
        b.paste(Image.fromarray(film[i]), (x, y))
        d.text((x + 7, y + h + 3), f"{i:03}    {i / 30:.2f} s")
    b.save(folder / (name + ".jpg"), quality=95)


def verify():
    pic = folder / "film.mp4"
    for p in (pic, clean, final):
        decoded(p, 900)
    assert stream(pic) == stream(clean)
    audio_hash = ["-map", "0:a", "-c:a", "copy", "-f", "hash", "-hash", "sha256"]
    assert read(clean, *audio_hash) == read(final, *audio_hash)
    check_audio(final, "mix", 900)
    stems = {
        k: sf.read(f"audio/stems/{k}.wav")[0]
        for k in ["dialogue", "music", "ambience", "effects"]
    }
    assert np.max(abs(sum(stems.values()) - sf.read("audio/mix.wav")[0])) < 1e-6
    cues = json.loads(Path("audio/transcript.json").read_text())["cues"]
    assert not stems["music"][round(cues[-1]["end"] * R) :].any()
    assert not stems["dialogue"][15 * R : 20 * R].any()
    print("Matching AAC, summable stems, mechanical break and music stop verified")

    def decode(p):
        return np.frombuffer(
            read(p, "-vf", "scale=180:320", "-pix_fmt", "rgb24", "-f", "rawvideo"),
            np.uint8,
        ).reshape(900, 320, 180, 3)

    film = decode(final)
    assert np.min(film.mean((1, 2, 3))) > 4
    events = json.loads(Path("audio/captions.json").read_text())["events"]
    mask = np.zeros(900, bool)
    for e in events:
        mask[e["start"] : e["end"]] = True
    mask[280:321] = True  # AI parody disclosure
    # Compare both H.264 decodes, even for single-letter words.
    base = decode(clean)
    counts = np.array(
        [(abs(a.astype(int) - b).max(axis=2) > 60).sum() for a, b in zip(film, base)]
    )
    assert np.array_equal(counts > 10, mask), np.where((counts > 10) != mask)
    print(
        "Caption timing checked on all frames",
        len(events),
        "words",
        mask.sum(),
        "frames with text",
    )
    board(film, sorted(set(reviews + [899, 845, 853, 885])), 9, "contact")
    board(film, [min(e["end"] - 1, e["start"] + 2) for e in events], 6, "words")
    board(film, list(range(0, 900, 15)), 10, "encoded")
    print(len(reviews), "review frames", len(cuts) - 1, "shots")


if __name__ == "__main__":
    verify()
