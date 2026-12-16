import * as T from "three";
import { guardian } from "./guardian.js";
import { model, texture, mesh, smooth, lunar } from "./lunar.js";

import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { casita, group, finish } from "./casita.js";
function performer(scene, actor, normal) {
  actor.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = true;
    const m = o.material;
    if (m.name === "Beacon") {
      m.emissive.setHex(0xffb045);
      m.emissiveIntensity = 5;
    }
    if (m.name === "Visor") m.envMapIntensity = 4;
    if (m.name === "Astronaut_mat") {
      m.normalMap = normal;
      m.normalScale.setScalar(0.14);
      m.roughness = 0.83;
    }
  });
  // Regulator and hose couplings follow the thorax. Fingers are attached in bind space.
  const spine = actor.getObjectByName("Spine"),
    dark = finish(0x212432, 0.38, 0.46),
    alloy = finish(0x919ba8, 0.26, 0.62);
  const amber = new T.MeshStandardMaterial({
    emissive: 0xff7324,
    emissiveIntensity: 1.5,
  });
  for (const s of [-1, 1]) {
    const cuff = actor.getObjectByName(s < 0 ? "ElbowL" : "ElbowR");
    const glove = group(actor, s * 0.49, 0.858, 0.147);
    mesh(glove, new RoundedBoxGeometry(0.116, 0.113, 0.122, 4, 0.044), dark);
    for (let i = 0; i < 4; i++) {
      const digit = group(glove, 0, -0.039, 0.041 - i * 0.027);
      digit.name = (s < 0 ? "L" : "R") + "digit" + i;
      mesh(
        digit,
        new RoundedBoxGeometry(0.035, 0.104 - i * 0.006, 0.027, 3, 0.012),
        dark,
        0,
        -0.036,
        0,
      );
      mesh(
        digit,
        new RoundedBoxGeometry(0.037, 0.014, 0.028, 2, 0.005),
        alloy,
        0,
        -0.031,
        0,
      );
    }
    cuff.attach(glove);
    mesh(
      spine,
      new RoundedBoxGeometry(0.144, 0.14, 0.11, 4, 0.042),
      dark,
      s * 0.187,
      0.058,
      0.293,
    );
    mesh(
      spine,
      new T.CylinderGeometry(0.042, 0.042, 0.072, 24),
      alloy,
      s * 0.183,
      0.057,
      0.353,
    ).rotation.x = 1.57;
  }
  mesh(
    spine,
    new RoundedBoxGeometry(0.272, 0.212, 0.083, 3, 0.028),
    alloy,
    0,
    0.355,
    0.322,
  );
  mesh(
    spine,
    new RoundedBoxGeometry(0.242, 0.182, 0.037, 3, 0.015),
    dark,
    0,
    0.355,
    0.365,
  );
  for (let i = 0; i < 5; i++)
    mesh(
      spine,
      new RoundedBoxGeometry(0.14, 0.012, 0.015, 2, 0.003),
      alloy,
      -0.028,
      0.306 + i * 0.024,
      0.389,
    );
  mesh(
    spine,
    new RoundedBoxGeometry(0.026, 0.077, 0.013, 2, 0.005),
    amber,
    0.081,
    0.355,
    0.388,
  );
  actor.rotation.y = 2.32;
  actor.position.set(-0.696, -0.001, 0);
  scene.add(actor);
  const tracks = [];
  function animate(name, keys) {
    const b = actor.getObjectByName(name),
      values = [];
    for (let [x, y, z] of keys) {
      const delta = new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
      values.push(...b.quaternion.clone().multiply(delta).toArray());
    }
    tracks.push(
      new T.QuaternionKeyframeTrack(
        name + ".quaternion",
        [0, 0.42, 1.26, 2.28, 3],
        values,
        T.InterpolateLinear,
      ),
    );
  }
  animate("Helmet", [
    [0.015, -0.56, 0],
    [0.04, -0.53, 0],
    [-0.205, -0.17, 0.026],
    [-0.386, 0.14, 0.034],
    [-0.321, 0.185, 0.022],
  ]);
  animate("Spine", [
    [0, -0.1, 0],
    [0.01, -0.09, 0],
    [-0.032, -0.05, 0],
    [-0.083, 0.091, -0.018],
    [-0.071, 0.1, -0.014],
  ]);
  animate("ArmL", [
    [0, 0, 0.02],
    [0, 0, 0.016],
    [0.04, 0, 0.1],
    [0.1, 0.02, 0.22],
    [0.084, 0, 0.18],
  ]);
  animate("ElbowL", [
    [0, 0, 0],
    [0, 0, 0],
    [0.09, 0, 0],
    [0.38, 0, 0],
    [0.33, 0, 0],
  ]);
  const proxy = new T.Group();
  for (const name of ["ArmL", "ElbowL", "Helmet", "Spine"]) {
    const node = group(proxy);
    node.name = name;
    node.quaternion.copy(actor.getObjectByName(name).quaternion);
  }
  const mixer = new T.AnimationMixer(proxy);
  const action = mixer.clipAction(new T.AnimationClip("LookUp", 3, tracks));
  action.setLoop(T.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  return (t) => {
    action.paused = false;
    mixer.setTime(t);
    for (const part of proxy.children)
      actor.getObjectByName(part.name).quaternion.copy(part.quaternion);
  };
}
export async function stage() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(59, 9 / 16, 0.04, 300);
  const [actor, stone, metal, rough, terrain, fabric, albedo] =
    await Promise.all([
      model("EVA.glb"),
      texture("rock_face_03_nor_gl_2k.jpg", false, 3),
      texture("metal_plate_nor_gl_2k.jpg", false, 3),
      texture("metal_plate_rough_2k.jpg", false, 3),
      lunar(scene),
      texture("moon_01_nor_gl_4k.jpg", false, 5),
      texture("rock_face_03_diff_2k.jpg", true, 2),
    ]);
  const act = performer(scene, actor, fabric),
    emerge = guardian(scene, stone, albedo);
  const home = casita(scene, metal, rough);
  const edgeLight = new T.PointLight(0xac66ff, 3, 4.8);
  edgeLight.position.set(0.48, 2.41, -1.23);
  scene.add(edgeLight);
  const key = new T.DirectionalLight(0xaaaaff, 0.87);
  key.position.set(-8, 8, 7);
  scene.add(key);
  return {
    scene,
    camera,
    home,
    actor,
    act,
    monster: emerge,
    terrain,
    key,
    edgeLight,
    pose(t) {
      const u = t / 3,
        d = 0.42 * u + 0.58 * smooth(0, 1, u),
        e = smooth(0.08, 2.83, t);
      camera.position.set(
        -0.135 + 0.125 * d,
        1.072 - 0.218 * d,
        4.85 - 0.47 * d,
      );
      camera.rotation.set(
        0.187 + 0.017 * d,
        -0.008 - 0.001 * d,
        -0.018 + 0.02 * d,
        "YXZ",
      );
      edgeLight.intensity = 1.4 + 3.6 * e;
      act(t);
      emerge.pose(t, e);
      home.pose(0);
      home.root.rotation.y = 1.1;
      home.root.position.set(2.18, -0.015, -15.15);
      actor.rotation.y = 2.32;
      actor.position.set(-0.696, -0.001, 0);
    },
  };
}
