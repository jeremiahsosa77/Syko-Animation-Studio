from reads import *
run=supers()
for k in ['smoke','thought']:
 samples=[]
 for i in range(5):
    t=['And since when do you smoke?','And since when do you smoke!','And since when, do you smoke?','And since when do you smoke?!','And since when do you smoke?'][i] if k=='smoke' else lines[k]['text']
    a,sr=run(dict(text=t,tempo=[1.33,1.25,1.42,1.38,1.21][i]),'en','F4')
    a=resample_poly(a,48000,sr);a*=.5/max(abs(a))
    sf.write(work/f'{k}x{i}.wav',a,48000)
    samples.extend([a,np.zeros(12960)])
 sf.write(work/f'{k}x.wav',np.hstack(samples),48000)
