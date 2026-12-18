"""Frame-accurate, reversible edits. Source WAVs never modified."""
from edit import *
from scipy import signal
F=1600
rate=48000
tones=sorted((p.parent/'never-whistle-at-night/exports/screening/Whistles').glob('*.wav'))
takes=p/'audio/auditions/performance'
rng=np.random.default_rng(815)
def eq(y,lo=94,hi=13000):
 return signal.sosfilt(signal.butter(2,[lo,hi],btype='bandpass',fs=rate,output='sos'),y,axis=0)
def stem(tag,f,n):
 return sf.read(prev/'exports/Stems'/f'{tag}.wav',start=f*F,frames=n*F,dtype='float32')[0]
class Mix:
 def __init__(self,name,n):
    self.n=n
    self.name=name
    self.bus={}
    self.t=np.arange(n*F)/F
 def put(self,k,f,y,g=1,pan=0,fade=180):
    if y.ndim==1:y=y[:,None]
    data=self.bus.setdefault(k,np.zeros((self.n*F,2),np.float32))
    i=int(f*F)
    y=y[:len(data)-i]*np.sqrt([1-pan,1+pan])*g
    length=min(fade,len(y)//2)
    if length:
      ramp=np.linspace(0,1,length)[:,None]
      y[:length]*=ramp;y[-length:]*=ramp[::-1]
    data[i:i+len(y)]+=y
 def old(self,k,f,origin,d,g=1,pan=0,fade=370):self.put(k,f,stem(k,origin,d),g,pan,fade)
 def voice(self,k,f,mother=False,phone=False,g=.39,speed=1):
    path=takes/(k+'.wav')
    y=sf.read(path)[0]
    if speed!=1:y=np.frombuffer(st.media('-i',path,'-af','atempo='+str(speed),'-ac','1','-f','f32le','-'),'<f4')
    # Small inflections and syllable duration offsets around the recorded D/D take.
    curves=dict(otra=[1,1.07,1.12,.985,.97],tell=[1,.98,1.095,1.05,.94,1],jesus=[1.08,1.104,.98,.93,1.045,1.02],how=[.955,1.08,1.16,1.04,1.01,.92,.99],notme=[1.09,1,.945,1.02,1,1.09],guy=[.95,1,1.15],name=[1.03,1.02,.93],there=[1.05,.98,1.032,1.06,.99,.972,.933])
    if k in curves:
      u=np.arange(len(y))
      q=np.interp(u,np.linspace(0,len(y),len(curves[k])),curves[k]).cumsum()
      y=np.interp(q*(len(y)-1)/q[-1],u,y)
    y=eq(y,260 if phone else 85,3980 if phone else 14800)
    y=y/(max(abs(y))+.0001)*g
    if k in ['name','there','rule','how','jesus']:
      y*=np.interp(np.linspace(0,1,len(y)),[0,.23,.55,.83,1],[1,1.07,.94,1.16 if k=='how' else .88,.87])
    self.put('Mom' if mother else 'Noah',f,y,1,.16 if phone else -.06 if mother else .043)
    for t,v,pan in [(.57,.094,-.6),(1.01,.056,.6),(1.71,.035,-.23),(2.19,.022,.52)]:self.put('Space',f+t,eq(y,190,3200),v,pan)
 def beds(self,start,g):
    for k,a in [('Rain',.64),('Traffic',1.13),('Wind',.76)]:self.old(k,0,start,self.n,g*a,fade=2700)
    air=eq(rng.normal(size=(len(self.t),2)),52,519)
    self.put('Air',0,air,.021,fade=3000)
 def tune(self,f,i,g,pan):
    wave=sf.read(tones[i])[0]
    self.put('Whistle'+str(i),f,wave,g,pan)
    if i in [0,1,3]:
     for delay,amount in [(2.71,.139),(4.42,.078),(8.3,.043)]:
      self.put('Reflections',f+delay,eq(wave,380,3100),amount*g,-pan-.13)
 def env(self,points,omit=()):
    g=np.interp(self.t,*zip(*points))[:,None]
    for k,a in self.bus.items():
      if k not in omit:a*=g
 def export(self,frames=None):
    folder=dest/'Stems'/self.name;folder.mkdir(parents=True,exist_ok=True)
    mix=sum(self.bus.values())
    gain=min(1.22,.828/np.abs(mix).max())
    for k,a in self.bus.items():sf.write(folder/(k+'.wav'),a*gain,rate,'PCM_24')
    mix*=gain
    print(self.name,np.abs(mix).max(),flush=True)
    if frames:clip(self.name,paths("C" if self.name=="Threshold" else "B" if self.name=="Mirror" else self.name,*frames),mix,540)
    else:sf.write(dest/(self.name+'.wav'),mix,rate,'PCM_24')
    return mix
def balcony():
 m=Mix('A',315);m.beds(840,1.12)
 m.old('Current',0,840,315,.81,.23)
 m.old('Breath',0,840,51,1.12)
 m.old('Movement',88,757,41,.33,.18)
 m.old('Breath',270,1740,38,.8)
 m.env([(0,1),(56,1),(82,.19),(105,.13),(142,.78),(235,1),(251,.03),(266,.03),(271,1),(313,.72)])
 m.tune(18,0,.321,0);m.tune(104,1,.248,.46)
 return m.export((590,905))
def mirror():
 m=Mix('Mirror',240);m.beds(1640,.29)
 m.old('Handling',0,1591,12,.61,.14)
 m.old('Breath',32,1720,89,1.03,-.09)
 m.old('Visitor',97,1889,63,.63,.59)
 m.env([(0,1),(78,1),(124,.24),(135,0),(154,0),(182,.23),(210,1)])
 m.tune(155,4,.27,.63)
 m.old('Knocking',206,2011,34,.86,-.265)
 m.old('Handling',216,1591,24,.78,.16)
 return m.export((1410,1650))
def landing():
 m=Mix('Threshold',420);m.beds(2000,.33)
 m.old('Door',0,346,24,.57,-.19)
 m.old('Steps',12,273,39,.84,-.18)
 for t,g in [(32,.47),(128,.48),(188,.32),(264,.27)]:m.old('Movement',t,758,34,g,-.12)
 m.old('Breath',116,1741,20,.52)
 m.old('Breath',286,1746,20,.43,-.26)
 m.env([(0,1),(211,1),(275,.54),(319,.41),(412,.25)])
 for k,f,v in [('otra',8,.41),('tell',39,.44),('jesus',85,.432),('how',141,.49),('notme',194,.414),('guy',268,.413),('name',305,.347),('there',335,.374)]:m.voice(k,f,k not in ['jesus','notme'],g=v)
 return m.export((1650,2070)) if __name__=="__main__" else m.export()
def twin():
 m=Mix('D',180);m.beds(910,.86)
 m.old('Current',0,866,170,.57,.22)
 m.env([(0,1),(49,.84),(88,.24),(101,.06),(150,.33),(171,0)])
 m.tune(114,0,.283,.06)
 m.env([(0,1),(170,1),(171,0)])
 return m.export((2070,2250))

def entry():
 m=Mix('Entry',590);m.beds(0,.72)
 m.old('Pavement',0,0,144,1)
 for j,f in enumerate([163,180,195,211,226,243,257]):
    m.old('Steps',f,211+j*16,13,1.1+.21*(j%2),.17*(-1)**j)
    m.old('Steps',f+1.7,211+j*16,13,.25,-.41)
 m.old('Breath',154,1742,36,.91)
 m.old('Breath',262,1110,31,1)
 m.old('Hinge',141,196,19,.76)
 for f in [248,259,262]:
    m.old('Deadbolt',f,381,6,.39,.38)
 m.old('Door',268,345,49,.77)
 m.old('Hinge',270,1224,19,.84)
 m.old('Deadbolt',306,1363,15,1)
 m.old('Phone',310,420,23,.47)
 m.old('Movement',538,755,41,1.23)
 m.old('Lighter',559,772,31,.86)
 m.old('Breath',572,841,17,.87)
 m.env([(0,1),(135,1),(149,.45),(156,1),(267,1),(305,.97),(329,.6),(533,.62),(553,1)])
 m.tune(124,1,.107,-.41)
 for k,f in [('late',0),('doubt',77),('until',155),('shift',193),('alone',245),('window',324),('phone',381),('tired',427),('rule',467),('closer',528)]:
    call=k in ['window','phone','rule','closer']
    m.voice(k,f,call,call,.41 if call else .39,1.055 if f>312 else 1.12)
 return m.export()
def answer():
 m=Mix('Answer',505);m.beds(1100,.56)
 m.voice('funny',9)
 m.old('Movement',63,756,31,.63)
 m.tune(77,0,.302,.012)
 m.tune(125,3,.263,-.48)
 m.old('Hinge',195,1148,43,1,-.31)
 m.old('Breath',231,1740,36,.96)
 m.old('Steps',241,1243,92,1.13)
 m.old('Door',343,1354,28,.82)
 m.old('Deadbolt',352,1360,20,1)
 m.old('Movement',395,756,30,1.14)
 m.old('Shutter',412,1591,26,.82,-.21)
 m.old('Phone',427,1590,33,.71)
 m.old('Handling',466,1590,33,.61)
 m.env([(0,1),(64,1),(69,.51),(77,1),(190,1),(209,.9),(327,.85),(397,.69),(402,.04),(412,1)])
 return m.export()
if __name__=='__main__':
 for fun in sys.argv[1:]:globals()[fun]()

