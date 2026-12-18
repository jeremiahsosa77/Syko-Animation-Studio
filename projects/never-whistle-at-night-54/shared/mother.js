import {skin,grip,eyePair} from './skin.js'
import * as T from "three";
import { V, group, mesh, mat, strand, oval } from "./cast.js";
import { random } from "./detail.js";
import { bones, N } from "./anatomy.js";
const { cos, sin, PI } = Math;
export async function mom(w, base) {
  const shape = await (await fetch(base + "assets/Mother.bin")).arrayBuffer();
  const root = group(w),
    geo = new T.BufferGeometry(),
    src = new Float32Array(shape, 0, N * 14);
  for (let [name, o, d] of [
    ["position", 0, 3],
    ["color", 3, 3],
    ["skinIndex", 6, 4],
    ["skinWeight", 10, 4],
  ]) {
    let a = [];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < d; j++) a.push(src[i * 14 + o + j]);
    geo.setAttribute(
      name,
      name === "skinIndex"
        ? new T.Uint16BufferAttribute(a, d)
        : new T.Float32BufferAttribute(a, d),
    );
  }
  geo.setIndex(new T.BufferAttribute(new Uint16Array(shape, N * 56), 1));
  geo.computeVertexNormals();
  let rig = new T.SkinnedMesh(
      geo,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.79,
        side: T.DoubleSide,
      }),
    ),
    b = {};
  root.add(rig);
  rig.frustumCulled = false;
  for (let [k, , v] of bones) {
    let t = (b[k] = new T.Bone());
    t.position.set(...v);
    t.name = k;
  }
  for (let [k, parent] of bones) {
    let up = b[parent];
    (up || rig).add(b[k]);
    if (up) b[k].position.sub(V(...bones.find((x) => x[0] === parent)[2]));
  }
  root.updateMatrixWorld(true);
  rig.bind(new T.Skeleton(Object.values(b)));
  let head = group(b.Head, -0.00073, -1.412295, -0.038335),
    r = random(526);
  const eyes=[],orbs=[];let hair = mat(0x2a1915),
    gold = mat(0xefab63, 0.28),
    wire = mat(0x47231f),
    coral = mat(0x853834),
    pupil = mat(0x1a1411);
  // Swept parting follows the temples and feeds into the low bun.
  const strands=[0x211817,0x35231c,0x422e26,0x604837,0x71645d].map(k=>mat(k,.59))
  for(let side of [-1,1]) for(let i=0;i<184;i++){
    let u=i/184,v=r(),k=side>0?.984:1
    let pts=[[-.022+.02*u,1.546+.057*u-.009*u**4,.15-.035*u],[.033*side,1.55+.058*u-.007*u**4+.006*side,.152-.046*u],[.067*side,1.53+.05*u,.121-.025*u],[.077*side,1.505+.049*u,.074-.032*u],[.072*side,1.486+.05*u,.013],[.044*side,1.493+.029*u,-.054]]
    if(side<0)pts[1]=[-.048,1.551+.045*u,.145-.045*u]
    pts.forEach(a=>{a[1]+=(r()-.5)*.003;a[2]+=(r()-.5)*.003})
    strand(head,strands[v<.51?0:v<.84?1:v<.97?2:i%5?3:4],pts,t=>.00021+(.00055+r()*.00095)*sin(PI*t))
  }
  oval(head, hair, 0, 1.562, 0.058, 0.085, 0.058, 0.089);
  oval(head, hair, 0, 1.477, -0.023, 0.082, 0.087, 0.062);
  oval(head, hair, -0.016, 1.55, -0.091, 0.072, 0.063, 0.056);
  for (let i = 0; i < 218; i++) {
    let a = r() * PI * 2,
      j = 0.91 + r() * 0.14;
    strand(
      head,
      i % 11 ? hair : mat(0x735249),
      [
        [0.076 * cos(a), 1.486 + 0.044 * sin(a), 0.072],
        [0.084 * cos(a) * j, 1.529 + 0.089 * sin(a), 0.032],
        [0.07 * cos(a), 1.534 + 0.065 * sin(a), -0.045],
        [0.047 * cos(a), 1.557 + 0.042 * sin(a), -0.106],
      ],
      0.0017 + r() * 0.003,
    );
  }
  strand(
    head,
    wire,
    [
      [-0.009, 1.492, 0.158],
      [0, 1.495, 0.161],
      [0.009, 1.492, 0.158],
    ],
    0.0014,
  );
  for (let s of [-1, 1]) {
    let x = s * 0.031;
    eyes.push(eyePair(head,s,orbs))
    let lens = mesh(
      head,
      new T.TorusGeometry(0.025, 0.00135, 8, 40),
      wire,
      x,
      1.49,
      0.155,
    );
    lens.scale.y = 0.78;
    strand(
      head,
      wire,
      [
        [s * 0.056, 1.497, 0.154],
        [s * 0.073, 1.5, 0.118],
        [s * 0.076, 1.485, 0.044],
      ],
      0.0017,
    );

    mesh(
      head,
      new T.TorusGeometry(0.013, 0.0019, 7, 24),
      gold,
      0.079 * s,
      1.446,
      0.038,
    ).rotation.y = s * 0.71;
  }
 for(let i=0;i<68;i++){
   let a=r(),side=i%2?1:-1
   strand(head,strands[i%24===0?4:i%3===0?2:1],[[.007*side,1.563+a*.046,.142-a*.053],[.049*side,1.562+a*.041,.135-.052*a],[.077*side,1.552+.028*a,.098-.046*a],[.083*side,1.519+.032*a,.049-.04*a],[.079*side,1.498+.019*a,.024-.059*a]],t=>.000068+.00065*sin(3.14*t))
  }
  const enamel=mat(0xc0927c,.45)
 const teeth=oval(head,enamel,0,1.432,.145,.018,.0032,.0038)
 const cavity=oval(head,mat(0x230b10),0,1.427,.139,.021,.008,.006)
 const morph=await skin(geo,base)
  let neck = group(b.Spine2);
  rig.updateMatrixWorld(true);
  rig.attach(neck);
  neck.position.set(0, 0, 0);
  b.Spine2.attach(neck);
  for (let s of [-1, 1]) {
    strand(
      neck,
      mat(0x9a3b31),
      [
        [s * 0.055, 1.344, -0.024],[s*.062,1.36,.032],[s*.062,1.336,.084],
        [s * 0.076, 1.3, 0.106],
        [s * 0.016, 1.19, 0.172],
        [s * 0.004, 1.069, 0.179],[s*.004,.963,.145],
      ],
      0.0135,
    );
    strand(
      neck,
      gold,
      [
        [s * .047, 1.364, .031],[s * 0.046, 1.356, 0.093],
        [s * 0.036, 1.319, 0.109],
        [0, 1.278, 0.142],
      ],
      0.0016,
    );
  }
  oval(neck, gold, 0, 1.275, 0.146, 0.009, 0.012, 0.006);
  let sandal = group(root),
    sole = mat(0x126761, 0.56),
    strap = mat(0xa97443);
  let contour = new T.Shape();
  contour.moveTo(-0.041, 0);
  contour.bezierCurveTo(-0.057, 0.095, -0.072, 0.23, -0.033, 0.242);
  contour.bezierCurveTo(0.103, 0.268, 0.036, 0.13, 0.038, 0);
  contour.bezierCurveTo(0.033, -0.045, -0.043, -0.039, -0.041, 0);
  mesh(
    sandal,
    new T.ExtrudeGeometry(contour, {
      depth: 0.013,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      bevelSegments: 4,
    }),
    sole,
  );
  for (let s of [-1, 1])
    strand(
      sandal,
      strap,
      [
        [s * 0.046, 0.083, 0.01],
        [s * 0.04, 0.122, 0.044],
        [s * 0.024, 0.151, 0.052],
        [0.005, 0.194, 0.033],
        [0.005, 0.194, 0.01],
      ],
      0.009,
    );
  let tip = group(b.RightHandIndex1, 0, -0.004, 0.007);
  const aim = (key, next, dir) =>
    b[key].quaternion
      .copy(b[key].parent.getWorldQuaternion(new T.Quaternion()).invert())
      .multiply(root.getWorldQuaternion(new T.Quaternion()))
      .multiply(
        new T.Quaternion().setFromUnitVectors(
          b[next].position.clone().normalize(),
          dir.normalize(),
        ),
      );
  for (let s of [-1, 1])
    for (let i = 0; i < 13; i++)
      strand(
        head,
        hair,
        [
          [0.015 * s, 1.572, 0.114],
          [0.065 * s, 1.541, 0.114],
          [0.081 * s, 1.475, 0.084],
          [s * (.076 + r() * .009), 1.421 + r() * .052, .053], [s*(.074+r()*.015),1.403+r()*.016,.029],
        ],
        t=>.00014+(.00068+r()*.00071)*(1-t*t),
      );
 const control=grip(b.RightHand,b,sandal)
 const damp=(x,d)=>Math.exp(-(x*x)/(d*d))
 return {root,rig,head,b,orbs,teeth,cavity,wave(t,v){
   sandal.visible=false
   let s=(a,b)=>T.MathUtils.smoothstep(t,a,b),up=s(10,31)-s(58,78),sweep=s(23,33)-1.55*s(33,43)+1.27*s(43,53)-.68*s(53,65)
   b.Spine.rotation.set(.023,.045,.043*up)
   b.Neck.rotation.set(.03+.111*(s(12,25)-s(25,37)),.017,-.113*up)
   b.Head.rotation.set(-.042,.07,.061)
   aim('RightArm','RightForeArm',V(-.053,-.247,.013))
   aim('RightForeArm','RightHand',V(-.066,-.233,-.068))
   aim('RightHand','RightHandMiddle1',V(-.076,-.177,.03))
   aim('LeftArm','LeftForeArm',V(.029+.072*up,-.215+.124*up,.074))
   aim('LeftForeArm','LeftHand',V(-.006-.041*sweep,-.14+.37*up,.105-.07*up))
   aim('LeftHand','LeftHandMiddle1',V(-.006-.06*sweep,.151,.033))
   for(let e of eyes)e(.018,-.029,0,.02,0,0)
   morph(v,0,0,0,0,.312);teeth.visible=v[0]>.14
 },act(f,v){
 const s=(a,c)=>T.MathUtils.smoothstep(f,a,c),pulse=(a,d)=>damp(f-a,d)
 const anger=.75-.34*s(58,90)+.526*s(95,118)-.935*s(138,215)
 const fear=s(368,442),dread=s(435,530),think=s(232,309)
 const dip=(a,t,c)=>s(a,t)-s(t,c)
 let blink=Math.max(...[22,84,127,199,258,336,407,495].map(t=>dip(t-2,t,t+4)))
 let breath=.007*sin(.093*f)+.027*pulse(92,6)-.022*pulse(408,15)+.009*pulse(508,11)
 let lean=.139*s(15,51)-.104*s(57,83)+.114*s(90,119)-.163*s(140,210)-.037*fear
 let lift=.12+.851*s(11,46)-.275*s(55,87)+.3*s(94,124)-.73*s(137,195)-.19*s(263,348)
 let scan=-.124+.187*s(15,41)-.231*s(68,92)+.199*s(100,127)+.142*s(270,333)+.136*s(369,401)-.263*s(427,474)
 b.Spine.rotation.set(lean*.44+breath,-.092+.101*think,.046-.069*s(36,104)+.043*fear)
 b.Spine2.rotation.set(.038+lean*.44,-.081*lift,-.054*lift+.021*dread)
 b.Neck.rotation.set(-.103-lean*.68+.079*pulse(88,8),.041+scan*.37,.064-.082*fear)
 b.Head.rotation.set(-.051+.052*pulse(47,4)+.092*pulse(82,9)+.047*pulse(130,6)-.041*fear+.035*dread,-.06+scan*.57,.023-.113*lift+.126*think-.139*fear)
 b.LeftArm.rotation.z=-.681-.037*lift
 b.LeftForeArm.rotation.set(-.249-.174*lift,-.448,.143)
 for(let k of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++)b['LeftHand'+k+i].rotation.x=.242
 aim("RightArm","RightForeArm",V(-.047,-.219,.014+.061*lift))
 aim("RightForeArm","RightHand",V(.081-.051*lift,-.129+.272*lift,.207))
 control(root,lift,dread,.102*pulse(53,10)-.092*pulse(103,6)+.069*pulse(130,9))
 let gaze=.067-.108*s(19,24)-.127*s(66,70)+.245*s(92,96)-.15*s(284,288)+.208*s(357,362)-.27*s(412,416)+.084*s(509,513)
 let pitch=-.026+.223*s(67,71)-.252*s(96,102)+.042*s(376,382)-.063*s(447,452)
 let wide=(.038+.53*fear+.163*dread-.118*pulse(91,12))*(1-blink)
 for(let eye of eyes)eye(gaze,pitch,blink,anger,fear,wide)
 v=v.slice();v[0]=v[0]*(.93-.22*dread)+.043*fear*(1-v[2])
 this.pose={blink,anger,fear,gaze,pitch,wide}
 morph(v,blink,anger,.18*think+.721*fear,wide,.058*pulse(169,13))
 teeth.visible=v[0]>.089;teeth.position.y=1.432+.00047*v[1];cavity.position.y=1.429-v[0]*.011
 }}
}
