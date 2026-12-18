from mix import *
# Keep the D blends constant. Alternate word grouping and sentence endings.
first=Mix('Auditions',30*21)
offset=0
cue=[]
for k in ['taunt','funny','smoke','how','wait','notme','truth','there']:
 cue.append((k,offset))
 if k in ['funny','how','notme','there']:
    first.voice(k,offset,k in ['how','there'],g=.398)
 else:
    a=sf.read(takes/(k+'.wav'))[0]
    first.put('RawD',offset,a,.395/max(abs(a)))
 offset+=int(np.ceil(len(sf.SoundFile(takes/(k+'.wav')))/F))+12
print(cue,offset)
assert offset<=first.n+5
sf.write(dest/'Voices.wav',sum(first.bus.values())[:offset*F],48000,subtype='PCM_16')
# Jump the proposed visual gaps for a short distance test.
pieces=[]
for f,start,n in [(work/'A.wav',11,178),(dest/'Answer.wav',64,127),(work/'Mirror.wav',108,99),(work/'D.wav',85,95)]:
 a=sf.read(f,start=start*F,frames=n*F)[0]
 a[:900]*=np.linspace(0,1,900)[:,None]
 a[-900:]*=np.linspace(1,0,900)[:,None]
 pieces.extend([a,np.zeros((12000,2))])
sf.write(dest/'Distance.wav',np.vstack(pieces),48000,subtype='PCM_16')

