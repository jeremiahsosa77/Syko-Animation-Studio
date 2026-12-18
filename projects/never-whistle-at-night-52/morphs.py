import concurrent.futures,gzip,json,hashlib
from pathlib import Path
from urllib.request import urlopen
p=Path(__file__).parent
tree=json.loads((p/'.cache/tree.json').read_bytes())['tree']
url='https://raw.githubusercontent.com/makehumancommunity/mpfb2/232321450cb8f1090efb30dd70465c6749dc94d6/'
names=['eye-left-closure','eye-right-closure','eye-left-opened-up','eye-right-opened-up','eyebrows-left-down','eyebrows-right-down','eyebrows-left-inner-up','eyebrows-right-inner-up','mouth-open','mouth-compression','mouth-pursing','mouth-retraction','mouth-corner-puller','mouth-depression','mouth-protusion','nose-left-elevation','nose-right-elevation']
def get(k):
    entry=next(x for x in tree if x['path'].endswith('units/caucasian/'+k+'.target.gz'))
    name=entry['path'];f=p/'.cache'/Path(name).name
    if not f.exists():f.write_bytes(urlopen(url+name,timeout=22).read())
    data=f.read_bytes()
    assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==entry['sha']
    return [list(map(float,l.split())) for l in gzip.decompress(data).decode().splitlines() if l.strip() and not l.startswith('#') and int(l.split()[0])<13380]
with concurrent.futures.ThreadPoolExecutor(5) as pool:
 data=list(pool.map(get,names))
(p/'assets/face.json').write_text(json.dumps(dict(zip(names,data)),separators=(',',':')))
print([(k,len(v)) for k,v in zip(names,data)])
