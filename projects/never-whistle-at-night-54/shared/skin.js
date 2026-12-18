import * as T from 'three'
import {V,mesh,oval,group,mat,strand} from './cast.js'
import {random} from './detail.js'
const {cos,sin,exp,abs}=Math
export function eyePair(head,side,orbs){
 const x=.02885*side,y=1.49345,z=.12562
 let pivot=group(head,x,y,z)
 orbs.push(pivot)
 oval(pivot,mat(0xc8b9ad,.31),0,0,0,.0141,.0141,.0141)
 oval(pivot,mat(0x251712,.4),0,0,.01322,.00567,.00569,.00107)
 oval(pivot,mat(0x0b090a,.21),0,0,.01411,.00339,.00345,.00042)
 oval(pivot,new T.MeshBasicMaterial({color:0xffdfab}),-.00184,.00161,.01445,.00063,.00059,.0003)
 oval(pivot,new T.MeshBasicMaterial({color:0x94bace}),.00281,.00151,.01419,.00032,.00032,.00019)
 let brow=group(head,x,1.511,.152),r=random(side>0?432:534)
 for(let i=0;i<25;i++){
 const n=r()*.0038
 strand(brow,mat(i%4?0x35231b:0x231e1c),[[-side*(.013+r()*.004),.001+n+r()*.001,.004],[0,.004+n,.002],[.011*side,.005+n,-.003],[.024*side,n-.0008,-.014]],t=>.00027*(.67+.56*sin(t*3.14)-.37*t))}
 const lash=group(head,x,1.4886,.1417)
 strand(lash,mat(0x392625),[[-.014*side,.002,.002],[-.006*side,.0079,.0005],[.003*side,.0084,.00014],[.011*side,.006,-.003],[.017*side,.003,-.007]],u=>.00008+.00049*sin(u*2.91))
 const glass=mesh(head,new T.CircleGeometry(.0247,48),new T.MeshPhysicalMaterial({color:0x7596b1,opacity:.059,transparent:true,roughness:.08,depthWrite:false}),side*.031,1.49,.155)
 glass.scale.y=.78;glass.visible=false
 return (gaze,pitch,blink,anger,worry,wide)=>{
    pivot.rotation.set(pitch,gaze-side*.018,0)
    brow.position.y=1.511-.005*anger+.003*worry+.002*wide+(side>0?.001:0)
    brow.rotation.z=side*(.16*anger-.27*worry-.103*wide)
    lash.scale.y=1-1.05*blink+.29*wide-.12*anger
 }
}
export async function skin(geo,base){
 let pos=geo.attributes.position,color=geo.attributes.color
 let units=Object.values(await (await fetch(base+'assets/face.json')).json())
 let r=random(320),G=(a,b)=>exp(-a*a-b*b)
 for(let j=0;j<pos.count;j++){
    let x=pos.getX(j),a=abs(x),y=pos.getY(j),z=pos.getZ(j)
    if(y>1.388 && z>.07){
     let shadow=G((a-.031)/.021,(y-1.492)/.012)
     let line=G((a-.032)/.018,(y-1.478-.035*a)/.002)
     let lip=G((a/.024)**2,(y-1.432+.001*sin(a*205))/.0067)
     let cheek=G((a-.041)/.02,(y-1.467)/.017),fold=G((a-.024+(y-1.441)*.54)/.003,(y-1.442)/.022)
     let creases=G((a-.048)/.018,(y-1.484+.003*sin(96*a))/.0014)+.67*G((a-.045)/.014,(y-1.481+.004*sin(81*a))/.0012)
     let m=1-.36*shadow-.125*line-.22*fold-.142*creases+.037*(r()-.5)
     if(z>.116)color.setXYZ(j,(.54-.22*lip+.046*cheek)*m,(.259-.2*lip-.043*cheek)*m,(.155-.096*lip)*m)
     
     if(y>1.52&&y<1.569&&z>.094)color.setXYZ(j,.438,.207,.121)
    }else if(y>1.293 && y<1.392 && a<.096 && z>.002 && y>1.299+6*x*x){
      color.setXYZ(j,.446,.204,.128)
    }else if(y<1.35&&y>.78&&a<.39){
      let fold=.58+.145*sin(y*87-23*x+sin(38*x))+.061*sin(y*196+13*x)
      color.setXYZ(j,.29*fold,.042*fold,.035*fold)
    }
 }
 let original=pos.array.slice()
 return (v,blink,angry,worry,wide,smile)=>{
 let [jaw,purse,close,spread]=v
 let factors=[blink,blink*.995,wide*.84,wide*.77,angry*.82,angry*.98,worry*.97,worry*.85,jaw*.665,close*.48,purse*.84,spread*.56,smile,.23*worry,.078*purse,angry*.23,angry*.17]
 pos.array.set(original)
 for(let i=0;i<units.length;i++){
  let amount=factors[i]*.1
  if(!amount)continue
  for(let [k,x,y,z] of units[i]){
    let j=k*3
    pos.array[j]+=x*amount;pos.array[j+1]+=y*amount;pos.array[j+2]+=z*amount
  }
 }
 pos.needsUpdate=true;geo.computeVertexNormals()
 }
}
export function grip(hand,b,sandal){
 // Calibrate palm space once from the weighted rig. Index to little finger sets the upward axis.
 const pt=k=>V(...b['RightHand'+k+'1'].position)
 const forward=pt('Middle').normalize(),up=pt('Index').sub(pt('Pinky')).normalize(),out=forward.clone().cross(up).normalize()
 const basis=new T.Matrix4().makeBasis(forward,out.clone().cross(forward),out)
 const palm=group(hand)
 palm.quaternion.setFromRotationMatrix(basis)
 palm.add(sandal);sandal.position.set(.056,-.012,.006);sandal.scale.set(.85,1,.76)
 function axis(k,dir){
 let bone=b[k],tail=bone.children.find(a=>a.isBone)
 let rest=(tail?.position||bone.position).clone().normalize()
 bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(palm.getWorldQuaternion(new T.Quaternion())).multiply(new T.Quaternion().setFromUnitVectors(rest,dir.normalize()))
 }
 for(let [i,k] of ['Index','Middle','Ring','Pinky'].entries()){
 let key='RightHand'+k
 axis(key+1,V(.007-i*.002,.003-i*.001,.021));axis(key+2,V(-.017,.002-i*.001,.009));axis(key+3,V(-.016,.001,-.005))
 }
 axis('RightHandThumb1',V(.013,.023,.018));axis('RightHandThumb2',V(.021,-.005,.013));axis('RightHandThumb3',V(.021,-.006,0))
 return (root,raise,fear,tilt)=>{
 let rot=new T.Quaternion().setFromEuler(new T.Euler(-.185+raise*.086,.438-.35*fear,.592-.339*raise+tilt))
 hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(root.getWorldQuaternion(new T.Quaternion())).multiply(rot).multiply(palm.quaternion.clone().invert())
 }
}
