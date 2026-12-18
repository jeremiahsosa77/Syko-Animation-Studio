import {finishActor,ink} from './look.js'
import {retreat} from './call.js'
import {lighter} from './signal.js'
import * as T from 'three'
import {group,noah,V,oval,mesh,mat} from './cast.js'
import {stage,light,box,flat,glow,balcony} from './night.js'
import {entry} from './door.js'
import {mom} from './mother.js'
import {speech} from './lecture.js'
import {create as direct} from './direct.js'
const step=T.MathUtils.smoothstep
const {PI,sin,cos}=Math
async function family(w,base,id,r,eye,study){
 const back=group(w),actors=group(w)
 const panel=await entry(back,base,12)
 const n=await noah(actors,base),m=await mom(actors,base)
 m.root.name='Mother';n.root.name='Noah'
 const style=study||'A',graphic=style==='C'
 const fire=lighter(n)
 const Noah=await finishActor(n,false,style,base),Mother=await finishActor(m,true,style,base)
 const cream=mat(0x846450),ink=mat(0x252932)
 box(back,cream,0,1.3,2.4,3.2,2.7,.17);box(back,ink,.33,1.4,2.31,.93,1.36,.18)
 for(let i=0;i<4;i++)box(back,flat(i===0?0x956041:graphic?0x233555:0x264059),-.05+i*.201,1.4,2.19,.164,1.28,.032)
 light(w,-.62,1.83,.27,0xffb478,.132,2.4)
 light(w,.44,1.43,.54,0x91c2dd,.21,1.6)
 light(w,.33,1.94,-.81,0x8fe3fc,1.68,2.2)
 light(w,-.23,1.77,1.51,0xf5af65,.411,1.87)
 let rim=light(w,.64,1.83,.78,0x90cfff,.67,2.3)
 w.add(new T.HemisphereLight(0xbed6e9,0x82634a,.188))
 const key=new T.SpotLight(0xffd294,1.9,3,.82,.76,1.71)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00031;key.shadow.normalBias=.0017;key.shadow.radius=3;key.shadow.camera.near=.13
 w.add(key,key.target)
 const kicker=light(w,.33,1.79,-.45,0x59cfd7,.4,2.01)
 w.focus={back,actors,soft:6}
 return(f,cam)=>{
 const spark=f<70,t=spark?180:f>=870?350+f-870:f<343?f+7:f+54,s=(a,b)=>T.MathUtils.smoothstep(t,a,b),pulse=(a,b,c)=>s(a,b)-s(b,c)
 let rev=t>=148&&t<307||t>=350&&t<398
 let pair=false,advance=s(8,51),fear=s(379,467),breathe=.012*sin(.092*t)+.021*pulse(195,206,237)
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
 n.face(.26-.24*relief+.068*shock,nv[0]*.379+.009+.023*shock,Math.min(1,blink+.136*relief),gaze,.093+.035*drop-.025*shock,.24+.28*shock,.67*relief-.045*shock,nv[1]*.86)
 if(spark){
    n.root.position.set(.01,0,.849)
    n.root.rotation.y=PI+.021
    n.idle();n.turn("Spine",.027,-.095,.033);n.turn("Head",-.045,.305,-.022);n.turn("Neck",.055,.095,.023)
    blink=step(f,11,13)-step(f,13,17)
    n.face(.036,.005,blink,.071,.035,.137,.26)
 }
 if(rev)fire(f+12,!spark)
 if(rev)Noah(f,spark?[.016,0,0,0]:nv,blink,spark?.11:gaze,.096+.052*drop-.051*shock,0,spark?.04:.186+.51*shock,spark?.22:.536*relief,pulse(151,167,193)-pulse(219,242,272))
 if(!rev){
    let a=m.pose
    Mother(t,mv,a.blink,a.gaze,a.pitch,a.anger,a.fear,0,pulse(74,95,122)-pulse(362,400,429))
 }
 key.position.set(rev?-.445:-.549,rev?1.956:1.818,rev?.276:.257)
 key.target.position.set(0,rev?1.561:1.41,rev?.876:-.232)
 key.color.setHex(graphic?0xffad6c:style==='B'?0xffcfaa:0xffc693)
 key.intensity=rev?.843:spark?.56:.87
 kicker.position.z=rev?1.442:-.63;kicker.intensity=graphic?1.41:.41
 r.toneMappingExposure=style==='B'?1.32:1.174;rim.intensity=rev?.364:.272
 if(spark)cam(.236,1.595,-.478,.113,1.521,.861,45-2*step(f,4,38),.009)
 else if(t<89)cam(.043-.17*advance,1.509+.018*sin(.064*t),1.121-.363*advance,-.084,1.352+.039*s(25,79),-.233,48-6*s(25,84),.023-.035*advance)
 else if(rev)cam(-.034-.051*s(195,252),1.589,.184+.049*s(214,274),.072+.031*s(191,241),1.583-.022*drop,.869,39-4*shock,-.013)
 else if(t<148)cam(-.202+.061*s(96,136),1.54,.577,-.014,1.448,-.176,39-3*s(115,149),.016)
 else if(pair)cam(-.366,1.571,1.253,-.014,1.47,-.144,33-.76*s(535,570),-.016)
 else cam(-.097+.223*fear,1.501,.638-.151*fear,-.044,1.463+.024*fear,-.12,37-6*fear-1.32*s(462,525),.012-.012*fear)
 w.focus.soft=t<18?2:pair?4:rev?8:6
 }
}
export async function create(o){
 switch(o.scene.id){
 case 'Lamp':case 'Study':return stage(o,(...a)=>family(...a,o.look?.direction))
 case 'Call':return stage(o,retreat)
 case 'Mirror':{
 let v=await direct({...o,scene:{...o.scene,start:300,design:o.look?.design}})
 return {dispose:v.dispose,draw(f){v.draw(278+(f-690+40*step(f,690,722))*.76)}}
 }
 default: return stage(o,(w,base)=>balcony(w,base,o.scene.id))
 }
}
