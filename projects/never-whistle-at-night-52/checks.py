"""Check packaged media against mixdown, inspect ranges, and check preserved source hashes."""
from edit import *
import hashlib,re
from scipy import signal
import io
def decode(f,i):
 return Image.open(io.BytesIO(st.media('-ss',str(i/30),'-i',f,'-frames:v','1','-f','image2pipe','-vcodec','png','-'))).convert('RGB')
def verify():
 stats={}
 sets=[('A',590,315,1046,809),('Mirror',1410,240,1961,1563),('Threshold',1650,420,2299,1808),('D',2070,180,2636,2222)]
 mono=[]
 pairs={}
 snaps={}
 for name,base,n,old,new in sets:
    f=dest/(name+'.mp4')
    master=sf.read(work/(name+'.wav'))[0]
    assert len(master)==n*1600
    y=np.frombuffer(st.media('-i',f,'-vn','-f','f32le','-ar','48000','-ac','2','-'),'<f4').reshape(-1,2)[:len(master)]
    gray=np.frombuffer(st.media('-i',f,'-vf','scale=54:96','-an','-f','rawvideo','-pix_fmt','gray','-'),'uint8').reshape(-1,96,54)
    assert len(gray)==n
    mix=y.mean(axis=1)
    lag=int(np.argmax(signal.correlate(mix,master.mean(axis=1),method='fft')))-len(master)+1
    corr=np.corrcoef(master.mean(axis=1),mix)[0,1]
    assert lag==0 and corr>.98
    loss=10*np.log10(np.mean(mix**2)/np.mean(y**2))
    mono.extend([signal.sosfilt(signal.butter(3,[310,5100],btype='bandpass',fs=48000,output='sos'),mix),np.zeros(12000)])
    stats[name]={'frames':n,'lag':lag,'r':round(corr,5),'peak':round(float(abs(y).max()),3),'monoDeltaDB':round(float(loss),2),'blackFrames':int((gray.max(axis=(1,2))<3).sum())}
    pairs[f'5.1   {old}']=decode(prev/'exports/Story.mp4',old)
    pairs[f'5.2   {new}']=decode(f,new-base)
    for k in {'A':[5,122,212,256,287],'Mirror':[10,84,143,190,230],'Threshold':[42,98,173,226,396],'D':[3,60,120,160,175]}[name]:
       snaps[f'{name}  +{k}']=decode(f,k)
 print(stats)
 sf.write(work/'mobile.wav',np.hstack(mono),48000)
 sheet(pairs,4,378,'Compare.jpg')
 sheet(snaps,5,233,'Boards.jpg')
 sheet({k:work/'C'/f'{i}.png' for k,i in zip(['Arrival','Warning','Smoke','Disbelief','Recognition'],[1670,1709,1805,1924,2048])},5,366,'Mother.jpg')
 sheet({'Three.js - C / 2010':work/'C/2010.png','Cycles - transfer / 2010':dest/'Cycles.png'},2,540,'Hybrid.jpg')
 (work/'qa.json').write_text(json.dumps(stats,indent=2))
 for name in ['Compare','Boards','Hybrid','Mother']:
    im=Image.open(dest/(name+'.jpg'));im.thumbnail((800,970));im.save(work/(name+'.jpg'))
def integrity():
 files=json.loads((work/'preserved.json').read_text())
 for k,v in files.items():assert hashlib.sha256(Path(k).read_bytes()).hexdigest()==v,k
 print(len(files),'protected files verified')
if __name__=='__main__':verify();integrity()
