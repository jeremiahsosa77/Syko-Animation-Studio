from pathlib import Path
from urllib.request import urlopen
import json
base='https://api.github.com/repos/makehumancommunity/mpfb2/git/trees/232321450cb8f1090efb30dd70465c6749dc94d6?recursive=1'
p=Path(__file__).parent/'.cache/tree.json'
if not p.exists():p.write_bytes(urlopen(base,timeout=25).read())
t=json.loads(p.read_bytes())['tree']
print(len(t))
for k in ('faceunits01','visemes02','units/caucasian','eyelashes'):
 a=[i['path'] for i in t if k in i['path']]
 print(k,len(a),a[:2],[Path(i).name for i in a if 'mouth' in i][:20])
