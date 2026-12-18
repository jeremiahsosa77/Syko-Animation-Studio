import { oakFinish, glass, dress } from "./interior.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mat, mesh, group, oval, strand, V } from "./cast.js";
export function room(world) {
  let seed = 123;
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let holder = world;
  const box = (m, x, y, z, w, h, d, b = 0) =>
    mesh(
      holder,
      b ? new RoundedBoxGeometry(w, h, d, 3, b) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  function fabric(col, k, wood = false) {
    const el = document.createElement("canvas");
    el.width = el.height = 512;
    let ctx = el.getContext("2d");
    ctx.fillStyle = "#bbb";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 56000; i++) {
      ctx.fillStyle = r() > 0.48 ? "#fff3" : "#0003";
      ctx.fillRect(512 * r(), 512 * r(), wood ? 1 + r() * 70 : 1, 1 + r());
    }
    let map = new T.CanvasTexture(el);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(k, k);
    return new T.MeshStandardMaterial({
      color: col,
      map,
      bumpMap: map,
      bumpScale: wood ? 0.002 : 0.0007,
      roughness: wood ? 0.46 : 0.84,
    });
  }
  const wall = fabric(0xa19586, 3),
    trim = mat(0x52382b),
    oak = fabric(0x885135, 1, true),
    dark = fabric(0x41261e, 1, true),
    brass = mat(0xc88342, 0.32),
    blue = fabric(0x406573, 2),
    steel = mat(0x98908a, 0.27);
  oakFinish(oak);
  oakFinish(dark);
  steel.metalness = 0.65;
  for (let i = 0; i < 39; i++)
    for (let j = -1; j < 4; j++) {
      let m = oak.clone();
      m.color.multiplyScalar(0.7 + r() * 0.44);
      box(
        m,
        j * 1.95 + 0.5 + (i % 3) * 0.65,
        -0.03,
        i * 0.172,
        1.948,
        0.06,
        0.17,
      );
    }
  box(wall, 2.65, 1.4, -0.106, 5.3, 2.8, 0.2);
  box(wall, 5.25, 1.4, 3, 0.2, 2.8, 7);

  box(wall, 2.5, 2.85, 3.1, 5.6, 0.12, 7);
  box(wall, 1.9, 1.4, 2.95, 3.8, 2.8, 0.15);
  box(wall, 3.72, 1.4, 1.5, 0.16, 2.8, 3);
  for (let x of [3.82, 5.13]) box(trim, x, 0.065, 1.5, 0.045, 0.13, 3);
  box(trim, 1.9, 0.065, 3.05, 3.8, 0.13, 0.045);
  box(fabric(0x734637, 2), 4.47, 0.012, 1.62, 0.96, 0.024, 2.52);
  for (let x of [4.04, 4.9])
    box(mat(0xc09564), x, 0.025, 1.62, 0.012, 0.002, 2.4);
  const navy = fabric(0x223344, 1);
  box(trim, 4.48, 1.08, 0.02, 1.084, 2.16, 0.1);
  box(navy, 4.48, 1.05, 0.077, 0.97, 2.1, 0.05, 0.009);
  for (let y of [0.13, 1.99])
    box(navy, 4.48, y, 0.114, 0.78, 0.045, 0.025, 0.008);
  for (let x of [4.1, 4.86])
    box(navy, x, 1.06, 0.114, 0.045, 1.88, 0.025, 0.008);
  const bolt = group(world, 4.13, 1.15, 0.151);
  for (let y of [1.15, 0.95, 1.56]) {
    let d = y === 1.56 ? 0.009 : 0.041;
    mesh(
      world,
      new T.CylinderGeometry(d, d, 0.025, 32),
      steel,
      4.13 + (y === 1.56 ? 0.35 : 0),
      y,
      0.131,
    ).rotation.x = Math.PI / 2;
  }
  mesh(bolt, new RoundedBoxGeometry(0.019, 0.06, 0.036, 4, 0.007), steel);
  box(steel, 4.192, 0.95, 0.179, 0.15, 0.026, 0.037, 0.01);
  box(steel, 4.13, 0.95, 0.151, 0.024, 0.03, 0.055);
  for (let i = 0; i < 3; i++) {
    let z = 1 + i * 0.81;
    box(trim, 5.126, 1.58, z, 0.05, 0.67, 0.5);
    box(
      mat([0x81503c, 0x365864, 0x785640][i]),
      5.095,
      1.58,
      z,
      0.02,
      0.586,
      0.42,
    );
  }
  const light = (x, y, z, col, p, d) => {
    let l = new T.PointLight(col, p, d);
    l.position.set(x, y, z);
    world.add(l);
    return l;
  };
  const glow = new T.MeshBasicMaterial({ color: 0xffda91 });
  world.add(new T.HemisphereLight(0xaed2e4, 0x625140, 0.25));
  light(4.85, 1.97, 0.14, 0x82bdc5, 0.79, 3.5);
  light(4.23, 2.44, 3.72, 0x72a5ac, 1.18, 3.5);
  light(4.03, 1.39, 1.71, 0x7398ac, 0.83, 3.8);
  const leak = new T.MeshBasicMaterial({ color: 0xffc483 });
  box(leak, 4.48, 0.025, 0.131, 0.89, 0.014, 0.012);
  box(leak, 4.952, 1.052, 0.11, 0.008, 2.05, 0.015);
  const hall = light(4.76, 0.1, 0.24, 0xeab77a, 0.085, 1.96);
  const pane = group(world, 8.75, 0, 6.51);
  pane.rotation.y = -Math.PI / 2;
  holder = pane;
  glass(pane);
  for (let z of [3, 3.9, 4.8, 5.7, 6.58])
    box(trim, 0.01, 1.4, z, 0.09, 2.8, 0.055);
  for (let y of [0.32, 1.86, 2.62]) box(trim, 0.01, y, 4.8, 0.08, 0.05, 3.6);
  const drops = [];
  for (let i = 0; i < 1300; i++) {
    let y = r() * 2.85,
      z = r() * 3.6 + 3;
    drops.push(0.004, y, z, 0.004, y + r() ** 5 * 0.11 + 0.009, z + 0.003);
  }
  const rain = new T.LineSegments(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(drops, 3),
    ),
    new T.LineBasicMaterial({
      color: 0x94c6ff,
      transparent: true,
      opacity: 0.17,
    }),
  );
  pane.add(rain);
  light(4.71, 2.18, 6.01, 0x759cca, 2.03, 4.33);
  const couch = group(world, -0.41, 0, 5.986);
  couch.rotation.y = Math.PI / 2;
  holder = couch;
  // Sofa, throw pillows and lamp
  box(blue, 0.73, 0.23, 4.41, 0.94, 0.36, 2.18, 0.13);
  box(blue, 0.37, 0.61, 4.41, 0.28, 0.84, 2.17, 0.11);
  for (let z of [3.43, 5.39]) box(blue, 0.75, 0.49, z, 0.99, 0.52, 0.22, 0.1);
  for (let z of [3.85, 4.43, 5.01]) {
    box(blue, 0.87, 0.44, z, 0.77, 0.16, 0.58, 0.067);
    box(blue, 0.54, 0.75, z, 0.19, 0.58, 0.566, 0.085).rotation.z = 0.15;
  }
  for (let [z, col] of [
    [3.81, 0x98452d],
    [5.08, 0x918578],
  ]) {
    let pillow = box(fabric(col, 1), 0.73, 0.72, z, 0.21, 0.45, 0.46, 0.102);
    pillow.rotation.set(0.22, 0, 0.37);
  }
  const lamp = group(world, 2.771, 0.25, -2.058);
  holder = lamp;
  const disk = (m, x, y, z, a, b, h) =>
    mesh(holder, new T.CylinderGeometry(a, b, h, 64), m, x, y, z);
  disk(oak, 0.82, 0.58, 5.93, 0.41, 0.41, 0.055);
  disk(dark, 0.82, 0.28, 5.93, 0.075, 0.105, 0.56);
  disk(dark, 0.82, 0.026, 5.93, 0.32, 0.32, 0.05);
  disk(brass, 0.68, 0.63, 6, 0.126, 0.14, 0.037);
  oval(lamp, brass, 0.68, 0.77, 6, 0.112, 0.16, 0.112);
  disk(
    new T.MeshBasicMaterial({ color: 0xffb661 }),
    0.68,
    1.058,
    6,
    0.133,
    0.226,
    0.298,
  );
  for (let i = 0; i < 54; i++) {
    let a = (i * Math.PI) / 27;
    strand(
      lamp,
      mat(0xb87832),
      [
        [0.68 + 0.133 * Math.cos(a), 1.21, 6 + 0.133 * Math.sin(a)],
        [0.68 + 0.226 * Math.cos(a), 0.91, 6 + 0.226 * Math.sin(a)],
      ],
      0.0016,
    );
  }
  holder = world;
  box(dark, 3.27, 0.12, 4.42, 0.62, 0.25, 0.59, 0.03);
  light(3.49, 1.26, 4.05, 0xff9b53, 0.87, 3.37);
  light(2.16, 2.22, 4.38, 0xffc49a, 0.19, 3.6);
  // Books and framed print
  for (let y of [0.1, 0.45, 0.79, 1.12])
    box(dark, 2.37, y, 3.26, 1.52, 0.043, 0.36);
  for (let x of [1.62, 3.12]) box(dark, x, 0.6, 3.26, 0.051, 1.12, 0.37);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 21; i++) {
      let h = 0.156 + r() * 0.13;
      box(
        mat([0x8f6742, 0x504439, 0x263541, 0x703d2a][Math.floor(r() * 4)]),
        1.705 + i * 0.065,
        0.125 + j * 0.34 + h / 2,
        3.31,
        0.059,
        h,
        0.194,
      );
    }
  box(trim, 2.36, 1.83, 3.06, 1.5, 0.89, 0.06);
  box(blue, 2.36, 1.83, 3.1, 1.4, 0.794, 0.04);
  dress(world, box, disk);
  return { bolt, rain, light, leak, hall };
}
