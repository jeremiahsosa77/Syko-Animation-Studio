"""Assemble separate camera tests. All ranges are exclusive at 30 Hz."""
from edit import *

def part(path,i,n):
    a,r=sf.read(path,start=i*1600,frames=n*1600,always_2d=True)
    assert r==48000 and a.shape==(n*1600,2)
    a[:580]*=np.linspace(0,1,580)[:,None]
    a[-580:]*=np.linspace(1,0,580)[:,None]
    return a

def old(name,i,n):return part(prior/'.cache'/(name+'.wav'),i,n)
def bed(scene,names,i,n):
    return sum(part(prior/'exports/Stems'/scene/(name+'.wav'),i,n) for name in names.split())

def acting():
    signal=bed('Opening','Air Rain Wind Traffic Spark Wheel Wall Movement',452,70)
    return np.vstack([signal,bed('Landing','Air Rain Wind Traffic',77,8),old('landing',85,479)])

def retreat():
    a=bed('Bolt','Air Rain Traffic Wind',20,180)
    def place(names,t,i,n,g):
        a[t*1600:(t+n)*1600]+=g*bed('Bolt',names,i,n)
    place('Movement',0,108,46,1.24)
    place('Steps',8,33,32,.87)
    place('Steps',39,48,21,.79)
    place('Breath',20,11,35,.86)
    place('Handling',48,143,46,.58)
    place('Shutter',91,141,22,1.04)
    place('Phone',104,145,37,.82)
    place('Breath',120,238,39,1.15)
    place('Handling',158,143,22,.52)
    return a
def test():
    def cached(a,b):return [prior/'.cache/arrival'/f'{i}.png' for i in range(a,b)]
    # Cut to black on Mom's first knock.
    frames=cached(1170,1211)+cached(1317,1389)+paths('Call',510,690)+paths('Mirror',690,857)+[Image.new('RGB',(540,960))]*13
    audio=np.vstack([old('hallway',0,113),retreat(),old('mirror',40,180)])
    return frames,audio

if __name__=='__main__':
    for name in sys.argv[1:]:
        images,mix=test() if name=='Transition' else (paths(name,0,343)+paths(name,870,917)+paths(name,343,510),acting())
        assert abs(mix).max()<.998
        print(name,len(images),abs(mix).max(),flush=True)
        clip(name if name=='Transition' else name+'-acting',images,mix,540)
