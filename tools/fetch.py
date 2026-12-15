"""Fetch original source files. See ASSET_LICENSES.md for credits."""

from pathlib import Path
import concurrent.futures, hashlib, urllib.request

ph = "https://dl.polyhaven.org/file/ph-assets/"
sss = "https://www.solarsystemscope.com/textures/download/"
items = {
    "Poly.glb": "https://raw.githubusercontent.com/google/model-viewer/master/packages/shared-assets/models/Astronaut.glb",
    "studio.hdr": ph + "HDRIs/hdr/1k/studio_small_08_1k.hdr",
    "earth.jpg": sss + "2k_earth_daymap.jpg",
    "clouds.jpg": sss + "2k_earth_clouds.jpg",
}
for name, maps, res in [
    ("moon_01", ["diff", "nor_gl", "arm", "disp"], "4k"),
    ("rock_face_03", ["nor_gl", "diff"], "2k"),
    ("metal_plate", ["nor_gl", "rough"], "2k"),
]:
    for channel in maps:
        fn = f"{name}_{channel}_{res}.jpg"
        items[fn] = ph + f"Textures/jpg/{res}/{name}/{fn}"
for n in ("moon_rock_01", "moon_rock_02"):
    for fn in [n + "_1k.gltf", n + ".bin"] + [
        f"textures/{n}_{m}_1k.jpg" for m in ("arm", "nor_gl", "diff")
    ]:
        kind = "jpg" if fn.endswith(".jpg") else "gltf"
        items[fn] = ph + f"Models/{kind}/1k/{n}/{Path(fn).name}"
manifest = Path("assets/SHA256SUMS")
known = {}
if manifest.exists():
    for row in manifest.read_text().splitlines():
        value, name = row.split("  ", 1)
        known[name] = value


def verify(fn, data):
    digest = hashlib.sha256(data).hexdigest()
    if fn in known and digest != known[fn]:
        raise ValueError("Checksum mismatch, review provenance before updating " + fn)
    return digest


def get(entry):
    fn, url = entry
    path = Path("assets") / fn
    path.parent.mkdir(exist_ok=True, parents=True)
    if not path.exists():
        with urllib.request.urlopen(url, timeout=45) as src:
            data = src.read()
            if data.lstrip().startswith(b"<"):
                raise ValueError(url)
            verify(fn, data)
            path.write_bytes(data)
    print(fn, path.stat().st_size, flush=True)
    return verify(fn, path.read_bytes()) + "  " + fn


with concurrent.futures.ThreadPoolExecutor(5) as pool:
    results = [pool.submit(get, item) for item in items.items()]
    checks = []
    for key, r in zip(items, results):
        try:
            checks.append(r.result())
        except Exception as err:
            print(key, err)
    if len(checks) != len(items):
        raise SystemExit(1)
    if not manifest.exists():
        manifest.write_text("\n".join(checks) + "\n")
