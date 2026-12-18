from edit import *
folder=p/'audio/Supertonic'
y=[]
for k in ['otra','smoke','sigh','ask','mijo','thought','wave2']:
 path=folder/(k+'.wav')
 if k in ['smoke','sigh','thought']:
    src=work/({'smoke':'smokex0','sigh':'sigh3','thought':'thought3'}[k]+'.wav')
    a=sf.read(src)[0]
    sel=np.flatnonzero(abs(a)>.006)
    a=a[max(0,sel[0]-2400):sel[-1]+4200]
    sf.write(path,a,48000)
 else:a=sf.read(path)[0]
 y.extend([a,np.zeros(12960)])
sf.write(dest/'Supertonic.wav',np.hstack(y),48000)
