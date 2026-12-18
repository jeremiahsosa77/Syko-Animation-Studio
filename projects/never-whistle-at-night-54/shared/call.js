import * as T from 'three'
import {entry} from './door.js'
import {handset} from './direct.js'
import {group,noah,V,mat} from './cast.js'
import {hold} from './hold.js'
import {light,box} from './night.js'
const {sin,cos,PI}=Math

export async function retreat(w,base,id,r,eye){
 const back=group(w),actors=group(w)
 const door=await entry(back,base,12)
 door.userData.bolt.rotation.z=PI/2
 const n=await noah(actors,base),{phone,c,t}=handset(actors)
 const key=light(w,-.96,1.5,1.291,0xffad68,1.22,3.1)
 light(w,.56,1.87,.571,0x8fd6ff,.628,2.34)
 light(w,-.84,2.04,2.11,0x83d2f6,.79,2)
 w.add(new T.HemisphereLight(0x91bad7,0x805453,.21))
 const led=light(w,0,0,0,0xcbe7ff,.014,.48)
 box(back,mat(0x422f2b),0,-.066,1.6,4.9,.13,3.2)
 const photo=document.createElement('canvas')
 photo.width=540;photo.height=960
 function mark(x,y,w,h,r,col){
   c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function text(s,x,y,font,col='#f2f3ee'){
   c.font=font+'px Arial';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y)
 }
 function ui(f){
   c.clearRect(0,0,720,1480)
   mark(0,0,720,1480,68,'#101922')
   c.save();c.clip()
   text('12:48',113,76,'bold 39')
   mark(585,44,72,30,8,'#ceddda');mark(593,51,55,16,4,'#101922')
   mark(287,30,146,36,18,'#050b0f')
   if(f<108){
    mark(198,279,324,324,162,'#324c5c')
    text('M',360,505,'bold 190')
    text('Mom',360,751,'bold 127')
    text('MOBILE',360,840,'bold 43','#9ab7c8')
    mark(126,976,468,166,86,'#47d798')
    text('Call',386,1090,'bold 87','#0d2b29')
    c.save();c.translate(224,1059);c.rotate(-.8)
    for(let y of [-33,20])mark(-11,y,30,20,6,'#0d2b29')
    mark(-11,-29,13,65,6,'#0d2b29')
    c.restore()
   }else{
    c.save();c.translate(0,-180*(1-T.MathUtils.smoothstep(f,108,112)))
    text('Unknown',360,182,'bold 62')
    mark(34,237,652,729,34,'#08121c');c.save();c.clip()
    c.drawImage(photo,0,159,540,604,34,237,652,729);c.restore()
    text("Don't turn around.",360,1072,'bold 71')
    mark(93,1174,534,126,63,'#2c4658')
    text('Camera',403,1259,'bold 60')
    mark(180,1215,88,58,12,'#eef4ee');mark(201,1203,44,19,5,'#eef4ee')
    mark(204,1225,40,40,20,'#2c4658')
    c.restore()
   }
   mark(232,1440,256,11,6,'#dce6e8');c.restore()
   t.needsUpdate=true
 }
 function move(f){
   const s=(a,b)=>T.MathUtils.smoothstep(f,a,b),pulse=(a,b,d)=>s(a,b)-s(b,d)
   let recoil=pulse(100,104,118),buzz=sin(f*2.3)*pulse(106,110,121)
   const z=.583+.46*s(2,25)+.457*s(19,44)+.324*s(36,65)+.088*s(98,119)
   const x=-.279+.113*s(6,30)-.067*s(23,44)+.07*s(44,68)+.008*sin(f*.115)
   let y=1.646+.013*pulse(5,15,25)+.019*pulse(24,34,44)+.016*pulse(46,51,60)+.004*cos(f*.115)
   let up=s(39,70),lift=s(150,179)
   n.root.position.set(x,y-1.646,z)
   n.root.rotation.y=PI
   n.idle();n.turn('Spine',.041+.04*recoil);n.turn('Head',.062+.192*up-.098*lift,.035+.052*recoil,-.042)
   phone.position.set(x-.074+.004*sin(f*.142)+buzz*.0023,y-.552+.421*up+.082*lift-.017*recoil+.002*cos(f*.171),z-.411+.059*up-.093*lift)
   phone.rotation.set(-.405+.096*up+.278*lift+.037*recoil,.137+.017*sin(f*.064),-.092+.085*up-.033*recoil+.021*cos(f*.156))
   phone.visible=f>=39
   hold(n,phone, .676*pulse(79,101,118)+pulse(149,166,177))
   led.position.copy(phone.position).add(V(0,0,.052))
   ui(f)
   return {x,y,z,s,recoil,up,lift}
 }
 move(99)
 const rear=new T.PerspectiveCamera(48,9/16,.01,10)
 rear.position.set(-.659,1.954,2.83);rear.lookAt(-.261,1.418,1.525);rear.rotateZ(-.068)
 r.toneMappingExposure=2.31
 r.render(w,rear)
 photo.getContext('2d').drawImage(r.domElement,0,0,540,960)
 w.focus={actors,back,soft:0}
 return (frame,cam)=>{
   const f=frame-510,{x,y,z,s,up,recoil,lift}=move(f)
   r.toneMappingExposure=1.173+.252*(1-up)
   const fcs=s(51,79),peek=s(9,37)
   const v=V(x+.004-.049*fcs,y-.047,z-.173-.026*fcs)
   const target=V(-.352+.212*peek,1.151+.345*peek,.113)
   target.lerp(phone.position.clone().add(V(.006,.007+.009*recoil,0)),s(41,76))
   eye.near=.091;actors.visible=true;n.root.visible=f>=42
   cam(...v,...target,34+32*peek-6*fcs-6*s(104,146)+4*recoil+.5*sin(f*.23),.013+.022*sin(.152*f)*(1-up)-.029*recoil)
   w.focus.soft=6*fcs
   return ctx=>{
     if(f>=172){ctx.fillStyle='rgba(1,5,9,'+s(172,179)+')';ctx.fillRect(0,0,540,960)}
   }
 }
}
