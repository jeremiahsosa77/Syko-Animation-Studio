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
  let hair = mat(0x2a1915),
    gold = mat(0xefab63, 0.28),
    wire = mat(0x47231f),
    coral = mat(0x853834),
    pupil = mat(0x1a1411);
  oval(head, hair, 0, 1.541, 0.037, 0.087, 0.076, 0.092);
  oval(head, hair, 0, 1.477, -0.023, 0.082, 0.087, 0.062);
  oval(head, hair, -0.016, 1.55, -0.091, 0.072, 0.063, 0.056);
  for (let i = 0; i < 136; i++) {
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
      0.002 + r() * 0.004,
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
    oval(head, mat(0xcaa98a), x, 1.493, 0.125, 0.015, 0.013, 0.015);
    oval(head, pupil, x, 1.495, 0.14, 0.005, 0.005, 0.002);
    oval(
      head,
      new T.MeshBasicMaterial({ color: 0xf3cbb4 }),
      x - 0.002,
      1.497,
      0.142,
      0.001,
      0.001,
      0.001,
    );
    let lens = mesh(
      head,
      new T.TorusGeometry(0.025, 0.0018, 8, 40),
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
    strand(
      head,
      hair,
      [
        [s * 0.013, 1.511, 0.139],
        [s * 0.032, 1.517, 0.138],
        [s * 0.048, 1.513, 0.131],
      ],
      0.0022,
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
  let mouth = oval(head, coral, 0, 1.432, 0.145, 0.019, 0.003, 0.003);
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
        [s * 0.048, 1.364, 0.075],
        [s * 0.076, 1.3, 0.106],
        [s * 0.016, 1.19, 0.172],
        [s * 0.004, 1.069, 0.179],
      ],
      0.019,
    );
    strand(
      neck,
      gold,
      [
        [s * 0.045, 1.351, 0.085],
        [s * 0.036, 1.319, 0.109],
        [0, 1.278, 0.142],
      ],
      0.0016,
    );
  }
  oval(neck, gold, 0, 1.275, 0.146, 0.009, 0.012, 0.006);
  let sandal = group(root),
    sole = mat(0x199796, 0.56),
    strap = mat(0xe4ae77);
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
          [s * (0.084 + r() * 0.013), 1.382 + r() * 0.073, 0.065],
        ],
        0.001 + r() * 0.003,
      );
  let lids = [-1, 1].map((s) =>
    oval(head, mat(0xaf7457), s * 0.031, 1.494, 0.142, 0.013, 0.001, 0.002),
  );
  return {
    root,
    act(f, raise, talk, look) {
      const breath = sin(f * 0.096);
      b.Spine.rotation.set(
        0.036 + 0.014 * breath,
        look * 0.15,
        0.028 * sin(f * 0.03),
      );
      b.Spine2.rotation.set(0.032 * raise, -0.04, 0.013 * breath);
      b.Neck.rotation.set(-0.04, look * 0.62, 0.051 + 0.044 * sin(f * 0.093));
      b.Head.rotation.set(
        -0.026 + 0.072 * talk + 0.036 * breath,
        look * 0.3,
        -0.056 * raise,
      );
      b.LeftArm.rotation.z = -0.64;
      b.LeftForeArm.rotation.set(-0.36, -0.83, 0.24);
      aim("RightArm", "RightForeArm", V(-0.069, -0.226, 0.047));
      aim("RightForeArm", "RightHand", V(0.055, -0.047 + 0.154 * raise, 0.197));
      aim("RightHand", "RightHandIndex1", V(0.016, 0.061, 0.069));
      for (let k of ["Index", "Middle", "Ring", "Pinky"])
        for (let i = 1; i <= 3; i++) b["RightHand" + k + i].rotation.x = 0.56;
      let blink = Math.max(
        ...[2212, 2282, 2364, 2423, 2514].map((k) =>
          Math.exp(-((f - k) ** 2) / 3.4),
        ),
      );
      for (let o of lids) o.scale.y = 0.0001 + 0.008 * blink;
      mouth.position.y = 1.433 - 0.002 * talk;
      mouth.scale.y = 0.002 + 0.006 * talk;
      mouth.scale.x = 0.017 - 0.003 * talk;
      sandal.position.copy(root.worldToLocal(tip.getWorldPosition(V())));
      sandal.rotation.set(
        -0.18 + 0.08 * breath,
        0.13 + look,
        0.27 - 0.24 * raise + 0.08 * sin(f * 0.13),
      );
    },
  };
}
