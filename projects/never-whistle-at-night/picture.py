from common import st, root, out, work, Image, ImageDraw, ImageFont, np, old, sys

p = st.Project(root)


class Pick(list):
    def __init__(self, keys):
        super().__init__(sorted(set(keys)))
        self.start, self.stop = self[0], self[-1] + 1


def render(keys, w):
    keys = Pick(keys)
    return dict(zip(keys, st.render(p, keys, (w, w * 16 // 9), False)))


def sheet(paths, n=5, width=216, name="draft.jpg"):
    h = width * 16 // 9
    b = Image.new("RGB", (width * n, (h + 21) * ((len(paths) + n - 1) // n)), "#0a131d")
    for j, (f, path) in enumerate(paths.items()):
        x = j % n * width
        y = j // n * (h + 21)
        im = Image.open(path) if hasattr(path, "read_bytes") else path
        b.paste(im.resize((width, h)), (x, y))
        ImageDraw.Draw(b).text((x + 5, y + h + 3), str(f), fill="#dabc87")
    b.save(out / name, quality=92)


if __name__ == "__main__" and sys.argv[1] == "draft":
    sheet(render(map(int, sys.argv[2:]), 288))


def poses(a, b):
    step = 1 if a in (0, 390, 630, 1680, 1920) else 5
    return sorted(
        set(range(a, b, step))
        | {a, b - 1}
        | {f for f in [994, 1134, 1163, 1187, 1200, 1261] if a <= f < b}
    )


def gather(build):
    picture = {}
    for j in [0, 2, 3, 8, 9, 1, 4, 5]:
        s = p.scenes[j]
        a, b = s["start"], s["end"]
        w = 540 if j in [0, 2, 3, 8, 9] else 288
        ks = poses(a, b)
        print("S", j + 1, len(ks), w, flush=True)
        paths = (
            render(ks, w)
            if build
            else {i: path for i, _, path in p.cache((w, w * 16 // 9)) if i in ks}
        )
        for f in range(a, b):
            if f in paths:
                path = paths[f]
            picture[f] = path
    return picture


if __name__ == "__main__" and sys.argv[1] == "render":
    gather(True)


# Reuse the approved camera and photographs from the silent 4.6 edit.
def assemble():
    global out
    out = out / "screening"
    import subprocess

    paths = gather(False)
    assert all(st.valid(f, Image.open(f).size) for f in set(paths.values()))
    frames = st.ff.read_frames(str(old / "Silent.mp4"))
    next(frames)
    clip = {}
    for i, b in enumerate(frames):
        if i >= 300:
            break
        clip[i] = Image.frombytes("RGB", (540, 960), b).resize(
            (288, 512), Image.Resampling.LANCZOS
        )
    frames.close()

    def source(f, w):
        if 1290 <= f < 1680:
            idx = min(
                299,
                round(
                    (f - 1290) * 109 / 180 if f < 1470 else 109 + (f - 1470) * 191 / 210
                ),
            )
            return clip[idx]
        with Image.open(paths[f]) as raw:
            im = raw.convert("RGB")
        return (
            im
            if im.width == w
            else im.resize((w, w * 16 // 9), Image.Resampling.LANCZOS)
        )

    def encode(name, a, b, w):
        path = work / (name + ".mp4")
        if not path.exists():
            proc = subprocess.Popen(
                [
                    st.ff.get_ffmpeg_exe(),
                    "-n",
                    "-loglevel",
                    "error",
                    "-f",
                    "rawvideo",
                    "-pixel_format",
                    "rgb24",
                    "-video_size",
                    f"{w}x{w * 16 // 9}",
                    "-framerate",
                    "30",
                    "-i",
                    "-",
                    "-an",
                    "-c:v",
                    "libx264",
                    "-threads",
                    "5",
                    "-crf",
                    "17",
                    "-pix_fmt",
                    "yuv420p",
                    path,
                ],
                stdin=subprocess.PIPE,
            )
            for i in range(a, b):
                proc.stdin.write(source(i, w).tobytes())
            proc.stdin.close()
            assert proc.wait() == 0
        if not (out / path.name).exists():
            st.media(
                "-i",
                path,
                "-i",
                out / "Stereo.wav",
                "-filter_complex",
                f"[1:a]atrim=start_sample={a * 1600}:end_sample={b * 1600},asetpts=PTS-STARTPTS[fx]",
                "-map",
                "0:v",
                "-map",
                "[fx]",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "224k",
                "-movflags",
                "+faststart",
                out / path.name,
            )
        print(name, b - a, flush=True)

    for item in [
        ("Opening", 0, 165, 540),
        ("Answer", 390, 840, 540),
        ("Attack", 1680, 2190, 540),
        ("Story", 0, 2190, 288),
    ]:
        encode(*item)
    samples = [
        12,
        117,
        213,
        362,
        416,
        452,
        578,
        666,
        737,
        812,
        873,
        980,
        1026,
        1101,
        1163,
        1255,
        1304,
        1360,
        1512,
        1585,
        1642,
        1719,
        1782,
        1855,
        1880,
        1894,
        1942,
        2024,
        2142,
        2186,
    ]
    sheet({i: source(i, 288) for i in samples}, 5, 225, "Boards.jpg")


if __name__ == "__main__" and sys.argv[1] == "assemble":
    assemble()
