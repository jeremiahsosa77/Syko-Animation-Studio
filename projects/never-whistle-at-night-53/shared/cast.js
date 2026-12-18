import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { groom, finish, surface, random } from "./detail.js";
export const V = (...a) => new T.Vector3(...a);
export const mat = (color, roughness = 0.75) =>
  new T.MeshStandardMaterial({ color, roughness });
export function group(p, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
export function mesh(p, geo, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(geo, m);
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export function oval(p, m, x, y, z, w, h, d) {
  let o = mesh(p, new T.SphereGeometry(1, 32, 24), m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
const pi = Math.PI,
  { sin, cos } = Math;
function tube(points, radius, n = 12, sides = 6) {
  let c = new T.CatmullRomCurve3(points.map((p) => V(...p))),
    geo = new T.TubeGeometry(c, n, 1, sides),
    a = geo.attributes.position;
  for (let i = 0; i <= n; i++) {
    let q = c.getPointAt(i / n),
      r = typeof radius === "function" ? radius(i / n) : radius;
    for (let j = 0; j <= sides; j++) {
      let k = i * (sides + 1) + j,
        b = V().fromBufferAttribute(a, k).sub(q).multiplyScalar(r).add(q);
      a.setXYZ(k, b.x, b.y, b.z);
    }
  }
  return geo;
}
export function strand(p, m, pts, r) {
  return mesh(p, tube(pts, r), m);
}
export async function noah(parent, base) {
  const rig = (await new GLTFLoader().loadAsync(base + "assets/Noah.glb"))
    .scene;
  const root = group(parent);
  root.add(rig);
  rig.updateMatrixWorld(true);
  let bones = {},
    skins = [];
  rig.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
    if (o.isSkinnedMesh) {
      skins.push(o);
      o.frustumCulled = false;
      o.material.metalness = 0;
      o.material.roughness = 0.78;
    }
  });
  const rest = {};
  for (let [k, b] of Object.entries(bones))
    rest[k] = b.getWorldQuaternion(new T.Quaternion());
  function turn(k, x = 0, y = 0, z = 0) {
    let b = bones[k],
      q = new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
    b.quaternion
      .copy(rest[b.parent.name]?.clone().invert() ?? new T.Quaternion())
      .multiply(q)
      .multiply(rest[k]);
  }
  let head = group(rig);
  bones.Head.attach(head);
  finish(skins);
  oval(head, mat(0x21130f), 0, 1.695, 0.048, 0.084, 0.075, 0.101);
  const hairSet=head.children.length;groom(head);const locks=head.children.slice(hairSet);
  const rng = random(57);
  const iris = surface(256, (c, d) => {
    c.translate(128, 128);
    c.fillStyle = "#241511";
    c.fillRect(-128, -128, 256, 256);
    for (let j = 0; j < 1400; j++) {
      c.rotate(rng() * 0.019);
      c.strokeStyle = ["#ad734494", "#563419bb", "#daa16358", "#23110c6b"][
        j % 4
      ];
      c.beginPath();
      c.moveTo(51, rng() * 4);
      c.lineTo(90 + rng() * 29, rng() * 5);
      c.stroke();
    }
    c.beginPath();
    c.arc(0, 0, 66, 0, 7);
    c.fillStyle = "#090708";
    c.fill();
  });
  iris.colorSpace = T.SRGBColorSpace;
  const eyes = [],
    brows = [],
    lids = [];
  for (let s of [-1, 1]) {
    let eye = group(head, 0.0305 * s, 1.637, 0.1285);
    eyes.push(eye);
    oval(eye, mat(0xbeb6b1, 0.54), 0, 0, 0, 0.0176, 0.016, 0.0177);
    mesh(
      eye,
      new T.CircleGeometry(0.0074, 48),
      new T.MeshPhysicalMaterial({
        map: iris,
        roughness: 0.46,
        specularIntensity: 0.013,
        clearcoat: 0.015,
        clearcoatRoughness: 0.19,
      }),
      0,
      0,
      0.0179,
    );
    const film = new T.MeshPhysicalMaterial({
      color: 0x554337,
      transparent: true,
      opacity: 0.042,
      clearcoat: 0.24,
      roughness: 0.27,
      depthWrite: false,
    });
    oval(eye, film, 0, 0, 0.0177, 0.008, 0.008, 0.00145);
    oval(
      eye,
      new T.MeshBasicMaterial({ color: 0xfff3dc }),
      -0.0029,
      0.00255,
      0.0195,
      0.00113,
      0.00073,
      0.00035,
    );
    oval(
      eye,
      new T.MeshBasicMaterial({ color: 0x8ebad9 }),
      0.0036,
      0.0023,
      0.01899,
      0.00029,
      0.00047,
      0.00022,
    );
    let lid = group(head, 0.03 * s, 1.635, 0.15);
    lids.push(lid);
    strand(
      lid,
      mat(0x381d18),
      [
        [-0.015 * s, -0.0006, -0.002],
        [-0.01 * s, 0.004, -0.0002],
        [0, 0.0078, 0.0005],
        [0.009 * s, 0.007, -0.001],
        [0.016 * s, 0.004, -0.005],
        [0.02 * s, 0.003, -0.008],
      ],
      (t) => 0.00012 + 0.00084 * sin(t * 3.14),
    );
    let brow = group(head, 0.031 * s, 1.662, 0.155);
    brows.push(brow);
    for (let i = 0; i < 35; i++) {
      const y = rng() * 0.0075;
      strand(
        brow,
        mat(i % 3 ? 0x261611 : 0x41271b),
        [
          [-s * (0.023 - rng() * 0.005), y, -0.0002],
          [-s * 0.012, y + 0.0015 + rng() * 0.002, 0.003 + rng() * 0.0008],
          [s * 0.004, y + 0.004, -0.0004],
          [s * 0.017, y * 0.65 + 0.001, -0.008],
          [s * (0.021 + rng() * 0.005), y * 0.28 - 0.005, -0.017],
        ],
        (t) => 0.00039 * (1.13 - t),
      );
    }
  }
  oval(head, mat(0x44231c), 0.043, 1.617, 0.139, 0.0014, 0.0014, 0.0014);
  const mouth = oval(head, mat(0x190810), 0, 1.561, 0.146, 0.019, 0.009, 0.004);
  const teeth = oval(
    head,
    mat(0xbda998),
    0,
    1.569,
    0.148,
    0.014,
    0.003,
    0.0028,
  );
  let lips=[]
  for(let o of skins){
   let a=o.geometry.attributes.position
   for(let j=0;j<a.count;j++){
    let x=a.getX(j),y=a.getY(j),z=a.getZ(j)
    if(z>.102&&y>1.526&&y<1.61&&Math.abs(x)<.063)
     lips.push([a,j,x,y,z,Math.exp(-(((Math.abs(x)-.021)/.014)**2+((y-1.569)/.017)**2)),Math.exp(-((x/.026)**2+((y-1.569)/.011)**2))])
   }
  }
  function face(fear = 0, jaw = 0, blink = 0, gaze = 0, down = 0, worry = 0, smile=0,purse=0) {
    for(let [a,j,x,y,z,m,h] of lips){
      a.setXYZ(j,x*(1-.284*m*purse),y+m*.0062*(x>0?1:.37)*smile,z+.006*purse*h);a.needsUpdate=true
    }
    for (let o of skins)
      if (o.morphTargetInfluences)
        o.morphTargetInfluences.splice(
          0,
          5,
          jaw,
          fear * 0.32,
          blink * (0.91 - 0.09 * fear) + 0.09 * (1 - fear),
          fear,
          Math.max(worry, fear) * 0.8,
        );
    teeth.scale.y =
      0.0028 * T.MathUtils.smoothstep(jaw, 0.055, 0.155) + 0.00001;
    teeth.visible = jaw > 0.055; teeth.position.z=.147-.006*jaw;
    mouth.visible = jaw > 0.065;
    mouth.position.y = 1.569 - jaw * 0.016;
    mouth.scale.y = 0.002 + jaw * 0.021;
    mouth.scale.x = 0.0155;
    mouth.position.z = 0.145 - jaw * 0.018;
    eyes.forEach((o, i) => {
      o.rotation.set(down - 0.034, gaze + (i ? .034 : -.034), 0);
      o.scale.y = 1 - 0.88 * blink;
      lids[i].scale.y = 0.89 + 0.41 * fear - (1.58 + 0.27 * fear) * blink;
      let b = brows[i];
      b.position.y =
        1.652 + fear * 0.004 - worry * (i ? 0.004 : -0.0015) - blink * 0.001;
      b.rotation.z = (i ? 1 : -1) * (-0.32 * fear + (i ? 0.25 : 0.085) * worry);
    });
  }
  function idle() {
    for (let k in bones) turn(k);
    for (let [side, s] of [
      ["Left", 1],
      ["Right", -1],
    ]) {
      turn(side + "Arm", 0, 0, -s * 0.54);
      turn(side + "ForeArm", 0.5, s * 0.06, -s * 0.12);
      for (let finger of ["Index", "Middle", "Ring", "Pinky", "Thumb"])
        for (let i = 1; i <= 3; i++)
          turn(side + "Hand" + finger + i, 0.14, 0, 0);
    }
  }
  face();
  const positions = {};
  for (let [key, b] of Object.entries(bones))
    positions[key] = b.getWorldPosition(V());
  idle();
  function orient(k, q) {
    let b = bones[k];
    b.quaternion
      .copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert())
      .multiply(q)
      .multiply(rest[k]);
  }
  // Two-link arm IK, with an explicit outward and downward elbow pole.
  function reach(side, target, rotation) {
    const u = side + "Arm",
      v = side + "ForeArm",
      w = side + "Hand";
    const shoulderLift =
      0.37 * (side === "Left" ? 1 : -1) * bones[side + "Shoulder"].rotation.z;
    if (bones[side + "Shoulder"])
      turn(
        side + "Shoulder",
        0,
        0,
        (side === "Left" ? 1 : -1) *
          (0.072 + shoulderLift) *
          T.MathUtils.smoothstep(
            target.y - bones[side + "Shoulder"].getWorldPosition(V()).y,
            -0.48,
            0.02,
          ),
      );
    const a = bones[u].getWorldPosition(V()),
      axis = target.clone().sub(a);
    const l = positions[u].distanceTo(positions[v]),
      m = positions[v].distanceTo(positions[w]);
    const d = T.MathUtils.clamp(
      axis.length(),
      Math.abs(l - m) + 0.001,
      l + m - 0.0001,
    );
    axis.normalize();
    const mid = (d * d + l * l - m * m) / (2 * d);
    const pole = V(side === "Left" ? 1 : -1, -1.6, -0.45).applyQuaternion(
      root.quaternion,
    );
    const elbow = a
      .clone()
      .addScaledVector(axis, mid)
      .addScaledVector(
        pole.addScaledVector(axis, -pole.dot(axis)).normalize(),
        Math.sqrt(Math.max(0, l * l - mid * mid)),
      );
    const aim = (k, next, dir) =>
      orient(
        k,
        new T.Quaternion().setFromUnitVectors(
          positions[next].clone().sub(positions[k]).normalize(),
          dir.normalize(),
        ),
      );
    // Share twist along the forearm without changing wrist position.
    aim(u, v, elbow.clone().sub(a));
    aim(v, w, a.clone().addScaledVector(axis, d).sub(elbow));
    const fore = bones[v]
      .getWorldQuaternion(new T.Quaternion())
      .multiply(rest[v].clone().invert());
    const twist = rotation.clone().multiply(fore.clone().invert());
    const line = bones[w].getWorldPosition(V()).sub(elbow).normalize();
    const angle =
      2 * Math.atan2(V(twist.x, twist.y, twist.z).dot(line), twist.w);
    orient(
      v,
      new T.Quaternion()
        .setFromAxisAngle(line, 0.54 * Math.atan2(sin(angle), cos(angle)))
        .multiply(fore),
    );
    orient(w, rotation);
  }
  return {
    orient,
    positions,
    rest,
    root,
    bones,
    turn,
    face,
    idle,
    head,
    reach,locks,eyes,brows,lids,skins,teeth,mouth,
  };
}
export async function entity(parent, base) {
  const root = group(parent);
  const buf = await (await fetch(base + "assets/presence35.bin")).arrayBuffer();
  const count = new DataView(buf).getUint32(0, true);
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array(buf, 4, count * 3), 3),
  );
  geo.setIndex(new T.BufferAttribute(new Uint32Array(buf, 4 + count * 12), 1));
  geo.computeVertexNormals();
  const joints = [];
  function joint(p, x, y, z) {
    const b = new T.Bone();
    b.position.set(x, y, z);
    p.add(b);
    joints.push(b);
    return b;
  }
  const trunk = joint(root, 0, 0, 0),
    neck = joint(trunk, 0, 1.87, 0.04),
    skull = joint(neck, 0, 0.298, 0.081),
    limbs = [];
  for (let s of [-1, 1]) {
    const a = joint(trunk, s * 0.167, 1.809, 0.025),
      el = joint(a, s * 0.031, -0.497, 0),
      hip = joint(trunk, s * 0.069, 1.091, 0),
      knee = joint(hip, s * 0.017, -0.55, 0.021);
    limbs.push({ a, el, hip, knee });
  }
  const ids = [],
    weights = [],
    uv = [],
    smooth = T.MathUtils.smoothstep;
  for (let i = 0; i < count; i++) {
    const p = V().fromBufferAttribute(geo.attributes.position, i),
      x = Math.abs(p.x),
      y = p.y,
      k = p.x < 0 ? 3 : 7;
    let link = 0,
      t = 0,
      child = 1;
    if (y > 1.813 && x < 0.144) {
      if (y < 1.975)
        t = smooth(y, 1.813, 1.947) * (1 - smooth(x, 0.065, 0.144));
      else {
        link = 1;
        child = 2;
        t = smooth(y + 0.43 * (p.z - 0.064), 1.95, 2.114);
      }
    } else if (x > 0.145 && y > 0.626) {
      if (y > 1.65) {
        child = k;
        t = smooth(x, 0.143, 0.2) * (1 - smooth(y, 1.77, 1.866));
      } else {
        link = k;
        child = k + 1;
        t = 1 - smooth(y, 1.25, 1.36);
      }
    } else if (y < 1.19) {
      if (y > 0.91) {
        child = k + 2;
        t = 1 - smooth(y, 0.945, 1.18);
      } else {
        link = k + 2;
        child = k + 3;
        t = 1 - smooth(y, 0.45, 0.63);
      }
    }
    ids.push(link, child, 0, 0);
    weights.push(1 - t, t, 0, 0);
    uv.push((p.x + p.z * 0.5) * 5, y * 5);
  }
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(ids, 4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  const rng = random(87);
  const velvet = surface(256, (c, d) => {
    for (let i = 0; i < d * d; i++) {
      c.fillStyle = "hsl(215 10% " + (42 + 54 * rng()) + "%)";
      c.fillRect(i % d, i >> 8, 1, 1);
    }
  });
  const m = new T.MeshPhysicalMaterial({
    color: 0x101019,
    map: velvet,
    bumpMap: velvet,
    bumpScale: 0.00034,
    sheen: 0.29,
    sheenColor: 0x596479,
    sheenRoughness: 0.58,
    roughness: 0.84,
  });
  const skin = new T.SkinnedMesh(geo, m);
  skin.name = "Presence";
  root.add(skin);
  root.updateMatrixWorld(true);
  skin.bind(new T.Skeleton(joints));
  skin.frustumCulled = false;
  const eyes = [];
  for (let s of [-1, 1]) {
    const eye = oval(
      skull,
      new T.MeshPhysicalMaterial({
        color: 0xb5c4cc,
        roughness: 0.12,
        metalness: 0.31,
        clearcoat: 1,
        emissive: 0x8291a3,
      }),
      s * 0.028,
      -0.043,
      0.105,
      0.0024,
      0.0024,
      0.0033,
    );
    eyes.push(eye);
  }
  skull.rotation.z = -0.35;
  return { root, neck, skull, eyes, limbs };
}
