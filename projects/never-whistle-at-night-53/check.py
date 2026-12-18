from cut import *
import hashlib
from scipy import signal
def guard():
 d=json.loads((work/'guard.json').read_text())
 for f,h in d.items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
 print(len(d),'protected files')
def check():
 for name,n,width in [('SignalCut',2445,360),('Hook',590,540),('Mirror',240,540),('Landing',570,540),('Copy',225,540),('Three',120,1080)]:
    path=dest/(name+'.mp4')
    h=640 if name=='Three' else width*16//9
    raw=st.media('-i',path,'-vf','scale=54:96','-an','-pix_fmt','gray','-f','rawvideo','-')
    x=np.frombuffer(raw,'uint8').reshape(-1,96,54);assert len(x)==n
    y=np.frombuffer(st.media('-i',path,'-vn','-ar','48000','-ac','2','-f','f32le','-'),'<f4').reshape(-1,2)
    assert 0<=len(y)-n*1600<1024
    y=y[:n*1600]
    a=sf.read(work/(name+'.wav'),dtype='float32')[0]
    mono=y.mean(axis=1)
    lag=int(signal.correlate(mono,a.mean(axis=1),method='fft').argmax())-len(mono)+1
    print(name,n,'black',sum(x.max(axis=(1,2))<3),'peak',round(float(abs(y).max()),3),'shift',lag,'mono db',round(float(10*np.log10(np.mean(mono**2)/np.mean(y**2))),2))
    assert not lag and abs(y).max()<.99
    if name=='SignalCut':
        sim=signal.sosfilt(signal.butter(3,[310,5100],fs=48000,btype='bandpass',output='sos'),mono)
        sf.write(work/'Phone.wav',sim,48000)
        sf.write(dest/'Ear.wav',sim[905*1600:1650*1600],48000)
        sf.write(dest/'Wide.wav',y[905*1600:1650*1600],48000)
        from PIL import Image
        for j,ids in enumerate([[0,15,25,26,66,167,168,231,232,300,320,321,439,440,485,505,525,526,547,561,589,590,620,621],[687,765,803,843,860,904,905,1002,1045,1084,1085,1125,1126,1197,1198,1215,1216,1232,1271,1349,1409,1410,1498,1561],[1615,1649,1650,1676,1748,1778,1823,1854,1910,1957,1971,2020,2059,2113,2175,2188,2219,2220,2298,2318,2338,2396,2433,2434]]):
            seen=st.media('-i',path,'-vf',"select="+'+'.join(f'eq(n\\,{i})' for i in ids)+',scale=146:260','-fps_mode','passthrough','-an','-f','rawvideo','-pix_fmt','rgb24','-')
            frames=np.frombuffer(seen,'uint8').reshape(len(ids),260,146,3)
            sheet({k:Image.fromarray(im) for k,im in zip(ids,frames)},6,128,f'cut{j}.jpg')
def comparisons():
 im=images()
 sheet({f'{phase}  {i}':f for phase,i,f in [
 ('5.2',1701,prior/'.cache/C/1701.png'),('5.3',1704,im[1704]),
 ('5.2',1753,prior/'.cache/C/1753.png'),('5.3',1852,im[1852]),
 ('5.2',2010,prior/'.cache/C/2010.png'),('5.3',2140,im[2140]),
 ('5.2',2220,prior/'.cache/D/2220.png'),('5.3',2340,im[2340])]},4,356,'Acting.jpg')
 sheet({'5.2     Original':prior/'.cache/B/1561.png','A     Damp hair':work/'Damp/1561.png','B     Partial copy':im[1561]},3,465,'Designs.jpg')
 sheet({str(k):im[k] for k in [461,483,495,503,2296,2318,2330,2338]},4,236,'Signal.jpg')
 for n,i in [('SignalCut',798),('Hook',485),('Mirror',1548),('Landing',1704),('Copy',2318)]:
    Image.open(im[i]).convert('RGB').resize((360,640)).save(dest/(n+'.jpg'),quality=93)
if __name__=='__main__':comparisons();guard();check()
