from pathlib import Path
import sys
import shutil

sys.path.insert(0, "tools")
import studio

root = Path("projects/a-text-from-tomorrow")
p = studio.Project(root)
p.scenes = [dict(id="study", start=0, end=8, assets=["assets/Noah.glb"])]
for path, k in zip(
    studio.render(p, range(5), (420, 640), False),
    ["Neutral", "Fear", "Full", "Entity", "Pair", "Room"],
):
    shutil.copyfile(path, root / "exports/phase3" / f"{k}.png")

shutil.copyfile(
    studio.render(p, range(5, 6), (1024, 576), False)[0],
    root / "exports/phase3/Room.png",
)

for path, k in zip(studio.render(p, range(6, 8), (420, 640), False), ["Side", "Head"]):
    shutil.copyfile(path, root / "exports/phase3" / f"{k}.png")
