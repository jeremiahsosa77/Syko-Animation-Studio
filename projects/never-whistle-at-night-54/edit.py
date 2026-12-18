from pathlib import Path
import json, sys, time, shutil

sys.path.insert(0, "tools")
import studio as st
from studio import np, sf
from PIL import Image, ImageDraw

p = Path("projects/never-whistle-at-night-54")
prev = p.parent / "never-whistle-at-night-51"
dest = p / "exports"
work = p / ".cache"
proj = st.Project(p)


class Pick(list):
    def __init__(self, ids):
        super().__init__(sorted(set(ids)))
        self.start, self.stop = self[0], self[-1] + 1


def sheet(frames, n=4, w=196, name="draft.jpg"):
    h = w * 16 // 9
    out = Image.new("RGB", (n * w, (h + 20) * ((len(frames) + n - 1) // n)), "#0b131a")
    for j, (key, path) in enumerate(frames.items()):
        im = Image.open(path) if isinstance(path, Path) else path
        x = j % n * w
        y = j // n * (h + 20)
        out.paste(im.resize((w, h)), (x, y))
        ImageDraw.Draw(out).text((x + 7, y + h + 2), str(key), fill="#eac796")
    out.save(dest / name, quality=92)


def render(keys, w):
    ids = Pick(keys)
    t = time.time()
    frames = st.render(proj, ids, (w, w * 16 // 9), False)
    print(len(ids), w, round(time.time() - t, 2), flush=True)
    return dict(zip(ids, frames))


if __name__ == "__main__" and sys.argv[1] == "test":
    sheet(render(map(int, sys.argv[3:]), int(sys.argv[2])), 4, 224)


def clip(name, frames, audio, width):
    import subprocess

    tmp = work / (name + ".video.mp4")
    proc = subprocess.Popen(
        [
            st.ff.get_ffmpeg_exe(),
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{width}x{width * 16 // 9}",
            "-r",
            "30",
            "-i",
            "-",
            "-an",
            "-vcodec",
            "libx264",
            "-crf",
            "18",
            "-threads",
            "6",
            "-pix_fmt",
            "yuv420p",
            tmp,
        ],
        stdin=subprocess.PIPE,
    )
    count = 0
    for f in frames:
        im = Image.open(f) if isinstance(f, Path) else f
        proc.stdin.write(
            im.convert("RGB")
            .resize((width, width * 16 // 9), Image.Resampling.LANCZOS)
            .tobytes()
        )
        count += 1
    proc.stdin.close()
    assert proc.wait() == 0 and count * 1600 == len(audio)
    sf.write(work / (name + ".wav"), audio, 48000, subtype="PCM_24")
    st.media(
        "-i",
        tmp,
        "-i",
        work / (name + ".wav"),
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
        dest / (name + ".mp4"),
    )


def save(name, a, b, w, step=1):
    folder = work / name
    folder.mkdir(exist_ok=True)
    fs = render(range(a, b, step), w)
    for i, f in fs.items():
        shutil.copyfile(f, folder / f"{i}.png")


def paths(name, a, b, step=1):
    return [work / name / f"{a + (f - a) // step * step}.png" for f in range(a, b)]


if __name__ == "__main__" and sys.argv[1] == "save":
    save(sys.argv[2], *map(int, sys.argv[3:]))

prior=p.parent/"never-whistle-at-night-53"
