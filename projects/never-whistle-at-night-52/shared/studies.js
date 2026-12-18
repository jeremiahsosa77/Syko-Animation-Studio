import * as T from 'three'
import {group,noah,V,oval,mesh,mat} from './cast.js'
import {stage,light,box,flat,glow,balcony} from './night.js'
import {entry} from './door.js'
import {mom} from './mother.js'
import {speech} from './lecture.js'
import {create as direct} from './direct.js'
const {PI,sin,cos}=Math
async function family(w,base,id,r,eye,study){
 const back=group(w),actors=group(w)
 const panel=await entry(back,base,12)
 const n=await noah(actors,base),m=await mom(actors,base)
 const cheeks=[]
 n.root.traverse(o=>{
   if(!o.isSkinnedMesh)return
   let a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    if(z<.102||y<1.525||y>1.615||Math.abs(x)>.07)continue
    let weight=Math.exp(-(((Math.abs(x)-.022)/.016)**2+((y-1.568)/.021)**2))*(x<0?.52:1)
    cheeks.push([a,i,x,y,weight])
   }
 })
 m.root.name='Mother';n.root.name='Noah'
 const cream=mat(0x846450),ink=mat(0x252932)
 box(back,cream,0,1.3,2.4,3.2,2.7,.17);box(back,ink,.33,1.4,2.31,.93,1.36,.18)
 for(let i=0;i<4;i++)box(back,flat(i===2?0xc69461:0x264059),-.05+i*.201,1.4,2.19,.164,1.28,.032)
 light(w,-.62,1.83,.27,0xffb478,.74,2.4)
 light(w,.44,1.43,.54,0x91c2dd,.21,1.6)
 light(w,.33,1.94,-.81,0x8fe3fc,1.68,2.2)
 light(w,-.23,1.77,1.51,0xf5af65,1.13,1.87)
 let rim=light(w,.64,1.83,.78,0x90cfff,.67,2.3)
 w.add(new T.HemisphereLight(0xbed6e9,0x82634a,.269))
 w.focus={back,actors,soft:6}
 return(f,cam)=>{
 const t=f-1650,s=(a,b)=>T.MathUtils.smoothstep(t,a,b),rev=study||(t>=85&&t<128)||(t>=194&&t<262)
 let panic=s(260,313),advance=s(7,53),tension=s(290,419)
 let [mv,nv]=speech[t]
 if(t<19)actors.add(panel);else back.add(panel)
 panel.rotation.y=1.374*s(0,13)
 m.root.visible=!rev;m.root.position.set(.012-.041*advance,0,-.441+.138*advance+.055*s(110,141)-.029*s(162,205))
 m.root.rotation.y=.145-.15*s(84,141)
 m.act(t,mv)
 n.root.visible=rev;n.root.position.set(.073,0,.887)
 n.root.rotation.y=PI+.081-.17*s(218,264)
 n.idle()
 let breath=.011*sin(t*.127)+.063*(s(85,94)-s(94,114))
 n.turn('Spine',.045+breath,-.036,.016)
 n.turn('Spine2',-.055*s(84,120),.066)
 n.turn('Neck',-.087+breath+.104*s(190,216),.12-.086*s(198,225),.04)
 n.turn('Head',.045+.066*s(230,255),-.051+.105*s(201,208),-.12+.182*s(208,246))
 let blink=Math.max(...[94,120,207].map(k=>Math.exp(-((t-k)**2)/8)))
 n.face(.46-.341*s(88,116)+.132*s(198,259),nv[0]*.399+.012,blink,-.027+.084*s(107,111)-.126*s(210,214),.119-.048*s(203,209),.43)
 r.toneMappingExposure=1.19;rim.intensity=rev?1.33:.38
 let smile=study?(t===1?.009:t===2?.0031:0):.0024*(s(109,125)-s(154,206))
 for(let [pos,k,x,y,wt] of cheeks){pos.setXY(k,x+Math.sign(x)*.3*smile*wt,y+smile*wt);pos.needsUpdate=true}
 if(study){
 let pose=[[.02,.032,.345,-.084,.16,.02,.124,-.086,.091],[.01,.003,.131,.062,.035,.11,-.035,.121,-.122],[.15,.007,.053,-.142,.034,.23,-.05,-.106,.081],[.247,.048,0,.153,.033,.57,.058,.152,-.109],[.86,.118,0,-.189,-.08,.69,-.078,-.097,.057]][t]||[]
 if(pose.length){n.turn("Neck",pose[6],pose[7],pose[8]);n.face(...pose.slice(0,6))}
 cam(-.052,1.607,.209,.111,1.59,.87,40,.006)
 }
 else if(t<85)cam(.079-.177*s(0,59),1.561+.021*sin(.065*t),1.09-.352*advance,-.082,1.37+.032*s(21,76),-.234,49-7*s(23,84),.028-.041*advance)
 else if(rev)cam(-.075-.111*s(195,246),1.589,.224+.045*s(190,248),.102+.046*s(191,218),1.59,.868,40-1*s(88,121)-2*s(215,254),-.018)
 else if(t<194)cam(-.232+.031*s(146,178),1.53,.525-.045*s(129,166),-.037,1.443,-.165,43-.56*sin(t*.05),.017)
 else cam(.188-.107*tension,1.525-.021*panic,.558-.129*tension,-.037,1.475+.01*tension,-.108,32-3*tension,.015-.015*panic)
 worldFocus(rev?9:t<19?1.5:t<95?4:9)
 }
 function worldFocus(k){w.focus.soft=k}
}
export async function create(o){
 switch(o.scene.id){
 case 'C':return stage(o,(...a)=>family(...a,o.look?.study))
 case 'B':{
 let v=await direct({...o,scene:{...o.scene,start:300}})
 return {dispose:v.dispose,draw(f){v.draw(278+(f-1410)*.76)}}
 }
 default: return stage(o,(w,base)=>balcony(w,base,o.scene.id==='D'))
 }
}
