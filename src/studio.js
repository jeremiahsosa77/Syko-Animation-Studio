import * as T from "three";
import { casita } from "./casita.js";
import { mesh, texture, smooth as S } from "./lunar.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
export async function studio() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 9 / 16, 0.025, 120);
  const [env, metal, rough] = await Promise.all([
    new RGBELoader().loadAsync("./assets/studio.hdr"),
    texture("metal_plate_nor_gl_2k.jpg", false, 3),
    texture("metal_plate_rough_2k.jpg", false, 3),
  ]);
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.5;
  scene.background = new T.Color(0x151627);
  scene.fog = new T.FogExp2(0x151627, 0.035);
  const home = casita(scene, metal, rough);
  mesh(
    scene,
    new T.PlaneGeometry(160, 160),
    new T.MeshStandardMaterial({ color: 0x53556b }),
  ).rotation.x = -Math.PI / 2;
  const key = new T.DirectionalLight(0xffefd9, 3.5);
  key.position.set(-6, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.007;
  key.shadow.bias = -0.0001;
  const rim = new T.DirectionalLight(0xa6baff, 2.6);
  rim.position.set(7, 6, -8);
  scene.add(key, rim, new T.HemisphereLight(0xe1efff, 0x646478, 0.82));
  return {
    scene,
    camera,
    pose(t) {
      const inner = t >= 10;
      const at = inner ? 22 : t + 13;
      home.pose(at, inner ? 1 : 0);
      camera.fov = inner ? 79 : 54;
      camera.updateProjectionMatrix();
      if (t < 2) {
        camera.position.set(-10, 4, 6 - t);
        camera.lookAt(1.6, 1.82, 0);
      } else if (t < 8.33) {
        camera.position.set(-11.9, 8.1, 6.6 + (t - 2) * 1.09);
        camera.lookAt(0, 1.86, 0);
      } else if (!inner) {
        camera.position.set(-8 + (t - 8.33) * 2, 3.36, 14.9);
        camera.lookAt(0, 1.49, 0);
      } else if (t < 12) {
        camera.position.set(-2.47, 1.48, 2.44);
        camera.lookAt(-0.73, 1.17, -0.29);
      } else {
        camera.position.set(-0.43, 1.55, -0.22);
        camera.lookAt(2.09, 1.45, 1.71);
      }
    },
  };
}
