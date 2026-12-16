import * as T from "three";
import { mesh } from "./lunar.js";
// Frontal UVs on a sculpted cranial envelope. Units in texture pixels.
export async function pilot(parent) {
  const map = await new T.TextureLoader().loadAsync("assets/pilot.png");
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshStandardMaterial({
    map,
    alphaTest: 0.55,
    roughness: 0.72,
    side: T.DoubleSide,
  });
  const geo = new T.PlaneGeometry(1280, 1280, 240, 240),
    pos = geo.attributes.position;
  const shape = [],
    G = (x, y) => Math.exp(-x * x - y * y);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 9,
      y = pos.getY(i) - 27,
      a = Math.abs(x);
    const g = (X, Y, w, h) => G((a - X) / w, (y - Y) / h);
    const width = 365 - 94 * G((y + 480) / 160, 0);
    let z =
      32 +
      286 *
        Math.sqrt(
          Math.max(0.024, 1 - (x / width) ** 2 * 0.91 - (y / 580) ** 2 * 0.81),
        );
    z +=
      77 * g(0, -102, 59, 132) +
      53 * g(0, -146, 53, 44) +
      26 * g(49, -160, 27, 29) -
      36 * g(130, 0, 83, 46) +
      23 * g(135, 71, 130, 47) +
      30 * g(180, -100, 100, 80) +
      50 * g(0, -277, 151, 82) +
      89 * g(0, -412, 149, 83) +
      62 * g(0, 409, 295, 130);
    z -= 80 * g(365, -86, 41, 153);
    pos.setXYZ(i, x, y, z);
    shape.push([
      x,
      y,
      z,
      g(130, 0, 66, 25),
      g(144, 77, 83, 44),
      g(108, -286, 46, 43),
    ]);
  }
  const face = mesh(parent, geo, mat);
  face.scale.setScalar(0.00043);
  const skull = mesh(
    parent,
    new T.SphereGeometry(1, 64, 48),
    new T.MeshStandardMaterial({ color: 0x35201a, roughness: 0.86 }),
    0,
    0.024,
    -0.052,
  );
  skull.scale.set(0.137, 0.166, 0.14);
  const neck = mesh(
    parent,
    new T.CylinderGeometry(0.083, 0.102, 0.219, 48),
    new T.MeshStandardMaterial({ color: 0xb37054 }),
    0,
    -0.187,
    -0.022,
  );
  const colors = [];
  const np = neck.geometry.attributes.position;
  for (let i = 0; i < np.count; i++) {
    const c = 0.34 + 0.28 * Math.cos(np.getX(i) * 20) - np.getY(i) * 2.6;
    colors.push(c, c, c);
  }
  neck.geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  neck.material.vertexColors = true;
  return (u) => {
    const blink = Math.exp(-(((u - 0.24) / 0.05) ** 2)),
      smile = Math.sin(u * 1.89);
    shape.forEach(([x, y, z, e, b, m], i) =>
      pos.setXYZ(
        i,
        x + Math.sign(x) * 4 * m * smile,
        y -
          y * 0.31 * e * blink +
          12 * b * smile * (x > 0 ? 1 : 0.3) +
          11 * m * smile,
        z + 5 * m * smile,
      ),
    );
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
export async function portrait() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 9 / 16, 0.01, 20),
    head = new T.Group();
  scene.add(head);
  const act = await pilot(head);
  scene.background = new T.Color(0x141528);
  const key = new T.DirectionalLight(0xffe0cb, 2.15),
    rim = new T.DirectionalLight(0x9ccaff, 4);
  key.position.set(-3, 4, 4);
  rim.position.set(3, 2, -3);
  scene.add(key, rim, new T.HemisphereLight(0xcfeaff, 0xeaa593, 1.03));
  camera.position.z = 1.15;
  return {
    scene,
    camera,
    pose(t) {
      head.rotation.y = 0.12 * t;
      act(0.7);
    },
  };
}
