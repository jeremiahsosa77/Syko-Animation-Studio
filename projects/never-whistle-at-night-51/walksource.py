from urllib.request import urlopen
from pathlib import Path

p = Path(__file__).parent / ".cache"
for u in [
    "http://mocap.cs.cmu.edu/subjects/07/07_01.amc",
    "http://mocap.cs.cmu.edu/subjects/07/07.asf",
]:
    try:
        f = p / u.split("/")[-1]
        if not f.exists():
            r = urlopen(u, timeout=10).read()
            print(r[:70], len(r))
            if b"root" in r and b"<html" not in r:
                f.write_bytes(r)
    except Exception as e:
        print(e)
