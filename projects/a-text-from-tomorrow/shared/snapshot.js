import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
export async function snapshot({ world, cam, gpu }) {
  world.updateMatrixWorld(true);
  const shot = new T.Scene(),
    lights = [];
  window.meta = {
    camera: cam.matrixWorld.toArray(),
    fov: cam.fov,
    gpu,
    lights,
    rigs: {},
  };
  world.traverseVisible((o) => {
    if (o.isDirectionalLight)
      lights.push([o.position.toArray(), o.color.toArray(), o.intensity]);
    if (!o.isMesh) return;
    let g = o.geometry;
    if (o.isSkinnedMesh) {
      o.skeleton.update();
      window.meta.rigs[o.name] = o.skeleton.bones.length;
      g = g.clone();
      const a = g.attributes.position,
        p = new T.Vector3();
      for (let i = 0; i < a.count; i++) {
        o.getVertexPosition(i, p);
        if (!Number.isFinite(p.lengthSq())) throw Error(o.name);
        a.setXYZ(i, p.x, p.y, p.z);
      }
      g.morphAttributes = {};
      g.deleteAttribute("skinIndex");
      g.deleteAttribute("skinWeight");
      g.computeVertexNormals();
    }
    const m = new T.Mesh(g, o.material);
    m.name = o.name;
    m.applyMatrix4(o.matrixWorld);
    shot.add(m);
  });
  const data = new Uint8Array(
    await new GLTFExporter().parseAsync(shot, { binary: true }),
  );
  window.parts = [];
  for (let i = 0; i < data.length; i += 49152) {
    const k = Math.floor(i / (49152 * 20));
    window.parts[k] =
      (window.parts[k] || "") +
      btoa(String.fromCharCode(...data.subarray(i, i + 49152)));
  }
}
