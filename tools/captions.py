"""Layout word subtitles using measured performances and picture-safe positions."""

from pathlib import Path
import json
import sys

sys.path.insert(0, ".production")
from PIL import ImageFont

out = Path("audio")
font = ImageFont.truetype("assets/barlow/BarlowCondensed-Black.ttf", 155)
heights = dict(
    H06=1400,
    D02=1360,
    D03=330,
    D04=355,
    D05=310,
    BOX=1410,
    WATCH=315,
    OH=1370,
    D06=325,
    D07=310,
)
header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Pop,Barlow Condensed Black,155,&H00FFFFFF,&H00FFFFFF,&H00000000,&H55000000,-1,0,0,0,100,100,1,0,1,13,5,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def tc(f, ass=False):
    if ass:
        return f"0:00:{f // 30:02}.{f * 100 // 30 % 100:02}"
    return f"00:00:{f // 30:02},{round(f % 30 * 1000 / 30):03}"


def build():
    ass, srt, events = [header], [], []
    cues = json.loads((out / "transcript.json").read_text())["cues"]
    for cue in cues:
        words = cue["words"]
        starts = [round(30 * w["start"]) for w in words] + [round(30 * cue["end"])]
        for j in reversed(range(len(words))):
            starts[j] = min(starts[j], starts[j + 1] - 3)
        for j, w in enumerate(words):
            first, last = starts[j], min(starts[j + 1], round(30 * w["end"]) + 4)
            assert 0 <= first < last <= 900 and (
                not events or events[-1]["end"] <= first
            )
            word = w["word"].upper().rstrip(".,")
            shade = "FFFFFF"
            if (
                word
                in "ELON TEN THOUSAND YEARS SUFFERED LOWER BACK BROUGHT FINALLY".split()
            ):
                shade = "D2A6FF"
            if (
                word
                in "PROBLEM WHAT? PAIN LESS BOX? WATCH OH CIVILIZATION ROOMMATES".split()
            ):
                shade = "FFDF43"
            size = min(164, int(155 * 770 / font.getlength(word)))
            y = heights.get(cue["id"], 1400)
            style = (
                rf"{{\an5\pos(490,{y})\fs{size}\1c&H{shade[4:]}{shade[2:4]}{shade[:2]}&"
                r"\fscx91\fscy91\t(0,53,\fscx105\fscy105)\t(53,125,\fscx100\fscy100)}"
            )
            events.append(
                dict(
                    id=cue["id"],
                    text=word,
                    start=first,
                    end=last,
                    x=490,
                    y=y,
                    size=size,
                    color="#" + shade,
                )
            )
            ass.append(
                f"Dialogue: 0,{tc(first, True)},{tc(last, True)},Pop,,0,0,0,,{style}{word}\n"
            )
            srt.append(f"{len(events)}\n{tc(first)} --> {tc(last)}\n{word}\n\n")
    ass.append(
        r"Dialogue: 1,0:00:09.33,0:00:10.70,Pop,,0,0,0,,{\an5\pos(490,1405)\fs65\bord6\shad2\fsp4}AI PARODY"
        + "\n"
    )
    (out / "captions.ass").write_text("".join(ass), encoding="utf8")
    (out / "words.srt").write_text("".join(srt), encoding="utf8")
    (out / "captions.json").write_text(
        json.dumps(dict(fps=30, endExclusive=True, events=events), indent=2)
    )


if __name__ == "__main__":
    build()
