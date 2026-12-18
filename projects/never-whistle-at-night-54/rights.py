from pathlib import Path
import hashlib,json
p=Path(__file__).parent
lic=json.load(open(p/'licenses.json'))
for a in sorted((p/'audio').rglob('*.wav')):
 k=a.parent.name
 url,terms={'Kitten':('KittenML/kitten-tts-2-nano','Apache 2.0'),'Supertonic':('Supertone/supertonic-2','OpenRAIL-M with use restrictions'),'Kokoro':('onnx-community/Kokoro-82M-v1.0-ONNX','Apache 2.0')}[k]
 lic[a.relative_to(p).as_posix()]=dict(source='https://huggingface.co/'+url,license=terms+' model, synthetic stock-voice output for review',credit=k+' / Syko original script',approved=False,sha256=hashlib.sha256(a.read_bytes()).hexdigest())
(p/'licenses.json').write_text(json.dumps(lic,indent=2))
