import * as T from "three";
import { V, mesh, group, noah, mat, strand } from "./cast.js";
import { stage, box, light, flat, glow } from "./night.js";
import { room } from "./room.js";
import { mom } from "./mother.js";
import { handset, create as lens } from "./direct.js";
import { hold } from "./hold.js";
import { random } from "./detail.js";
const { sin, cos, PI } = Math;
async function watch(world, base, id, r, eye) {
  const set = group(world),
    home = room(set),
    m = await mom(world, base),
    n = await noah(world, base),
    h = handset(world, true),
    phone = h.phone;
  // Open only the balcony bay on the east wall.
  set.children.forEach((o) => {
    if (o.position.x === 5.25 && o.position.z === 3) o.visible = false;
  });
  let pane = group(world),
    iron = mat(0x141d1e, 0.32);
  for (let z of [3.05, 4.21, 5.08, 6.11])
    box(pane, iron, 5.21, 1.4, z, 0.12, 2.81, 0.082);
  for (let y of [0.22, 2.19]) box(pane, iron, 5.21, y, 4.56, 0.12, 0.097, 3.12);
  box(
    pane,
    new T.MeshBasicMaterial({
      color: 0x4899bb,
      opacity: 0.089,
      transparent: true,
      depthWrite: false,
    }),
    5.22,
    1.36,
    4.49,
    0.018,
    2.79,
    3.14,
  );
  let rng = random(436);
  for (let j = 0; j < 390; j++) {
    let z = 3.25 + rng() * 2.7,
      y = rng() * 2.51,
      d = 0.001 + rng() ** 5 * 0.003;
    box(
      pane,
      new T.MeshBasicMaterial({
        color: 0xa6ecff,
        opacity: 0.06 + 0.28 * rng(),
        transparent: true,
      }),
      5.241,
      y,
      z,
      0.001,
      0.004 + rng() ** 9 * 0.086,
      d,
    );
  }
  let lamp = light(world, 2.97, 2.03, 4.35, 0xffb060, 1.92, 3.36),
    spill = light(world, 3.74, 1.39, 4.6, 0x8dbede, 0.79, 2.5);
  box(pane, iron, 5.6, 1.02, 4.49, 0.043, 0.05, 3.14);
  const wood = mat(0x684228);
  box(set, wood, 0.093, 1.48, 4.7, 0.07, 0.86, 1.24);
  box(set, mat(0x809496), 0.142, 1.48, 4.7, 0.031, 0.73, 1.09);
  for (let j = 0; j < 12; j++)
    box(
      set,
      mat(0x394348),
      0.17,
      1.31,
      4.22 + j * 0.084,
      0.04,
      0.079 + rng() * 0.37,
      0.08,
    );
  light(set, 0.46, 1.96, 4.83, 0xffb478, 0.3, 2);
  let shot = document.createElement("canvas");
  shot.width = 656;
  shot.height = 820;
  let ctrl = shot.getContext("2d");
  function pair(f) {
    let t = T.MathUtils.smoothstep(f, 2460, 2555),
      react = T.MathUtils.smoothstep(f, 2556, 2576);
    n.idle();
    n.root.position.set(2.853 - 0.055 * t, 0, 5.032);
    n.root.rotation.y = 2.91 + 0.22 * t;
    n.turn("Spine", 0.056 + 0.012 * sin(f * 0.096));
    n.turn("Neck", 0.125 - 0.093 * t, -0.105 - 0.58 * react);
    n.turn("Head", 0.12 * sin(f * 0.064), -0.029 - 0.17 * react);
    n.face(0.13 + 0.46 * react, 0.01, 0, -0.13, 0.06, 0.36);
    m.root.position.set(2.853 + 0.062 * t, 0, 4.19);
    m.root.rotation.y = 0.13 + 0.07 * t;
    m.act(f, 0.78 - 0.35 * t, 0.06, 0.036 + 0.26 * react);
    phone.visible = false;
  }
  function angle(f) {
    let t = T.MathUtils.smoothstep(f, 2460, 2556);
    eye.position.set(
      6.99 - 1.23 * t,
      1.53 + 0.032 * sin(f * 0.044),
      4.45 + 0.193 * t,
    );
    eye.near = 0.008;
    eye.lookAt(2.84, 1.338, 4.625);
    eye.rotateZ(-0.041 + 0.027 * t);
    eye.fov = 44 - 7 * t;
    eye.updateProjectionMatrix();
  }
  pair(2556);
  angle(2556);
  r.render(world, eye);
  let cv = r.domElement;
  ctrl.drawImage(
    cv,
    0,
    cv.height * 0.128,
    cv.width,
    cv.width * 1.25,
    0,
    0,
    656,
    820,
  );
  return (f, cam) => {
    let s = (a, b) => T.MathUtils.smoothstep(f, a, b);
    let end = f >= 2582;
    pane.visible = m.root.visible = !end;
    if (!end) {
      pair(f);
      angle(f);
      return (c) => {
        let g = c.createLinearGradient(0, 0, 540, 0);
        for (let [a, b] of [
          [0, "#00040bf7"],
          [0.13, "#01040c57"],
          [0.31, "#02091900"],
          [0.69, "#02091900"],
          [0.92, "#01040c59"],
          [1, "#000000fe"],
        ])
          g.addColorStop(a, b);
        c.fillStyle = g;
        c.fillRect(0, 0, 540, 960);
        let x = 272 - 24 * s(2465, 2550),
          y = 421;
        c.strokeStyle = "#d9e4e380";
        c.lineWidth = 1.8;
        for (let i of [-1, 1])
          for (let j of [-1, 1]) {
            c.beginPath();
            c.moveTo(x + i * 166, y + j * 146);
            c.lineTo(x + i * 166, y + j * 171);
            c.lineTo(x + i * 142, y + j * 171);
            c.stroke();
          }
        if (f === 2556 || f === 2557) {
          c.fillStyle = f === 2556 ? "#ecf9ffb0" : "#050812cb";
          c.fillRect(0, 0, 540, 960);
        }
      };
    }
    n.idle();
    n.face(0.2, 0.01, 0, -0.11, 0.12, 0.33);
    n.root.position.set(4, 0, 5.08);
    n.root.rotation.y = PI;
    n.turn("Neck", 0.35);
    phone.visible = true;
    let u = s(2582, 2606),
      a = 0.002 * sin(f * 0.13);
    phone.position.set(3.931 + a, 1.361 + 0.076 * u, 4.701);
    phone.rotation.set(
      -0.45 + 0.13 * u,
      -0.06,
      -0.11 + 0.083 * u + 0.014 * sin(f * 0.18),
    );
    h.draw(shot, null, 0);
    hold(n, phone);
    cam(
      3.946 + a,
      1.543,
      5.034,
      3.932,
      1.367 + 0.079 * u,
      4.715,
      40 - 7 * u - 5 * s(2610, 2670),
      a * 3,
    );
    eye.near = 0.148;
    eye.updateProjectionMatrix();
    return (c) => {
      if (f >= 2689) {
        c.fillStyle = "#000";
        c.fillRect(0, 0, 540, 960);
      }
    };
  };
}
export async function create(opts) {
  let id = Number(opts.scene.id.slice(1));
  if (id === 13) return stage(opts, watch);
  let view = await lens({
    ...opts,
    scene: { ...opts.scene, start: id === 9 ? 0 : 300, hook: "B" },
  });
  return {
    dispose: view.dispose,
    draw(f) {
      let k = f - 1560;
      if (id === 9)
        view.draw(
          Math.round(
            k < 108
              ? k * 0.5
              : k < 160
                ? 178 + (k - 108)
                : 230 + (k - 160) * 0.95,
          ),
        );
      else {
        let frame = Math.round(
          f < 1920
            ? 278 + (f - 1770) * 0.925
            : f < 1990
              ? 417 + 0.28 * (f - 1920)
              : 437 + 0.82 * Math.min(24, f - 1990),
        );
        view.draw(frame, f < 2013 ? 0 : 1871 + f - 2013);
      }
    },
  };
}
