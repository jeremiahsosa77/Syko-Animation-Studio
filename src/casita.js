import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { smooth as S, mesh, dice } from "./lunar.js";
const P = Math.PI;
export function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
export function finish(color, roughness = 0.66, metalness = 0.04) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}
function grain(color, cloth = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const c = canvas.getContext("2d"),
    rng = dice(291);
  c.fillStyle = "#ddd";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    c.fillStyle = rng() > 0.56 ? "#ffffff29" : "#532d1814";
    c.fillRect(
      rng() * 512,
      rng() * 512,
      cloth ? 3 : rng() * 160,
      cloth ? 3 : rng() * 2,
    );
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(2, 2);
  const mat = finish(color, 0.87);
  mat.map = map;
  mat.bumpMap = map;
  mat.bumpScale = 0.008;
  return mat;
}
function identity(p, w, x, y, z, angle = 0) {
  const c = document.createElement("canvas");
  c.width = 1536;
  c.height = 300;
  const brush = c.getContext("2d");
  brush.fillStyle = "#142f48";
  brush.font = "bold 286px Arial";
  brush.textAlign = "center";
  brush.fillText("B O X A B L", 768, 248, 1510);
  const map = new T.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = T.SRGBColorSpace;
  const mark = mesh(
    p,
    new T.PlaneGeometry(w, w / 5.12),
    new T.MeshStandardMaterial({ map, alphaTest: 0.34 }),
    x,
    y,
    z,
  );
  mark.rotation.y = angle;
  mark.castShadow = false;
}
export function casita(scene, normalMap, roughnessMap) {
  const root = group(scene),
    fixed = group(root),
    floor = group(root, 0.46, 0.21),
    wall = group(floor, -3.232, 0.01),
    front = group(root, 0.693, 0.218, 2.835),
    back = group(root, 0.826, 0.218, -2.835),
    mid = group(root, 0.88, 3.31),
    end = group(mid, -1.89, -0.2),
    wrap = group(root),
    decor = group(root);
  const white = finish(0xfaf9f5, 0.84),
    trim = finish(0xdadcd9, 0.37, 0.24),
    iron = finish(0x222532, 0.39, 0.42),
    steel = finish(0x9298a1, 0.27, 0.83),
    rubber = finish(0x353135),
    navy = grain(0x24495f, true),
    wood = grain(0xb27a47),
    oak = grain(0xd3a16e),
    linen = grain(0xdac5a9, true),
    orange = grain(0xda6b28, true),
    gold = finish(0xe59d45, 0.34, 0.5),
    light = finish(0xffd1a1),
    black = finish(0x131820, 0.23, 0.35);
  white.normalMap = normalMap;
  white.normalScale.setScalar(0.048);
  white.roughnessMap = roughnessMap;
  light.emissive.setHex(0xffa343);
  const glass = new T.MeshPhysicalMaterial({
    color: 0x8ca9b5,
    metalness: 0.08,
    roughness: 0.072,
    ior: 1.51,
    clearcoat: 0.88,
    clearcoatRoughness: 0.096,
    envMapIntensity: 1.75,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: T.DoubleSide,
  });
  // Keep the view into the living room while picking up a grazing reflection.
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float edge = pow(1.0 - abs(dot(normalize(vViewPosition),normal)),3.0);
      diffuseColor.a = min(0.64, diffuseColor.a + 0.44*edge);
      #include <opaque_fragment>`,
    );
  };
  const batches = new Map();
  function add(g, m, geo, x, y, z, rz = 0, ry = 0, rx = 0) {
    geo.rotateX(rx);
    geo.rotateZ(rz);
    geo.rotateY(ry);
    geo.translate(x, y, z);
    if (geo.index) geo = geo.toNonIndexed();
    if (!batches.has(g)) batches.set(g, new Map());
    const byMat = batches.get(g);
    if (!byMat.has(m)) byMat.set(m, []);
    byMat.get(m).push(geo);
  }
  function box(g, m, x, y, z, w, h, d, r = 0.005, rz = 0, ry = 0, rx = 0) {
    add(
      g,
      m,
      r
        ? new RoundedBoxGeometry(w, h, d, r > 0.05 ? 4 : 1, r)
        : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      rz,
      ry,
      rx,
    );
  }
  const cyl = (g, m, x, y, z, r, h, rt = r, az = 0) =>
    add(g, m, new T.CylinderGeometry(rt, r, h, 32), x, y, z, az);
  const bar = (g, m, coords, r) =>
    add(
      g,
      m,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(coords.map((a) => new T.Vector3(...a))),
        32,
        r,
        10,
        false,
      ),
      0,
      0,
      0,
    );
  const pane = (g, x, y, w, h) => {
    box(g, glass, x, y, 0, w - 0.074, h - 0.076, 0.01, 0);
    for (let j of [-1, 1]) {
      box(g, iron, x + j * (w / 2 - 0.026), y, 0, 0.052, h, 0.117);
      box(g, iron, x, y + j * (h / 2 - 0.026), 0, w, 0.052, 0.117);
      box(
        g,
        rubber,
        x + j * (w / 2 - 0.055),
        y,
        0.014,
        0.01,
        h - 0.099,
        0.029,
        0.002,
      );
      box(
        g,
        steel,
        x,
        y + j * (h / 2 - 0.049),
        0.037,
        w - 0.077,
        0.009,
        0.026,
        0.002,
      );
      box(g, trim, x + j * (w / 2 + 0.014), y, 0, 0.027, h + 0.052, 0.128);
    }
  };
  // Partition each elevation into solid piers and actual apertures.
  const doors = [];
  function elevation(g, a, b, openings, s = 1) {
    const pier = (l, r, y = 1.45, h = 2.9) => {
      if (r <= l + 0.002) return;
      const n = Math.ceil((r - l) / 1.16);
      for (let i = 0; i < n; i++)
        box(
          g,
          white,
          l + ((r - l) * (i + 0.5)) / n,
          y,
          0,
          (r - l) / n - 0.001,
          h,
          0.102,
          0.003,
        );
    };
    let cursor = a;
    for (const [x, w, sill, h, door] of openings) {
      const l = x - w / 2,
        r = x + w / 2;
      pier(cursor, l);
      cursor = r;
      if (sill) pier(l, r, sill / 2, sill);
      pier(l, r, (sill + h + 2.9) / 2, 2.9 - sill - h);
      const y = sill + h / 2;
      if (door) {
        const leaf = group(g, r, 0, 0);
        doors.push(leaf);
        pane(leaf, -w / 2, y, w, h);
        box(leaf, iron, -w / 2, 0.113, 0, w, 0.18, 0.092);
        box(leaf, gold, -w + 0.08, 1.03, s * 0.072, 0.034, 0.4, 0.042);
        box(leaf, iron, -w + 0.08, 1.06, 0, 0.092, 0.55, 0.096);
      } else {
        pane(g, x, y, w, h);
        box(g, iron, x, y, 0, w, 0.04, 0.091);
        box(g, trim, x, sill, 0.004, w + 0.06, 0.028, 0.14);
        box(g, trim, x, sill + h + 0.016, 0, w + 0.068, 0.031, 0.132);
        box(g, steel, x, sill - 0.023, 0, w + 0.046, 0.009, 0.121);
      }
    }
    pier(cursor, b);
    for (let [y, h] of [
      [0.041, 0.075],
      [2.858, 0.084],
    ])
      box(g, trim, (a + b) / 2, y, 0, b - a, h, 0.118);
  }
  elevation(front, -3.473, 0, [
    [-2.18, 0.895, 0.59, 1.62],
    [-0.698, 0.91, 0, 2.16, true],
  ]);
  elevation(back, -3.606, 0, [[-1.132, 0.91, 0, 2.16, true]], -1);
  // Interior-edge pivot. Panel and casing stay above the wood face at every angle.
  const long = group(wall, -0.066, 0.001);
  long.rotation.y = -P / 2;
  elevation(long, -2.884, 2.884, [
    [-1.42, 0.897, 0.59, 1.62],
    [1.42, 0.897, 0.59, 1.62],
  ]);
  const kitchenWall = group(fixed, 2.841, 0.218);
  kitchenWall.rotation.y = P / 2;
  elevation(kitchenWall, -2.884, 2.884, [
    [-1.42, 0.9, 1.052, 1.16],
    [1.42, 0.88, 1.59, 0.62],
  ]);
  for (const s of [-1, 1]) {
    const jamb = group(fixed, 0, 0.218, 2.835 * s);
    elevation(jamb, s === 1 ? 0.693 : 0.826, 2.784, []);
    for (const h of [0.3, 1.47, 2.62])
      cyl(jamb, steel, s === 1 ? 0.693 : 0.826, h, -s * 0.055, 0.024, 0.168);
  }
  // Floor and wall pivots share the inner face of the deck.
  for (let [g, x, w] of [
    [fixed, 1.678, 2.436],
    [floor, -1.678, 3.356],
  ]) {
    const y = g === floor ? 0 : 0.21;
    box(g, trim, x, y - 0.106, 0, w, 0.206, 5.79);
    box(g, trim, x, y - 0.19, 0, w, 0.041, 5.794);
    for (let i = 0; i < 25; i++)
      box(
        g,
        oak,
        x,
        y + 0.0035,
        (i - 12) * 0.2315,
        w - 0.002,
        0.013,
        0.23,
        0.001,
      );
    for (let z of [-2.903, 2.903]) {
      for (let j = -1; j < 2; j++)
        box(g, steel, x + j * w * 0.39, y - 0.091, z, 0.115, 0.075, 0.015);
    }
  }
  for (let i = -3; i <= 3; i++) {
    const z = i * 0.857;
    add(
      fixed,
      steel,
      new T.CylinderGeometry(0.027, 0.027, 0.265, 24),
      0.46,
      0.193,
      z,
      0,
      0,
      P / 2,
    );
    box(floor, steel, -3.19, 0.013, z, 0.083, 0.009, 0.15);
    add(
      floor,
      steel,
      new T.CylinderGeometry(0.014, 0.014, 0.155, 20),
      -3.232,
      0.011,
      z,
      0,
      0,
      P / 2,
    );
  }
  for (let [g, x, w, y] of [
    [fixed, 1.905, 2.05, 3.21],
    [mid, -0.945, 1.89, -0.1],
    [end, -0.945, 1.89, 0.1],
  ]) {
    box(g, white, x, y, 0, w - 0.004, 0.18, 5.86);
    for (let s of [-1, 1]) {
      box(g, trim, x, y + 0.067, 2.937 * s, w - 0.003, 0.084, 0.036);
      box(g, steel, x, y - 0.033, 2.936 * s, w - 0.004, 0.013, 0.024);
    }
    for (let j = -2; j <= 2; j++)
      box(g, trim, x, y + 0.092, j * 1.14, w - 0.008, 0.012, 0.027);
  }
  // Pearl shrink film with the printed wordmark on both visible faces.
  const foil = finish(0xeceef0, 0.59, 0.054);
  foil.normalMap = normalMap;
  foil.normalScale.setScalar(0.102);
  box(wrap, foil, 1.59, 1.884, 0, 2.72, 3.768, 5.922, 0.057);
  identity(wrap, 3.95, 0.226, 1.95, 0, -P / 2);
  identity(wrap, 2.04, 1.615, 1.95, 2.965);
  for (let z of [-2.73, 2.73]) {
    box(wrap, trim, 0.223, 1.88, z, 0.018, 3.713, 0.082);
    for (let h of [0.18, 3.56]) {
      box(wrap, steel, 0.21, h, z, 0.035, 0.165, 0.162);
      box(wrap, iron, 0.19, h, z, 0.018, 0.071, 0.096);
    }
    for (let s of [-1, 1])
      bar(
        wrap,
        trim,
        [
          [0.23, 0.056, z],
          [0.221, 0.29, z * 0.955],
          [0.227, 0.69, z * 0.975],
          [0.226, 0.97, z * 0.99],
        ],
        0.007,
      );
  }
  for (let h of [0.133, 3.61]) box(wrap, trim, 0.221, h, 0, 0.024, 0.065, 5.81);
  for (let z of [-2.36, 0, 2.36]) {
    box(wrap, steel, 0.215, 0.109, z, 0.034, 0.171, 0.293);
    box(wrap, iron, 0.193, 0.1, z, 0.017, 0.091, 0.19);
  }
  for (let j of [-1, 1])
    box(wrap, iron, 1.61, 0.066, j * 2.33, 2.648, 0.095, 0.26);
  identity(fixed, 1.68, 1.773, 2.587, 2.894);
  // Kitchen, shower partition, shaker door rails, sink and stainless appliances.
  box(fixed, white, 1.911, 1.661, -0.255, 1.748, 2.88, 0.116);
  box(fixed, white, 1.041, 1.665, -1.5, 0.105, 2.89, 2.52);
  box(fixed, wood, 0.981, 1.353, -1.4, 0.046, 2.26, 1.06);
  box(fixed, iron, 0.946, 2.55, -1.49, 0.045, 0.043, 2.16);
  box(fixed, iron, 0.94, 1.34, -1.04, 0.052, 0.42, 0.025);
  const cab = (x, y, z, w, h) => {
    box(fixed, white, x, y, z, w, h, 0.53, 0.009);
    for (let s of [-1, 1]) {
      box(fixed, trim, x + s * (w / 2 - 0.026), y, z - 0.277, 0.048, h, 0.026);
      box(fixed, trim, x, y + s * (h / 2 - 0.026), z - 0.277, w, 0.047, 0.026);
    }
    box(fixed, steel, x, y - h * 0.3, z - 0.308, 0.17, 0.017, 0.035);
  };
  for (let i = 0; i < 4; i++) cab(1.16 + 0.46 * i, 2.43, 2.47, 0.453, 0.92);
  box(fixed, steel, 1.38, 1.137, 2.41, 0.845, 1.83, 0.691, 0.037);
  for (let j of [-1, 1]) {
    box(fixed, steel, 1.38 + j * 0.21, 1.25, 2.05, 0.415, 1.55, 0.066, 0.02);
    box(fixed, iron, 1.38 + j * 0.057, 1.284, 1.992, 0.028, 0.72, 0.047);
  }
  box(fixed, black, 2.11, 0.669, 2.402, 0.595, 0.859, 0.69);
  box(fixed, steel, 2.11, 0.94, 2.033, 0.6, 0.144, 0.052);
  box(fixed, steel, 2.11, 0.796, 2, 0.53, 0.037, 0.065);
  for (let j = 0; j < 5; j++)
    cyl(fixed, iron, 1.89 + 0.11 * j, 0.952, 1.992, 0.03, 0.032);
  box(fixed, steel, 2.11, 1.805, 2.48, 0.619, 0.32, 0.55);
  box(fixed, black, 2.11, 1.805, 2.193, 0.524, 0.223, 0.028);
  for (let j = 0; j < 4; j++) {
    box(fixed, white, 2.55, 0.663, 0.097 + j * 0.704, 0.467, 0.84, 0.698);
    box(fixed, steel, 2.298, 0.96, 0.097 + j * 0.704, 0.045, 0.019, 0.25);
  }
  box(fixed, black, 2.51, 1.114, 1.262, 0.584, 0.062, 2.94);
  box(fixed, steel, 2.53, 1.15, 1.43, 0.399, 0.018, 0.735);
  box(fixed, black, 2.53, 1.164, 1.43, 0.352, 0.014, 0.692);
  bar(
    fixed,
    iron,
    [
      [2.76, 1.15, 1.43],
      [2.76, 1.61, 1.43],
      [2.57, 1.68, 1.43],
      [2.54, 1.51, 1.43],
    ],
    0.022,
  );
  box(fixed, light, 2.086, 1.97, 2.196, 1.43, 0.032, 0.042);
  // Furnishing package is staged after the hinge sweep.
  box(decor, white, 1.62, 0.666, -0.011, 1.06, 0.91, 0.259);
  box(decor, wood, 1.567, 1.13, -0.014, 1.47, 0.078, 0.48);
  for (let x of [1.07, 1.83]) {
    cyl(decor, oak, x, 0.83, 0.415, 0.216, 0.085);
    for (let s of [-1, 1])
      for (let q of [-1, 1])
        cyl(decor, iron, x + s * 0.13, 0.51, 0.415 + q * 0.119, 0.018, 0.594);
    cyl(decor, black, x, 2.81, -0.005, 0.01, 0.658);
    cyl(decor, wood, x, 2.415, -0.005, 0.205, 0.209, 0.077);
    cyl(decor, light, x, 2.305, -0.005, 0.18, 0.019);
  }
  const couch = group(decor, -1.46, 0, -0.386);
  box(couch, wood, 0, 0.374, 0, 2.23, 0.165, 0.953, 0.065);
  box(couch, navy, 0, 0.78, -0.36, 2.27, 0.827, 0.3, 0.143);
  for (let s of [-1, 1]) {
    box(couch, navy, s * 1.057, 0.633, 0, 0.216, 0.57, 1.036, 0.097);
    box(couch, linen, s * 0.469, 0.556, 0.093, 0.929, 0.254, 0.817, 0.114);
    box(
      couch,
      linen,
      s * 0.469,
      0.937,
      -0.23,
      0.945,
      0.651,
      0.256,
      0.12,
      0,
      0,
      -0.15,
    );
    box(
      couch,
      s === 1 ? orange : navy,
      s * 0.752,
      0.91,
      0.019,
      0.424,
      0.477,
      0.185,
      0.09,
      s * -0.21,
      0.23 * s,
      -0.146,
    );
    for (let z of [-0.35, 0.35])
      cyl(couch, iron, s * 0.95, 0.272, z, 0.034, 0.106);
  }
  box(decor, linen, -1.41, 0.23, 0.713, 2.61, 0.024, 2.3, 0.01);
  box(decor, oak, -1.365, 0.599, 0.992, 1.256, 0.077, 0.536, 0.038);
  for (let s of [-1, 1])
    box(decor, iron, -1.365 + s * 0.526, 0.413, 0.992, 0.046, 0.355, 0.442);
  for (let i = 0; i < 3; i++)
    box(
      decor,
      [navy, linen, orange][i],
      -1.85,
      0.663 + i * 0.047,
      1,
      0.251,
      0.044,
      0.273,
      0.004,
      0,
      0.14 * i,
    );
  const fabric = grain(0x547c89, true);
  box(decor, wood, -1.64, 0.392, -2, 1.789, 0.274, 1.572, 0.064);
  box(decor, linen, -1.64, 0.623, -2, 1.787, 0.24, 1.572, 0.108);
  box(decor, fabric, -1.64, 0.723, -1.84, 1.824, 0.183, 1.282, 0.087);
  for (let s of [-1, 1])
    box(
      decor,
      linen,
      -1.64 + s * 0.381,
      0.795,
      -2.468,
      0.724,
      0.203,
      0.387,
      0.095,
    );
  const lamp = group(decor, -0.087, 0, -0.71);
  cyl(lamp, iron, 0, 0.261, 0, 0.19, 0.084);
  cyl(lamp, gold, 0, 1.035, 0, 0.016, 1.55);
  cyl(lamp, light, 0, 1.774, 0, 0.275, 0.388, 0.197);
  for (let x of [-1.52, 1.279])
    for (let z of [-1.46, 1.46]) cyl(decor, light, x, 3.101, z, 0.139, 0.028);
  box(decor, iron, -0.745, 2.157, 2.929, 0.132, 0.24, 0.086);
  box(decor, light, -0.745, 2.152, 2.987, 0.098, 0.171, 0.05);
  for (let i = 0; i < 3; i++)
    box(decor, wood, 0, 0.043 + i * 0.073, 3.36 - 0.16 * i, 1.67, 0.08, 0.319);
  // Powder-coated flashing, joined corner caps and recessed foundation channel.
  for (const s of [-1, 1]) {
    box(decor, trim, s * 2.826, 1.661, 2.897, 0.087, 2.91, 0.044);
    box(decor, trim, s * 2.9, 1.661, 0, 0.031, 2.92, 5.79);
    box(decor, trim, s * 2.937, 3.192, 0, 0.04, 0.127, 5.856);
    box(decor, iron, s * 2.892, 0.064, 0, 0.021, 0.047, 5.72);
    for (let h of [0.349, 1.66, 2.952])
      box(decor, steel, s * 2.826, h, 2.922, 0.021, 0.021, 0.009);
  }
  box(decor, trim, 0, 3.114, 2.946, 5.86, 0.056, 0.123);
  box(decor, iron, 0, 0.063, 2.904, 5.786, 0.036, 0.012);
  for (let i = 0; i < 3; i++) {
    box(decor, oak, 0, 0.081 + i * 0.073, 3.49 - 0.16 * i, 1.68, 0.015, 0.065);
    box(
      decor,
      rubber,
      0,
      0.06 + i * 0.073,
      3.521 - 0.16 * i,
      1.656,
      0.009,
      0.006,
    );
  }
  // Flush caps at each roof joint, folded sill returns and fine facade reveals.
  for (const x of [-2.76, -1.01, 0.88, 2.813]) {
    box(decor, steel, x, 3.217, 2.962, 0.043, 0.143, 0.018, 0.003);
    for (const y of [3.172, 3.265])
      box(decor, iron, x, y, 2.973, 0.011, 0.01, 0.006, 0.002);
  }
  for (const x of [-2.57, -0.81, 0.682, 1.748, 2.736]) {
    const base = x < -0.9 ? 2.51 : 0.27;
    box(
      decor,
      trim,
      x,
      (base + 3.066) / 2,
      2.889,
      0.02,
      3.066 - base,
      0.007,
      0.002,
    );
  }
  for (const x of [-1.49, 0]) {
    box(decor, trim, x, 2.504, 2.934, 1.029, 0.023, 0.112);
    box(decor, steel, x, 2.493, 2.985, 1.031, 0.016, 0.008, 0.002);
  }
  // Trim lights are recessed along the stepped eave.
  for (let x of [-2.46, -0.74, 1.75]) {
    box(decor, trim, x, 3.067, 2.981, 0.37, 0.057, 0.236);
    box(decor, light, x, 3.034, 3.04, 0.26, 0.013, 0.072);
  }
  for (const [g, map] of batches)
    for (const [m, parts] of map) {
      const obj = mesh(g, mergeGeometries(parts), m);
      obj.castShadow = m !== glass && m !== light;
    }
  const lamps = [
    [-1.1, 2.47, 0.49, 9],
    [1.79, 2.12, 1.35, 6],
    [-0.082, 1.69, -0.62, 2],
    [-0.72, 2.03, 3.21, 1.58],
    [-1.53, 2.17, 2.26, 5.1],
  ].map(([x, y, z, p]) => {
    const l = new T.PointLight(0xffbc77, 0, 5.5);
    l.position.set(x, y, z);
    root.add(l);
    return [l, p];
  });
  function pose(t, openDoor = 0) {
    wrap.visible = t < 15;
    fixed.visible =
      floor.visible =
      front.visible =
      back.visible =
      mid.visible =
        !wrap.visible;
    floor.rotation.z = (-P / 2) * (1 - S(15, 16.51, t));
    wall.rotation.z = (-P / 2) * (1 - S(16.55, 17.85, t));
    front.rotation.y = (-P / 2) * (1 - S(17.88, 18.76, t));
    back.rotation.y = (P / 2) * (1 - S(18.76, 19.57, t));
    const u = S(19.58, 21.32, t),
      a = P * (1 - u),
      b = -0.59 * Math.sin(P * u);
    mid.rotation.z = -a;

    end.rotation.z = a - b;

    decor.visible = t >= 21.33;
    doors[0].rotation.y = 1.51 * openDoor;
    const glow = S(21.31, 21.92, t);
    for (let [l, p] of lamps) l.intensity = glow * p;
    light.emissiveIntensity = glow * 2.2;
  }
  return { root, pose, wrap, decor };
}
