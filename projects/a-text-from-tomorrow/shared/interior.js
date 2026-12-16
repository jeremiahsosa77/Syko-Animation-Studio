import * as T from "three";
import { surface, random } from "./detail.js";
import { mesh, mat, oval, strand } from "./cast.js";

export function oakFinish(m) {
  const r = random(189);
  const grain = surface(512, (c, d) => {
    c.fillStyle = "#c7b9a7";
    c.fillRect(0, 0, d, d);
    for (let i = 0; i < 1450; i++) {
      const y = r() * d,
        x = r() * d,
        amp = r() * 4;
      c.strokeStyle = r() > 0.45 ? "#573d2733" : "#fffce137";
      c.lineWidth = 0.38 + r() ** 6 * 2.4;
      c.beginPath();
      for (let k = -90; k < 120; k += 2) {
        let a = x + k;
        c.lineTo(
          a,
          y +
            amp * Math.sin(a * 0.019 + y * 0.04) +
            13 *
              Math.exp(-(((a - 211) / 47) ** 2)) *
              Math.tanh((y - 217) * 0.2) *
              Math.exp(-(((y - 217) / 86) ** 2)),
        );
      }
      c.stroke();
    }
  });
  m.map = m.bumpMap = m.roughnessMap = grain;
  m.roughness = 0.61;
  m.bumpScale = 0.0017;
}
export function glass(world) {
  const r = random(761);
  const tex = surface(1024, (c, d) => {
    const sky = c.createLinearGradient(0, 0, 0, d);
    sky.addColorStop(0, "#0b172e");
    sky.addColorStop(0.61, "#537da6");
    sky.addColorStop(1, "#19375e");
    c.fillStyle = sky;
    c.fillRect(0, 0, d, d);
    c.filter = "blur(6px)";
    for (let x = -8; x < d; x += 81) {
      const y = 186 + 420 * r();
      c.fillStyle = r() > 0.54 ? "#132843" : "#223a57";
      c.fillRect(x, y, 92, d);
      for (let k = y + 19; k < d; k += 39)
        for (let j = 0; j < 3; j++) {
          if (r() < 0.47) continue;
          c.fillStyle = r() > 0.9 ? "#ffba75" : "#668ebe";
          c.fillRect(x + 9 + j * 23, k, 10, 14);
        }
    }
    c.filter = "none";
    const halo = c.createRadialGradient(352, 595, 8, 352, 595, 159);
    halo.addColorStop(0, "#ffad7387");
    halo.addColorStop(1, "#fd893000");
    c.fillStyle = halo;
    c.fillRect(0, 0, d, d);
    for (let i = 0; i < 6300; i++) {
      let x = r() * d,
        y = r() * d,
        a = r() ** 4 * 1.78 + 0.37;
      c.fillStyle = "#0c263c94";
      c.beginPath();
      c.ellipse(x, y, a, a * 1.49, 0.1, 0, 7);
      c.fill();
      c.fillStyle = "#bfdeffd1";
      c.fillRect(x - a * 0.71, y + a * 0.4, a, 0.94);
    }
  });
  tex.colorSpace = T.SRGBColorSpace;
  mesh(
    world,
    new T.PlaneGeometry(3.68, 2.85),
    new T.MeshBasicMaterial({ map: tex }),
    -0.03,
    1.4,
    4.8,
  ).rotation.y = Math.PI / 2;
}
export function dress(world, box, disk) {
  const r = random(583);
  const shade = surface(256, (c, d) => {
    const g = c.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, "#020611fe");
    g.addColorStop(0.57, "#02061191");
    g.addColorStop(1, "#02061100");
    c.fillStyle = g;
    c.fillRect(0, 0, d, d);
  });
  function contact(x, y, z, w, h, a) {
    const m = new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
      opacity: a,
    });
    mesh(world, new T.PlaneGeometry(w, h), m, x, y, z).rotation.x =
      -Math.PI / 2;
  }
  contact(0.66, 0.003, 4.4, 2, 3.43, 0.93);
  contact(0.82, 0.004, 5.93, 1.12, 1.12, 0.89);
  contact(2.36, 0.003, 3.18, 2.45, 1.1, 0.95);
  contact(0.68, 0.609, 6, 0.48, 0.48, 0.83);
  contact(0.998, 0.609, 5.82, 0.148, 0.274, 0.9);
  for (let z of [3.85, 4.43, 5.01]) {
    contact(0.6, 0.521, z, 0.71, 0.8, 0.68);
    const path = [];
    for (let i = 0; i < 33; i++) {
      const a = (i * Math.PI) / 16,
        curve = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.23);
      path.push([
        0.87 + 0.39 * curve(Math.cos(a)),
        0.459,
        z + 0.29 * curve(Math.sin(a)),
      ]);
    }
    strand(world, mat(0x34505b), path, 0.004);
  }
  const art = surface(512, (c, d) => {
    c.fillStyle = "#e1bf96";
    c.fillRect(0, 0, d, d);
    c.fillStyle = "#f7e0be";
    c.beginPath();
    c.ellipse(329, 182, 38, 67, 0, 0, 7);
    c.fill();
    for (let j = 0; j < 5; j++) {
      c.fillStyle = ["#a57b67", "#845656", "#505464", "#213847", "#0d232e"][j];
      c.beginPath();
      c.moveTo(0, d);
      for (let x = 0; x <= 512; x++) {
        const y =
          190 +
          65 * j +
          46 * Math.cos(x * 0.021 + j * 2) +
          17 * Math.sin(x * 0.046 - j) +
          6 * r();
        c.lineTo(x, y - (j >= 3 ? r() ** 5 * 65 : 0));
      }
      c.lineTo(d, d);
      c.fill();
    }
  });
  art.colorSpace = T.SRGBColorSpace;
  mesh(
    world,
    new T.PlaneGeometry(1.38, 0.778),
    new T.MeshStandardMaterial({ map: art }),
    2.36,
    1.83,
    3.124,
  );
  for (let i = 0; i < 3; i++)
    mesh(
      world,
      new T.PlaneGeometry(0.39, 0.55),
      new T.MeshStandardMaterial({ map: art.clone() }),
      5.083,
      1.58,
      1 + i * 0.81,
    ).rotation.y = -Math.PI / 2;
  const bronze = mat(0xc89961, 0.33);
  bronze.metalness = 0.32;
  for (let y of [1.15, 0.95]) {
    mesh(
      world,
      new T.TorusGeometry(0.037, 0.0028, 12, 48),
      bronze,
      4.13,
      y,
      0.144,
    );
    for (let s of [-1, 1]) {
      oval(
        world,
        mat(0x363339),
        4.13 + s * 0.026,
        y,
        0.144,
        0.0038,
        0.0038,
        0.0016,
      );
      box(
        bronze,
        4.13 + s * 0.026,
        y,
        0.1458,
        0.005,
        0.00082,
        0.0004,
      ).rotation.z = s * 0.42;
    }
  }
  box(bronze, 3.985, 1.15, 0.11, 0.018, 0.092, 0.013, 0.003);
  oval(world, mat(0x0c1321), 4.48, 1.56, 0.145, 0.006, 0.006, 0.003);
  const paper = mat(0xcba877);
  for (let i = 0; i < 4; i++) {
    const y = 1.165 + 0.039 * i,
      x = 2.74 + 0.026 * r();
    const yaw = (r() - 0.5) * 0.44;
    box(paper, x, y, 3.265, 0.316, 0.034, 0.203, 0.005).rotation.y = yaw;
    box(
      mat([0x783f2a, 0x325164, 0xad7943, 0x414137][i]),
      x,
      y + 0.017,
      3.265,
      0.326,
      0.005,
      0.211,
    ).rotation.y = yaw;
  }
  disk(mat(0x9b6547), 1.84, 1.23, 3.26, 0.105, 0.072, 0.18);
  disk(mat(0x221a15), 1.84, 1.321, 3.26, 0.1, 0.1, 0.005);
  for (let j = 0; j < 24; j++) {
    const a = r() * 6.28,
      h = r() * 0.26 + 0.09,
      t = 0.064 + r() * 0.159;
    const x = 1.84 + t * Math.cos(a),
      z = 3.26 + t * Math.sin(a);
    strand(
      world,
      mat(0x354a2a),
      [
        [1.84, 1.32, 3.26],
        [(1.84 + x) / 2, 1.32 + h * 0.8, (3.26 + z) / 2],
        [x, 1.32 + h, z],
      ],
      0.002,
    );
    const leaf = oval(
      world,
      mat(j % 2 ? 0x567243 : 0x344d39),
      x,
      1.32 + h,
      z,
      0.032,
      0.084,
      0.008,
    );
    leaf.rotation.set(0.2, -a, -0.72 - r() * 0.94, "YXZ");
  }
  for (let i = 0; i < 3; i++) {
    const x = 2.37 + 0.004 * i;
    contact(x, 0.126 + 0.34 * i, 3.29, 2.01, 0.47, 0.84);
  }
}
