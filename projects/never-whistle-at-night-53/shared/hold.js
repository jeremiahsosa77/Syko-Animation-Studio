import * as T from "three";
import { V, mesh } from "./cast.js";
import { surface } from "./detail.js";
const { sin, cos, PI } = Math,
  Q = () => new T.Quaternion();
const rot = (x, y, z, order = "XYZ") =>
  Q().setFromEuler(new T.Euler(x, y, z, order));
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => T.MathUtils.smoothstep(x, 0, 1);
const ease = (f, a, b) => smooth((f - a) / (b - a));
// Solve the two long segments in the plane of a pole, preserving the rest lengths.
function bend(n, keys, target, pole) {
  const [u, v, w] = keys;
  const a = n.bones[u].getWorldPosition(V()),
    line = target.clone().sub(a);
  const l = n.positions[u].distanceTo(n.positions[v]),
    m = n.positions[v].distanceTo(n.positions[w]);
  const d = T.MathUtils.clamp(
    line.length(),
    Math.abs(l - m) + 0.0001,
    l + m - 0.00001,
  );
  line.normalize();
  const mid = (l * l - m * m + d * d) / (2 * d);
  const first = line
    .clone()
    .multiplyScalar(mid)
    .addScaledVector(
      pole.addScaledVector(line, -line.dot(pole)).normalize(),
      Math.sqrt(Math.max(0, l * l - mid * mid)),
    );
  function aim(k, next, dir) {
    const base = n.bones[k].parent
      .getWorldQuaternion(Q())
      .multiply(n.rest[n.bones[k].parent.name].clone().invert());
    const offset = n.positions[next]
      .clone()
      .sub(n.positions[k])
      .normalize()
      .applyQuaternion(base);
    n.orient(k, Q().setFromUnitVectors(offset, dir.normalize()).multiply(base));
  }
  aim(u, v, first.clone());
  aim(v, w, line.multiplyScalar(d).sub(first));
}
function palm(direction, across) {
  const basis = (d, a) => {
    d.normalize();
    const z = d.clone().cross(a).normalize();
    return Q().setFromRotationMatrix(
      new T.Matrix4().makeBasis(d, z.clone().cross(d), z),
    );
  };
  return basis(direction, across);
}
function digit(n, key, target, pole, distal) {
  const name = (i) => key + i;
  const tip = target.addScaledVector(distal.normalize(), -0.018);
  bend(n, [name(1), name(2), name(3)], tip, pole);
  const parent = n.bones[name(2)]
    .getWorldQuaternion(Q())
    .multiply(n.rest[name(2)].clone().invert());
  const rest = n.positions[name(3)]
    .clone()
    .sub(n.positions[name(2)])
    .normalize()
    .applyQuaternion(parent);
  n.orient(name(3), Q().setFromUnitVectors(rest, distal).multiply(parent));
}
export function hold(n, phone, tap = 0) {
  const pick = 1,
    open = 0;
  const local = (x, y, z) => phone.localToWorld(V(x, y, z)),
    dir = (x, y, z) => V(x, y, z).applyQuaternion(phone.quaternion);

  const grip = palm(V(0.77, 0.64, 0), V(-0.64, 0.77, 0)).multiply(
    palm(V(0.049, -0.053, 0.087), V(-0.028, 0.033, 0.059)).invert(),
  );
  const wrist = local(-0.083 - 0.066 * open, -0.079, -0.041 + 0.009 * pick);
  n.reach("Left", wrist, phone.quaternion.clone().multiply(grip));
  for (const [j, finger] of ["Index", "Middle", "Ring", "Pinky"].entries()) {
    const y = 0.015 - 0.019 * j;
    digit(
      n,
      "LeftHand" + finger,
      local(0.041 - 0.094 * open, y, -0.009 - (0.012 * j) / 4),
      dir(0.2, 0, -1),
      dir(0.7, 0.15, 0.65),
    );
  }

  digit(
    n,
    "LeftHandThumb",
    local(
      -0.028 - 0.058 * open + 0.005 * tap,
      -0.056 + 0.002 * tap,
      0.015 + 0.016 * open - 0.002 * tap,
    ),
    dir(-1, 0.2, 0.6),
    dir(0.7, 0.7, -0.18),
  );
}
