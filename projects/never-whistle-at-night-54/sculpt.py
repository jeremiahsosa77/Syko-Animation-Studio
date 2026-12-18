from edit import *
import gzip,hashlib
from scipy.sparse import csr_matrix,diags,eye
raw=p.parent/'a-text-from-tomorrow/.cache'
ref=p.parent/'never-whistle-at-night-52/.cache'
v=[];fs=[];tag=''
for l in (raw/'base.obj').read_text().splitlines():
 if l.startswith('v '):v.append([float(x)/10 for x in l.split()[1:]])
 elif l.startswith('g '):tag=l[2:]
 elif tag=='body' and l.startswith('f '):fs.append([int(k.split('/')[0])-1 for k in l.split()[1:]])
faces=np.array(fs);n=faces.max()+1
v=np.array(v[:n])
def target(f):
 d=np.zeros_like(v)
 for l in gzip.open(f,'rt'):
    if l.startswith('#') or not l.strip():continue
    j,*xyz=l.split()
    if int(j)<n:d[int(j)]=np.array(xyz,float)/10
 return d
units={}
for row in json.load(open(ref/'tree.json'))['tree']:
 if 'expression/units/caucasian/' not in row['path'] or not row['path'].endswith('.gz'):continue
 k=Path(row['path']).name;f=ref/k if (ref/k).exists() else work/k
 data=f.read_bytes();assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==row['sha']
 units[k.split('.')[0]]=target(f)
print('facial units',len(units))
def head(mom):
 face=v+(target(raw/'caucasian-male-young.target.gz') if not mom else sum(target(p.parent/'never-whistle-at-night-51/.cache'/('caucasian-female-'+k+'.target.gz'))*w for k,w in [('old',.4),('young',.6)]))
 face[:,1]-=face[:,1].min()
 pivot=1.493 if mom else 1.637
 # Restrict new surface to the head, overlapping the original neck below the jaw.
 quads=faces[np.max(face[:,1][faces],axis=1)>pivot-.153]
 idx,local=np.unique(quads,return_inverse=True);local=local.reshape(-1,4)
 m=len(idx)
 edges,id_e=np.unique(np.sort(np.stack((local,np.roll(local,-1,axis=1)),2),axis=2).reshape(-1,2),axis=0,return_inverse=True)
 id_e=id_e.reshape(-1,4)+m
 count=m+len(edges)+len(local)
 def average(src):
    return csr_matrix((np.ones(src.size)/src.shape[1],src.ravel(),np.arange(0,src.size+1,src.shape[1])),shape=(len(src),m))
 import scipy.sparse as sp
 M=sp.vstack([eye(m),average(edges),average(local)]).tocsr()
 c=np.arange(len(local))+m+len(edges)
 q=np.stack((local,id_e,np.tile(c[:,None],(1,4)),np.roll(id_e,1,axis=1)),axis=2).reshape(-1,4)
 a=q.ravel();b=np.roll(q,-1,axis=1).ravel()
 adj=csr_matrix((np.ones(len(a)),(a,b)),shape=(count,count))
 W=diags(1/np.maximum(1,adj.sum(1).A1))@adj
 S=(.49*eye(count)+.51*W)@M
 xyz=S@face[idx];x,y,z=xyz.T
 u=y-pivot;r=abs(x)
 G=lambda a,b:np.exp(-a*a-b*b)
 front=np.clip((z-.077)*20,0,1)
 orbit=G((r-.031)/.019,u/.014)*front
 cheek=G((r-.044)/.025,(u+.032)/.027)*front
 upper=G((r-.03)/.033,(u-.017)/.011)*front
 jaw=G(x/.072,(u+.08)/.037)
 lip=G(x/.023,(y-(1.431 if mom else 1.568))/.006)*front
 naso=G((r-.025+(u+.056)*.41)/.0033,(u+.057)/.017)*front
 folds=G((r-.035)/.018,(u+.011-.0018*np.sin(91*r))/.0016)*front
 phil=G((r-.004)/.003,(u+.055)/.008)*front
 temple=G((r-.074)/.017,(u-.008)/.019)
 X=x*(1+(.027 if mom else .018)*jaw-.049*temple)+.00095*cheek
 Y=y-.0014*cheek*np.sign(x)
 Z=z+.0029*cheek+.0017*upper-.0014*orbit+.0011*phil-.0011*naso-.00072*folds+.003*jaw
 if mom:Z-=.0018*G((r-.061)/.02,(u+.055)/.017)
 pts=np.column_stack((X,Y,Z))
 shade=.97-.22*orbit-.145*upper-.145*folds-.19*naso-.16*temple
 shade*=1-.21*G((r-.036)/.024,(u+.009)/.005)*front
 shade*=1-.28*G(x/.019,(u+.044)/.0035)*front
 hue=np.tile([.544,.259,.149] if mom else [.56,.291,.183],(count,1))
 hue+=cheek[:,None]*[.063,-.018,-.002]
 hue+=lip[:,None]*[-.12,-.175,-.084]
 if not mom:
    stubble=front*np.clip((-u-.05)*26,0,1)*(1-lip*.95)
    hue-=stubble[:,None]*[.108,.046,.021]
 hue*=shade[:,None]
 hue*=np.random.default_rng(2026).normal(1,.019,(count,1))
 tri=q[:,[0,1,2,2,3,0]].flatten()
 a=np.concatenate([pts,hue],1).astype('<f4')
 arrays=[];header=dict(count=count,tri=len(tri),units={})
 for k,t in units.items():
    d=S@t[idx]
    ids=np.flatnonzero(np.linalg.norm(d,axis=1)>.000004)
    header['units'][k]=len(ids)
    arrays.append(np.column_stack((ids,d[ids])).astype('<f4').tobytes())
 file=p/'assets'/('M54' if mom else 'N54')
 file.with_suffix('.dat').write_bytes(a.tobytes()+tri.astype('<u4').tobytes()+b''.join(arrays))
 file.with_suffix('.json').write_text(json.dumps(header))
 print(file.name,count,len(tri)//3,round(max(Y),4),len(idx))
head(False);head(True)
lic=json.load(open(p/'licenses.json'))
for f in (p/'assets').glob('*54.*'):
 lic['assets/'+f.name]=dict(license='MPFB data CC0 1.0, studio sculpt and controls',source=lic["assets/face.json"]["source"],credit="MakeHuman Community / Syko",approved=False,sha256=hashlib.sha256(f.read_bytes()).hexdigest())
(p/'licenses.json').write_text(json.dumps(lic,indent=2))
t=json.load(open(p/'timeline.json'));t[0]['assets']=sorted(f for f in lic if f.startswith("assets/"))
(p/'timeline.json').write_text(json.dumps(t,indent=2))
