from edit import *
import onnxruntime as ort,unicodedata,english,hashlib
from scipy.signal import resample_poly
r=np.random.default_rng(541)
opts=ort.SessionOptions();opts.intra_op_num_threads=5;opts.inter_op_num_threads=1
def engine(path):
 return ort.InferenceSession(str(work/(path+'.onnx')),sess_options=opts,providers=['CPUExecutionProvider'])
def read(name):return json.loads((work/(name+'.json')).read_bytes())
def supers():
 dp,tx,ve,voc=[engine('super-'+k) for k in ['duration_predictor','text_encoder','vector_estimator','vocoder']]
 lut=read('super-unicode_indexer')
 def run(line,lang,s):
    style=read('super-'+s)
    t='<'+lang+'>'+unicodedata.normalize('NFKD',line['text'].replace('WHEN','when').replace('?!','?').replace('...','.'))+'</'+lang+'>'
    tokens=np.array([[lut[ord(i)] for i in t]],'int64')
    mask=np.ones((1,1,tokens.shape[1]),'float32')
    def inp(k):return dict(text_ids=tokens,text_mask=mask,**{k:np.array(style[k]['data'],dtype='float32')})
    duration=dp.run(None,inp('style_dp'))[0][0]
    emb=tx.run(None,inp('style_ttl'))[0]
    n=int(duration*44100/(line.get('tempo',1.13) if lang=="en" else .996))
    length=(n+3071)//3072
    latent=r.normal(size=(1,144,length)).astype('float32')
    net=dict(text_emb=emb,text_mask=mask,style_ttl=inp('style_ttl')['style_ttl'],latent_mask=np.ones((1,1,length),'float32'),total_step=np.array([14],np.float32))
    for j in range(14):latent=ve.run(None,dict(net,noisy_latent=latent,current_step=np.array([j],np.float32)))[0]
    return voc.run(None,dict(latent=latent))[0].flatten()[:n],44100
 return run
def kittens():
 models={k:engine('kit-kitten_tts_2_nano_'+k) for k in ['en','es']}
 vocab=read('kit-vocab')
 def run(line,lang,s):
    txt={'otra':'estˈas lˈoko?','mijo':'mˈixo...'}[line['id']] if lang=='es' else english.phones(line,legacy=False)
    ids=[vocab[c] for c in txt.replace('ɜd','ɜɹd') if c in vocab]
    style=np.load(work/f'kit-voices_{lang}.npz')[s][len(ids)]
    wave=models[lang].run(None,dict(input_ids=np.array([[0]+ids+[0]],np.int64),style=style[None,:].astype('float32'),speed=np.ones(1,'float32')))[0]
    return wave,24000
 return run
lines={l['id']:l for l in json.load(open(p/'audio/cast.json'))['lines']}
order=['otra','smoke','sigh','ask','mijo','thought','wave2']
for kind in sys.argv[1:]:
 r=np.random.default_rng(541)
 fn=supers() if kind=='Supertonic' else kittens() if kind=='Kitten' else None
 y=[];times=[];out=p/'audio'/kind;out.mkdir(exist_ok=True)
 for k in order:
    line=lines[k];lang='es' if k in ['otra','mijo'] else 'en'
    if fn:
        who=int(line['speaker']=='NoahD')
        style=['F4','M2'][who] if kind=='Supertonic' else ['martha','vincent'][who] if lang=='en' else 'elena'
        data,sr=fn(line,lang,style)
        a=resample_poly(data,48000,sr)
    else:a=sf.read(prior/'audio/auditions/signal'/(k+'.wav'))[0]
    mask=np.flatnonzero(abs(a)>abs(a).max()*.007)
    a=a[max(0,mask[0]-2304):mask[-1]+4320]
    a*=min(.65/abs(a).max(),.106/np.sqrt(np.mean(a*a)))
    sf.write(out/(k+'.wav'),a,48000)
    times.append(round(len(a)/48000,2))
    y.extend([a,np.zeros(12960)])
 print(kind,times,flush=True)
 sf.write(dest/(kind+'.wav'),np.concatenate(y),48000)
