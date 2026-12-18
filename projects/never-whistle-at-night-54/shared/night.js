import {lighter} from "./signal.js"
import {mom} from "./mother.js"
import {speech} from "./lecture.js"
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { noah, entity, group, mat, mesh, strand, oval, V } from "./cast.js";
import { random } from "./detail.js";
const { sin, cos, PI } = Math,
  S = T.MathUtils.smoothstep;
export const flat = (color) => new T.MeshBasicMaterial({ color }),
  box = (w, m, x, y, z, a, b, c) =>
    mesh(w, new T.BoxGeometry(a, b, c), m, x, y, z);
export function light(w, x, y, z, k, p, d) {
  let l = new T.PointLight(k, p, d);
  w.add(l);
  l.position.set(x, y, z);
  return l;
}
export function glow(w, x, y, z, k, size, level = 0.7) {
  let c = document.createElement("canvas");
  c.width = c.height = 192;
  let g = c.getContext("2d"),
    a = g.createRadialGradient(96, 96, 0, 96, 96, 96);
  for (let [u, v] of [
    [0, 1],
    [0.07, 0.63],
    [0.22, 0.19],
    [0.57, 0.047],
    [1, 0],
  ])
    a.addColorStop(u, "rgba(255,255,255," + v + ")");
  g.fillStyle = a;
  g.fillRect(0, 0, 192, 192);
  let o = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      color: k,
      opacity: level,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  );
  w.add(o);
  o.position.set(x, y, z);
  o.scale.setScalar(size);
  return o;
}
export async function materials(base) {
  let tex = {};
  await Promise.all(
    ["brick_wall_02", "asphalt_02", "plastered_wall_02"].map(async (id, i) => {
      let maps = await Promise.all(
        ["diff", "nor_gl", "rough"].map((t) =>
          new T.TextureLoader().loadAsync(
            base + "assets/" + id + "_" + t + "_1k.jpg",
          ),
        ),
      );
      maps[0].colorSpace = T.SRGBColorSpace;
      tex[["brick", "asphalt", "plaster"][i]] = (
        a,
        b,
        k = 0xffffff,
        roughness = 1,
      ) => {
        let [map, normalMap, roughnessMap] = maps.map((v) => {
          let t = v.clone();
          t.wrapS = t.wrapT = T.RepeatWrapping;
          t.repeat.set(a, b);
          t.anisotropy = 4;
          t.needsUpdate = true;
          return t;
        });
        return new T.MeshStandardMaterial({
          map,
          normalMap,
          roughnessMap,
          color: k,
          roughness,
          normalScale: new T.Vector2(0.72, 0.72),
        });
      };
    }),
  );
  let bag = (await new GLTFLoader().loadAsync(base + "assets/trashbag.gltf"))
    .scene;
  tex.bag = (w, x, y, z, d, r) => {
    let t = bag.clone();
    w.add(t);
    t.position.set(x, y, z);
    t.rotation.y = r;
    t.scale.setScalar(d);
    return t;
  };
  return tex;
}
export function plate(w, txt, x, y, z, d, h, bg = "#113438", fg = "#eae3cc") {
  let a = document.createElement("canvas");
  a.width = 512;
  a.height = Math.floor((512 * h) / d);
  let g = a.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, a.height);
  g.strokeStyle = g.fillStyle = fg;
  g.lineWidth = 4;
  g.strokeRect(9, 9, 494, a.height - 18);
  g.font =
    "bold " + Math.min(a.height * 0.69, (524 / txt.length) * 1.57) + "px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(txt, 256, a.height * 0.52, 456);
  let map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  return mesh(
    w,
    new T.PlaneGeometry(d, h),
    new T.MeshStandardMaterial({ map }),
    x,
    y,
    z,
  );
}
export function rain(w, r) {
  let p = [];
  for (let j = 0; j < 6600; j++) {
    let x = 16 * r() - 8,
      y = r() * 19 - 4,
      z = r() * 18 - 14;
    p.push(x, y, z, x + 0.018, y + 0.06 + 0.09 * r(), z);
  }
  let drops = new T.LineSegments(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(p, 3),
    ),
    new T.LineBasicMaterial({
      color: 0x91cce5,
      depthWrite: false,
      transparent: true,
      opacity: 0.145,
    }),
  );
  w.add(drops);
  return drops;
}
export function facade(w, t, r) {
  const iron = mat(0x172020, 0.5),
    rust = mat(0x53362a, 0.58),
    pale = mat(0x756456),
    black = mat(0x10171b);
  for (let i = 0; i < 3; i++) {
    let q = group(w, i == 0 ? 0 : i == 1 ? -5 : 5, 0, i ? -4 : -11.35);
    q.rotation.y = i == 0 ? 0 : i == 1 ? PI / 2 : -PI / 2;
    let b = (...a) => box(q, ...a);
    b(t.brick(7, 6, 0xb6998c), 0, 6, -0.17, 15, 13, 0.32);
    b(t.plaster(5, 0.6, 0xa7a096), 0, 0.59, 0.05, 15, 1.18, 0.16);
    for (let h = 0; h < 4; h++) {
      b(pale, 0, h * 3.1 + 0.17, 0.015, 15, 0.12, 0.32);
      for (let j = -3; j < 4; j++) {
        let x = j * 2.2 + 0.48,
          y = 1.92 + h * 3.1;
        if (h === 0 && j === 0 && !i) {
          b(iron, x, 1.22, 0.13, 1.65, 2.44, 0.25);
          b(mat(0x284045), x, 1.16, 0.28, 1.46, 2.15, 0.055);
          b(iron, x, 2.47, 0.37, 2.24, 0.085, 1.25);
          b(flat(0xffdeb2), x, 2.41, 0.68, 0.83, 0.035, 0.08);
          plate(q, "12", x - 0.99, 1.65, 0.17, 0.34, 0.32);
          light(q, x, 2.22, 0.79, 0xffbd77, 2.3, 3.9);
          continue;
        }
        if(i===1&&j===0&&h===1){
          b(flat(0xe9a45e),x,y,.149,1.15,1.55,.038)
          for(let side of [-1,1])b(iron,x+side*.586,y,.42,.075,1.69,.59)
          for(let dy of [-.76,.82])b(pale,x,y+dy,.43,1.24,.077,.62)
          for(let k=0;k<6;k++)b(iron,x,y+.768-k*.046,.674,1.18,.02,.06)
          b(iron,x+.38,y,.68,.027,1.52,.058)
          b(iron,x,y-.262,.692,1.19,.042,.058)
          continue
        }
        b(iron, x, y, 0.087, 1.29, 1.79, 0.18);
        let on = i === 1 && j === 0 && h === 1 ? 1 : r();
        b(
          on > 0.85 ? flat(0xe5a15b) : on > 0.77 ? flat(0x5689a0) : black,
          x,
          y,
          0.181,
          1.11,
          1.53,
          0.02,
        );
        b(pale, x, y - 0.92, 0.12, 1.46, 0.072, 0.46);
        for (let j = -1; j <= 1; j++)
          b(iron, x + j * 0.56, y, 0.2, 0.038, 1.57, 0.039);
        b(iron, x, y + 0.09, 0.21, 1.2, 0.042, 0.08);
        let shade = Math.floor(r() * 12);
        for (let k = 0; k < shade; k++)
          b(iron, x, y + 0.76 - k * 0.065, 0.21, 1.19, 0.043, 0.035);
        b(mat(0x403833), x + 0.38, y, 0.203, 0.34, 1.53, 0.012);
        if (r() < 0.44) {
          b(pale, x + 0.31, y - 0.7, 0.36, 0.74, 0.43, 0.54);
          for (let n = 0; n < 6; n++)
            b(iron, x + 0.33, y - 0.85 + n * 0.054, 0.634, 0.59, 0.036, 0.026);
        }
      }
    }
    for (let x of [-3, 1.51, 3.88]) {
      b(rust, x, 5, 0.15, 0.104, 10, 0.109);
      for (let y = 0; y < 10; y += 0.96) b(iron, x, y, 0.15, 0.151, 0.08, 0.18);
    }
    for (let j = 0; j < 5; j++)
      strand(
        q,
        iron,
        [
          [-5, 4.4, 0.28],
          [-2, 3.14 + j * 0.06, 0.4],
          [1.48, 3.47, 0.35],
          [5, 3.39 + j * 0.12, 0.54],
        ],
        0.011,
      );
  }
  return iron;
}
export async function balcony(w, base, finale = false) {
  let t = await materials(base),
    r = random(329);
  w.background = new T.Color(0x091924);
  w.fog = new T.FogExp2(0x102537, 0.061);
  const iron = facade(w, t, r),
    b = (...a) => box(w, ...a);
  let floor = b(t.asphalt(4, 4, 0x94a3a5, 0.37), 0, -0.054, -4, 16, 0.1, 16);
  floor.receiveShadow = true;
  for (let side of [-1, 1]) {
    b(t.plaster(0.3, 6, 0xb4b7ac), side * 4.27, 0.079, -4, 1.44, 0.16, 15);
    for (let j = 0; j < 15; j++)
      b(mat(0x495057), side * 3.58, 0.094, -11 + j, 0.19, 0.21, 0.988);
    for (let j = 0; j < 8; j++)
      t.bag(
        w,
        side * (3 + r()),
        0.16,
        -10 + r() * 8,
        0.7 + 0.79 * r(),
        r() * 6,
      );
  }
  for (let j = 0; j < 64; j++) {
    let o = mesh(
      w,
      new T.CircleGeometry(1, 13),
      mat(0x18272d, 0.19),
      r() * 7 - 3.5,
      -0.003 + j * 0.000002,
      -10 + r() * 11,
    );
    o.rotation.x = -PI / 2;
    o.scale.set(0.014 + r() ** 3 * 0.26, 0.012 + r() ** 2 * 0.065, 1);
  }
  for (let i = 0; i < 4; i++)
    strand(
      w,
      iron,
      [
        [-5, 6 + i * 0.051, -5],
        [-2, 5.11 + i * 0.08, -4.5],
        [2, 4.99, -4.53],
        [5, 5.92, -4],
      ],
      0.011,
    );
  let rail = t.plaster(1, 0.17, 0x785441);
  b(rail, 0, 3.16, 2.5, 5, 0.14, 2.65);
  b(iron, 0, 4.25, 1.22, 5, 0.065, 0.085);
  for (let j = -10; j <= 10; j++)
    b(iron, j * 0.216, 3.7, 1.22, 0.025, 1.08, 0.026);
  for (let y of [3.31, 4.13]) b(iron, 0, y, 1.22, 5, 0.031, 0.047);
  let ash = group(w, -0.69, 4.285, 1.22);
  for (let i = 0; i < 49; i++)
    oval(
      ash,
      mat(0x72868b, 0.16),
      r() * 1.38,
      0,
      r() * 0.06 - 0.03,
      0.003 + r() * 0.004,
      0.004,
      0.004,
    );
  w.add(new T.HemisphereLight(0x90c3e8, 0x344454, 0.56));
  light(w, -2.2, 3, -9, 0x49a0d0, 17, 9);
  light(w, 3.6, 3, -5, 0x649fbe, 9, 7);
  light(w, -0.7, 5.1, 2.1, 0xf7974d, 0.8, 3);
  let pole = mat(0x242527, 0.28);
  for (let [d, h] of [
    [0.069, 4.15],
    [0.145, 0.66],
    [0.226, 0.11],
  ])
    mesh(
      w,
      new T.CylinderGeometry(d * 0.79, d, h, 24),
      pole,
      -1.16,
      h / 2,
      -6.45,
    );
  strand(
    w,
    pole,
    [
      [-1.16, 3.66, -6.45],
      [-1.16, 4.06, -6.45],
      [-1, 4.21, -6.45],
      [-0.37, 4.21, -6.45],
    ],
    0.056,
  );
  let bulb = flat(0xffdda5);
  b(pole, -0.19, 4.17, -6.45, 0.73, 0.139, 0.46);
  b(bulb, -0.19, 4.09, -6.45, 0.66, 0.047, 0.39);
  let key = new T.SpotLight(0xffb764, 89, 8, 0.87, 0.73, 1.84);
  key.position.set(-0.18, 4.08, -6.45);
  key.target.position.set(0.25, 0, -6.25);
  w.add(key, key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.012;
  let flare = glow(w, -0.17, 4.08, -6.16, 0xffbb65, 4),
    bounce = light(w, -0.27, 3.85, -6.45, 0xfbb364, 8, 6);
  let mist = mesh(
    w,
    new T.CylinderGeometry(0.14, 2.31, 4.05, 48, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { p: { value: 1 } },
      vertexShader:
        "varying vec2 v; varying float fade; void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);fade=abs(dot(normalMatrix*normal,normalize(p.xyz)));gl_Position=projectionMatrix*p;}",
      fragmentShader:
        "varying vec2 v; varying float fade;uniform float p;void main(){gl_FragColor=vec4(1.,.71,.41,.20*p*fade*pow(v.y,1.32));}",
    }),
    -0.18,
    2.04,
    -6.45,
  );
  let e = await entity(w, base);
  e.root.position.set(0.257, 0.01, -6.14);
  e.root.scale.y = 1.16;
  e.root.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  e.root.getObjectByName("Presence").material = mat(0x080a0d, 0.9);
  e.neck.rotation.x = -0.43;
  for (let { a } of e.limbs) a.rotation.z = a.position.x > 0 ? 0.076 : -0.066;
  glow(w, -4.63, 5, -4.48, 0xffae64, 5, 0.6);
  light(w, -4.46, 4.6, -4.48, 0xffa355, 3, 3);
  let drops = rain(w, r)
  const twin=await noah(w,base),show=finale==="Court"?null:lighter(twin)
  const court=finale==="Court",early=finale==='Signal',reply=finale==='Reply'
  const ma=early?await mom(w,base):null
  if(early||reply){
   twin.root.position.set(0,3.226,2.023)
   twin.root.rotation.y=Math.PI
   b(t.plaster(1,1,0x615748),0,4.72,3.95,5,3.18,.22)
   b(iron,0,4.68,3.781,2.1,2.67,.152)
   for(let i=0;i<5;i++)b(flat(i===1?0xad6639:i===4?0x956141:0x182f3e),-.8+i*.4,4.677,3.68,.374,2.59,.029)
   light(w,-.61,5.18,2.2,0xffb771,.973,2.35)
   light(w,.195,4.79,1.201,0x76b2dc,.319,1.82)
   if(ma){
    ma.root.position.set(-4.586,3.566,-4.469)
    ma.root.rotation.y=1.01
    light(w,-4.61,5.36,-4.63,0xffb566,.51,1.33)
    light(w,-4.071,5.211,-4.14,0xffcc95,.396,1.46)
   }
  }
  if(court){
    twin.root.position.set(.389,.01,-6.14)
    twin.root.rotation.y=-.51
    twin.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();o.material.color.multiplyScalar(.052)}})
  }else if(!early&&!reply){
    twin.root.position.set(-.084,.01,-6.14)
    twin.root.traverse(o=>{if(o.isMesh)o.castShadow=true})
    light(w,-.26,2,-5.46,0xffd195,.481,2)
    light(w,.53,1.65,-5.67,0x9bdcff,.152,1.3)
  }
  // Wire enclosure in front of the pool of light
  const cabinet=mat(0x324042,.69),edge=mat(0x586063,.44)
  b(cabinet,.77,1.302,-5.26,1,2.604,.61)
  b(edge,.77,2.62,-5.26,1.08,.058,.71)
  for(let i=0;i<8;i++)b(edge,.772,2.47-.032*i,-4.948,.81,.011,.02)
  for(let i=0;i<2;i++){
    b(iron,.49+.544*i,1.3,-4.938,.46,1.19,.032)
    b(cabinet,.49+.544*i,1.3,-4.907,.438,1.16,.042)
  }
  for(let i=0;i<4;i++)t.bag(w,-.46+i*.341,.21,-4.36+.12*sin(i*14),1.32+.54*sin(i),i*1.149)
  return (f, cam) => {
    let z = f - (early?440:reply?905:court?590:2220),
      s = (a, b) => S(z, a, b),
      lean = s(87, 151),
      notice = s(105, 181),
      push = s(146, 235),
      shock = s(276, 282) - s(282, 312);
    let power =
      1 -
      0.79 * (s(226, 228) - s(229, 232)) -
      0.94 * (s(237, 239) - s(241, 245)) -
      (s(250, 253) - s(265, 268));
    mist.material.uniforms.p.value = power;
    key.intensity = (finale?32:69) * power;
    bounce.intensity = 8 * power;
    bulb.color.set(0xffeac7).multiplyScalar(power);
    flare.material.opacity = 0.81 * power;
    drops.position.y = -((f * 0.105) % 3);
    e.root.visible=false
    if(early||reply){
      let t=z
      twin.idle()
      twin.turn("Spine",.034+.01*sin(.092*t),-.123,.02)
      twin.turn("Neck",.027,early?.324:.048,-.059)
      if(early){
        let tip=s(17,28)-s(28,40)
        twin.turn("Head",-.038+.072*tip,.13,-.038)
        twin.face(.028,.012,s(20,22)-s(22,25),.13,-.028,.056)
        show(t)
        ma.wave(t-74,speech[Math.min(725,580+t)][0])
        twin.root.visible=t<86
        if(t<86)cam(.242,4.873,.696,.142,4.746-.02*s(3,24),2,46-3*s(18,75),-.018)
        else cam(-.12,4.877,1.42,-4.586,4.997,-4.534,13-1*s(85,141),.009)
      }else{
        let turn=s(119,159),snap=s(113,117),smirk=s(4,14)-s(94,117)
        twin.turn("Head",.231-.194*turn,-.104-.784*turn,.063-.146*turn)
        twin.turn("Neck",.093-.123*turn,.097-.444*turn,.038)
        twin.turn("Spine2",.014,-.389*s(134,180),.016)
        let talk=t<66?speech[t+580][1][0]*.361:0
        twin.face(.085+.395*snap,talk+.047*snap,s(53,55)-s(55,59)+s(126,128)-s(128,132),-.02-.24*snap,.11-.14*snap,.035+.48*turn,smirk,s(61,69)-s(110,116))
        show(0,true)
        cam(-.229+.997*turn,4.77,1.26+.21*turn,.148+.087*turn,4.812,2,40-4*s(35,119)+5*turn,.007+.043*turn)
      }
      return
    }
    if(!court){
      const move=s(0,59),look=s(14,61)
      twin.idle(); twin.turn("RightForeArm",.068,.076,-.124);twin.turn("LeftForeArm",-.04,0,.124)
      twin.turn("Spine",.07,.05,-.012)
      twin.turn("Spine2",-.03,-.085,.031)
      twin.turn("Head",.194-.51*look,-.14+.21*look,.016-.079*look)
      twin.turn("Neck",.117-.219*look,.01,.03)
      twin.face(.09,.008+.035*s(145,158),0,.091-.064*s(16,20),.08-.202*s(16,20),.02,0,s(146,156));show(z-55)
      cam(-.175+.237*move,4.575,1.57,-.104-.069*move,1.36+.161*move,-6.105,19-10.1*move-2.34*s(136,209),.015)
      if(z>=214)return c=>{c.fillStyle="#000";c.fillRect(0,0,540,960)}
      return
    }
    twin.root.visible=z<256
    twin.idle()
    twin.turn('Head',-.235,-.49,.128)
    twin.turn('Neck',-.131,-.109,.024)
    const lift=s(135,184)-s(239,289),wave=s(175,199)-s(199,224)
    twin.face(.034,0,0,-.18,-.218,0)
    twin.turn("RightArm",-.21-.266*lift,-.32,.485-.35*lift)
    twin.turn("RightForeArm",.107-1.68*lift,.052,.182-.58*lift)
    twin.turn("RightHand",-.43*lift,.16*lift,.33*wave)
    for(const finger of ['Index','Middle','Ring','Pinky'])for(let b=1;b<=3;b++)twin.turn('RightHand'+finger+b,.17-.19*lift)
    
    e.neck.rotation.z = -0.04 - 0.16 * s(164, 222);
    cam(
      -0.59 + 0.55 * lean + 0.052 * sin(f * 0.05),
      4.85 + 0.017 * sin(f * 0.09) - 0.22 * lean,
      2.43 - 0.97 * lean + 0.12 * shock,
      -6.19 + 6.401 * s(81, 148),
      4.32 - 2.87 * lean + 0.118 * push + 0.08 * shock,
      -6.32,
      55 - 12 * lean - 31 * push + 2 * shock,
      -0.014 + 0.01 * sin(f * 0.05) + 0.035 * shock,
    );
  };
}
export async function stage(opts, make) {
  const { canvas, base, scene } = opts,
    W = canvas.width,
    H = canvas.height,
    c = canvas.getContext("2d");
  const r = new T.WebGLRenderer({
    antialias: true, alpha:true,
    preserveDrawingBuffer: true,
  });
  r.setSize(W, H);
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.27;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFSoftShadowMap;
  let world = new T.Scene(),
    eye = new T.PerspectiveCamera(50, W / H, 0.008, 64);
  function cam(x, y, z, a, b, d, v, k = 0) {
    eye.position.set(x, y, z);
    eye.lookAt(a, b, d);
    eye.rotateZ(k);
    eye.fov = v;
    eye.updateProjectionMatrix();
  }
  const pose = await make(world, base, +scene.id.slice(1), r, eye);
  let grad = c.createRadialGradient(
    W * 0.5,
    H * 0.47,
    W * 0.28,
    W * 0.5,
    H * 0.48,
    H * 0.645,
  );
  grad.addColorStop(0, "#06121000");
  grad.addColorStop(0.75, "#00091442");
  grad.addColorStop(1, "#00020aeb");
  let grain = document.createElement("canvas");
  grain.width = grain.height = 512;
  let gc = grain.getContext("2d"),
    im = gc.createImageData(512, 512),
    rng = random(72);
  for (let j = 0; j < im.data.length; j += 4) {
    let v = rng() * 256;
    im.data.set([v, v, v, 255], j);
  }
  gc.putImageData(im, 0, 0);
  function draw(f) {
    let post = pose(f, cam);
    if(world.focus){
 const {back,actors,soft}=world.focus
 actors.visible=false;back.visible=true
 r.render(world,eye)
 c.fillStyle='#08121b';c.fillRect(0,0,W,H);c.save();c.filter='blur('+soft*W/540+'px)';c.drawImage(r.domElement,-4,-4,W+8,H+8);c.restore()
 actors.visible=true;back.visible=false;r.render(world,eye);c.drawImage(r.domElement,0,0);back.visible=true
 }else{r.render(world,eye);c.drawImage(r.domElement,0,0)}
 if(opts.look?.probe)window.subject={world,eye};
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalCompositeOperation = "soft-light";
    c.globalAlpha = scene.id==="Study"?.069:.15;
    c.drawImage(grain, (-f * 73) % 128, (-f * 41) % 128, W + 128, H + 128);
    c.restore();
    if (typeof post === "function") {
      c.save();
      c.scale(W / 540, H / 960);
      post(c, r);
      c.restore();
    }
  }
  if (scene.id === "S13") draw(2628);
  if(scene.id==="Court"){draw(872);draw(802)}
  if(scene.id==="Study"){draw(414);draw(181);draw(115)};if(scene.id==="Signal")draw(564);draw(scene.start);
  return {
    draw,
    dispose() {
      r.dispose();
      r.forceContextLoss();
    },
  };
}
export function create(opts) {
  return stage(opts, balcony);
}
