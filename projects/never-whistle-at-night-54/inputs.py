"""Project-local, pinned data files only."""
from pathlib import Path
import json,hashlib,concurrent.futures,subprocess,sys
p=Path(__file__).parent
w=p/'.cache'
tasks=[]
for key,files in [('super',['LICENSE','voice_styles/F2.json','voice_styles/F4.json','voice_styles/M2.json','voice_styles/M3.json','onnx/tts.json','onnx/unicode_indexer.json','onnx/text_encoder.onnx','onnx/duration_predictor.onnx','onnx/vector_estimator.onnx','onnx/vocoder.onnx']),('kit',['README.md','config.json','vocab.json','kitten_tts_2_nano_en.onnx','kitten_tts_2_nano_es.onnx','voices_en.npz','voices_es.npz'])]:
 meta=json.loads((w/(key+'.json')).read_bytes())
 for f in files:tasks.append((key+'-'+Path(f).name,'https://huggingface.co/'+meta['id']+'/resolve/'+meta['sha']+'/'+f,None))
orig=p.parent/'never-whistle-at-night-52/.cache'
for item in json.load(open(orig/'tree.json'))['tree']:
 f=item['path']
 if 'expression/units/caucasian/' in f and f.endswith('.target.gz') and not (orig/Path(f).name).exists():
    tasks.append((Path(f).name,'https://raw.githubusercontent.com/makehumancommunity/mpfb2/232321450cb8f1090efb30dd70465c6749dc94d6/'+f,item['sha']))
def fetch(task):
 name,url,h=task;dest=w/name
 if not dest.exists():
    proc=subprocess.run(['curl.exe','-fsSL','--retry','2','--max-time','150',url,'-o',str(dest)+'.part'])
    if proc.returncode:print('failed',name,flush=True);return
    Path(str(dest)+'.part').rename(dest)
 data=dest.read_bytes()
 if h:assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==h
 return dict(name=name,source=url,size=len(data),sha256=hashlib.sha256(data).hexdigest())
with concurrent.futures.ThreadPoolExecutor(5) as pool:
 record=list(pool.map(fetch,tasks))
(p/'sources.json').write_text(json.dumps(record,indent=2))
print(len(record),sum(1 for x in record if x))
