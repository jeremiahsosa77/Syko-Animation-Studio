import sys
from pathlib import Path

sys.path.insert(0, "tools")
import studio as st

root = Path("projects/a-text-from-tomorrow")
p = st.Project(root)


class Samples(list):
    pass


frames = Samples(sorted(map(int, sys.argv[1:])))
frames.start = min(frames)
frames.stop = max(frames) + 1
paths = st.render(p, frames, (360, 640), False)
board = st.Image.new("RGB", (225 * 5, 400 * ((len(paths) + 4) // 5)))
for i, (j, path) in enumerate(zip(sorted(frames), paths)):
    im = st.Image.open(path).resize((225, 400))
    st.ImageDraw.Draw(im).text((5, 8), str(j), fill="white")
    board.paste(im, (i % 5 * 225, i // 5 * 400))
board.save(root / "exports/phase3/Samples.png")
