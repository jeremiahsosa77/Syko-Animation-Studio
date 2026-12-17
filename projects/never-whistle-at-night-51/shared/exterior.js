import * as T from "three";
import { V, mesh, group, mat, entity, strand, noah } from "./cast.js";
import { random } from "./detail.js";
const S = T.MathUtils.smoothstep,
  { sin, cos, PI } = Math;
const lit = (color) => new T.MeshBasicMaterial({ color });
function build(w) {
  const box = (m, x, y, z, a, b, c) =>
    mesh(w, new T.BoxGeometry(a, b, c), m, x, y, z);
  const point = (color, p, x, y, z, d) => {
    const l = new T.PointLight(color, p, d);
    l.position.set(x, y, z);
    w.add(l);
    return l;
  };
  const slab = mat(0x566267),
    trim = mat(0x172329),
    cream = mat(0xbab49d),
    black = mat(0x050808);
  return { box, point, slab, trim, cream, black };
}
export async function court(w, base) {
  const { box, point, slab, trim, cream, black } = build(w),
    r = random(743);
  w.fog = new T.FogExp2(0x112838, 0.046);
  w.add(new T.HemisphereLight(0x9ed3ef, 0x2c3941, 0.44));
  const stone = mat(0x41494c, 0.35);
  box(stone, 0, -0.09, -5, 36, 0.16, 32);
  const asphalt = mat(0x263640, 0.52);
  for (let i = -7; i <= 7; i++)
    for (let j = -5; j <= 6; j++)
      box(
        i % 4 == 2 ? asphalt : stone,
        i * 1.36,
        -0.023,
        -5 + j * 1.36,
        1.348,
        0.054,
        1.345,
      );
  for (let i = 0; i < 260; i++) {
    const o = mesh(
      w,
      new T.CircleGeometry(1, 16),
      mat(0x192932, 0.14),
      r() * 14 - 7,
      0.006 + r() * 0.001,
      -12 + r() * 14,
    );
    o.rotation.x = -PI / 2;
    o.scale.set(0.09 + r() * 0.62, 0.02 + r() * 0.12, 1);
  }
  const cold = lit(0x5b8092),
    gold = lit(0xf0af60);
  for (let k = 0; k < 3; k++) {
    const wall = group(w, k == 1 ? -7 : k == 2 ? 7 : 0, 0, k == 0 ? -13 : -5);
    wall.rotation.y = k == 1 ? PI / 2 : k == 2 ? -PI / 2 : 0;
    const put = build(wall).box;
    put(slab, 0, 7, -0.24, 16, 14, 0.45);
    for (let floor = 0; floor < 5; floor++) {
      put(trim, 0, floor * 2.8, 0, 16, 0.086, 0.27);
      for (let i = -3; i <= 3; i++) {
        let x = i * 2.18,
          y = floor * 2.8 + 1.56;
        put(trim, x, y, 0, 1.41, 1.88, 0.11);
        let on = r();
        put(
          on > 0.84 ? gold : on > 0.68 ? cold : black,
          x,
          y,
          0.059,
          1.21,
          1.65,
          0.021,
        );
        for (let q of [-0.35, 0, 0.35])
          put(trim, x + q, y, 0.082, 0.034, 1.66, 0.044);
        put(trim, x, y + 0.21, 0.081, 1.27, 0.033, 0.024);
        put(cream, x, y - 0.95, 0, 1.53, 0.085, 0.42);
        if (on > 0.68)
          for (let j = 0; j < 8; j++)
            put(trim, x, y + 0.8 - 0.076 * j, 0.1, 1.25, 0.032, 0.03);
      }
    }
  }
  const no = await noah(w, base);
  no.root.rotation.y = Math.PI;
  no.root.position.set(-0.26, 2.49, 3.21);
  const home = group(w);
  const wall = build(home).box;
  for (let side of [-1, 1]) wall(slab, side * 2.42, 4, 2.72, 3.02, 10, 0.34);
  wall(slab, 0, 1.2, 2.74, 2, 3.97, 0.34);
  wall(slab, 0, 6.1, 2.74, 2, 2.18, 0.34);
  wall(lit(0xf0a660), 0, 4, 4.8, 5, 5, 0.16);
  for (let j = 0; j < 10; j++)
    wall(trim, 0, 4.89 - 0.036 * j, 2.59, 1.81, 0.017, 0.03);
  const pole = mat(0x182024, 0.22),
    shade = lit(0xffe4b5);
  const post = (x, z, h, rad) =>
    mesh(w, new T.CylinderGeometry(rad * 0.74, rad, h, 18), pole, x, h / 2, z);
  post(-1.02, -6.12, 4.14, 0.063);
  post(-1.02, -6.12, 0.52, 0.14);
  box(pole, -0.656, 4.1, -6.12, 0.82, 0.11, 0.117);
  box(pole, -0.19, 4.05, -6.12, 0.68, 0.132, 0.32);
  box(shade, -0.19, 3.959, -6.12, 0.57, 0.054, 0.26);
  let key = point(0xffc984, 32, -0.19, 3.79, -6.12, 7.6);
  point(0x5eacd2, 19, -3, 3, -10, 8);
  point(0x5ca4b8, 7, 3, 2, -11, 6);
  const haze = document.createElement("canvas");
  haze.width = haze.height = 256;
  const c = haze.getContext("2d"),
    g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let [v, h] of [
    [0, "#ffd496d9"],
    [0.19, "#ffe09b44"],
    [1, "#ffbd6000"],
  ])
    g.addColorStop(v, h);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  const bloom = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(haze),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  bloom.position.set(-0.19, 3.97, -5.92);
  bloom.scale.set(3.6, 3.6, 1);
  w.add(bloom);
  for (let side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let x = side * (2.8 + r() * 2.3),
        z = -3 - j * 2.8;
      box(trim, x, 0.24, z, 1.7, 0.46, 1.13);
      for (let k = 0; k < 11; k++)
        mesh(
          w,
          new T.IcosahedronGeometry(0.18 + r() * 0.34, 1),
          mat(0x172d26),
          x + r() * 1.42 - 0.71,
          0.5 + r() * 0.29,
          z + r() * 0.7 - 0.35,
        );
    }
    for (let j = 0; j < 3; j++)
      strand(
        w,
        trim,
        [
          [side * 6, 7, -10],
          [side * 3, 5.9, -7.3],
          [side * 3.4, 6, -2],
          [side * 6, 7, 2],
        ],
        0.012 + j * 0.003,
      );
  }
  const e = await entity(w, base);
  e.root.scale.set(1, 1.24, 1);
  e.root.position.set(0.22, 0.019, -5.96);
  e.neck.rotation.x = -0.39;
  for (let { a } of e.limbs) a.rotation.z = a.position.x > 0 ? 0.09 : -0.09;
  e.root.getObjectByName("Presence").material = mat(0x050708, 0.82);
  const shadow = mesh(
    w,
    new T.CircleGeometry(1, 32),
    mat(0x090f11),
    0.44,
    0.012,
    -5.54,
  );
  shadow.rotation.x = -PI / 2;
  shadow.scale.set(0.24, 1.01, 1);
  shadow.rotateZ(0.39);
  const rain = [];
  for (let i = 0; i < 2700; i++) {
    const x = r() * 17 - 8,
      y = r() * 17 - 3,
      z = -13 + r() * 17;
    rain.push(x, y, z, x - 0.014, y + 0.087 + r() * 0.071, z);
  }
  const drops = new T.LineSegments(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(rain, 3),
    ),
    new T.LineBasicMaterial({
      color: 0xadcfdd,
      transparent: true,
      opacity: 0.19,
    }),
  );
  w.add(drops);
  const slats = group(w);
  const bars = build(slats).box;
  for (let j = 0; j < 4; j++)
    bars(trim, -0.57, 3.845 + 0.079 * j, 3.02, 1.88, 0.005, 0.014).rotation.x =
      0.41;
  const frame = group(w, 0, 3.7, 2.61);
  const buildFrame = build(frame).box;
  buildFrame(cream, 0, -0.49, 0, 4, 0.141, 0.56);
  for (let x of [-0.9, 0.9]) buildFrame(trim, x, 0.68, 0, 0.12, 2.26, 0.17);
  const sash = group(frame),
    piece = build(sash).box;
  for (let y of [-0.37, 0.94]) piece(trim, 0, y, 0, 1.91, 0.104, 0.089);
  piece(trim, 0.62, 0.28, 0, 0.066, 1.33, 0.07);
  const pane = new T.MeshBasicMaterial({
    color: 0x88b5c8,
    transparent: true,
    opacity: 0.078,
    depthWrite: false,
  });
  piece(pane, 0, 0.28, 0, 1.79, 1.31, 0.02);
  for (let i = 0; i < 270; i++)
    piece(
      new T.MeshBasicMaterial({
        color: 0xc6dad8,
        transparent: true,
        opacity: 0.07 + r() * 0.16,
      }),
      r() * 1.8 - 0.9,
      r() * 1.3 - 0.37,
      0.024,
      0.001 + r() * 0.004,
      0.002 + r() ** 5 * 0.065,
      0.002,
    );
  const latch = group(sash, 0, -0.34, 0.06);
  build(latch).box(cream, 0.062, 0, 0, 0.15, 0.024, 0.024);
  point(0xf39b4c, 0.74, 0.5, 3.93, 3.25, 2.8);
  return (f, cam) => {
    const s = (a, b) => S(f, a, b),
      hook = f < 165;
    const light =
      1 -
      0.95 *
        (s(39, 41) -
          s(43, 47) +
          (s(694, 696) - s(698, 701)) +
          (s(704, 706) - s(709, 712)) +
          (s(714, 715) - s(722, 725)));
    shade.color.set(0xffe4b5).multiplyScalar(light);
    key.intensity = 38 * light;
    bloom.material.opacity = 0.84 * light;
    e.root.visible = shadow.visible = hook ? f < 42 : f >= 610 && f < 716;
    e.root.rotation.y = 0.095 + 0.06 * sin(f * 0.053);
    drops.position.y = -((f * 0.133) % 3);
    slats.visible = hook && f < 95;
    slats.position.y = 0.058 - 0.09 * s(0, 53);
    home.visible = hook && f >= 95;
    no.root.visible = home.visible || (f >= 424 && f < 511);
    no.idle();
    no.turn("Neck", 0.071 + 0.12 * s(466, 511), -0.13, 0.042 * sin(f * 0.071));
    no.turn("Head", 0.024, -0.12 - 0.071 * s(436, 487));
    no.face(0.08, 0.024, 0, 0.08, 0.11, 0.2);
    no.root.position.x = -0.242 + 0.042 * s(421, 495);
    frame.visible = f < 610 || f >= 751;
    const close = s(749, 787);
    sash.position.y = 1.14 * (s(397, 423) - close);
    latch.rotation.z = 1.47 * (1 - s(394, 407) + s(799, 815));
    const sway = 0.015 * sin(f * 0.13);
    if (hook) {
      const t = s(0, 94);
      if (f < 95)
        cam(
          -0.67 + t * 0.24,
          4.09 - t * 0.17,
          3.4,
          -0.08,
          1.94,
          -5.86,
          34 - 6 * t,
          -0.023,
        );
      else
        cam(
          0.21,
          0.93 + 0.18 * s(95, 165),
          -5.19,
          -0.08,
          4.06,
          2.61,
          32 - 6 * s(95, 165),
          0.046,
        );
    } else if (f < 424)
      cam(
        0.05,
        3.56 + 0.48 * s(395, 423),
        3.48,
        0.04,
        3.46 + 1.07 * s(395, 423),
        2.62,
        58,
      );
    else if (f < 511)
      cam(
        0.132 + sway,
        4.127 + 0.012 * sin(f * 0.06),
        3.72,
        -0.16,
        4.055,
        3.09,
        57,
        0.024,
      );
    else if (f < 610)
      cam(
        0.116 + sway,
        3.89 + 0.02 * sin(f * 0.06),
        3.15,
        -0.1,
        2.72 - 0.26 * s(490, 612),
        -6,
        65 - 8 * s(490, 612),
        0.012,
      );
    else if (f < 751)
      cam(
        0.12 + sway,
        3.94,
        2.32,
        -0.03,
        1.82,
        -6,
        42 - 10 * s(610, 685) + 6 * s(718, 750),
        0.018 * sin(f * 0.15),
      );
    else
      cam(
        0.123 + sway,
        3.84 - 0.36 * close,
        3.34,
        0.025,
        3.42 + 0.81 * (1 - close),
        2.58,
        56 - 25 * s(787, 820),
        0.022,
      );
  };
}
export function landing(w) {
  const { box, point, slab, trim, cream, black } = build(w);
  w.add(new T.HemisphereLight(0xbbdfee, 0x42535c, 0.29));
  for (let x of [-1.4, 1.4]) {
    box(slab, x, 1.34, -3, 0.17, 3.2, 13);
    box(trim, x * 0.91, 0.16, -3, 0.08, 0.25, 13);
    box(cream, x * 0.922, 1.17, -3, 0.05, 0.076, 13);
  }
  for (let j = -2; j < 12; j++) box(slab, 0, -0.054, -j, 3, 0.1, 0.995);
  box(slab, 0, 2.8, -3, 3, 0.16, 13);
  for (let z of [-1, -4, -7]) {
    box(trim, 0, 2.673, z, 1.29, 0.065, 0.28);
    box(lit(0xace1de), 0, 2.62, z, 1.22, 0.061, 0.24);
    point(0x9bc8b7, 2.7, 0, 2.38, z, 4.7);
    for (let a of [-1, 1]) {
      box(trim, 1.294 * a, 1.09, z, 0.08, 2.18, 1.16);
      box(mat(0x56312a), 1.231 * a, 1.054, z, 0.091, 2.1, 1);
      box(cream, 1.167 * a, 1.02, z + 0.31, 0.095, 0.047, 0.167);
    }
  }
  box(trim, 0, 1.3, -8.2, 3, 3, 0.2);
  box(lit(0x51717f), 0, 1.46, -8.05, 1.94, 2.5, 0.1);
  for (let x of [-0.86, 0, 0.86]) box(black, x, 1.43, -7.95, 0.065, 2.61, 0.13);
  box(trim, 0, 1, -7.94, 2.4, 0.1, 0.06);
  const stairs = group(w);
  for (let j = 0; j < 7; j++)
    build(stairs).box(slab, 0, -0.12 + j * 0.193, -j * 0.31, 2.4, 0.23, 0.324);
  for (let x of [-1.02, 1.02]) {
    for (let j = 0; j < 7; j++)
      build(stairs).box(
        trim,
        x,
        0.46 + j * 0.193,
        -j * 0.31,
        0.026,
        0.935,
        0.026,
      );
    strand(
      stairs,
      trim,
      [
        [x, 0.88, 0],
        [x, 2.04, -1.86],
      ],
      0.04,
    );
  }
  const shade = mesh(
    w,
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({
      color: 0x030608,
      transparent: true,
      opacity: 0.88,
    }),
    0,
    0.002,
    -4,
  );
  shade.rotation.x = -PI / 2;
  shade.scale.set(0.32, 2.75, 1);
  return (f, cam) => {
    const s = (a, b) => S(f, a, b);
    stairs.visible = f < 957;
    shade.visible = f < 1062;
    shade.position.z = -7 + 6.9 * s(864, 1058);
    shade.position.x = 0.35 * sin(f * 0.041);
    if (f < 957)
      cam(-0.31, 0.74 + 0.44 * s(840, 957), 1.4, 0.05, 1.32, -5, 66, -0.034);
    else cam(0.08, 1.54, -0.08, 0, 1.39, -7, f < 1080 ? 58 : 100, 0.018);
  };
}

