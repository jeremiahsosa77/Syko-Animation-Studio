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
export async function entry(w, base, id, r) {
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
panel.userData.bolt=bolt
return panel}
