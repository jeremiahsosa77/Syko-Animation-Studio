"""Render alternate opening shots separately or select IDs on the command line."""

import sys
import subprocess
from sequence import hooks

for id in sys.argv[1:] or hooks:
    assert id in hooks
    frames = sorted(
        {0, 15, 30, 45, 60, 75, 89}
        | {f for shot in hooks[id]["shots"] for f in (shot[0] - 1, shot[0]) if f >= 0}
    )
    subprocess.run(
        [
            sys.executable,
            "tools/render.py",
            "--name",
            id,
            "--url",
            "http://localhost:8000/?hook=" + id,
            "--video",
            "3",
            "--frames",
            *map(str, frames),
        ],
        check=True,
    )
