import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { group, finish } from "./casita.js";
import { model, mesh, smooth as S, dice } from "./lunar.js";
const { PI, sin, cos } = Math;
export async function props(scene, terrain, monster, actor) {
  const rng = dice(813);
  const freighter = await model("Freighter.glb");
  scene.add(freighter);
  freighter.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  const flame = new T.MeshBasicMaterial({ color: new T.Color(1.4, 2.2, 4) });
  const rails = finish(0x858597, 0.31, 0.81);
  for (let s of [-1, 1])
    for (let d of [-1, 1]) {
      mesh(
        freighter,
        new T.CylinderGeometry(0.62, 0.56, 0.12, 48),
        flame,
        s * 2.55,
        -0.534,
        d * 2.29,
      );
      mesh(
        freighter,
        new RoundedBoxGeometry(0.34, 0.52, 0.47, 2, 0.041),
        rails,
        s * 1.19,
        -0.454,
        d * 2.29,
      );
    }
  // Radiators, latches, plumbing covers and edge lights on the exposed belly.
  const dark = finish(0x191c29, 0.29, 0.51),
    signal = finish(0xff6c10, 0.45, 0.3);
  const running = new T.MeshStandardMaterial({
    emissive: 0xff7338,
    emissiveIntensity: 3,
  });
  function rail(m, x, y, z, w, h, d) {
    mesh(freighter, new RoundedBoxGeometry(w, h, d, 1, 0.012), m, x, y, z);
  }
  for (let s of [-1, 1]) {
    rail(dark, s * 3.335, 0.658, 0, 0.06, 0.49, 1.49);
    for (let j = 0; j < 13; j++)
      rail(rails, s * 3.377, 0.652, -0.63 + j * 0.105, 0.06, 0.413, 0.029);
    for (let d of [-1, 1]) {
      rail(signal, s * 3.286, 0.502, d * 0.893, 0.127, 0.344, 0.13);
      rail(running, s * 3.344, 0.498, d * 0.89, 0.04, 0.203, 0.077);
      for (let j = 0; j < 3; j++)
        rail(
          rails,
          s * 2.55,
          -0.244 + j * 0.098,
          2.29 * d,
          1.036,
          0.061,
          0.998,
        );
      rail(dark, 1.22 * s, -0.589, d * 2.285, 0.64, 0.24, 0.611);
      rail(signal, 1.22 * s, -0.602, d * 2.288, 0.667, 0.115, 0.27);
      rail(running, s * 1.019, -0.029, 3.035 * d, 0.34, 0.071, 0.143);
    }
  }
  const exhaust = new T.PointLight(0xb1caff, 0, 12);
  scene.add(exhaust);
  const plume = group(scene);
  const dust = new T.BufferGeometry(),
    particles = new Float32Array(2650 * 3);
  dust.setAttribute("position", new T.BufferAttribute(particles, 3));
  const cloud = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.057,
      color: 0xbfb7bb,
      transparent: true,
      depthWrite: false,
      opacity: 0.36,
    }),
  );
  cloud.frustumCulled = false;
  plume.add(cloud);
  const paths = Array.from({ length: 2650 }, () => [
    rng() * 6.283,
    rng(),
    rng(),
    rng(),
  ]);
  function land(t, home) {
    const d = S(11, 14.46, t),
      exit = S(14.5, 15.92, t),
      h = 10.35 * (1 - d);
    const drift = 0.052 * sin(t * 3.9) * (1 - d);
    home.root.position.set(1.51 * (1 - d), h, -9 - 3.4 * (1 - d));
    home.root.rotation.set(drift, 0.12 * (1 - d), drift * 0.53);
    freighter.rotation.copy(home.root.rotation);
    freighter.position
      .copy(home.root.position)
      .add(new T.Vector3(1.59, 4.48, 0).applyEuler(freighter.rotation));
    freighter.position.y += exit * 14;
    freighter.position.z -= exit * 3;
    exhaust.position.copy(freighter.position);
    exhaust.position.y -= 1;
    exhaust.intensity = (1 - S(14.88, 15.8, t)) * 15;
    plume.position.set(1.59, 0, -9);
    for (let i = 0; i < paths.length; i++) {
      const [a, start, v, r] = paths[i],
        u = (t - 12.98 - start * 1.81) * (0.74 + v * 0.73);
      const rad = 3.18 + r * 0.6 + u * (2 + v * 3.4);
      dust.attributes.position.setXYZ(
        i,
        cos(a) * rad,
        u < 0 || u > 1 ? -3 : u * (1 - u) * 2.74 * r,
        sin(a) * rad,
      );
    }
    dust.attributes.position.needsUpdate = true;
    cloud.material.opacity = 0.43 * (1 - S(14.6, 15.75, t));
  }
  const bed = group(scene, 0.41, 0, -2.87);
  const rock = terrain.clusters[0],
    stone = mesh(bed, rock.geometry, rock.material, 0, 0.092, 0);
  stone.scale.set(1.19, 1.24, 1.01);
  const quilt = finish(0x326887),
    sand = finish(0xe1c9a0),
    pillow = finish(0xffe9c6);
  const pad = mesh(
    bed,
    new RoundedBoxGeometry(1.32, 0.104, 0.61, 6, 0.052),
    quilt,
    0,
    0.434,
    0,
  );
  const cloth = new T.PlaneGeometry(0.84, 1.14, 56, 74),
    p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = -p.getY(i),
      over = Math.max(0, z - 0.284);
    p.setXYZ(
      i,
      x,
      0.525 + 0.013 * cos(22 * x + z * 3) - over * 1.13,
      0.064 + z - over * 0.78 + 0.023 * sin(25 * x),
    );
  }
  cloth.computeVertexNormals();
  const weave = document.createElement("canvas");
  weave.width = weave.height = 256;
  const ctx = weave.getContext("2d");
  ctx.fillStyle = "#913223";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 256; j += 64) {
      ctx.fillStyle = "#201b35aa";
      ctx.fillRect(j, 0, 24, 256);
      ctx.fillStyle = "#ffd08c";
      ctx.fillRect(j + 9, 0, 3, 256);
      ctx.fillRect(j + 39, 0, 1, 256);
    }
    ctx.translate(256, 0);
    ctx.rotate(PI / 2);
  }
  const check = new T.CanvasTexture(weave);
  check.colorSpace = T.SRGBColorSpace;
  mesh(
    bed,
    cloth,
    new T.MeshStandardMaterial({
      map: check,
      side: T.DoubleSide,
      roughness: 0.95,
    }),
    0.22,
    0,
    0,
  );
  const cushion = mesh(
    bed,
    new RoundedBoxGeometry(0.46, 0.218, 0.614, 7, 0.108),
    pillow,
    -0.423,
    0.57,
    0,
  );
  cushion.rotation.z = -0.165;
  // Empty pillow with a worn depression
  const v = cushion.geometry.attributes.position;
  for (let i = 0; i < v.count; i++)
    if (v.getY(i) > 0)
      v.setY(
        i,
        v.getY(i) *
          (1 - 0.66 * Math.exp(-82 * (v.getX(i) ** 2 + v.getZ(i) ** 2))),
      );
  cushion.geometry.computeVertexNormals();
  const mug = group(scene),
    glaze = finish(0xff842b, 0.19),
    tea = finish(0x351b12, 0.16);
  mesh(
    mug,
    new T.LatheGeometry(
      [
        [0.002, 0],
        [0.112, 0],
        [0.134, 0.027],
        [0.139, 0.227],
        [0.137, 0.242],
        [0.123, 0.244],
        [0.114, 0.225],
        [0.111, 0.041],
        [0.002, 0.041],
      ].map(([x, y]) => new T.Vector2(x, y)),
      48,
    ),
    glaze,
  );
  mesh(mug, new T.CylinderGeometry(0.116, 0.116, 0.014, 48), tea, 0, 0.216, 0);
  mesh(mug, new T.TorusGeometry(0.079, 0.022, 16, 44), glaze, 0.15, 0.134, 0);
  mug.scale.setScalar(0.73);
  const spiral = group(scene);
  for (let j = 0; j < 3; j++) {
    const path = [];
    for (let k = 0; k <= 100; k++) {
      const a = k * 0.081 + j * 2.09;
      path.push(new T.Vector3(cos(a), k / 100, sin(a)));
    }
    mesh(
      spiral,
      new T.TubeGeometry(new T.CatmullRomCurve3(path), 100, 0.007, 8),
      new T.MeshBasicMaterial({
        color: new T.Color(0.76, 0.14, 2.93),
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
  }
  const star = new T.Shape();
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 5,
      r = j % 2 ? 0.032 : 0.071;
    star[j ? "lineTo" : "moveTo"](sin(a) * r, cos(a) * r);
  }
  const seal = mesh(
    mug,
    new T.ExtrudeGeometry(star, {
      depth: 0.007,
      bevelThickness: 0.002,
      bevelSize: 0.001,
      bevelSegments: 2,
    }),
    pillow,
    0,
    0.118,
    0.134,
  );
  seal.scale.setScalar(0.905);
  const variant = new URLSearchParams(location.search).has("comet");
  if (variant) {
    actor.traverse((o) => {
      if (o.isMesh && o.material.name === "Ceramic")
        o.material.color.setHex(0x12aeb1);
    });
    const helmet = actor.getObjectByName("Helmet");
    // Optional retro space-serial costume. A swept amber fin and the mug's star.
    const fin = new T.Shape();
    fin.moveTo(-0.15, 0.347);
    fin.quadraticCurveTo(-0.072, 0.522, 0.24, 0.556);
    fin.lineTo(0.15, 0.421);
    fin.lineTo(0.143, 0.306);
    fin.closePath();
    const ridge = mesh(
      helmet,
      new T.ExtrudeGeometry(fin, {
        depth: 0.029,
        bevelSegments: 4,
        bevelThickness: 0.005,
        bevelSize: 0.006,
      }),
      signal,
      -0.0145,
      0,
      0,
    );
    ridge.rotation.y = PI / 2;
    for (let s of [-1, 1]) {
      const crest = mesh(
        helmet,
        new T.ExtrudeGeometry(star, {
          depth: 0.012,
          bevelThickness: 0.005,
          bevelSize: 0.005,
          bevelSegments: 3,
        }),
        sand,
        s * 0.282,
        0.231,
        0.02,
      );
      crest.rotation.y = (s * PI) / 2;
    }
  }
  return { freighter, exhaust, plume, land, bed, mug, spiral };
}
// Build a distant, instanced version of the real head from its parametric patches.
export function roommates(scene, monster, terrain) {
  const parts = [],
    lenses = [];
  function sample(obj) {
    if (!obj.isMesh) return;
    const g = obj.geometry,
      uv = g.attributes.uv,
      n = Math.round(1 / uv.getX(1)),
      m = g.attributes.position.count / (n + 1) - 1;
    const sub = new T.BufferGeometry(),
      pts = [],
      ix = [];
    const w = n > 100 ? 16 : 6,
      h = m > 70 ? 13 : 5;
    obj.updateWorldMatrix(true, false);
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        const id = Math.round((j * m) / h) * (n + 1) + Math.round((i * n) / w);
        const v = new T.Vector3().fromBufferAttribute(
          g.attributes.position,
          id,
        );
        v.applyMatrix4(obj.matrixWorld);
        if (obj.material.isShaderMaterial) {
          v.y *= 1.39;
          v.x *= 1.29;
          v.z += 1.09;
        }
        pts.push(...v.toArray());
        if (i < w && j < h) {
          const k = i + j * (w + 1);
          ix.push(k, k + 1, k + w + 1, k + 1, k + w + 2, k + w + 1);
        }
      }
    sub.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    sub.setIndex(ix);
    (obj.material.isShaderMaterial ? lenses : parts).push(sub);
  }
  // Bake miniature silhouettes from the same chest, arm and foot patches as the hero.
  monster.head.traverse(sample);
  monster.body.traverse(sample);
  for (const { foot } of monster.limbs) foot.traverse(sample);
  // A sloping crater rim supports the rows in the long pullback.
  function ridge(x, z) {
    return terrain.height(x, z) + Math.max(0, -z - 12.1) * 0.115 - 0.083;
  }
  const rim = new T.PlaneGeometry(46, 40, 208, 175)
    .rotateX(-PI / 2)
    .translate(0, 0, -32.1);
  const p = rim.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, ridge(x, z));
    rim.attributes.uv.setXY(i, x / 4.85, -z / 4.85);
  }
  rim.computeVertexNormals();
  const dust = terrain.terrain.material.clone();
  dust.vertexColors = false;
  dust.color.setHex(0x625b76);
  const crowd = group(scene),
    rng = dice(43),
    arr = [];
  crowd.add(new T.Mesh(rim, dust));
  for (let j = 0; j < 14; j++) {
    const z = -13.6 - j * 2.28;
    for (let i = -10; i <= 10; i++) {
      const x = i * 1.64 + (rng() - 0.5) * 0.71;
      const scale = 0.078 + rng() * 0.056;
      const depth = z + rng() * 0.59;
      arr.push([
        x,
        depth,
        scale,
        27.87 + 0.102 * j + 0.25 * rng(),
        rng() * 6.28,
        ridge(x, depth) + scale * (14.75 - rng() * 0.84),
      ]);
    }
  }
  for (const [x, z, s, start] of [
    [-3.45, -13.9, 0.29, 27.49],
    [3.36, -14, 0.31, 27.59],
    [0.18, -16.1, 0.32, 27.78],
    [-5.8, -18, 0.37, 28.62],
    [5.75, -18.5, 0.39, 28.86],
    [-2.8, -21, 0.35, 29.2],
    [3, -22, 0.35, 29.42],
  ])
    arr.push([x, z, s, start, x * 0.4, ridge(x, z) + s * 14.55]);
  function batch(geos, col, lit) {
    const g = mergeGeometries(geos);
    g.computeVertexNormals();
    const mat = lit
      ? new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, fog: false })
      : new T.MeshStandardMaterial({
          color: 0x423750,
          roughness: 0.63,
          metalness: 0.43,
          side: T.DoubleSide,
        });
    const mesh = new T.InstancedMesh(g, mat, arr.length);
    mesh.frustumCulled = false;
    crowd.add(mesh);
    return mesh;
  }
  const skins = batch(parts, 0x0b091a, false),
    glow = batch(lenses, new T.Color(3.2, 0.19, 7.8), true),
    o = new T.Object3D();
  return (t) => {
    crowd.visible = t > 26.8;
    if (!crowd.visible) return;
    arr.forEach(([x, z, s, start, a, y], i) => {
      const u = S(start, start + 0.37, t);
      o.position.set(x, y - 7.5 * (1 - u), z);
      o.rotation.set(
        -0.047,
        -x * 0.029 + 0.29 * sin(a),
        0.075 * sin(a + t * 2),
      );
      o.scale.setScalar(s * u);
      o.updateMatrix();
      skins.setMatrixAt(i, o.matrix);
      o.scale.y *= 1 - 0.94 * Math.pow(Math.max(0, sin(a * 12 + t * 4)), 106);
      o.updateMatrix();
      glow.setMatrixAt(i, o.matrix);
    });
    skins.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true;
  };
}
