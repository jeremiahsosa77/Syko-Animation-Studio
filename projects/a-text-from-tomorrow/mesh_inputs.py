"""Optional download for rebuilding the Blender base. Rendering requires no network."""

from pathlib import Path
import hashlib
import json
from urllib.request import urlopen

root = Path(__file__).resolve().parent
url = "https://raw.githubusercontent.com/makehumancommunity/mpfb2/232321450cb8f1090efb30dd70465c6749dc94d6/src/mpfb/data/"
(root / ".cache").mkdir(exist_ok=True)
for filename, digest in json.loads((root / "mesh-inputs.json").read_text()).items():
    path = root / ".cache" / Path(filename).name
    if path.exists():
        data = path.read_bytes()
    else:
        with urlopen(url + filename, timeout=45) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(filename)
    if not path.exists():
        path.write_bytes(data)
print("Verified all mesh inputs")
