import * as T from 'three'
import {V,oval,mat,group,mesh,strand} from './cast.js'
import {random,surface} from './detail.js'
const {abs,sin,cos,PI,exp}=Math,step=T.MathUtils.smoothstep
const fix=(x)=>Math.max(0,Math.min(1,x))
// Graphic look. Work in scene linear space before the common ACES display transform.
export function ink(material){
 if(!material.isMeshStandardMaterial)return
 material.customProgramCacheKey=()=> 'night-54-ink'
 material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 col=outgoingLight;
 float energy=dot(col,vec3(.27,.59,.14));
 float a=dot(normal,normalize(vViewPosition));
 float edge=pow(1.-clamp(abs(a),0.,1.),3.);
 float tier=smoothstep(.049,.083,energy);
 float slant=sin(.84*gl_FragCoord.x-.55*gl_FragCoord.y+1.1*sin(.041*gl_FragCoord.y));
 float screen=1.-.15*smoothstep(.42,.8,slant)*(1.-tier);
 vec3 low=vec3(.013,.019,.039)+vec3(.053,.029,.05)*smoothstep(.013,.022,energy);
 vec3 mid=mix(vec3(.217,.068,.081),vec3(.059,.238,.253),smoothstep(-.06,.08,col.b-col.r));
 vec3 lit=mix(mid,col*vec3(1.29,1.04,.88),.36+.47*smoothstep(.126,.146,energy));
 lit+=vec3(.204,.109,.044)*smoothstep(.236,.268,energy);
 vec3 painted=mix(low*screen,lit,tier);
 painted=mix(painted,vec3(.006,.011,.023),.75*smoothstep(.36,.53,edge));
 painted+=vec3(.035,.235,.241)*edge*smoothstep(.45,.94,normal.x)*smoothstep(.018,.13,energy);
 outgoingLight=mix(col,painted,.89);
 #include <opaque_fragment>`)
 }
}
function trim(o,height){
 const g=o.geometry,p=g.attributes.position,tri=g.index?.array||Array.from({length:p.count},(_,i)=>i),ids=[]
 for(let i=0;i<tri.length;i+=3){
  if(Math.min(...[0,1,2].map(d=>{let j=tri[i+d];return p.getY(j)-(p.getZ(j)<.094?.026:0)}))>height)continue
  ids.push(tri[i],tri[i+1],tri[i+2])
 }
 g.setIndex(ids)
}
function handShade(o){
 const m=o.material
 if(m.isMeshStandardMaterial){m.roughness=Math.min(.83,m.roughness);m.shadowSide=T.FrontSide}
}
function eye(head,mom,side,cartoon){
 const h=mom?1.4933:1.63945
 const x=(mom?.0289:.0309)*side,sz=mom?.01439:.01565,z=mom?.1257:.1263
 const pivot=group(head,x,h,z)
 oval(pivot,mat(0xc8b3a0,.32),0,0,0,sz,sz,sz)
 let iris=surface(192,(c,d)=>{
   let rng=random(547);c.translate(96,96)
   const g=c.createRadialGradient(0,0,17,0,0,95)
   g.addColorStop(0,'#130b0a');g.addColorStop(.36,'#824b24');g.addColorStop(.78,'#482614');g.addColorStop(1,'#11090a')
   c.fillStyle=g;c.fillRect(-96,-96,192,192)
   for(let i=0;i<230;i++){c.rotate(.14);c.strokeStyle=i%2?'#c78e4f67':'#260f0e76';c.beginPath();c.moveTo(0,49*rng());c.lineTo(0,55+rng()*38);c.stroke()}
   c.fillStyle='#100a0c';c.beginPath();c.arc(0,0,48,0,7);c.fill()
 })
 iris.colorSpace=T.SRGBColorSpace
 const size=cartoon?.00699:.00625
 mesh(pivot,new T.CircleGeometry(size,56),new T.MeshStandardMaterial({map:iris,roughness:.29}),0,0,sz+.00028)
 const glint=new T.MeshBasicMaterial({color:0xffe1b4})
 oval(pivot,glint,-.0021,.0016,sz+.00046,.00074,.00062,.00013)
 oval(pivot,new T.MeshBasicMaterial({color:0x9db9bd}),.0026,.0009,sz+.00045,.00031,.00025,.00017)
 return (u,v,blink)=>{
   pivot.rotation.set(v,u*.72+side*.015,0)
   pivot.scale.y=Math.max(.02,1-.976*blink)
 }
}
async function rebuild(person,mom,style,base){
 const head=person.head,c=style==='C',prefix=base+'assets/'+(mom?'M54':'N54')
 const [info,data]=await Promise.all([fetch(prefix+'.json').then(r=>r.json()),fetch(prefix+'.dat').then(r=>r.arrayBuffer())])
 const n=info.count,arr=new Float32Array(data,0,n*6),pos=new Float32Array(3*n),colors=pos.slice()
 const mid=mom?1.493:1.637
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){pos[i*3+j]=arr[i*6+j];colors[i*3+j]=arr[i*6+3+j]}
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.BufferAttribute(pos,3));geo.setAttribute("color",new T.BufferAttribute(colors,3))
 let tris=new Uint32Array(data,24*n,info.tri),idx=[]
 for(let i=0;i<tris.length;i+=3){
  if(Math.max(...[0,1,2].map(k=>pos[tris[i+k]*3+1]))>mid-.119)idx.push(tris[i],tris[i+1],tris[i+2])
 }
 geo.setIndex(idx)
 const units={};let off=n*24+info.tri*4
 for(let [key,len] of Object.entries(info.units)){
   units[key]=new Float32Array(data,off,len*4);off+=len*16
 }
 let active=mom?[person.rig]:person.skins
 for(let skin of active)trim(skin,mid-.104)
 let originalEyes=mom?person.orbs:person.eyes
 for(let e of originalEyes)e.visible=false
 const face=mesh(head,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.646,side:T.DoubleSide}))
 let pivots=[eye(head,mom,-1,c),eye(head,mom,1,c)]
 const fixed=pos.slice()
 for(let j=0;j<pos.length;j+=3){
   let x=pos[j],u=pos[j+1]-mid,z=pos[j+2],a=abs(x)
   let orbit=exp(-(((a-.03)/.026)**4+(u/.021)**4))*fix((z-.093)/.031)
   let low=exp(-(((u+.083)/.042)**2))
   fixed[j]=x*(1-(c?.167:.032)*low)+orbit*(a-.03)*Math.sign(x)*(c?.264:.034)
   fixed[j+1]+=orbit*u*(c?.556:.069)
   fixed[j+2]+=(c?.005:0)*low
   if(u<-.075){
    let t=step(-u,.078,.128)*(1-step(z,.085,.113))
    fixed[j]*=1-.36*t;fixed[j+2]+=(.048-z)*.34*t;fixed[j+1]-=.026*t
   }
 }
 return function(v,blink,gaze,pitch,anger,terror,relief){
   pos.set(fixed)
   const [jaw,purse,press,spread]=v
   let add=(key,w)=>{
    if(Math.abs(w)<.0001)return
    let a=units[key]
    for(let i=0;i<a.length;i+=4){let j=a[i]*3;pos[j]+=a[i+1]*w;pos[j+1]+=a[i+2]*w;pos[j+2]+=a[i+3]*w}
   }
   for(let [i,k] of ['left','right'].entries()){
     const side=i?.96:1.04
     add('eye-'+k+'-closure',blink*(i?1:.991))
     add('eye-'+k+'-opened-up',(1-blink)*terror*(c?.66:.83)*side)
     add('eye-'+k+'-slit',(.225*anger+.18*relief)*(1-blink))
     add('eyebrows-'+k+'-down',anger*side)
     add('eyebrows-'+k+'-extern-up',.11*relief+.28*terror*side)
     add('eyebrows-'+k+'-inner-up',terror*(i?.86:.72))
     add('eyebrows-'+k+'-up',.14*terror)
     add('nose-'+k+'-dilatation',.15*anger+.07*terror)
     add('nose-'+k+'-elevation',.24*anger)
     pivots[i](gaze,pitch,blink)
   }
   add('mouth-open',jaw*.55)
   add('mouth-parling',.12*jaw)
   add('mouth-compression',.56*press)
   add('mouth-protusion',.49*purse)
   add('mouth-pursing',.19*purse)
   add('mouth-retraction',.72*spread)
   add('mouth-corner-puller',.57*relief)
   add('mouth-depression',.16*terror)
   add('neck-platysma',.123*terror)
   add('mouth-eversion',.05*jaw)
   add('mouth-elevation',.056*anger)
   geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()
   person.teeth.visible=jaw>.115
   if(!mom){person.teeth.position.z=.153;person.teeth.scale.y=.00167;person.mouth.position.z=.142;person.mouth.visible=jaw>.121;person.mouth.position.y=1.565-.012*jaw;person.mouth.scale.y=.002+.012*jaw}
 }
}

export async function finishActor(o,mom,style,base){
 let shape=style==='A'?null:await rebuild(o,mom,style,base)
 let rng=random(mom?158:115),fly=[],eyeLine=mom?1.493:1.637
 let directions=[-1,1],tones=[0x160f12,0x392322,0x27191a,0x54392e].map(k=>mat(k,.45))
 for(let side of directions){
  let bundle=group(o.head,side*.07,eyeLine+.071,.073)
  fly.push(bundle)
  for(let i=0;i<24;i++){
   let off=rng()*.005,k=i/24
   let pts=mom?[[-.019*side,-.018,.05],[.005*side,-.047,.037],[.009*side,-.082,.016],[.019*side,-.125,.002],[.011*side,-.139,-.005]]:[[.001*side,.041,.013],[.018*side,.007,.042],[-.008*side,-.004,.074],[-.019*side,-.027,.085],[-.004*side,-.043,.074]]
   for(let pt of pts){pt[0]+=off;pt[1]+=.008*k-.004;pt[2]+=rng()*.003}
   strand(bundle,tones[i%4],pts,u=>.00011+(style==='C'?.002:.00089)*(1-u))
  }
 }
 let skin=mom?[o.rig]:o.skins,cloth=[]
 for(let obj of skin){
   let p=obj.geometry.attributes.position
   let list=[]
   for(let j=0;j<p.count;j++){
    let x=p.getX(j),y=p.getY(j),z=p.getZ(j),h=mom?1.313:1.425
    if(y<h&&y>h-.293&&abs(x)<.261&&z>.075)list.push([j,x,y,z,h-y])
   }
   cloth.push([p,list])
 }
 o.root.traverse(a=>{if(a.isMesh){
  handShade(a)
  const detail=a.geometry.attributes.position.count
  a.castShadow=a.isSkinnedMesh||detail>340
  a.receiveShadow=detail>180
  if(style==='C')ink(a.material)
 }})
 return (t,v,blink,gaze,pitch,anger,terror,relief,impact)=>{
  if(shape)shape(v,blink,gaze,pitch,anger,terror,relief)
  fly.forEach((f,i)=>{f.rotation.x=impact*.125+.018*sin(t*.16+i);f.rotation.z=-.083*impact+.016*cos(t*.125+i)})
  let breath=.5-.5*cos(.071*t+.4)
  for(let [p,list] of cloth){
   for(let [j,x,y,z,d] of list){
     let fold=sin(144*d+.95*sin(27*x)+37*abs(x)+.98*impact)
     p.setZ(j,z+(.0022*fold+.0044*breath)*Math.min(1,d*16))
   }p.needsUpdate=true
  }
 }
}
