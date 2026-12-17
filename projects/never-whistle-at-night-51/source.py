from pathlib import Path
from urllib.request import Request, urlopen
import concurrent.futures as pool, json, hashlib

p = Path(__file__).resolve().parent
tasks = {}
for thing in ["brick_wall_02", "asphalt_02", "plastered_wall_02"]:
    for t in ("diff", "nor_gl", "rough"):
        f = f"{thing}_{t}_1k.jpg"
        tasks[p / "assets" / f] = (
            "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/" + thing + "/" + f
        )
tasks[p / ".cache/trashbag.gltf"] = (
    "https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/trashbag/trashbag_1k.gltf"
)
for sex in ["female-young", "female-old"]:
    f = "caucasian-" + sex + ".target.gz"
    tasks[p / ".cache" / f] = (
        "https://raw.githubusercontent.com/makehumancommunity/mpfb2/232321450cb8f1090efb30dd70465c6749dc94d6/src/mpfb/data/targets/macrodetails/"
        + f
    )
for name in ["trashbag.bin"]:
    tasks[p / "assets" / Path(name).name] = (
        "https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/trashbag/" + name
    )


def grab(k):
    try:
        if k.exists():
            return
        data = urlopen(
            Request(tasks[k], headers={"User-Agent": "SykoStudio/1.0"}), timeout=23
        ).read()
        assert (
            k.suffix == ".bin"
            or data[:2] in [b"\xff\xd8", b"\x1f\x8b"]
            or k.suffix == ".gltf"
            and json.loads(data)["asset"]
        )
        k.write_bytes(data)
        print(k.name, len(data), flush=True)
    except Exception as e:
        print(k.name, e, flush=True)


with pool.ThreadPoolExecutor(4) as ex:
    list(ex.map(grab, tasks))
