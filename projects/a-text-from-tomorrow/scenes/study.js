import { room } from "../shared/room.js";
import * as T from "three";
import { noah, entity, V } from "../shared/cast.js";
export async function create({ canvas, base }) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(
      31,
      canvas.width / canvas.height,
      0.005,
      30,
    );
  world.background = new T.Color(0x50657a);
  const apt = room(world);
  const n = await noah(world, base),
    e = await entity(world, base);
  const lights = [];
  let hemi = new T.HemisphereLight(0xd8e4ff, 0x9788ae, 0.87);
  world.add(hemi);
  lights.push(hemi);
  for (let [x, y, z, c, p] of [
    [-2, 4, 2, 0xffddbe, 1.85],
    [2, 1, 2, 0x93c7ff, 0.5],
    [1, 2, -2, 0x86cbff, 3],
    [-2, 2, -1, 0xff9a51, 2],
  ]) {
    let l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    world.add(l);
    lights.push(l);
  }
  return {
    draw(i) {
      for (let o of world.children)
        o.visible =
          o === n.root ||
          o === e.root ||
          (lights.includes(o) ? i < 4 || i >= 6 : i === 4 || i === 5);
      n.root.visible = i < 3 || i === 4;
      e.root.visible = i === 3 || i === 4 || i >= 6;
      n.root.rotation.y = i === 4 ? Math.PI : 0;
      e.root.rotation.y = i === 4 ? Math.PI : 0;
      n.face(
        i === 1 || i === 4 ? 1 : 0,
        i === 1 || i === 4 ? 0.31 : 0,
        0,
        i === 4 ? 0.31 : 0,
      );
      const [x, y, z, a, b, c] = [
        [0.19, 1.64, 0.69, 0, 1.638, 0.09],
        [0.06, 1.65, 0.68, 0, 1.638, 0.09],
        [0.98, 1.06, 3.55, 0, 0.89, 0],
        [0.65, 1.27, 4.52, 0, 1.17, 0],
        [0, 1.72, 1.14, 0.074, 1.739, 0.09],
        [4.72, 1.54, 6.48, 2.36, 1.29, 3.6],
        [4.6, 1.25, 0.1, 0, 1.17, 0.063],
        [0.45, 2.14, 0.925, 0, 2.12, 0.17],
      ][i];
      if (i === 4) {
        e.root.position.set(0.285, 0, -0.38);
        e.neck.rotation.set(1.46, 0, 0.35);
        e.skull.quaternion
          .copy(e.neck.quaternion)
          .invert()
          .multiply(
            new T.Quaternion().setFromEuler(new T.Euler(0.18, -0.28, -0.42)),
          );
        n.root.position.x = -0.034;
      } else {
        e.root.position.set(0, 0, 0);
        e.skull.rotation.set(0, 0, -0.35);
        e.neck.rotation.set(0.24, 0, 0);
        n.root.position.set(0, 0, 0);
      }
      if (i === 6) {
        e.neck.rotation.x = 0.78;
        e.skull.rotation.x = -0.35;
      }
      camera.near = i === 4 ? 0.62 : 0.005;
      camera.fov = i === 5 ? 67 : 31;
      camera.updateProjectionMatrix();
      if (i === 4) {
        n.root.position.set(4.16, 0, 0.587);
        e.root.position.set(3.85, 0, 1.07);
        camera.position.set(4.1, 1.73, -0.408);
        camera.lookAt(4.104, 1.729, 0.58);
      } else {
        camera.position.set(x, y, z);
        camera.lookAt(a, b, c);
      }
      renderer.render(world, camera);
    },
  };
}
