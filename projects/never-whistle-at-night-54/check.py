from edit import *
import hashlib
from scipy import signal
def protected():
    d=json.loads((work/'guard.json').read_bytes())
    for f,h in d.items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
    print(len(d),'protected files')
    for f,h in json.loads((p/'licenses.json').read_bytes()).items():
        if 'sha256' in h:assert hashlib.sha256((p/f).read_bytes()).hexdigest()==h['sha256'],f
def checks():
    first=None
    for name in ['C-acting','A-acting','B-acting','Transition']:
        n=473 if name=='Transition' else 557
        file=dest/(name+'.mp4')
        frames=np.frombuffer(st.media('-i',file,'-vf','scale=54:96','-an','-pix_fmt','gray','-f','rawvideo','-'),'uint8').reshape(-1,54*96)
        assert len(frames)==n
        y=np.frombuffer(st.media('-i',file,'-vn','-ar','48000','-ac','2','-f','f32le','-'),'<f4').reshape(-1,2)
        assert 0<=len(y)-n*1600<1024
        y=y[:n*1600]
        a=sf.read(work/(name+'.wav'),dtype='float32')[0]
        lag=int(signal.correlate(y.mean(axis=1),a.mean(axis=1),method='fft').argmax())-len(y)+1
        if n==557:
            if first is None:first=y
            assert np.array_equal(y,first)
        print(name,n,'black frames',sum(frames.max(axis=1)<4),'peak',round(float(abs(y).max()),3),'lag',lag)
        assert lag==0 and abs(y).max()<.99
if __name__=='__main__':protected();checks()
