"""Fetch only the studio's pinned Kokoro voice vectors. Never replace installed files."""

import sys, urllib.request

sys.path.insert(0, "tools")
from models import root, repo, digest

for name in ("af_sarah", "af_heart", "af_kore"):
    p = root / (name + ".bin")
    if not p.exists():
        with urllib.request.urlopen(repo + "voices/" + p.name, timeout=22) as response:
            raw = response.read()
        assert len(raw) in (510 * 1024, 511 * 1024, 512 * 1024), len(raw)
        with p.open("xb") as f:
            f.write(raw)
    print(name, digest(p))
