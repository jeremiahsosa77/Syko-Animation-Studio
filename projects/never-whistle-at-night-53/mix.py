"""Frame-accurate, reversible edits. Source WAVs never modified."""
from edit import *
from scipy import signal
F=1600
rate=48000
tones=sorted((p.parent/'never-whistle-at-night/exports/screening/Whistles').glob('*.wav'))
takes=p/'audio/auditions/signal'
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
    if not path.exists():path=prior/'audio/auditions/performance'/(k+'.wav')
    y=sf.read(path)[0]
    if speed!=1:y=np.frombuffer(st.media('-i',path,'-af','atempo='+str(speed),'-ac','1','-f','f32le','-'),'<f4')
    # Small inflections and syllable duration offsets around the recorded D/D take.
    curves=dict(otra=[1,1.07,1.12,.985,.97],tell=[1,.98,1.095,1.05,.94,1],jesus=[1.08,1.104,.98,.93,1.045,1.02],how=[.955,1.08,1.16,1.04,1.01,.92,.99],notme=[1.09,1,.945,1.02,1,1.09],guy=[.95,1,1.15],name=[1.03,1.02,.93],there=[1.05,.98,1.032,1.06,.99,.972,.933])
    curves.update(crazy=[1.016,1.04,1.033,.971,.941],until=[1.035,1.006,1,.971,.938],telling=[1.09,.975,1.117,.968,1,.96],smoke=[.928,1.069,1.147,1.071,1,.917],sigh=[1.056,1.074,.989,.946,.951],wait=[1.012,1.044,.94],ask=[.98,1.068,1.024,.978,.977,1.12],guy2=[.941,1.06,1.137],lamp=[1.06,1.008,.987,.973],thought=[1.066,1.017,1.036,.967,.931],wave2=[1.018,1.02,1,1.073,.981,.918])
    if k in curves:
      u=np.arange(len(y))
      q=np.interp(u,np.linspace(0,len(y),len(curves[k])),curves[k]).cumsum()
      y=np.interp(q*(len(y)-1)/q[-1],u,y)
    if k=='mijo':y*=np.interp(np.arange(len(y))/F,[0,15,19],[1,1,0])
    if k=='smoke':y*=np.interp(np.arange(len(y))/F,[0,6,18,29,37],[.88,1.1,1.15,.98,1.19])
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
    return mix

def strike(m,t,g,pan):
 for j,amp in [(0,1),(20,.89)]:
    m.put('Spark',t+j,stem('Lighter',774,14)*np.interp(np.arange(14*F)/F,[0,4,6,11,14],[1,1,.46,.29,0])[:,None],g*amp,pan)
    m.put('Wheel',t+j+1.3,eq(stem('Deadbolt',381,5),1700,9820),.44*g,pan)
    m.put('Wall',t+j+2.1,eq(stem('Lighter',774,12),640,4200),.211*g,-pan)
def opening():
 m=Mix('Opening',590);m.beds(0,.91)
 m.old('Current',0,1053,26,.56,.28)
 m.old('Pavement',26,68,142,1.01)
 m.old('Hinge',155,197,14,.7)
 m.old('Steps',168,210,65,1.06)
 m.old('Steps',170,210,65,.23,-.55)
 m.old('Breath',138,1743,31,.47)
 m.old('Breath',227,1112,29,.63)
 for f in [223,226]:m.old('Deadbolt',f,381,6,.26,.31)
 m.old('Door',232,315,89,.79)
 m.old('Hinge',241,1223,17,.6,.32)
 m.old('Deadbolt',294,377,16,1.05)
 m.old('Phone',321,420,47,.69)
 m.old('Movement',416,756,34,.71)
 m.old('Movement',452,811,28,.75)
 m.env([(0,1),(30,.81),(140,.77),(169,.84),(222,.96),(300,1),(319,.82),(377,.54),(428,.31),(459,1),(586,.91)])
 m.tune(0,1,.305,.35)
 m.voice('hook',16,g=.417)
 m.voice('crazy',96,g=.38)
 m.voice('until',150,g=.394)
 m.voice('shift',218,g=.362)
 for k,f in [('window',357),('rule',420),('closer',510)]:m.voice(k,f,True,True,.38)
 strike(m,478,1.172,-.34)
 return m.export()
def middle():
 m=Mix('Balcony',495);m.beds(840,1)
 m.old('Lighter',0,783,28,.62)
 m.old('Current',0,840,315,.87,.23)
 m.old('Breath',15,840,28,.99)
 m.old('Movement',92,757,41,.6,.18)
 m.old('Breath',270,1740,38,.8)
 m.old('Breath',358,1110,23,.53)
 m.old('Movement',441,2039,22,.48)
 m.old('Hinge',480,1149,15,.614,-.41)
 m.env([(0,1),(58,.87),(95,.18),(106,.09),(154,.82),(235,1),(251,.03),(266,.03),(271,1),(314,.76),(390,.7),(421,.51),(429,.04),(444,.03),(475,.62)])
 m.tune(36,0,.301,0);m.tune(104,1,.258,.41)
 m.voice('funny',321,g=.383)
 m.tune(381,0,.304,.046);m.tune(428,3,.318,-.56)
 m.put('Inside',429.4,eq(sf.read(tones[3])[0],380,1700),.071,.52)
 return m.export()
def hallway():
 m=Mix('Bolt',325);m.beds(1110,.427)
 a,r=sf.read(prev/'.cache/qubodup-DoorSet/flac/qubodup-DoorOpen04.flac')
 if a.ndim==2:a=a.mean(axis=1)
 creak=signal.resample_poly(a,48000,round(.57*r))
 m.put('Hinge',0,eq(creak,157,3480),.163/abs(creak).max(),-.32)
 m.put('Echo',2,eq(creak,121,1060),.097/abs(creak).max(),.52)
 m.old('Breath',11,1823,36,.696)
 m.old('Steps',32,1310,38,.943)
 m.old('Door',41,1317,90,.748)
 m.old('Deadbolt',41,1317,90,1.07)
 m.old('Movement',108,1420,41,.626)
 m.old('Shutter',131,1576,31,.84,.29)
 m.old('Phone',142,1587,37,.78,.11)
 m.old('Handling',142,1587,76,.97)
 m.old('Breath',146,1591,24,.9)
 m.old('Handling',224,1590,17,.248)
 m.old('Breath',238,1683,34,.82)
 m.old('Movement',298,812,24,.61)
 m.env([(0,1),(111,.8),(132,.19),(144,.1),(147,1),(292,.58),(322,.67)])
 return m.export()
def mirror():
 m=Mix('Mirror',240);m.beds(1640,.275)
 m.old('Handling',0,1591,12,.46,.14)
 m.old('Breath',33,1720,89,.854,-.09)
 m.old('Visitor',96,1889,65,.618,.62)
 m.env([(0,.93),(78,1),(123,.18),(132,0),(154,0),(187,.23),(212,1)])
 m.tune(155,4,.309,.604)
 m.old('Knocking',206,2011,34,.834,-.21)
 m.old('Door',206,2011,34,.321,-.37)
 m.old('Handling',216,1591,24,.72,.16)
 return m.export()
def landing():
 m=Mix('Landing',570);m.beds(1900,.397)
 m.old('Door',0,346,23,.61,-.19)
 m.old('Hinge',2,2157,11,.315,-.15)
 m.old('Steps',9,273,38,.77,-.14)
 for t,f,g in [(27,758,.56),(84,812,.59),(125,2040,.35),(165,757,.41),(200,814,.36),(338,756,.314),(403,812,.272)]:m.old('Movement',t,f,26,g,-.14)
 m.old('Breath',85,1751,9,.438,-.28)
 m.old('Breath',193,1832,22,.72,.16)
 m.old('Breath',394,1742,24,.39,-.2)
 m.old('Breath',491,1681,23,.46,-.27)
 m.env([(0,1),(227,1),(356,.76),(396,.56),(460,.23),(521,.07),(553,.06),(569,0)])
 for k,f,v in [('otra',9,.446),('telling',36,.452),('smoke',103,.561),('sigh',150,.401),('wait',222,.369),('ask',250,.409),('guy2',319,.414),('lamp',354,.362),('mijo',421,.339),('thought',457,.384),('wave2',511,.338)]:
    m.voice(k,f,k not in ['sigh','wait','ask','lamp'],g=v)
 return m.export()
def copy():
 m=Mix('Copy',225);m.beds(910,.81)
 m.old('Current',0,866,214,.584,.19)
 m.env([(0,.866),(48,.71),(78,.21),(109,.083),(138,.037),(168,.02),(196,.14),(214,0)])
 strike(m,93,1.083,-.185)
 m.tune(159,0,.317,.117)
 m.put('Distance',161,eq(sf.read(tones[1])[0],490,2830),.088,-.28)
 m.env([(0,1),(213,1),(214,0)])
 return m.export()
if __name__=='__main__':
 for k in sys.argv[1:]:
    y=globals()[k]()
    sf.write(work/(k+'.wav'),y,rate,subtype='PCM_24')

