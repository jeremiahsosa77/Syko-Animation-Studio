from pathlib import Path
import sys, json

sys.path.insert(0, "tools")
import studio as st
from studio import np, sf
from scipy import signal
from PIL import Image, ImageDraw, ImageFont

root = Path("projects/never-whistle-at-night")
out = root / "exports"
work = root / ".cache"
aud = root / "audio/auditions/screen01"
old = root.parent / "dont-turn-around/exports/phase46"


def voice(name):
    return sf.read(aud / (name + ".wav"))[0]


def wav(p, x):
    assert np.max(abs(x)) < 0.999
    p.parent.mkdir(exist_ok=True, parents=True)
    sf.write(p, x, 48000, subtype="PCM_24")


if __name__ == "__main__":
    for who in ["Noah", "Mom"]:
        for c in "ABC":
            k = who + c
            parts = []
            for tag in (
                ["rule", "doubt", "call", "second", "deny"]
                if who == "Noah"
                else ["warn", "message", "second"]
            ):
                parts.extend([voice(k + "-" + tag) * 0.74, np.zeros(17000)])
            wav(out / "Casting" / f"{k}.wav", np.concatenate(parts))
