from pathlib import Path
import sys, shutil

sys.path.insert(0, "tools")
import studio as st

root = Path("projects/a-text-from-tomorrow")
dest = root / "exports/fidelity"
dest.mkdir(parents=True, exist_ok=True)
p = st.Project(root)
if sys.argv[1] == "motion":
    p.scenes = [
        dict(
            id="fidelity",
            start=0,
            end=90,
            mode="motion",
            assets=["assets/Noah.glb", "assets/presence35.bin"],
        )
    ]
    frames = st.render(p, range(90), (432, 648), False)
    st.encode(frames, 30, dest / "Expressions.mp4")
    print(st.ff.count_frames_and_secs(str(dest / "Expressions.mp4")))
    sheet = st.Image.new("RGB", (1080, 648))
    for j, i in enumerate([0, 10, 19, 22, 27, 37, 50, 63, 75, 89]):
        sheet.paste(
            st.Image.open(frames[i]).resize((216, 324)), (216 * (j % 5), 324 * (j // 5))
        )
    sheet.save(root / ".cache/bench/motion.png")
elif sys.argv[1] == "payoff":
    path = st.render(p, range(719, 720), (720, 1280), False)[0]
    shutil.copyfile(path, dest / "Frame719.png")
else:

    class Samples(list):
        start = -1
        stop = 0

    keys = Samples(map(int, sys.argv[1:]))
    keys.start = keys[0]
    keys.stop = keys[-1] + 1
    paths = st.render(p, keys, (360, 640), False)
    for i, path in zip(sorted(keys), paths):
        shutil.copyfile(path, root / f".cache/bench/F{i}.png")
