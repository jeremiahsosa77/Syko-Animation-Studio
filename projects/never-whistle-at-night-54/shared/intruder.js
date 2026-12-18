import * as T from "three";
import { noah, V, mat, mesh, group, oval, entity, strand } from "./cast.js";
import { surface, random } from "./detail.js";
const { sin, cos, abs, PI, exp } = Math;
const smooth = T.MathUtils.smoothstep;
const Q = () => new T.Quaternion();
function tissue() {
  const r = random(802);
  const map = surface(512, (c, d) => {
    c.fillStyle = "#b6afa6";
    c.fillRect(0, 0, d, d);
    for (let j = 0; j < 18000; j++) {
      c.fillStyle = j % 3 ? "#685b551d" : "#efeacc19";
      c.beginPath();
      c.ellipse(d * r(), d * r(), 0.24 + 2 * r(), 0.6 + 6 * r(), r(), 0, 7);
      c.fill();
    }
    for (let j = 0; j < 197; j++) {
      let x = r() * d,
        y = r() * d;
      c.strokeStyle = "#34242b37";
      c.lineWidth = 0.3 + r();
      c.beginPath();
      c.moveTo(x, y);
      for (let i = 0; i < 30; i++) {
        x += r() * 5 - 2.4;
        y += r() * 3;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  });
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.00089,
    roughness: 0.71,
    color: 0x89857f,
    side: T.DoubleSide,
  });
}
// Rest-space orbital hollows, lower facial furrows and a pinched, crooked mandible.
function sculpt(e, skin) {
  const body = e.root.getObjectByName("Presence");
  const geo = body.geometry,
    a = geo.attributes.position,
    colors = [];
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i),
      u = abs(x);
    const front = smooth(z, 0.136, 0.189);
    const g = (cx, cy, w, h) =>
      exp(-(((u - cx) / w) ** 2 + ((y - cy) / h) ** 2));
    const socket = g(0.035, 2.162 + x * 0.072, 0.026, 0.024);
    const temple = g(0.066, 2.18, 0.027, 0.033),
      cheek = g(0.05, 2.125, 0.028, 0.012);
    const jaw = g(0.041, 2.082, 0.024, 0.034);
    const line = g(0, 2.073 - 0.216 * x, 0.032, 0.011);
    const lip = g(0.009, 2.082 - 0.21 * x, 0.033, 0.016);
    const crest = g(0.031, 2.19, 0.036, 0.013);
    const ridge = g(0, 2.138, 0.011, 0.031);
    const crown = smooth(y, 2.02, 2.16);
    const fissure =
      0.0017 * sin(x * 368 + 2 * cos(y * 40)) + 0.0013 * sin(y * 377 + x * 42);
    let depth =
      0.011 * crest -
      0.029 * socket -
      0.013 * temple +
      0.012 * cheek -
      0.016 * jaw +
      0.012 * ridge -
      0.015 * line +
      0.006 * lip +
      fissure;
    z += front * depth;
    x += front * (-0.07 * x + 0.005 * sin((y - 2.15) * 22));
    if (y > 1.88) x += 0.017 * sin((y - 1.88) * 13) * (1 - crown);
    a.setXYZ(i, x, y + 0.033 * crown * smooth(y, 2.18, 2.33), z);
    const stain =
      (0.17 + 0.82 * smooth(y, 1.89, 2.14)) *
      (1 - 0.97 * socket * front) *
      (1 - 0.92 * line * front) *
      (1 - 0.37 * jaw * front) *
      (1 - 0.34 * temple);
    colors.push(stain, stain * 0.97, stain * 0.88);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  body.material = skin.clone();
  body.material.vertexColors = true;
  const voidMat = mat(0x060508, 0.94);
  for (let i = 0; i < 2; i++) {
    const sign = i ? 1 : -1;
    const basin = oval(
      e.skull,
      voidMat,
      sign * 0.032,
      -0.006 + sign * 0.002,
      0.073,
      0.021,
      0.008,
      0.01,
    );
    basin.rotation.z = 0.21 * sign;
    const eye = e.eyes[i];
    eye.position.set(sign * 0.029, -0.006, 0.084);
    eye.scale.set(0.00143, 0.00113, 0.0011);
    eye.material.emissive.setHex(0x969182);
    eye.material.emissiveIntensity = 0.22;
  }
  strand(
    e.skull,
    voidMat,
    [
      [-0.032, -0.089, 0.08],
      [-0.017, -0.093, 0.083],
      [0.008, -0.095, 0.084],
      [0.023, -0.102, 0.077],
    ],
    (t) => 0.00025 + 0.00135 * sin(PI * t),
  );
  const r = random(38);
  for (let j = 0; j < 44; j++) {
    const side = j % 2 ? 1 : -1,
      x = (0.063 + 0.024 * r()) * side,
      y = 0.068 + r() * 0.07,
      L = 0.124 + r() * 0.244;
    strand(
      e.skull,
      mat(j % 3 ? 0x171816 : 0x332a23),
      [
        [x * 0.56, y, 0.023],
        [x, 0.045, 0.049],
        [x * 0.97, -0.017, 0.06],
        [x + 0.015 * sin(j), -0.081, 0.052],
        [x + 0.019 * cos(j), y - L, 0.022],
      ],
      (t) => 0.00024 + 0.0013 * (1 - t) * r(),
    );
  }
}
// Swept cross-sections keep the heel of the palm continuous with a long wrist.
function limb(parent, m, points) {
  const vertices = [],
    faces = [],
    uv = [],
    n = 18;
  const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => V(x, y, z)));

  const axis = V(0, 0, 1);
  for (let j = 0; j <= 6 * (points.length - 1); j++) {
    const t = j / 6,
      i = Math.min(points.length - 2, Math.floor(t));
    const point = path.getPoint(t / (points.length - 1));
    const mix = (k) => T.MathUtils.lerp(points[i][k], points[i + 1][k], t - i);
    const tangent = path.getTangent(t / (points.length - 1));
    const right = axis.clone().cross(tangent).normalize();
    axis.crossVectors(tangent, right).normalize();
    for (let k = 0; k < n; k++) {
      let a = (k / n) * 2 * PI;
      const p = point
        .clone()
        .addScaledVector(right, cos(a) * mix(3))
        .addScaledVector(axis, sin(a) * mix(4));
      vertices.push(...p);
      uv.push(0.5 + 0.45 * cos(a), t * 0.21);
      let u = j * n + k,
        v = j * n + ((k + 1) % n);
      if (j) faces.push(u - n, v - n, u, v - n, v, u);
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geom.setIndex(faces);
  geom.computeVertexNormals();
  return mesh(parent, geom, m);
}
function reach(world, skin) {
  const hand = group(world);
  skin = skin.clone();
  skin.color.setHex(0x554e49);
  limb(hand, skin, [
    [0.25, -0.41, 0.34, 0.033, 0.036],
    [0.13, -0.28, 0.22, 0.029, 0.024],
    [0.044, -0.15, 0.052, 0.024, 0.022],
    [0.016, -0.083, 0.01, 0.024, 0.016],
    [0, -0.048, 0, 0.044, 0.017],
    [0, 0.012, 0, 0.052, 0.017],
    [0, 0.037, 0, 0.044, 0.011],
    [0, 0.045, 0.003, 0.002, 0.001],
  ]);
  const fingers = [];
  for (let j = 0; j < 5; j++) {
    const thumb = j === 4,
      u = j - 1.5;
    const base = group(
      hand,
      thumb ? 0.022 : 0.022 * u,
      thumb ? -0.04 : 0.008 - 0.005 * abs(u),
      0.001,
    );
    const l = [0.151, 0.188, 0.212, 0.196, 0.128][j],
      w = j === 0 ? 0.008 : 0.0104;
    limb(base, skin, [
      [0, -0.012, 0.004, 0.001, 0.001],
      [0, 0.011, 0.003, w * 1.3, w],
      [0, 0.19 * l, -0.004, w * 1.27, w * 1.23],
      [0, 0.29 * l, -0.013, w * 0.92, w],
      [0.002, 0.43 * l, -0.02, w * 1.29, w * 1.31],
      [0.005, 0.54 * l, -0.022, w * 0.82, w * 0.8],
      [0.002, 0.74 * l, -0.034, w * 1.1, w],
      [0.002, 0.84 * l, -0.046, w * 0.73, w * 0.82],
      [0.001, 0.93 * l, -0.067, w * 0.57, w * 0.64],
      [0, 0.95 * l, -0.077, 0.0008, 0.001],
    ]);
    strand(
      base,
      mat(0x504a41),
      [
        [0, 0.025, -0.015],
        [0.002, 0.062, -0.026],
        [0.005, 0.119 * l * 5, -0.034],
      ],
      0.001,
    );
    fingers.push(base);
  }
  return (f) => {
    hand.visible = f >= 475;
    const emerge = smooth(f, 475, 520),
      grab = smooth(f, 516, 549);
    hand.position.set(
      3.56 + 0.287 * emerge + 0.082 * grab,
      0.862 + 0.262 * emerge + 0.143 * grab,
      5.21 - 0.132 * emerge - 0.344 * grab,
    );
    hand.rotation.set(
      -0.055 - 0.03 * grab,
      0.06 - 0.1 * grab,
      0.52 - 0.34 * emerge - 0.15 * grab,
    );
    fingers.forEach((o, j) => {
      o.rotation.z =
        j === 4
          ? -1.19 + 0.16 * grab
          : (1.5 - j) * (0.163 + 0.114 * emerge - 0.17 * grab);
      o.rotation.x =
        0.22 -
        0.06 * emerge -
        0.29 * smooth(f, 508 + 3 * j, 546) +
        0.092 * sin(j * 3.43);
    });
  };
}
// The index pad approaches the lip in local head space. Curled fingers stay below the chin.
function hush(skull, skin) {
  const hand = group(skull);
  const grey = skin.clone();
  grey.color.setHex(0x989483);
  const nail = mat(0x4a4039, 0.48);
  limb(hand, grey, [
    [-0.155, -0.35, -0.08, 0.018, 0.021],
    [-0.105, -0.24, -0.036, 0.022, 0.019],
    [-0.051, -0.16, -0.022, 0.021, 0.016],
    [-0.026, -0.123, -0.008, 0.037, 0.021],
    [-0.024, -0.085, -0.004, 0.039, 0.018],
    [-0.023, -0.073, -0.003, 0.029, 0.013],
    [-0.022, -0.069, 0, 0.004, 0.002],
  ]);
  limb(hand, grey, [
    [0.002, -0.111, -0.004, 0.008, 0.009],
    [0.004, -0.079, 0.001, 0.011, 0.011],
    [0.005, -0.052, 0.003, 0.008, 0.008],
    [0.004, -0.026, 0.004, 0.009, 0.009],
    [0.001, 0.006, 0.003, 0.0065, 0.0065],
    [0, 0.022, 0, 0.0078, 0.0078],
    [-0.002, 0.041, -0.005, 0.0059, 0.0065],
    [-0.003, 0.052, -0.011, 0.002, 0.001],
  ]);
  strand(
    hand,
    nail,
    [
      [-0.002, 0.032, 0.001],
      [-0.003, 0.045, -0.003],
      [-0.003, 0.054, -0.011],
    ],
    (t) => 0.0002 + 0.0037 * (1 - t),
  );
  for (let j = 0; j < 3; j++) {
    const x = -0.015 - 0.018 * j,
      y = -0.073 - 0.008 * j;
    limb(hand, grey, [
      [x, -0.117, 0, 0.008, 0.009],
      [x, y, 0.003, 0.01, 0.01],
      [x - 0.004, y + 0.014, 0.018, 0.009, 0.009],
      [x - 0.002, y + 0.005, 0.031, 0.008, 0.008],
      [x + 0.002, y - 0.021, 0.032, 0.007, 0.007],
      [x + 0.005, y - 0.038, 0.021, 0.004, 0.004],
    ]);
  }
  return (frame) => {
    const lift = smooth(frame, 344, 388),
      drop = smooth(frame, 421, 463);
    hand.visible = frame > 343 && frame < 464;
    hand.position.set(
      0.002 - 0.127 * (1 - lift) - 0.105 * drop,
      -0.114 - 0.206 * (1 - lift) - 0.218 * drop,
      0.103 + 0.036 * (1 - lift) + 0.023 * drop,
    );
    hand.rotation.set(-0.015, 0.09, 0.06 - 0.31 * (1 - lift) + 0.12 * drop);
  };
}
export async function intruder(world, base, design) {
  if(design!==0)return mimic(world,base,design)
  const e = await entity(world, base),
    skin = tissue();
  sculpt(e, skin);
  const act = reach(world, skin),
    finger = hush(e.skull, skin);
  const key = new T.PointLight(0xd0e2cd, 0, 1.18);
  key.position.set(3.93, 1.665, 5.017);
  world.add(key);
  return {
    show(on) {
      e.root.visible = on;
      key.visible = on;
      if (!on) act(0);
    },
    pose(frame, alternate, story = 0) {
      const strike = 0.16 * smooth(story, 1865, 1881);
      const f = frame + 60;
      const lean = smooth(frame, 318, 464),
        tilt = alternate
          ? smooth(f, 459, 515)
          : 0.19 * smooth(frame, 321, 384) + 0.22 * smooth(frame, 418, 462);
      e.root.position.set(
        3.734 + 0.111 * lean + 0.047 * strike,
        -0.415 - 0.031 * lean - 0.084 * strike,
        5.71 - 0.157 * lean - 0.235 * strike,
      );
      e.root.rotation.y = PI;
      e.neck.rotation.set(1.11 + 0.26 * lean, 0, 0.1 - 0.087 * lean);
      e.skull.quaternion
        .copy(e.neck.quaternion)
        .invert()
        .multiply(
          Q().setFromEuler(
            new T.Euler(0.192 + 0.17 * lean, -0.148, -0.127 + 0.685 * tilt),
          ),
        );
      key.intensity = 0.001 + 0.023 * smooth(frame, 319, 371);
      finger(alternate ? 0 : frame);
      act(469 + (Math.min(frame,437)-413)*2.44);
    },
    ui,
  };
}

async function mimic(w,base,design){
 const a=await noah(w,base),wet=design===1,r=random(883),skin=tissue()
 const hair=[0x121312,0x191918,0x27221e,0x252120].map(c=>mat(c,.231))
 a.locks.forEach((l,i)=>{l.visible=!wet && i%6!==4})
 for(let j=0;j<(wet?242:56);j++){
  let side=r()>.54?1:-1,t=r(),length=(wet?.123:.058)+.114*r(),x=side*(.019+.068*t)
  let z=.148-.039*t
  strand(a.head,hair[j%4],[[x*.32,1.738,.063],[x*.71,1.727,.12],[x,1.689,z],[x+.007*side,1.67-length*.31,z+.006],[x+.012*side,1.672-length*.78,z+.012],[x+.015*side+.004*sin(j),1.68-length,z+.008]],u=>.00019+.0026*(1-u)**1.42)
 }
 for(let o of a.skins){
   let g=o.geometry,p=g.attributes.position
   o.material=o.material.clone();o.material.color.setHex(wet?0x8a9f9d:0x819a9c)
   o.material.roughness=.56
   for(let j=0;j<p.count;j++){
     let x=p.getX(j),y=p.getY(j),z=p.getZ(j)
     if(y<1.45){if(g.attributes.color && y<1.411)g.attributes.color.setXYZ(j,.011,.014,.017);continue}
     let front=smooth(z,.074,.12),cheek=exp(-(((y-1.593)/.046)**2)),lid=exp(-(((y-1.635)/.02)**2))
     let fade=front*smooth(y,1.46,1.525)
     if(!wet && g.attributes.color){
       // Narrow spill from the window across the temple, keep features inside shadow.
       const mask=1-.88*front*smooth(y,1.514,1.578)*(1-smooth(x-.62*(y-1.62),.034,.061))
       let c=g.attributes.color
       c.setXYZ(j,c.getX(j)*mask,c.getY(j)*mask,c.getZ(j)*mask)
     }
     const pull=(wet?.026:.006)*cheek*fade
     p.setXYZ(j,x*(1-.14*cheek*fade)+(wet?.002:.011)*lid*fade,y-pull+(wet?.002:.008)*Math.sign(x)*lid*fade,z-.011*cheek*fade-.012*lid*fade)
   }
   p.needsUpdate=true;g.computeVertexNormals()
 }
 a.eyes.forEach((v,i)=>{
   v.position.z-=.016;v.position.x+=(wet?0:.011);v.position.y+=(i?1:-1)*(wet?.002:.008)
   v.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiplyScalar(wet?.05:.113)}})
   a.brows[i].position.x+=(wet?0:.009)
 })
 for(let i of [-1,1]){
    let socket=oval(a.head,mat(0x130d0b,.72),i*.031+(wet?0:.01),1.636+i*(wet?.002:.008),.134,.019,.0096,.004)
    socket.rotation.z=i*.16
    if(i<0||wet)oval(a.head,mat(0x878772,.27),i*.03+(wet?0:.01),1.636+i*(wet?.002:.008),.138,.00141,.00152,.00097)
  }
  let skull=group(a.head,0,1.644,.079)
 let f=hush(skull,skin),arm=reach(w,skin)
 const blue=new T.PointLight(0xb4d3d8,.001,1.2),rim=new T.PointLight(0x6e929e,.03,1.3)
 blue.position.set(3.966,1.54,5.022);rim.position.set(3.483,1.554,5.557)
 w.add(blue,rim)
 return {ui,show(on){a.root.visible=blue.visible=rim.visible=on;if(!on)arm(0)},
 pose(t){
  const lean=smooth(t,316,411),catchUp=smooth(t,406,433)
  a.idle()
  a.root.rotation.y=PI
  a.root.scale.set(wet?.869:1,wet?1.27:1.047,1)
  a.turn('Spine',.265,.06,.021);a.turn('Neck',.218,-.104,-.135)
  a.turn('Head',-.014+.021*lean,-.376+.097*lean,(wet?.15:-.171)+.087*catchUp)
  a.face(.015,.033,0,-.087,.121,.071,(wet?0:1.43)*smooth(t,346,396))
  a.teeth.visible=a.mouth.visible=false
  a.root.position.set(0,0,0)
  let offset=a.head.localToWorld(V(0,1.63,.14))
  a.root.position.copy(V(3.791+.032*lean,1.439-.025*lean,5.237-.085*lean-.036*catchUp)).sub(offset)
  blue.intensity=.0001+.016*smooth(t,320,382)
  rim.intensity=.003+.058*smooth(t,300,354)
  f(t)
  arm(469+(Math.min(t,437)-413)*2.44)
 }}
}


function ui(c, w, h, f) {
      c.save();
      c.scale(w / 540, h / 960);
      c.fillStyle = "#020607ae";
      c.fillRect(0, 0, 540, 60);
      c.fillRect(0, 817, 540, 143);
      c.strokeStyle = "#d5dcdbe0";
      c.lineWidth = 3;
      const ring = (x, y, r) => {
        c.beginPath();
        c.arc(x, y, r, 0, 2 * PI);
        c.stroke();
      };
      ring(270, 889, 46);
      c.fillStyle = "#e5e9e6";
      ring(270, 889, 38);
      c.fill();
      c.font = "bold 15px Arial";
      c.textAlign = "center";
      c.fillStyle = "#f4d58a";
      c.fillText("PHOTO", 270, 804);
      c.font = "14px Arial";
      c.fillStyle = "#dfdfdf";
      c.fillText("VIDEO", 175, 804);
      c.fillText("PORTRAIT", 376, 804);
      const flip = smooth(f, 263, 268) - smooth(f, 277, 284);
      c.save();
      c.translate(452, 888);
      c.rotate(PI * smooth(f, 268, 284));
      c.fillStyle = flip > 0.55 ? "#e4c886" : "#393f45";
      ring(0, 0, 37);
      c.fill();
      c.lineWidth = 3.3;
      c.strokeStyle = c.fillStyle = flip > 0.55 ? "#10161a" : "#eeeeec";
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        c.arc(0, 0, 19, -2.94, -0.45);
        c.stroke();
        c.beginPath();
        c.moveTo(21, -3);
        c.lineTo(22, -19);
        c.lineTo(9, -11);
        c.fill();
        c.rotate(PI);
      }
      c.restore();
      if (flip > 0) {
        c.globalAlpha = flip * 0.8;
        ring(452, 888, 39 + 22 * smooth(f, 267, 280));
        c.globalAlpha = 1;
      }
      c.font = "bold 17px Arial";
      c.fillText("1\u00d7", 270, 755);
      c.font = "bold 18px Arial";
      c.fillText(f < 278 ? "REAR CAMERA" : "FRONT CAMERA", 270, 38);
      if (f < 367) {
        const lock = smooth(f, 316, 343);
        const y = f < 278 ? 450 : 614 - 314 * lock,
          x = f < 278 ? 270 : 105 + 302 * lock;
        c.globalAlpha =
          f < 278
            ? smooth(f, 233, 244) - smooth(f, 259, 271)
            : smooth(f, 281, 294) - smooth(f, 353, 367);
        c.strokeStyle = "#ecdc9aab";
        c.lineWidth = 1.6;
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            c.beginPath();
            c.moveTo(x + 61 * a, y + 79 * b);
            c.lineTo(x + 84 * a, y + 79 * b);
            c.lineTo(x + 84 * a, y + 54 * b);
            c.stroke();
          }
      }
      c.restore();
    }