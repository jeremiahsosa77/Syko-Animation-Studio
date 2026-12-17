"""Get only the CC0 door library used in the review mix."""

from urllib.request import urlopen
from pathlib import Path
import hashlib, subprocess

cache = Path(__file__).parent / ".cache"
f = cache / "door.7z"
if not f.exists():
    f.write_bytes(
        urlopen(
            "https://opengameart.org/sites/default/files/qubodup-DoorSet.7z", timeout=30
        ).read()
    )
assert (
    hashlib.sha256(f.read_bytes()).hexdigest()
    == "88502c82451a646fa4bc1b9021a26bbd3441b2850a613784a05336067b11a25d"
)
subprocess.run(
    ["tar", "-xf", "door.7z", "qubodup-DoorSet/flac/qubodup-Door*.flac"],
    cwd=cache,
    check=True,
)
