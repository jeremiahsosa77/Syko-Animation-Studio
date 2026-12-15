import json
from pathlib import Path

data = json.loads(Path("audio/timeline.json").read_text(encoding="utf8"))
hooks = {h["id"]: h for h in data["hooks"]}
active = data["active"]
cuts = [v[0] for v in hooks[active]["shots"] + data["edit"]]
reviews = sorted(
    set(range(0, 900, 30)) | {k for n in cuts for k in [n - 1, n] if 0 <= k < 900}
)
