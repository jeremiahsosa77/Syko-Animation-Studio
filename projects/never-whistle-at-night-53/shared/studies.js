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
 const t=f-1650,s=(a,b)=>T.MathUtils.smoothstep(t,a,b),pulse=(a,b,c)=>s(a,b)-s(b,c)
 let rev=t>=148&&t<307||t>=350&&t<398
 let pair=t>=533,advance=s(8,51),fear=s(379,467),breathe=.012*sin(.092*t)+.021*pulse(195,206,237)
 const [mv,nv]=speech[t]
 if(t<20)actors.add(panel);else back.add(panel)
 panel.rotation.y=1.47*s(0,14)
 m.root.visible=!rev;m.root.position.set(.016-.05*advance+.036*s(77,108)-.053*s(147,228),0,-.455+.149*advance+.043*s(80,123)-.03*fear)
 m.root.rotation.y=.169-.132*s(63,108)+.161*s(184,255)
 m.act(t,mv)
 n.root.visible=rev||pair;n.root.position.set(.047+.033*s(205,275)-.11*s(405,535),0,.887-.138*s(360,495))
 n.root.rotation.y=PI+.078-.18*s(208,267)+.093*s(341,399)
 n.idle()
 let drop=pulse(155,185,232),relief=s(148,177)-s(206,235),shock=s(217,257)
 n.turn("Spine",.034+breathe+.046*drop,-.063,.028-.05*shock)
 n.turn("Spine2",-.051*relief+.014*shock,.062)
 n.turn("Neck",-.106+breathe+.115*drop+.086*shock,.046-.116*drop,.053)
 n.turn("Head",.053+.081*drop+.094*pulse(264,274,292)-.05*s(373,389),-.052+.091*drop+.045*shock,-.143+.194*s(211,246)-.102*s(364,390))
 let blink=Math.max(...[163,193,244,303,368,496].map(k=>pulse(k-2,k,k+4)))
 let gaze=-.073+.195*s(169,174)-.156*s(213,217)+.074*s(255,259)-.068*s(349,353)+.18*s(375,379)
 n.face(.26-.24*relief+.068*shock,nv[0]*.379+.009+.023*shock,Math.min(1,blink+.136*relief),gaze,.119+.091*drop-.065*shock,.24+.28*shock,.67*relief-.045*shock,nv[1]*.86)
 r.toneMappingExposure=1.16;rim.intensity=rev?.759:pair?.21:.39
 if(t<89)cam(.043-.17*advance,1.509+.018*sin(.064*t),1.121-.363*advance,-.084,1.352+.039*s(25,79),-.233,48-6*s(25,84),.023-.035*advance)
 else if(rev)cam(-.079-.12*s(195,252),1.589,.184+.049*s(214,274),.098+.058*s(191,241),1.583-.022*drop,.869,41-3*shock,-.013)
 else if(t<148)cam(-.202+.061*s(96,136),1.54,.577,-.014,1.448,-.176,39-3*s(115,149),.016)
 else if(pair)cam(-.366,1.571,1.253,-.014,1.47,-.144,33-.76*s(535,570),-.016)
 else cam(-.097+.223*fear,1.501,.638-.151*fear,-.044,1.463+.024*fear,-.12,37-6*fear-1.32*s(462,525),.012-.012*fear)
 w.focus.soft=t<18?2:pair?4:rev?8:6
 }
}
export async function create(o){
 switch(o.scene.id){
 case 'Landing':return stage(o,(...a)=>family(...a,o.look?.study))
 case 'Mirror':{
 let v=await direct({...o,scene:{...o.scene,start:300,design:o.look?.design}})
 return {dispose:v.dispose,draw(f){v.draw(278+(f-1410)*.76)}}
 }
 default: return stage(o,(w,base)=>balcony(w,base,o.scene.id))
 }
}
