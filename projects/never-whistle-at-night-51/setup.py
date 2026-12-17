"""Initial setup for an empty take. Do not replace the live manifest or recorded cast."""

from pathlib import Path
import hashlib, json

p = Path(__file__).resolve().parent
prev = p.parent / "never-whistle-at-night"


def put(name, obj):
    if not (p / name).exists():
        (p / name).write_text(json.dumps(obj, indent=2) + "\n")


def hashfile(f):
    return hashlib.file_digest(f.open("rb"), "sha256").hexdigest()


if not (p / ".cache/safe.json").exists():
    put(
        ".cache/safe.json",
        {
            str(f): hashfile(f)
            for f in [*Path(".").glob("REVIEW*.zip"), *prev.rglob("*")]
            if f.is_file() and ".cache" not in f.parts and "__pycache__" not in f.parts
        },
    )
g = json.loads((p / ".cache/trashbag.gltf").read_text())
for key in ["textures", "images", "samplers"]:
    del g[key]
g["materials"] = [
    {
        "name": "Sack",
        "pbrMetallicRoughness": {
            "baseColorFactor": [0.021, 0.033, 0.036, 1],
            "metallicFactor": 0.25,
            "roughnessFactor": 0.35,
        },
    }
]
put("assets/trashbag.gltf", g)
lic = json.loads((prev / "licenses.json").read_text())
for k in (p / "assets").glob("*"):
    name = "assets/" + k.name
    if name in lic:
        continue
    slug = k.name.split(".")[0].split("_diff")[0].split("_rough")[0].split("_nor")[0]
    lic[name] = dict(
        credit="Poly Haven",
        source="https://polyhaven.com/a/" + slug,
        license="CC0 1.0",
        approved=False,
        sha256=hashfile(k),
    )
put("licenses.json", lic)
bounds = [0, 210, 315, 420, 750, 840, 1170, 1410, 1560, 1770, 2025, 2160, 2460, 2700]
put(
    "project.json",
    dict(
        title="Never Whistle at Night | 5.1",
        width=1080,
        height=1920,
        fps=30,
        frames=bounds[-1],
        stage="preview",
    ),
)
timeline = []
for i, (a, b) in enumerate(zip(bounds, bounds[1:])):
    name = f"S{i + 1:02}"
    timeline.append(dict(id=name, start=a, end=b, assets=list(lic)))
    js = p / f"scenes/{name}.js"
    if not js.exists():
        js.write_text('export {create} from "../shared/night.js";\n')
put("timeline.json", timeline)
put("captions/events.json", [])
cast = json.loads((prev / "audio/cast.json").read_text())
v = cast["voices"]
v["NoahD"] = dict(
    styles={"am_echo": 0.33, "am_eric": 0.43, "am_liam": 0.24}, rate=1.016
)
v["MomD"] = dict(
    styles={"af_heart": 0.47, "af_kore": 0.35, "af_sarah": 0.18}, rate=0.975
)
reads = {
    "A": "Imagine living somewhere your entire life where everyone tells you never to whistle after dark. I found out why last night.",
    "B": "My mom told me never to whistle at night. Last night, something whistled back.",
    "C": "I thought the man beneath my apartment was watching me. I didn't realize he was listening.",
    "call": "Mom, I just worked a double. It's a whistle.",
    "deny": "I could've sworn... Man, I need sleep.",
    "mom": "Mom?",
    "what": "You came all the way over here?",
}
moms = {
    "hello": "Honey, I can see your light from across the courtyard.",
    "warn": "Don't start that whistling again. Not after dark.",
    "joke": "I heard you whistle. Twice.",
    "smoke": "And since when do you smoke?",
    "button": "I'm in slippers, Noah.",
}
lines = []
for label, phrases, alts in [("Noah", reads, "CD"), ("Mom", moms, "BD")]:
    for alt in alts:
        for tag, t in phrases.items():
            lines.append(
                dict(
                    id=alt + "-" + label + tag,
                    speaker=label + alt,
                    text=t,
                    accent="en-us",
                    speed=1.07 if tag == "A" else (1.015 if alt == "D" else 1),
                )
            )
put("audio/cast.json", dict(voices=v, lines=lines))
