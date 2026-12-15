"""Mux one full episode and short hook samples, keeping H.264 packets intact."""

from sound import ffmpeg, root, subprocess
from sequence import hooks
from pathlib import Path

if __name__ == "__main__":
    for id in ["full05", *hooks]:
        folder = Path("renders") / id
        name = "Lunar-Madness-v05" if id == "full05" else id
        wav = root / (("mix" if id == "full05" else id) + ".wav")
        target = folder / (name + ".mp4")
        subprocess.run(
            [
                ffmpeg,
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(folder / "film.mp4"),
                "-i",
                str(wav),
                "-map",
                "0:v:0",
                "-map",
                "1:a:0",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "256k",
                "-ar",
                "48000",
                "-movflags",
                "+faststart",
                "-metadata",
                "title=" + name,
                str(target),
            ],
            check=True,
        )
        print(target)
