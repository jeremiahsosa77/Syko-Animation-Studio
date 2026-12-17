"""Local, project-scoped front end. Run from the repository root."""

import argparse
import base64
import hashlib
import io
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(".production").resolve()))
import imageio_ffmpeg as ff
import numpy as np
from PIL import Image, ImageDraw
import soundfile as sf

STEMS = ("dialogue", "effects", "ambience", "music")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def identifier(value):
    require(re.fullmatch(r"[A-Za-z0-9_-]+", value), f"Invalid ID {value}")
    return value


def media(*args, cwd=None):
    return subprocess.check_output(
        [ff.get_ffmpeg_exe(), "-v", "error", "-xerror", "-nostdin", "-n", *args],
        cwd=cwd,
    )


def intervals(items, frames, contiguous=False):
    last = 0
    for item in items:
        a, b = item["start"], item["end"]
        require(
            type(a) is int
            and type(b) is int
            and last <= a < b <= frames
            and (not contiguous or a == last),
            f"Bad interval {item}",
        )
        last = b
    require(not contiguous or last == frames, "Incomplete scene coverage")


class Project:
    def __init__(self, root, *, audition_only=False):
        self.root = root
        self.config = c = read(root / "project.json")
        self.fps = c.get("fps", 30)
        self.frames = c["frames"]
        self.size = (c.get("width", 1080), c.get("height", 1920))
        w, h = self.size
        require(
            all(type(i) is int and i > 0 for i in (*self.size, self.frames, self.fps))
            and w * 16 == h * 9
            and not (w % 2 or h % 2)
            and self.fps <= 60,
            "Expected even vertical 9:16, integer fps through 60, positive integer frames",
        )
        self.samples = round(48000 * self.frames / self.fps)
        self.scenes = read(root / "timeline.json")
        self.events = read(root / "captions/events.json")
        self.licenses = read(root / "licenses.json")
        require(c["stage"] in ("scaffold", "preview", "approved"), "Unknown stage")
        if audition_only:
            return
        intervals(
            self.scenes, self.frames, c["stage"] != "scaffold" or bool(self.scenes)
        )
        intervals(self.events, self.frames)
        for event in self.events:
            text = event["text"]
            require(
                text.strip() and not any(k in text for k in "{}<>\r\n\\"),
                "Use plain single-line captions",
            )
        require(
            len({identifier(s["id"]) for s in self.scenes}) == len(self.scenes),
            "Duplicate scene",
        )
        for s in self.scenes:
            if s.get("planned"):
                require(c["stage"] == "preview", "Planned scenes require preview stage")
            else:
                self.file("scenes/" + s["id"] + ".js")
            for name in s.get("assets", []):
                require(name.startswith("assets/"), name)
                self.check_license(name)
        for folder in ["assets", "audio"]:
            for path in (root / folder).rglob("*"):
                relative = path.relative_to(root)
                if (
                    path.is_file()
                    and path.name != ".gitkeep"
                    and relative.parts[:2] != ("audio", "auditions")
                    and relative.as_posix() != "audio/cast.json"
                ):
                    self.check_license(relative.as_posix())
        for name in self.licenses:
            self.check_license(name)

    def file(self, name):
        path = self.root / name
        require(
            path.resolve().is_relative_to(self.root.resolve()) and path.is_file(),
            f"Missing or external file {name}",
        )
        return path

    def check_license(self, name):
        self.file(name)
        record = self.licenses.get(name, {})
        require(
            all(record.get(k, "").strip() for k in ("source", "license", "credit")),
            f"Missing rights record for {name}",
        )
        if self.config["stage"] == "approved":
            require(
                record.get("approved") is True
                and record.get("sha256") == digest(self.root / name),
                f"Unapproved or changed {name}",
            )

    def cache(self, size):
        # Rebuild shared dependencies conservatively. Only the active scene module varies.
        shared = [
            Path(__file__),
            Path("tools/stage.html"),
            Path("package-lock.json"),
            *sorted((self.root / "shared").rglob("*.js")),
        ]
        common = [self.config, size, [(p.name, digest(p)) for p in shared]]
        for scene in self.scenes:
            if scene.get("planned"):
                continue
            paths = ["scenes/" + scene["id"] + ".js", *scene.get("assets", [])]
            signature = json.dumps(
                [common, scene, [(n, digest(self.file(n))) for n in paths]],
                sort_keys=True,
            )
            folder = (
                self.root / ".cache" / hashlib.sha256(signature.encode()).hexdigest()
            )
            for frame in range(scene["start"], scene["end"]):
                yield frame, scene, folder / f"{frame:04}.png"


def valid(path, size):
    stamp = path.with_suffix(".sha256")
    if not (path.is_file() and stamp.is_file() and digest(path) == stamp.read_text()):
        return False
    with Image.open(path) as im:
        im.verify()
        return im.size == size and im.format == "PNG"


def render(p, frames, size, refresh):
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
    from threading import Thread
    from playwright.sync_api import sync_playwright

    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    selected = [entry for entry in p.cache(size) if entry[0] in frames]
    require(len(selected) == len(frames), "Selection includes an unbuilt scene")
    errors = []
    with (
        ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server,
        sync_playwright() as pw,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu"])
            page = browser.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on(
                "response", lambda r: errors.append(r.url) if r.status >= 400 else None
            )
            page.on("requestfailed", lambda req: errors.append(req.url))
            page.on(
                "console",
                lambda msg: errors.append(msg.text) if msg.type == "error" else None,
            )
            page.goto(f"http://127.0.0.1:{server.server_port}/tools/stage.html")
            current = None

            def capture(scene, i):
                nonlocal current
                if current != scene:
                    page.evaluate(
                        "opts=>window.loadScene(opts)",
                        dict(
                            base="/" + p.root.as_posix() + "/",
                            scene=scene,
                            size=size,
                            fps=p.fps,
                            look=p.config.get("look", {}),
                        ),
                    )
                    current = scene
                data = base64.b64decode(
                    page.evaluate("i=>window.film.renderFrame(i)", i)
                )
                require(not errors, errors)
                return data

            pending = []
            for i, scene, path in selected:
                if not refresh and valid(path, size):
                    continue
                data = capture(scene, i)
                with Image.open(io.BytesIO(data)) as image:
                    require(image.size == size, "Canvas size mismatch")
                    image.load()
                path.parent.mkdir(exist_ok=True, parents=True)
                stamp = path.with_suffix(".sha256")
                stamp.write_text("pending")
                path.write_bytes(data)
                pending.append((stamp, hashlib.sha256(data).hexdigest()))
            for i, scene, path in reversed(selected):
                if i in (
                    frames.start,
                    frames.stop - 1,
                    scene["start"],
                    scene["end"] - 1,
                ):
                    stamp = path.with_suffix(".sha256")
                    if stamp.read_text() != "pending":
                        pending.append((stamp, stamp.read_text()))
                        stamp.write_text("pending")
                    repeat = capture(scene, i)
                    require(repeat == path.read_bytes(), f"Repeat mismatch at {i}")
            browser.close()
            require(not errors, errors)
            for stamp, value in pending:
                stamp.write_text(value)
        finally:
            server.shutdown()
    return [entry[2] for entry in selected]


def encode(paths, fps, target):
    with subprocess.Popen(
        [
            ff.get_ffmpeg_exe(),
            "-v",
            "error",
            "-n",
            "-f",
            "image2pipe",
            "-framerate",
            str(fps),
            "-c:v",
            "png",
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-crf",
            "14",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            target,
        ],
        stdin=subprocess.PIPE,
    ) as proc:
        for path in paths:
            proc.stdin.write(path.read_bytes())
        proc.stdin.close()
        require(proc.wait() == 0, "Picture encode failed")


def sheet(paths, start, out):
    step = max(1, len(paths) // 12)
    indices = sorted(set(range(0, len(paths), step)) | {len(paths) - 1})
    board = Image.new("RGB", (720, 340 * ((len(indices) + 3) // 4)))
    for n, i in enumerate(indices):
        x, y = n % 4 * 180, n // 4 * 340
        with Image.open(paths[i]) as im:
            board.paste(im.resize((180, 320)), (x, y))
        ImageDraw.Draw(board).text((x, y + 320), str(start + i))
    board.save(out)


def audition(p, out):
    import voices

    cast = read(p.root / "audio/cast.json")
    require(cast["lines"], "No auditions configured")
    engine = voices.session()
    require(
        len({identifier(line["id"]) for line in cast["lines"]}) == len(cast["lines"]),
        "Duplicate audition ID",
    )
    for line in cast["lines"]:
        name = identifier(line["id"])
        wave, edges = voices.generate(engine, line, False, cast["voices"])
        sf.write(out / (name + ".wav"), wave, 48000, "PCM_24")
        (out / (name + ".json")).write_text(json.dumps(edges, indent=2))


def mix(p):
    total = np.zeros((p.samples, 2))
    for stem in STEMS:
        wave, rate = sf.read(p.file(f"audio/stems/{stem}.wav"))
        require(
            rate == 48000 and wave.shape == total.shape and np.max(abs(wave)) < 1,
            f"Check {stem} length, channels, rate or peak",
        )
        total += wave
    require(np.max(abs(total)) < 0.999, "Mix clips")
    return total


def subtitles(p, out):
    def time(frame):
        ms = round(frame * 1000 / p.fps)
        return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

    out.write_text(
        "".join(
            f"{i}\n{time(e['start'])} --> {time(e['end'])}\n{e['text']}\n\n"
            for i, e in enumerate(p.events, 1)
        ),
        encoding="utf8",
    )


def deliver(p, out):
    wave = mix(p)
    paths = []
    for i, _, path in p.cache(p.size):
        require(valid(path, p.size), f"Missing or incompatible master frame {i}")
        paths.append(path)
    picture = out / "picture.mp4"
    key = hashlib.sha256(
        "".join(path.with_suffix(".sha256").read_text() for path in paths).encode()
        + str(p.fps).encode()
    ).hexdigest()
    cached = p.root / ".cache" / (key + ".mp4")
    stamp = cached.with_suffix(".sha256")
    if cached.exists() and stamp.exists() and digest(cached) == stamp.read_text():
        shutil.copyfile(cached, picture)
    else:
        encode(paths, p.fps, picture)
        shutil.copyfile(picture, cached)
        stamp.write_text(digest(cached))
    sf.write(out / "mix.wav", wave, 48000, "PCM_24")
    media(
        "-i",
        "picture.mp4",
        "-i",
        "mix.wav",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "clean.mp4",
        cwd=out,
    )
    subtitles(p, out / "captions.srt")
    if p.events:
        media(
            "-i",
            "clean.mp4",
            "-vf",
            # Evaluate millisecond cues at frame centers, then restore the exact PTS.
            f"setpts=PTS+0.5/({p.fps}*TB),subtitles=captions.srt:force_style='FontSize=15,Outline=2,MarginV=36',setpts=N/({p.fps}*TB)",
            "-c:v",
            "libx264",
            "-crf",
            "14",
            "-c:a",
            "copy",
            "captioned.mp4",
            cwd=out,
        )
    verify(p, out)


def inspect_video(p, path, wave):
    from scipy import signal

    reader = ff.read_frames(
        str(path), output_params=["-vf", "scale=180:320", "-fps_mode", "passthrough"]
    )
    meta = next(reader)
    require(meta["source_size"] == p.size and meta["fps"] == p.fps, meta)
    frames = np.array(
        [np.frombuffer(frame, np.uint8).reshape(320, 180, 3) for frame in reader]
    )
    require(len(frames) == p.frames, f"Frame count {len(frames)}")
    for edge in [frames[:, :2], frames[:, -2:], frames[:, :, :2], frames[:, :, -2:]]:
        require(
            np.mean(edge.max(axis=(1, 2, 3)) < 12) < 0.95,
            "Possible persistent black border",
        )
    raw = media(
        "-i", path, "-map", "0:a:0", "-ar", "48000", "-ac", "2", "-f", "f32le", "-"
    )
    data = np.frombuffer(raw, "<f4").reshape(-1, 2)
    require(
        len(wave) <= len(data) < len(wave) + 1024 and np.max(abs(data)) < 0.999,
        "AAC duration or peak",
    )
    for a, b in zip(data[: len(wave)].T, wave.T):
        if np.any(b):
            lag = signal.correlate(a, b, method="fft").argmax() - len(b) + 1
            require(
                abs(lag) < 2 and np.corrcoef(a, b)[0, 1] > 0.95,
                f"Audio mismatch or sample lag {lag}",
            )
        else:
            require(np.max(abs(a)) < 0.001, "Unexpected audio")
    return frames, hashlib.sha256(raw).digest()


def verify(p, out):
    wave = mix(p)
    base, sound = inspect_video(p, out / "clean.mp4", wave)
    if p.events:
        captioned, other = inspect_video(p, out / "captioned.mp4", wave)
        require(sound == other, "Different audio")
        mask = np.zeros(p.frames, bool)
        for e in p.events:
            mask[e["start"] : e["end"]] = True
        for i, (a, b) in enumerate(zip(base, captioned)):
            changed = abs(a.astype(int) - b).max(axis=2) > 60
            require((changed.sum() > 10) == mask[i], f"Caption visibility at {i}")
            require(
                not changed[:, :4].any() and not changed[:, -4:].any(),
                f"Caption edge at {i}",
            )


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("project")
    cli.add_argument(
        "action",
        choices=["validate", "preview", "master", "deliver", "verify", "audition"],
    )
    cli.add_argument("--take")
    group = cli.add_mutually_exclusive_group()
    group.add_argument("--scene")
    group.add_argument("--hook", action="store_true")
    group.add_argument("--range", nargs=2, type=int, metavar=("START", "END"))
    group.add_argument("--all", action="store_true")
    cli.add_argument("--refresh", action="store_true")
    args = cli.parse_args()
    p = Project(
        Path("projects") / identifier(args.project),
        audition_only=args.action == "audition",
    )
    action = args.action
    print(
        p.config["title"], p.config["stage"], p.size, p.fps, "fps", p.frames, "frames"
    )
    if action not in ("preview", "master"):
        require(
            not (args.scene or args.hook or args.range or args.all or args.refresh),
            "Frame selection only applies to preview and master",
        )
    if action == "validate":
        return
    require(p.config["stage"] != "scaffold", "Scaffold only")
    if action in ("master", "deliver"):
        require(p.config["stage"] == "approved", "Requires creator approval")
    if action != "master":
        require(args.take, "Specify --take ID")
        out = (
            p.root
            / ("audio/auditions" if action == "audition" else "exports")
            / identifier(args.take)
        )
    if action in ("preview", "master"):
        if args.scene:
            found = [s for s in p.scenes if s["id"] == args.scene]
            require(found, "Unknown scene")
            frames = range(found[0]["start"], found[0]["end"])
        elif args.range:
            frames = range(*args.range)
        elif args.all:
            frames = range(p.frames)
        else:
            require(
                action == "preview" or args.hook,
                "Select --hook, --scene, --range or --all",
            )
            frames = range(min(2 * p.fps, p.frames))
        require(0 <= frames.start < frames.stop <= p.frames, "Invalid frame range")
        if action == "preview":
            out.mkdir(parents=True)
        paths = render(
            p, frames, p.size if action == "master" else (360, 640), args.refresh
        )
        if action == "preview":
            sheet(paths, frames.start, out / "contact.jpg")
            encode(paths, p.fps, out / "preview.mp4")
    elif action == "verify":
        verify(p, out)
    else:
        out.mkdir(parents=True)
        (audition if action == "audition" else deliver)(p, out)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError) as exc:
        sys.exit(str(exc))
