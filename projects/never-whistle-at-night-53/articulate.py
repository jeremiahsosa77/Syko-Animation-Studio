"""Capture the model's duration estimates for dialogue, then smooth overlapping lip targets."""
from edit import *
import voices,english
from scipy.ndimage import gaussian_filter1d
casting=st.read(p/'audio/cast.json')
records={x["id"]:x for x in casting['lines']}
cues={'otra':9,'telling':36,'smoke':103,'sigh':150,'wait':222,'ask':250,'guy2':319,'lamp':354,'mijo':421,'thought':457,'wave2':511,'funny':580,'closer':650}
eng=voices.session()
class Probe:
 def run(self,*args,**kw):
    self.wave,self.d=eng.run(*args,**kw)
    return self.wave,self.d
pr=Probe()
curves=np.zeros((726,2,4));events=[]
for tag,f in cues.items():
 line=records[tag];speaker=line["speaker"];j=int(speaker=='NoahD')
 wave,_=voices.generate(pr,line,False,casting['voices'])
 phones=line.get('phones') or english.phones(line,legacy=False)
 rate=casting['voices'][speaker]['rate']
 a=voices.signal.resample_poly(pr.wave.ravel(),2000,round(rate*1000))
 lo=max(0,np.flatnonzero(abs(a)>.006*max(abs(a)))[0]-830)
 dur=pr.d.ravel()*len(a)/pr.d.sum()
 assert len(phones)+2==len(dur)
 ts=f+np.r_[0,dur.cumsum()-lo]/1600
 for i,k in enumerate(phones):
    begin,end=ts[i+1],ts[i+2]
    events.append([tag,k,round(begin,2),round(end,2)])
    q=np.arange(726)+.95
    w=np.minimum(1,np.maximum(0,np.minimum(q-begin+1.1,end-q+1.1)/1.12))
    shape=(.0,0,0,0)
    if k in "bpm":shape=(.0,0,.62,0)
    if k in "uʊoOɔw":shape=(.28,.42,0,0)
    if k in "aɑæAɐIʌɒW":shape=(.57,.02,0,.13)
    if k in "əɜɛe":shape=(.36,0,0,.075)
    if k in "iɪj":shape=(.17,0,0,.22)
    if k in "fvθð":shape=(.082,0,.18,0)
    if k in "lɹtʃszʤʧdnsɡkh":shape=(.138,.038,0,.02)
    curves[:,j]=np.maximum(curves[:,j],np.outer(w,shape))
for j in [0,1]:
 out=gaussian_filter1d(curves[:,j],.91,axis=0)
 out[:,0]*=np.clip(1-1.55*out[:,2],0,1)
 curves[:,j]=out
(p/'shared/lecture.js').write_text('export const speech='+json.dumps(curves.round(4).tolist())+';\n')
(p/'audio-map.json').write_text(json.dumps(events,ensure_ascii=False),encoding='utf8')
