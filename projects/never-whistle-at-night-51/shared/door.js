import { speech } from "./lecture.js";
import * as T from "three";
import { V, group, mesh, mat, strand, oval, noah } from "./cast.js";
import { box, materials, flat, stage, light, glow, plate } from "./night.js";
import { mom } from "./mother.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const { cos, sin, PI } = Math;
export function corridor(w, t) {
  let stone = t.plaster(1.8, 1.3, 0xc6b599),
    teal = t.plaster(2.5, 0.55, 0x598583),
    metal = mat(0x262f33),
    trim = mat(0x563e32);
  let b = (...a) => box(w, ...a);
  b(stone, 0, 1.49, -2.17, 8, 3, 0.16);
  b(teal, 0, 0.58, -2.071, 8, 1.16, 0.047);
  b(trim, 0, 1.17, -2.035, 8, 0.051, 0.06);
  b(t.plaster(4, 2, 0x725a48), 0, -0.064, -1, 9, 0.12, 2.1);
  b(stone, 0, 2.68, -1, 8, 0.12, 2.5);
  for (let i of [-0.43, 2.16, -3.02]) {
    b(trim, i, 1.055, -2.019, 1.105, 2.11, 0.124);
    b(mat(0x243b41), i, 1.015, -1.949, 0.966, 2.03, 0.043);
    plate(
      w,
      i < -1 ? "2A" : i > 1 ? "2E" : "2C",
      i,
      1.63,
      -1.921,
      0.233,
      0.133,
    );
    b(metal, i + 0.34, 1, -1.917, 0.082, 0.18, 0.062);
  }
  for (let i = 0; i < 3; i++)
    b(metal, 0.46 + 0.09 * i, 1.43, -1.965, 0.05, 2.84, 0.075);
  b(metal, 0.12, 2.59, -1.52, 1.36, 0.069, 0.21);
  b(flat(0xd9fff5), 0.12, 2.54, -1.52, 1.19, 0.035, 0.11);
  light(w, 0.07, 2.39, -1.43, 0xbdeadd, 3.2, 4.1);
  for (let x of [-1, 1]) {
    b(t.plaster(1, 1, 0x94866b), x * 1.086, 1.26, 0.0, 1.16, 2.65, 0.14);
    b(trim, x * 0.52, 1.115, 0.063, 0.068, 2.23, 0.061);
    b(metal, x * 0.683, 1.51, 0.13, 0.16, 0.235, 0.045);
  }
  b(trim, 0, 2.2, 0.01, 1.12, 0.098, 0.14);
}
async function entry(w, base, id, r) {
  let t = await materials(base);
  corridor(w, t);
  let wood = t.plaster(0.57, 1, 0x244658),
    brass = mat(0xe1a15c, 0.31),
    iron = mat(0x303339, 0.32);
  let panel = group(w, 0.498, 0, 0.01),
    b = (...a) => box(panel, ...a);
  b(wood, -0.498, 1.08, 0, 0.992, 2.16, 0.067);
  for (let y of [0.17, 0.82, 1.42, 2])
    b(wood, -0.5, y, 0.045, 0.8, 0.045, 0.04);
  for (let x of [-0.91, -0.09]) b(wood, x, 1.09, 0.045, 0.043, 1.87, 0.045);
  for (let y of [1.15, 0.954, 1.6]) {
    mesh(
      panel,
      new T.CylinderGeometry(
        y > 1.5 ? 0.018 : 0.054,
        y > 1.5 ? 0.018 : 0.054,
        0.037,
        38,
      ),
      brass,
      y > 1.5 ? -0.5 : -0.85,
      y,
      0.055,
    ).rotation.x = PI / 2;
    mesh(
      panel,
      new T.CylinderGeometry(0.036, 0.036, 0.011, 38),
      iron,
      -0.85,
      y,
      0.079,
    ).rotation.x = PI / 2;
  }
  let bolt = group(panel, -0.85, 1.15, 0.099);
  mesh(bolt, new RoundedBoxGeometry(0.027, 0.087, 0.036, 5, 0.009), brass);
  b(brass, -0.786, 0.954, 0.109, 0.16, 0.034, 0.04);
  b(brass, -0.85, 0.954, 0.089, 0.028, 0.038, 0.053);
  let leak = b(flat(0xeebb73), -0.497, 0.008, 0.048, 0.96, 0.013, 0.01);
  for (let y of [1.36, 1.48, 1.6])
    b(brass, -0.85, y, -0.023, 0.04, 0.051, 0.032);
  light(w, -0.11, 1.6, 0.24, 0x7db8c7, id === 12 ? 0.041 : 0.46, 1.28);
  let apt = light(w, -0.65, 1.92, 0.82, 0xffad65, 1.65, 3.9);
  light(w, 0.51, 1.46, 0.92, 0x7bb6d3, 0.68, 3.4);
  w.add(new T.HemisphereLight(0x97b6cf, 0x76503c, 0.47));
  let m = id === 12 ? await mom(w, base) : null,
    n = id !== 12 ? await noah(w, base) : null;
  if (n) {
    r.localClippingEnabled = true;
    n.root.traverse((o) => {
      if (o.isMesh)
        o.material.clippingPlanes = [new T.Plane(V(0, 0, -1), 0.426)];
    });
    n.root.position.set(-0.143, -0.02, 0.589);
    n.root.rotation.y = PI;
    n.idle();
  }
  return (f, cam) => {
    let s = (a, b) => T.MathUtils.smoothstep(f, a, b),
      shift = sin(0.095 * f);
    let close =
      id === 3
        ? 1 - s(315, 348)
        : id === 7
          ? 0.135 * s(1170, 1201) + 0.81 * s(1233, 1263) - 0.945 * s(1308, 1337)
          : s(2160, 2191);
    panel.rotation.y = 1.34 * close;
    let lock = id === 3 ? s(369, 382) : id === 7 ? s(1352, 1367) : 0;
    bolt.rotation.z = 1.57 * lock;
    leak.visible = close < 0.012;
    if (m) {
      let up = s(2197, 2236) - 0.52 * s(2270, 2299) + 0.55 * s(2382, 2412),
        talk =
          (s(2216, 2220) - s(2315, 2320) + s(2381, 2386) - s(2425, 2430)) *
          (0.5 + 0.5 * sin(f * 0.87));
      m.root.position.set(
        -0.079 + 0.102 * s(2184, 2270) + 0.022 * shift,
        0,
        -0.466 + 0.261 * s(2186, 2253) + 0.109 * s(2412, 2459),
      );
      m.root.rotation.y = -0.095 + 0.11 * s(2300, 2376);
      m.act(f, up, speech[f - 2160] || 0, 0.08 - 0.14 * s(2290, 2340));
      cam(
        -0.223 + 0.2 * s(2160, 2236),
        1.526 + 0.021 * shift,
        1.16 - 0.38 * s(2160, 2220) + 0.13 * s(2249, 2297),
        -0.128 + 0.121 * s(2233, 2273),
        1.191 + 0.141 * s(2191, 2221) + 0.055 * s(2237, 2320),
        -0.244,
        50 - 3 * s(2223, 2263) + 9 * s(2370, 2425),
        0.014 * shift,
      );
    } else {
      let approach =
        id === 3 ? s(350, 366) - s(383, 403) : s(1337, 1351) - s(1369, 1392);
      n.root.visible = approach > 0;
      let z = 1 - approach;
      n.idle();
      let q = new T.Quaternion().setFromUnitVectors(
        V(0.09, -0.09, 0.144).normalize(),
        V(0.031, 0.041, -0.138).normalize(),
      );
      q.premultiply(
        new T.Quaternion().setFromAxisAngle(V(0, 0, 1), bolt.rotation.z),
      );
      n.reach(
        "Left",
        V(-0.376 - 0.038 * z, 1.109 - 0.46 * z, 0.254 + 0.14 * z),
        q,
      );
      for (let key of ["Index", "Middle", "Ring", "Pinky"])
        for (let j = 1; j <= 3; j++) n.turn("LeftHand" + key + j, 0.29, 0, 0);
      let far = id === 7 ? s(1213, 1262) - s(1309, 1344) : 1 - s(315, 355);
      if (id === 7 && f < 1201)
        cam(
          0.024,
          1.56,
          0.96 - 0.31 * s(1170, 1200),
          -0.334,
          1.208,
          0.1,
          52,
          -0.02,
        );
      else
        cam(
          -0.337 + 0.019 * shift + 0.13 * far,
          1.325 + 0.244 * far,
          0.543 +
            0.673 *
              (id === 3 ? 1 - s(342, 356) : s(1205, 1235) - s(1336, 1351)),
          -0.348 + 0.29 * far,
          1.124 + 0.39 * far,
          -0.01 - 1.89 * far,
          45 + 23 * far,
          -0.021 + 0.022 * shift,
        );
    }
  };
}
export const create = (opts) => stage(opts, entry);
