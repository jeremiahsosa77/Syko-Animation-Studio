from reads import *
run=supers()
for k in ['smoke','sigh','thought']:
 samples=[]
 for i in range(4):
    a,sr=run(lines[k],'en',('M3' if i<2 else 'M2') if k=='sigh' else ('F2' if i<2 else 'F4'))
    a=resample_poly(a,48000,sr);a*=.5/max(abs(a))
    sf.write(work/f'{k}{i}.wav',a,48000)
    samples.extend([a,np.zeros(13400)])
 sf.write(work/f'{k}test.wav',np.hstack(samples),48000)
