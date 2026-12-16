import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const loader = new T.TextureLoader(),
  glb = new GLTFLoader();
export function texture(file, color = false, repeat = 1) {
  return loader.loadAsync("./assets/" + file).then((tex) => {
    if (color) tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.setScalar(repeat);
    tex.anisotropy = 8;
    return tex;
  });
}
export const model = (name) =>
  glb.loadAsync("./assets/" + name).then((asset) => asset.scene);
export function dice(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geometry, material);
  obj.position.set(x, y, z);
  obj.castShadow = obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}

export function sky(scene, day, clouds) {
  const sky = mesh(
    scene,
    new T.SphereGeometry(220, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
    varying vec3 ray;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    float fbm(vec2 p){float s=0.,w=.52;for(int i=0;i<7;i++){s+=w*n(p);p=mat2(1.6,-1.3,1.3,1.6)*p+12.7;w*=.5;}return s;}
    void main(){
      vec3 r=normalize(ray);vec2 p=r.xy/max(.25,abs(r.z));
      float mist=fbm(p*5.+fbm(p*3.)*2.);
      float dust=fbm(p*vec2(4.,11.)+mist*3.);
      float band=exp(-4.*abs(p.y-.54-.8*p.x+.33*(mist-.5)));
      vec3 c=vec3(.0012,.0021,.009)+vec3(.056,.038,.15)*exp(-4.*max(0.,p.y));
      c+=mix(vec3(.115,.029,.28),vec3(.042,.18,.42),smoothstep(.12,.6,p.x+.5*mist))*band*pow(dust,2.5)*2.6;
      c+=vec3(.13,.085,.25)*exp(-18.*abs(p.y-.065))*mist;
      for(int i=0;i<3;i++){
        vec2 v=p*(65.+float(i)*68.);
        vec2 id=floor(v); float h=hash(id);
        float d=length(fract(v)-.5);
        c+=step(.963,h)*vec3(.64,.76,1.)*exp(-d*d*145.)*pow(h,64.)*(i==0?2.5:1.);
      }
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  );
  sky.castShadow = sky.receiveShadow = false;
  sky.renderOrder = -20;
  const earth = mesh(
    scene,
    new T.SphereGeometry(4.61, 96, 64),
    new T.ShaderMaterial({
      uniforms: { day: { value: day }, clouds: { value: clouds } },
      vertexShader: `varying vec2 v;varying vec3 N;void main(){N=normalMatrix*normal;v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;varying vec3 N;uniform sampler2D day,clouds;
      void main(){vec3 n=normalize(N);float light=dot(n,normalize(vec3(-1.,.55,.01)));
      float rim=pow(1.-abs(n.z),3.);
      vec3 c=mix(texture2D(day,v).rgb,vec3(.86,.89,1.),texture2D(clouds,v).r);
      c=(c+vec3(.025,.105,.32)+vec3(.3,.66,1.4)*rim)*(.018+1.25*smoothstep(-.21,1.,light));
      gl_FragColor=vec4(c,1.);}`,
    }),
    -7,
    76.55,
    -96,
  );
  earth.rotation.set(0.3, 2.6, -0.31);
  earth.castShadow = false;
  return earth;
}
function surface(scene, [map, normalMap, arm, disp], rocks) {
  const rng = dice(58);
  const field = new Float32Array(256 * 256);
  for (let i = 0; i < field.length; i++) field[i] = rng() - 0.5;
  const get = (x, y) => field[(x & 255) + 256 * (y & 255)];
  function noise(x, y) {
    let a = Math.floor(x),
      b = Math.floor(y),
      f = smooth(0, 1, x - a),
      g = smooth(0, 1, y - b);
    return (
      (1 - g) * ((1 - f) * get(a, b) + f * get(a + 1, b)) +
      g * ((1 - f) * get(a, b + 1) + f * get(a + 1, b + 1))
    );
  }
  const pits = [
    [-1.2, -4.9, 1.55],
    [1.62, -2.4, 0.82],
    [-0.09, 1.23, 0.32],
    [-5, -17, 4.1],
    [6, -25, 6.1],
  ];
  function height(x, z) {
    let r = Math.hypot(x, z),
      h = 0;
    for (let [a, b, s] of pits) {
      let d = Math.hypot(x - a, z - b) / s;
      if (d < 1.65)
        h +=
          s *
          (0.127 * Math.exp(-33 * (d - 1) ** 2) -
            0.32 * Math.max(0, 1 - d * d) ** 2);
    }
    let ridge = smooth(6, 22, Math.abs(x)) * 4 + smooth(24, 49, -z) * 7;
    let f = 0.061,
      amp = 0.18 * smooth(1, 6, r) + ridge;
    h += ridge * 0.39;
    for (let k = 0; k < 8; k++) {
      h += amp * noise(x * f, z * f);
      f *= 2.15;
      amp *= 0.54;
    }
    return (
      (h + 0.033 * noise(x * 3, z * 3) + 0.014 * noise(x * 12, z * 12)) *
      smooth(3.25, 5, Math.hypot(x - 2.94, z + 16.55)) *
      smooth(4.44, 6.1, Math.hypot(x, z + 9)) *
      smooth(1.2, 1.9, Math.hypot(x, z + 2.9)) *
      smooth(1.7, 2.37, Math.hypot(x, z + 4.3))
    );
  }
  const mat = new T.MeshStandardMaterial({
    map,
    normalMap,
    roughnessMap: arm,
    aoMap: arm,
    displacementMap: disp,
    displacementScale: 0.074,
    displacementBias: -0.037,
    roughness: 1,
    color: 0xbcbace,
  });
  mat.normalScale.setScalar(1.24);
  const g = new T.PlaneGeometry(1, 1, 450, 510),
    p = g.attributes.position;
  const ao = [];
  mat.vertexColors = true;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2,
      v = p.getY(i) + 0.5;
    const x = u * (4.6 + 80 * u * u),
      z = 5 - 10 * v - 76 * v ** 4;
    const a = x - 2.94,
      b = z + 16.55;
    const dx = a * Math.cos(0.59) - b * Math.sin(0.59),
      dz = a * Math.sin(0.59) + b * Math.cos(0.59);
    const base = Math.max(Math.abs(dx) - 2.86, Math.abs(dz) - 1.29);
    const boots = Math.hypot((x + 0.696) * 1.3, z);
    const shade =
      (0.105 + 0.895 * smooth(-0.11, 0.65, base)) *
      (0.44 + 0.56 * smooth(0.1, 0.48, boots));
    ao.push(shade, shade, shade);
    p.setXYZ(i, x, height(x, z), z);
    g.attributes.uv.setXY(i, x / 4.85, -z / 4.85);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(ao, 3));
  g.computeVertexNormals();
  const terrain = mesh(scene, g, mat);
  terrain.castShadow = false;
  const clusters = [];
  rocks.forEach((asset, k) => {
    let src =
      asset.children.find((a) => a.name.endsWith("LOD0")) || asset.children[0];
    const geo = src.geometry.clone();
    geo.center();
    geo.computeBoundingSphere();
    geo.scale(...Array(3).fill(1 / geo.boundingSphere.radius));
    const batch = new T.InstancedMesh(geo, src.material, 450);
    // Explicit order keeps depth ties independent of network completion order.
    batch.renderOrder = 10 + k;
    const o = new T.Object3D();
    let i = 0;
    function place(x, z, r) {
      o.position.set(x, height(x, z) + r * 0.035, z);
      o.scale.set(r, r * (0.58 + 0.65 * rng()), r * (0.74 + 0.45 * rng()));
      o.rotation.set(rng() * 3, rng() * 6, rng() * 3);
      o.updateMatrix();
      batch.setMatrixAt(i++, o.matrix);
    }
    if (k === 0) {
      place(0.93, 1.57, 0.38);
      place(-1.27, 0.72, 0.26);
      place(-5.8, -10.7, 0.89);
    } else {
      place(-0.74, 2.23, 0.31);
      place(2.17, -3, 0.58);
    }
    while (i < 450) {
      const z = 3 - 39 * rng() ** 2,
        x = (rng() - 0.5) * (5 + Math.abs(z) * 1.45);
      if (
        Math.hypot(x + 0.64, z) < 0.68 ||
        Math.hypot(x, z + 9) < 4.21 ||
        Math.hypot(x, z + 2.92) < 1.3 ||
        Math.hypot(x, z + 4) < 1.7 ||
        (Math.abs(x - 3.3) < 3.6 && Math.abs(z + 13) < 3.4)
      )
        continue;
      place(
        x,
        z,
        (0.012 + rng() ** 5 * 0.108) * (1 + Math.abs(z) * 0.136) +
          (z < -17 ? rng() * 2.8 : 0),
      );
    }
    batch.castShadow = batch.receiveShadow = true;
    scene.add(batch);
    clusters.push(batch);
  });
  return { height, terrain, clusters };
}
export async function lunar(scene) {
  const [env, day, clouds, maps, rocks] = await Promise.all([
    new RGBELoader().loadAsync("./assets/studio.hdr"),
    texture("earth.jpg", true),
    texture("clouds.jpg"),
    Promise.all(
      ["diff", "nor_gl", "arm", "disp"].map((m) =>
        texture("moon_01_" + m + "_4k.jpg", m === "diff"),
      ),
    ),
    Promise.all([1, 2].map((i) => model("moon_rock_0" + i + "_1k.gltf"))),
  ]);
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 0.185;
  scene.fog = new T.FogExp2(0x302450, 0.016);
  const earth = sky(scene, day, clouds);
  const ground = surface(scene, maps, rocks);
  const sun = new T.DirectionalLight(0xffeddc, 4.6);
  sun.position.set(-18, 10, -9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.target.position.set(0, 0, -5);
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    near: 0.3,
    far: 50,
  });
  sun.shadow.normalBias = 0.014;
  sun.shadow.bias = -0.00009;
  const edge = new T.DirectionalLight(0xa293ff, 2.65);
  edge.position.set(6, 5, -12);
  scene.add(
    sun,
    sun.target,
    edge,
    new T.HemisphereLight(0xacaeff, 0x574963, 0.39),
  );
  return { earth, ...ground, sun, edge };
}
