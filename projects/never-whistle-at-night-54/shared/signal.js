import * as T from "three"
import {V,group,mat,mesh,oval} from './cast.js'
import {box,light,flat,glow} from './night.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const Q=()=>new T.Quaternion(),E=(...a)=>Q().setFromEuler(new T.Euler(...a))
export function lighter(n){
 const d=n.positions,b=n.bones,k='RightHand'
 let f=d[k+'Middle1'].clone().sub(d[k]).normalize(),u=d[k+'Index1'].clone().sub(d[k+'Pinky1']),x=u.cross(f).normalize()
 const basis=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,f.clone().cross(x),f))
 const palm=group(b[k]);palm.quaternion.copy(n.rest[k]).invert().multiply(basis)
 const l=group(palm,.026,.005,.084),silver=mat(0xb3bab8,.24),red=mat(0xa4311c,.33),dark=mat(0x242328)
 mesh(l,new RoundedBoxGeometry(.023,.078,.032,3,.005),red)
 box(l,silver,0,.044,.006,.025,.021,.025)
 for(let i=-1;i<2;i++)box(l,dark,i*.006,.045,.019,.003,.008,.001)
 let wheel=mesh(l,new T.CylinderGeometry(.007,.007,.02,20),dark,0,.052,-.006);wheel.rotation.z=Math.PI/2
 box(l,red,0,.039,-.014,.017,.01,.019)
 const gas=group(l,0,.055,.009)
 let flame=mesh(gas,new T.LatheGeometry([[0,0],[.004,.003],[.005,.011],[.0032,.021],[.001,.038],[0,.044]].map(a=>new T.Vector2(...a)),16),flat(0xffeb9a))
 oval(gas,flat(0xfffced),0,.009,.002,.004,.009,.004)
 let fire=light(l,0,.091,.021,0xff9234,0,.94)
 let halo=glow(l,0,.075,.018,0xff992d,.198)
 function align(key,next,dir,q){
  let original=next?d[next].clone().sub(d[key]):d[key].clone().sub(d[b[key].parent.name])
  n.orient(key,Q().setFromUnitVectors(original.normalize(),dir.normalize().applyQuaternion(q)))
 }
 return (t,reply=false)=>{
  let s=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const lift=s(3,37)-s(78,106),arc=s(16,39)-s(41,75)
  const pulse=(a)=>s(a-4,a)-s(a+5,a+9),push=pulse(41)+pulse(61)
  let firelight=(s(40,42)-s(49,52))+(s(60,62)-s(69,72))
  let q=n.root.quaternion.clone().multiply(E(-.173*lift+.42*(1-lift),-.099-.18*lift,.084-.16*arc+.05*push))
  const target=n.root.localToWorld(V(-.183-.06*lift-.023*arc,1.013+.434*lift+.039*arc-.006*push,.266+.096*lift))
  n.reach('Right',target,q.clone().multiply(basis.clone().invert()))
  for(let j of ['Index','Middle','Ring','Pinky']){
   let a=k+j
   align(a+1,a+2,V(.022,.002,.011),q);align(a+2,a+3,V(.016,.001,-.015),q);align(a+3,null,V(-.005,.001,-.022),q)
  }
  let a=k+'Thumb'
  align(a+1,a+2,V(.018,.023,.004),q);align(a+2,a+3,V(.009,.014-.009*push,.026),q);align(a+3,null,V(-.009,-.012-.007*push,.022),q)
  gas.visible=firelight>.01;gas.scale.set(1,firelight*(1+.082*Math.sin(t*2)),1);flame.rotation.z=.13*Math.sin(t*.75)
  fire.intensity=firelight*.134;halo.material.opacity=.83*firelight
  l.visible=!reply
 }
}

