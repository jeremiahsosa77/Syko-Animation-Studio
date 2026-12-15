// Pip, an original freight automaton. Flight controls and grips share the yoke transform.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { group, finish } from "./casita.js";
import { mesh, sky, smooth as S } from "./lunar.js";
const P = Math.PI,
  V = T.Vector3;
export function cockpit(stage) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 9 / 16, 0.018, 300);
  scene.environment = stage.scene.environment;
  scene.environmentIntensity = 0.32;
  const maps = stage.terrain.earth.material.uniforms,
    earth = sky(scene, maps.day.value, maps.clouds.value);
  const bright = (r, g, b) =>
    new T.MeshBasicMaterial({ color: new T.Color(r, g, b) });
  const shell = finish(0x197084, 0.28, 0.44),
    ivory = finish(0xdadfe6, 0.31, 0.3),
    metal = finish(0x646983, 0.265, 0.78),
    black = finish(0x090f21, 0.44, 0.32),
    navy = finish(0x122138, 0.57, 0.2),
    orange = finish(0xfc6613, 0.35, 0.28),
    cyan = bright(0.13, 2.3, 3.7),
    amber = bright(4, 0.76, 0.082);
  const lens = new T.MeshPhysicalMaterial({
    color: 0x060d21,
    metalness: 0.29,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.4,
  });
  const block = (p, m, x, y, z, w, h, d, r = 0.007) =>
    mesh(p, new RoundedBoxGeometry(w, h, d, r > 0.04 ? 5 : 2, r), m, x, y, z);
  function tube(p, m, r, ...pts) {
    return mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((a) => new V(...a))),
        32,
        r,
        10,
      ),
      m,
    );
  }
  function ring(p, m, x, y, z, r, d) {
    const o = mesh(p, new T.CylinderGeometry(r, r, d, 48), m, x, y, z);
    o.rotation.z = P / 2;
    return o;
  }
  const seat = group(scene, 0, 0, -0.35);
  block(seat, navy, 0, -0.17, 0, 0.76, 1.06, 0.23, 0.11);
  block(seat, metal, 0, 0.24, 0, 0.8, 0.16, 0.17, 0.048);
  const torso = group(scene, 0, -0.36, 0);
  block(torso, black, 0, -0.022, 0, 0.47, 0.442, 0.32, 0.102);
  block(torso, shell, 0, 0.025, 0.094, 0.48, 0.27, 0.194, 0.063);
  block(torso, ivory, 0, 0.045, 0.184, 0.244, 0.115, 0.039, 0.024);
  for (let j = 0; j < 6; j++)
    block(
      torso,
      j < 4 ? cyan : navy,
      (j - 2.5) * 0.031,
      0.045,
      0.206,
      0.021,
      0.057,
      0.01,
      0.002,
    );
  for (let i = 0; i < 5; i++)
    mesh(
      torso,
      new T.CylinderGeometry(0.149, 0.15, 0.023, 48),
      i === 3 ? orange : metal,
      0,
      0.192 + i * 0.023,
      0,
    );
  const head = group(scene, 0, 0.083, 0),
    eyes = [];
  block(head, ivory, 0, 0, -0.019, 0.573, 0.46, 0.428, 0.164);
  block(head, shell, 0, 0.004, 0.058, 0.561, 0.425, 0.405, 0.15);
  block(head, metal, 0, 0.007, 0.134, 0.556, 0.342, 0.3, 0.137);
  block(head, lens, 0, 0.006, 0.151, 0.541, 0.324, 0.302, 0.137);
  block(head, orange, 0, 0.22, -0.024, 0.085, 0.032, 0.244, 0.015);
  block(head, black, 0, -0.171, 0.185, 0.136, 0.034, 0.044, 0.012);
  for (let i = -2; i <= 2; i++)
    block(head, metal, i * 0.022, -0.169, 0.209, 0.009, 0.024, 0.009, 0.002);
  const yoke = group(scene, 0, -0.451, 0.437);
  tube(
    yoke,
    metal,
    0.022,
    [-0.237, 0.093, 0],
    [-0.16, -0.045, 0],
    [0, -0.07, 0],
    [0.16, -0.045, 0],
    [0.237, 0.093, 0],
  );
  block(yoke, navy, 0, -0.066, 0, 0.179, 0.087, 0.081, 0.02);
  for (let s of [-1, 1]) {
    const eye = group(head, s * 0.097, 0.021, 0.304);
    eyes.push(eye);
    block(eye, cyan, 0, 0, 0, 0.036, 0.091, 0.007, 0.003);
    block(eye, cyan, 0, 0.045, 0, 0.068, 0.01, 0.007, 0.003).rotation.z =
      s * 0.19;
    for (let j = 0; j < 3; j++)
      block(
        head,
        amber,
        s * (0.09 + j * 0.014),
        -0.063,
        0.303,
        0.007,
        0.019,
        0.006,
        0.002,
      ).rotation.z = -0.36;
    for (let [x, r, d, m] of [
      [0.267, 0.12, 0.044, black],
      [0.294, 0.101, 0.036, metal],
      [0.311, 0.084, 0.019, orange],
      [0.324, 0.07, 0.018, ivory],
      [0.336, 0.048, 0.01, shell],
    ])
      ring(head, m, s * x, 0.014, 0, r, d);
    const strap = group(torso, s * 0.174, 0.008, 0.192);
    strap.rotation.z = s * -0.21;
    block(strap, black, 0, 0, 0, 0.069, 0.362, 0.036);
    block(strap, orange, 0, 0, 0.021, 0.044, 0.346, 0.009);
    for (let k of [-1, 1])
      block(strap, metal, 0, 0.08 * k, 0.024, 0.079, 0.024, 0.022);
    ring(torso, ivory, 0.265 * s, 0.047, 0, 0.109, 0.142);
    block(yoke, black, s * 0.231, 0.062, 0, 0.075, 0.242, 0.082, 0.035);
    block(yoke, orange, s * 0.231, 0.183, 0, 0.047, 0.013, 0.057);
    block(yoke, shell, s * 0.24, 0.055, -0.057, 0.135, 0.156, 0.128, 0.044);
    for (let j = 0; j < 4; j++)
      block(
        yoke,
        ivory,
        0.236 * s,
        0.109 - 0.036 * j,
        0.029,
        0.091,
        0.033,
        0.059,
        0.013,
      );
    block(yoke, black, 0.189 * s, 0.102, -0.012, 0.055, 0.072, 0.072, 0.026);
    // Flexible forearm routed behind the control column.
    tube(
      torso,
      navy,
      0.074,
      [0.28 * s, 0.04, 0],
      [0.349 * s, -0.094, 0.085],
      [0.307 * s, -0.101, 0.211],
      [0.25 * s, -0.055, 0.33],
    );
    const rib = group(scene, 0, 0, -0.846);
    tube(
      rib,
      metal,
      0.074,
      [s * 0.74, -0.84, 0],
      [s * 0.64, 0.25, 0.01],
      [s * 0.406, 0.657, 0.07],
      [0, 0.79, 0.086],
    );
    tube(
      rib,
      cyan,
      0.008,
      [s * 0.68, -0.81, 0.059],
      [s * 0.583, 0.25, 0.061],
      [s * 0.385, 0.604, 0.103],
      [0, 0.738, 0.129],
    );
    block(seat, black, s * 0.393, -0.079, 0.03, 0.098, 0.865, 0.19, 0.027);
    for (let j = 0; j < 9; j++)
      block(
        seat,
        j === 2 ? amber : metal,
        s * 0.394,
        0.291 - j * 0.06,
        0.131,
        0.067,
        0.029,
        0.024,
      );
    const panel = group(scene, s * 0.395, -0.411, 0.527);
    panel.rotation.z = s * 0.365;
    panel.rotation.y = s * -0.49;
    block(panel, black, 0, 0, 0, 0.272, 0.46, 0.113, 0.021);
    block(panel, metal, 0, 0.037, 0.05, 0.249, 0.347, 0.042);
    block(panel, navy, 0, 0.039, 0.073, 0.222, 0.317, 0.013);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++)
        block(
          panel,
          (j + i) % 4 === 0 ? amber : (j + i) % 3 === 0 ? cyan : black,
          (j - 1.5) * 0.048,
          0.168 - i * 0.037,
          0.083,
          0.035,
          0.011,
          0.009,
          0.002,
        );
  }
  tube(
    head,
    metal,
    0.009,
    [0.256, 0.06, -0.05],
    [0.274, 0.192, -0.097],
    [0.299, 0.321, -0.129],
  );
  block(head, amber, 0.299, 0.322, -0.129, 0.026, 0.039, 0.024, 0.01);
  const deck = group(scene, 0, -0.598, 0.622);
  deck.rotation.x = 0.47;
  block(deck, black, 0, 0, 0, 0.96, 0.171, 0.327, 0.024);
  for (let i = -9; i <= 9; i++)
    block(
      deck,
      i % 4 ? navy : cyan,
      i * 0.048,
      0.091,
      0.011,
      0.038,
      0.014,
      0.134,
    );
  const dash = new T.PointLight(0x50dbff, 1.03, 1.94);
  dash.position.set(0, -0.38, 0.81);
  const key = new T.DirectionalLight(0xffcc92, 4);
  key.position.set(-4, 4, 2);
  const rim = new T.DirectionalLight(0x93aeff, 6);
  rim.position.set(2, 2, -3);
  scene.add(dash, key, rim, new T.HemisphereLight(0x98afff, 0xa98071, 0.5));
  return {
    scene,
    camera,
    pose(u) {
      const raise = S(0.025, 0.56, u),
        bank = S(0.37, 0.93, u);
      earth.position.set(-11 + 7 * u, 14 + u, -42);
      head.rotation.set(
        0.255 - 0.307 * raise + 0.089 * Math.sin(P * bank),
        -0.35 + 0.48 * raise,
        0.046 - 0.106 * bank,
      );
      yoke.rotation.z = 0.145 - 0.241 * bank;
      yoke.position.y = -0.441 + 0.028 * raise;
      for (let eye of eyes)
        eye.scale.y =
          0.69 + 0.31 * raise - 0.66 * Math.exp(-(((u - 0.26) / 0.039) ** 2));
      camera.position.set(
        0.45 - 0.53 * raise,
        0.025 - 0.122 * u,
        2.01 - 0.352 * raise,
      );
      camera.lookAt(0, -0.076 + 0.033 * raise, 0.04);
      camera.rotateZ(-0.09 + 0.117 * raise);
    },
  };
}
