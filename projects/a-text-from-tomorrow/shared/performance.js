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
function curve(f, keys) {
  for (let i = 2; i < keys.length; i += 2)
    if (f <= keys[i])
      return T.MathUtils.lerp(
        keys[i - 1],
        keys[i + 1],
        ease(f, keys[i - 2], keys[i]),
      );
  return keys.at(-1);
}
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
// Path through the open side of the bookcase. Footfalls follow the scratch stem.
const path = [
  [301, 1.45, 4.93],
  [312, 2.12, 4.71],
  [322, 3.13, 4.32],
  [331, 4.12, 3.79],
  [341, 4.46, 2.54],
  [351, 4.41, 1.36],
  [362, 4.22, 0.565],
  [369, 4.21, 0.518],
];
function track(f) {
  if (f <= 301) return V(1.45, 0, 4.93);
  const points = path.map(([, x, z]) => V(x, 0, z));
  const spline = new T.CatmullRomCurve3(points);
  for (let i = 1; i < path.length; i++)
    if (f <= path[i][0])
      return spline.getPoint(
        (i - 1 + (f - path[i - 1][0]) / (path[i][0] - path[i - 1][0])) /
          (path.length - 1),
      );
  return points.at(-1);
}
const facing = (f) =>
  curve(f, [298, 1.81, 321, 2, 330, 2.49, 341, 3.13, 355, 3.29, 368, 3.14]);
function step(n, side, s, f, shadow) {
  const times = s === 1 ? [302, 312, 331, 351, 367] : [300, 322, 341, 362];
  let j = 1;
  while (j < times.length - 1 && f > times[j]) j++;
  const a = times[j - 1],
    b = times[j],
    t = clamp((f - Math.max(a + 4, b - 15)) / Math.min(15, b - a - 4));
  const pos = (k) =>
    track(k).add(
      V(
        s * 0.125,
        0,
        k >= 362 ? (s === 1 ? -0.075 : 0.082) : 0.283,
      ).applyAxisAngle(V(0, 1, 0), facing(k)),
    );
  const p = pos(a).lerp(pos(b), smooth(t));
  const angle = T.MathUtils.lerp(facing(a), facing(b), smooth(t));
  const high = sin(t * PI) ** 2;
  p.y = 0.077 + 0.185 * high + 0.022 * ease(f, 332, 338);
  bend(
    n,
    [side + "UpLeg", side + "Leg", side + "Foot"],
    p,
    V(0.08 * s, 0, 1).applyAxisAngle(V(0, 1, 0), angle),
  );
  n.orient(
    side + "Foot",
    rot(0.71 * high * (1 - t) - 0.14 * sin(t * PI) ** 4, angle, 0, "YXZ"),
  );
  const foot = n.bones[side + "Foot"].getWorldPosition(V());
  shadow.position.set(
    foot.x + 0.054 * sin(angle),
    foot.z < 2.88 ? 0.027 : 0.004,
    foot.z + 0.054 * cos(angle),
  );
  shadow.rotation.set(-PI / 2, angle, 0, "YXZ");
  shadow.material.opacity = 0.76 * (1 - 0.85 * high);
}
export function contacts(world) {
  const map = surface(128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "#030312");
    g.addColorStop(1, "#03031200");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  return [
    [0.31, 0.51],
    [0.31, 0.51],
    [0.145, 0.268],
  ].map(([x, y]) =>
    mesh(
      world,
      new T.PlaneGeometry(x, y),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    ),
  );
}
function hold(n, phone, f, pick, read, run, relax, reveal) {
  const buzz = [270, 510].reduce(
    (v, k) =>
      v +
      (f >= k && f < k + 13
        ? 0.003 * sin((f - k) * 2.4) * sin(((f - k) * PI) / 13)
        : 0),
    0,
  );
  const offset = V(
    0.15 + 0.025 * run + buzz,
    1.205 +
      0.158 * read -
      0.108 * relax * (1-read) -
      0.264 * ease(f, 336, 356) * (1 - read) -
      0.08 * reveal +
      0.04 * run * sin(f * 0.32),
    0.302 + 0.033 * read,
  );
  const target = n.root.localToWorld(offset);
  phone.position
    .copy(V(1.09 + 0.063 * ease(f, 62, 68), 0.616, 5.7))
    .lerp(target, pick);
  phone.position.y += 0.042 * sin(pick * PI);
  phone.quaternion
    .copy(rot(-PI / 2, PI - 0.145, 0, "YXZ"))
    .slerp(
      n.root.quaternion
        .clone()
        .multiply(
          rot(-0.62 + 0.29 * read, PI, 0.045 * sin(f * 0.11) + buzz * 3, "YXZ"),
        ),
      pick,
    );
  const local = (x, y, z) => phone.localToWorld(V(x, y, z)),
    dir = (x, y, z) => V(x, y, z).applyQuaternion(phone.quaternion);
  const open = 1 - ease(f, 59, 65);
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
      local(
        0.041 - 0.094 * open,
        y,
        -0.009 - (0.012 * j) / 4 - 0.031 * (1 - ease(f, 66, 71)),
      ),
      dir(0.2, 0, -1),
      dir(0.7, 0.15, 0.65),
    );
  }
  const tap = ease(f, 68, 72) - ease(f, 73, 78);
  digit(
    n,
    "LeftHandThumb",
    local(
      -0.028 - 0.058 * open + 0.005 * tap,
      -0.049 + 0.01 * tap,
      0.015 + 0.016 * open,
    ),
    dir(-1, 0.2, 0.6),
    dir(0.7, 0.7, -0.18),
  );
}
function latch(n, apt, f, lock, strain) {
  const approach = 1 - ease(f, 350, 371),
    loose = 1 - ease(f, 361, 373);
  const angle = -PI * 0.5 * lock;
  apt.bolt.rotation.z = angle;
  const axes = rot(0, 0, angle);
  const dir = (x, y, z) => V(x, y, z).applyQuaternion(axes);
  const pivot = apt.bolt.position
    .clone()
    .add(V(0.07 * approach, -0.078 * approach, 0.167 * approach));
  const hand = palm(V(-0.1, 0.12, -1), V(0.04, 1, 0.1)).multiply(
    palm(V(-0.049, -0.053, 0.087), V(0.028, 0.033, 0.059)).invert(),
  );
  const pose = axes
    .clone()
    .multiply(rot(0.06 * strain, -0.49 + 0.054 * strain, -0.18 + 0.39 * strain))
    .multiply(hand);
  const wrist = pivot
    .clone()
    .add(
      dir(
        -0.021 + 0.021 * strain,
        -0.029 - 0.008 * strain,
        0.147 + 0.003 * strain,
      ),
    );
  n.reach("Right", wrist, pose);
  digit(
    n,
    "RightHandThumb",
    pivot.clone().add(dir(-0.017 - 0.03 * loose, -0.003, 0.026)),
    dir(-1, -0.25, 0),
    dir(0.42, 0, -1),
  );
  for (const [j, finger] of ["Index", "Middle", "Ring", "Pinky"].entries()) {
    const spread = j > 1 ? 0.016 * (j - 1) : 0;
    digit(
      n,
      "RightHand" + finger,
      pivot
        .clone()
        .add(
          dir(
            0.018 + 0.021 * loose + spread,
            0.014 - 0.019 * j,
            0.015 + spread * 0.97,
          ),
        ),
      dir(0.78, 0.63, 0),
      dir(-1, -0.06, -0.31),
    );
  }
}
export function act(n, e, phone, apt, shadows, f) {
  const s = (a, b) => ease(f, a, b),
    pulse = (a, b, c, d) => s(a, b) - s(c, d),
    k = (...a) => curve(f, a);
  const pick = s(63, 81),
    rise = s(236, 268),
    run = pulse(299, 313, 351, 364),
    door = f >= 350;
  const strain = pulse(589, 601, 603, 610) + 0.39 * pulse(607, 611, 611, 616);
  const lock = 0.82 * s(373, 385) + 0.18 * s(384, 389);
  const relax = pulse(407, 456, 510, 529);
  const reveal = 0.29 * s(632, 682) + 0.71 * s(665, 741);
  const recoil =
    pulse(397, 400, 401, 413) +
    0.54 * pulse(251, 254, 255, 264) +
    0.63 * pulse(510, 513, 514, 521);
  const fear = k(
    150,
    0.03,
    188,
    0.21,
    202,
    0.37,
    249,
    0.29,
    266,
    0.46,
    369,
    0.55,
    396,
    0.34,
    401,
    0.51,
    436,
    0.06,
    511,
    0.055,
    526,
    0.19,
    563,
    0.13,
    580,
    0.44,
    610,
    0.61,
    629,
    0.83,
    648,
    0.94,
    689,
    0.82,
    722,
    0.94,
  );
  const breath = k(
    81,
    0,
    100,
    0.8,
    140,
    -0.6,
    172,
    0.58,
    185,
    0.88,
    219,
    0.62,
    238,
    -0.3,
    267,
    1,
    304,
    0,
    370,
    0.91,
    396,
    0.87,
    401,
    1,
    419,
    0.93,
    459,
    -0.99,
    496,
    0.14,
    509,
    0.07,
    527,
    0.67,
    560,
    0.49,
    585,
    0.87,
    614,
    0.87,
    627,
    0.99,
    708,
    0.99,
    731,
    0.85,
  );
  const cycle = ((f - 312) * PI) / 10;
  const dip = run * (0.071 + 0.036 * cos(cycle * 2));
  const brace = pulse(405, 451, 510, 530);
  const at = track(f);
  at.x +=
    -0.54 * (1 - rise) -
    0.05 * (1 - pick) -
    0.13 * pulse(217, 238, 244, 266) +
    0.04 * run * cos(cycle) -
    0.05 * s(613, 641);
  at.z += 0.289 * (1 - pick) - 0.037 * brace + 0.072 * s(613, 641);
  at.y =
    -0.445 * (1 - rise) -
    dip +
    0.005 * breath -
    0.037 * pulse(290, 303, 304, 312) -
    0.014 * relax;
  n.idle();
  n.root.position.copy(at);
  n.root.rotation.y =
    k(68, 0.016, 82, 1.64, 188, 1.64, 231, 1.96, 264, 2.05, 300, 1.81) +
    facing(f) -
    1.81;
  const lean =
    0.21 * (1 - pick) +
    0.079 * (1 - rise) +
    0.23 * pulse(222, 242, 245, 268) +
    0.23 * run +
    0.18 * brace -
    0.054 * recoil +
    0.036 * strain +
    0.022 * breath;
  n.turn(
    "Spine",
    lean,
    0.115 * run * sin(cycle) + 0.125 * pulse(191, 221, 242, 269),
    -0.042 * run * cos(cycle) - 0.027 * relax,
  );
  n.turn(
    "Spine2",
    0.029 * breath + 0.039 * strain,
    0.06 * pulse(190, 213, 241, 261),
    -0.021 * recoil,
  );
  n.turn(
    "Neck",
    0.166 * (1 - s(185, 207)) +
      0.091 * brace +
      0.158 * pulse(509, 533, 578, 590) +
      0.047 * run -
      0.062 * recoil,
    0.32 * pulse(187, 215, 232, 270) - 0.055 * reveal,
    0.055 * relax - 0.067 * pulse(90, 110, 138, 160),
  );
  n.turn(
    "Head",
    0.055 * pulse(87, 99, 108, 120) -
      0.05 * reveal +
      0.034 * strain -
      0.042 * pulse(573, 580, 584, 589),
    0.084 * pulse(92, 109, 134, 152) - 0.028 * reveal,
    -0.041 * fear + 0.06 * pulse(539, 567, 574, 591),
  );
  shadows.forEach((o, i) => (o.visible = i < 2 ? f >= 300 : f < 82));
  shadows[2].position.set(1.09 + 0.063 * s(62, 68), 0.609, 5.7);
  shadows[2].rotation.x = -PI / 2;
  shadows[2].material.opacity = 0.86 * (1 - pick);
  for (const [i, side] of ["Left", "Right"].entries()) {
    const sign = i ? -1 : 1;
    if (f >= 300) step(n, side, sign, f, shadows[i]);
    else {
      n.turn(side + "UpLeg", -1.44 * (1 - rise), 0, sign * 0.052);
      n.turn(side + "Leg", 1.39 * (1 - rise));
    }
    n.turn(
      side + "Shoulder",
      0,
      0,
      sign * (0.045 * breath + 0.08 * recoil - 0.054 * relax),
    );
  }
  n.turn(
    "RightArm",
    -0.71 * (1 - rise) + 0.5 * run * sin(cycle + 0.41) - 0.11 * run,
    0,
    0.55,
  );
  n.turn("RightForeArm", -0.49 * run + 0.49, 0, 0.14);
  const blink = Math.max(
    pulse(96, 98, 98, 101),
    pulse(143, 145, 146, 150),
    pulse(253, 255, 255, 259),
    0.78 * pulse(398, 400, 400, 404),
    0.99 * pulse(419, 427, 456, 470),
    pulse(512, 514, 515, 519),
    pulse(605, 608, 608, 611),
  );
  const jaw = k(
    90,
    0.01,
    101,
    0.04,
    104,
    0.195,
    107,
    0.012,
    109,
    0.16,
    112,
    0.068,
    115,
    0.205,
    117,
    0.03,
    119,
    0.124,
    121,
    0.018,
    124,
    0.165,
    129,
    0.067,
    135,
    0.008,
    237,
    0.008,
    264,
    0.123,
    384,
    0.11,
    400,
    0.144,
    417,
    0.025,
    431,
    0.119,
    474,
    0.026,
    541,
    0.011,
    567,
    0.011,
    579,
    0.066,
    598,
    0.02,
    608,
    0.008,
    619,
    0.131,
    632,
    0.174,
    648,
    0.203,
    710,
    0.192,
    733,
    0.217,
  );
  const gaze = k(
    81,
    -0.095,
    85,
    0.095,
    89,
    0.09,
    92,
    -0.046,
    100,
    -0.046,
    104,
    0.084,
    132,
    0.088,
    136,
    -0.055,
    165,
    -0.06,
    183,
    -0.06,
    186,
    0.344,
    207,
    0.115,
    253,
    0.18,
    270,
    0,
    375,
    0.02,
    399,
    -0.14,
    414,
    0.02,
    492,
    0.05,
    510,
    0.05,
    515,
    0.16,
    537,
    0.01,
    546,
    0.077,
    556,
    -0.07,
    563,
    0.08,
    570,
    0.08,
    574,
    -0.14,
    612,
    -0.14,
    618,
    0.018,
    641,
    0.018,
    645,
    0.331,
    650,
    0.297,
    699,
    0.297,
    704,
    0.348,
  );
  const down = k(
    88,
    0.212,
    99,
    0.133,
    110,
    0.212,
    137,
    0.15,
    182,
    0.15,
    186,
    -0.034,
    249,
    0.018,
    270,
    0.2,
    315,
    0.04,
    372,
    0.29,
    396,
    0.22,
    401,
    0.32,
    419,
    0.1,
    506,
    0.08,
    515,
    0.25,
    561,
    0.17,
    565,
    0.24,
    576,
    0.16,
    581,
    0.293,
    612,
    0.25,
    620,
    0.034,
    641,
    0.034,
    646,
    -0.064,
    724,
    -0.087,
  );
  n.face(
    fear,
    jaw,
    blink,
    gaze,
    down,
    0.71 * pulse(85, 108, 143, 173) + 0.57 * pulse(535, 564, 571, 588),
  );
  hold(
    n,
    phone,
    f,
    pick,
    pulse(66, 86, 299, 314) + pulse(490, 510, 573, 592),
    run,
    relax,
    reveal,
  );
  if (door) latch(n, apt, f, lock, strain);
  e.root.position.set(
    3.878 + 0.008 * reveal,
    -0.014 * reveal,
    1.116 - 0.146 * reveal,
  );
  e.root.rotation.y = PI;
  e.neck.rotation.set(
    1.32 + 0.493 * reveal,
    0.065 * sin(PI * reveal),
    0.17 + 0.068 * reveal,
  );
  e.skull.quaternion
    .copy(e.neck.quaternion)
    .invert()
    .multiply(
      rot(
        0.12 + 0.14 * s(647, 729),
        -0.16 - 0.09 * s(659, 730),
        -0.27 - 0.21 * s(672, 735),
      ),
    );
  e.limbs[0].el.rotation.x = -0.17 * reveal;
  e.limbs[1].a.rotation.z = 0.07 * reveal;
  e.eyes.forEach((o) => {
    o.visible = f >= 682;
    o.material.emissiveIntensity = 0.32 + 0.63 * s(682, 699);
  });
  return { at, rise, door, reveal, rack: s(654, 683), pick };
}
