"""Build matched sound masters. Burn words only into the captioned picture."""

from sound import ffmpeg, subprocess
from pathlib import Path
from captions import build

folder = Path("renders/full07")
clean = folder / "Lunar-Madness-v07-clean.mp4"
final = folder / "Lunar-Madness-v07.mp4"


def export(target, inputs, settings):
    result = subprocess.run(
        [
            ffmpeg,
            "-hide_banner",
            "-nostats",
            "-y",
            *inputs,
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            *settings,
            "-movflags",
            "+faststart",
            "-metadata",
            "title=Lunar Madness | Fictional AI parody",
            target,
        ],
        capture_output=True,
        text=True,
    )
    if result.returncode:
        raise RuntimeError(result.stderr)
    print(target, flush=True)
    for line in result.stderr.splitlines():
        if "fontselect" in line or "Warning" in line:
            print(line)


if __name__ == "__main__":
    build()
    export(
        clean,
        ["-i", folder / "film.mp4", "-i", "audio/mix.wav"],
        ["-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000"],
    )
    # Source PNGs on the workstation, clean H.264 for portable recaptioning.
    source = ["-i", clean]
    if all((folder / f"{f:04}.png").is_file() for f in range(900)):
        source = ["-framerate", "30", "-i", folder / "%04d.png"]
    export(
        final,
        [*source, "-i", clean],
        [
            "-vf",
            "ass=audio/captions.ass:fontsdir=assets/barlow",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "14",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "copy",
            "-t",
            "30",
        ],
    )
    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-i",
            final,
            "-an",
            "-vf",
            "trim=start_frame=280:end_frame=321,setpts=PTS-STARTPTS",
            "-c:v",
            "libx264",
            "-crf",
            "14",
            folder / "cockpit.mp4",
        ],
        check=True,
    )
