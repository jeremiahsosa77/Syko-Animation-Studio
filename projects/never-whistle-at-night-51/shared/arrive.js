import * as T from "three";
import { group, mat, V, mesh, strand, entity } from "./cast.js";
import {
  box,
  stage,
  flat,
  rain,
  plate,
  materials,
  light,
  glow,
} from "./night.js";
import { random } from "./detail.js";
import { walk } from "./anatomy.js";
const { PI, sin, cos } = Math;
async function come(w, base, id) {
  let t = await materials(base),
    r = random(328),
    b = (...a) => box(w, ...a);
  let iron = mat(0x21252b, 0.37),
    rust = mat(0x6f402e, 0.62),
    warm = flat(0xffcb78),
    old = t.plaster(0.8, 0.75, 0xbaa491),
    aqua = t.plaster(2, 0.56, 0x4b8482);
  w.fog = new T.FogExp2(0x0c2331, 0.078);
  w.background = new T.Color(0x091726);
  w.add(new T.HemisphereLight(0x8abfd4, 0x434548, 0.49));
  if (id === 1) {
    b(t.asphalt(2.5, 6, 0xa3aaae, 0.41), 0, -0.05, -4, 6, 0.1, 19);
    let brick = t.brick(6, 5);
    for (let side of [-1, 1]) {
      let wall = group(w, side * 2.08, 0, -4);
      wall.rotation.y = (-side * PI) / 2;
      let put = (...a) => box(wall, ...a);
      put(brick, 0, 4, -0.15, 15, 10, 0.27);
      put(t.plaster(8, 0.45, 0x8d8c82), 0, 0.48, 0.02, 14, 0.96, 0.08);
      for (let j = -3; j <= 3; j++) {
        let x = j * 2.17;
        put(rust, x, 3.1, 0.059, 0.108, 6.2, 0.139);
        for (let k = 0; k < 8; k++)
          put(iron, x, 0.26 + k * 0.71, 0.046, 0.156, 0.064, 0.197);
        for (let y of [2.2, 5.2]) {
          put(iron, x + 0.98, y, 0.063, 1.24, 1.66, 0.14);
          put(
            r() > 0.79 ? warm : mat(0x11212a),
            x + 0.98,
            y,
            0.138,
            1.04,
            1.5,
            0.023,
          );
          for (let i = -2; i <= 2; i++)
            put(iron, x + 0.98 + i * 0.21, y, 0.192, 0.029, 1.56, 0.051);
          put(iron, x + 0.98, y + 0.15, 0.19, 1.16, 0.04, 0.054);
          put(old, x + 0.98, y - 0.866, 0.15, 1.42, 0.09, 0.31);
        }
      }
      for (let k = 0; k < 4; k++)
        strand(
          wall,
          iron,
          [
            [-7, 3.66, 0.1],
            [-3, 2.97 + k * 0.056, 0.32],
            [0, 3.42, 0.21],
            [3, 2.92 + k * 0.048, 0.46],
            [6, 3.51, 0.12],
          ],
          0.02,
        );
      for (let k = 0; k < 11; k++)
        t.bag(
          w,
          side * (1.24 + 0.43 * r()),
          0.014,
          -9.5 + r() * 10.5,
          0.63 + r() * 0.83,
          6 * r(),
        );
      for (let k = 0; k < 13; k++)
        b(old, side * 1.86, 0.077, -11 + k, 0.42, 0.152, 0.985);
      for (let k of [-5, -1]) {
        put(iron, k, 2.8, 0.22, 0.42, 0.23, 0.44);
        put(warm, k, 2.69, 0.271, 0.35, 0.031, 0.3);
        light(wall, k, 2.54, 0.407, 0xffa758, 3.8, 4.8);
      }
    }
    for (let j = 0; j < 6; j++)
      strand(
        w,
        iron,
        [
          [-2, 5 + j * 0.03, -6.4],
          [-0.2, 3.37 + j * 0.087, -6.2],
          [2, 4.46, -6],
        ],
        0.014,
      );
    b(brick, 0, 4, -10.39, 7, 9, 0.27);
    b(old, 0, 1.48, -10.22, 2.44, 3, 0.16);
    b(iron, 0, 1.29, -10.05, 1.87, 2.62, 0.2);
    for (let s of [-1, 1]) {
      b(mat(0x365759), s * 0.435, 1.27, -9.926, 0.806, 2.42, 0.03);
      b(flat(0x938061), s * 0.435, 1.74, -9.902, 0.698, 1.16, 0.017);
      b(iron, s * 0.088, 1.136, -9.839, 0.043, 0.49, 0.075);
    }
    b(iron, 0, 2.83, -9.53, 2.61, 0.114, 1.34);
    b(warm, 0, 2.762, -9.21, 1.31, 0.027, 0.074);
    plate(w, "14", 1.06, 1.94, -10.12, 0.236, 0.216);
    plate(w, "RESIDENTS", 0, 2.624, -9.984, 1.18, 0.22);
    light(w, 0, 2.59, -9.29, 0xffbc62, 7.4, 5.3);
    glow(w, 0, 2.66, -9.16, 0xfebb7e, 2, 0.47);
    light(w, -1, 3.92, -5.35, 0x85cbef, 8, 7);
    let drops = rain(w, r),
      shade = await entity(w, base);
    shade.root.position.set(-1.62, 0.028, -8.32);
    shade.neck.rotation.z = 0.52;
    return (f, cam) => {
      let [x, y, z, pitch, yaw, roll] = walk[f % 32],
        h = T.MathUtils.smoothstep(f, 0, 33),
        last = T.MathUtils.smoothstep(f, 155, 209);
      let k = f / 210;
      drops.position.y = -((f * 0.126) % 3);
      shade.root.visible = true;
      cam(
        0.16 - 0.38 * k + x,
        1.603 + y - 0.09 * sin(k * 3.14),
        0.23 - 0.043 * f,
        -0.34 + 0.36 * h + 0.16 * sin(k * 9) + yaw,
        1.24 + 0.86 * h - 0.59 * last + pitch,
        -10,
        69 - 9 * last,
        0.013 * sin(f * 0.081) + roll,
      );
    };
  }
  let concrete = t.plaster(1.2, 0.29, 0x909397);
  b(t.plaster(4, 2), -1.224, 1.9, -2, 0.146, 5.92, 8);
  b(t.plaster(4, 2), 1.224, 1.9, -2, 0.146, 5.92, 8);
  for (let j = 0; j < 12; j++) {
    let y = 0.166 * j,
      z = -j * 0.297;
    b(concrete, 0, y - 0.1, z, 2.31, 0.188, 0.33);
    b(iron, 0, y - 0.013, z + 0.133, 2.31, 0.027, 0.049);
    for (let s of [-1, 1]) {
      b(rust, s * 0.981, y + 0.412, z, 0.036, 0.83, 0.036);
      b(aqua, s * 1.13, y + 0.441, z, 0.052, 1.02, 0.327);
    }
  }
  for (let s of [-1, 1])
    strand(
      w,
      iron,
      [
        [s * 0.981, 0.834, 0],
        [s * 0.981, 2.66, -3.27],
        [s * 0.981, 2.66, -3.69],
      ],
      0.034,
    );
  b(old, 0, 1.706, -4.29, 2.4, 0.21, 1.78);
  b(t.plaster(1.21, 1.27), 0, 3.29, -5.26, 2.52, 3.2, 0.214);
  b(aqua, 0, 2.32, -5.126, 2.39, 1.109, 0.067);
  plate(w, "2", 0.01, 3.39, -5.139, 0.52, 0.58);
  plate(w, "2B   >", 0.01, 2.93, -5.092, 0.53, 0.177, "#993128");
  b(iron, 0, 4.31, -5.04, 1.14, 0.19, 0.19);
  b(flat(0xffddac), 0, 4.28, -4.932, 0.982, 0.116, 0.069);
  light(w, 0, 4.14, -4.74, 0xffc585, 3.79, 4.77);
  light(w, 0.51, 2.41, -0.51, 0x83acc3, 2.59, 4.41);
  for (let i = 0; i < 4; i++)
    b(iron, -1 + i * 0.091, 3.2, -5.048, 0.052, 3.4, 0.069);
  return (f, cam) => {
    let n = f - 210,
      h = n / 105,
      [x, y, z, pitch, yaw, roll] = walk[n % 32],
      s = T.MathUtils.smoothstep(n, 8, 89);
    cam(
      -0.19 + x + 0.29 * h,
      1.52 + 1.49 * h + y * 1.61,
      1.33 - h * 4.24,
      -0.11 + 0.47 * s,
      yaw + 0.99 + 2.19 * s,
      -4.85,
      70 - 12 * s,
      roll + 0.023 * cos(n * 0.132),
    );
  };
}
export const create = (o) => stage(o, come);
