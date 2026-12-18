"""Assemble picture once. All ranges exclusive, local 30 fps masters."""
from edit import *
import io, subprocess
def source(a,b):
 folder=work/'arrival';folder.mkdir(exist_ok=True)
 files=[folder/f'{k}.png' for k in range(a,b)]
 if not all(f.is_file() for f in files):
    data=st.media('-ss',str(a/30),'-i',prev/'exports/Story.mp4','-frames:v',str(b-a),'-an','-f','rawvideo','-pix_fmt','rgb24','-')
    for im,f in zip(np.frombuffer(data,'uint8').reshape(b-a,576,324,3),files):Image.fromarray(im).save(f)
 return files
def old(n,a,b):
 return [prior/'.cache'/n/f'{k}.png' for k in range(a,b)]
def images():
 return (paths('Court',803,829)+source(68,210)+source(210,274)+source(315,404)+source(420,539)
 +paths('Signal',440,590)+source(783,814)+paths('Court',621,905)
 +paths('Reply',905,1085)+source(1170,1211)+source(1317,1389)+source(1452,1470)+source(1576,1770)
 +paths('Mirror',1410,1650)+paths('Landing',1650,2220)+paths('Copy',2220,2445))
def audio():
 return np.concatenate([sf.read(work/(name+'.wav'))[0] for name in ['opening','middle','hallway','mirror','landing','copy']])
if __name__=='__main__':
 im=images();y=audio()
 assert len(im)==2445 and len(y)==1600*len(im)
 def out(n,a,b,w):
    if not (dest/(n+'.mp4')).exists():clip(n,im[a:b],y[1600*a:1600*b],w)
 out('Hook',0,590,540)
 out('Mirror',1410,1650,540)
 out('Landing',1650,2220,540)
 out('Copy',2220,2445,540)
 out('SignalCut',0,2445,360)
 seq=[]
 for i in range(1490,1610):
    strip=Image.new('RGB',(1080,640))
    for j,path in enumerate([prior/'.cache/B'/f'{i}.png',work/'Damp'/f'{i}.png',im[i]]):
        strip.paste(Image.open(path).convert('RGB').resize((360,640)),(360*j,0))
    seq.append(strip)
 tmp=work/'Three.mp4'
 if not (dest/'Three.mp4').exists():
    proc=subprocess.Popen([st.ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-s','1080x640','-r','30','-pix_fmt','rgb24','-i','-','-vcodec','libx264','-pix_fmt','yuv420p','-crf','17',tmp],stdin=subprocess.PIPE)
    for f in seq:proc.stdin.write(f.tobytes())
    proc.stdin.close();assert proc.wait()==0
    sf.write(work/'Three.wav',y[1490*1600:1610*1600],48000,subtype='PCM_24')
    st.media('-i',tmp,'-i',work/'Three.wav','-c:v','copy','-c:a','aac','-b:a','224k',dest/'Three.mp4')

