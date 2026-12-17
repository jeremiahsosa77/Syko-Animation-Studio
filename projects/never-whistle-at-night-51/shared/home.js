import * as T from "three";
import { V, group, mesh, noah, mat, oval, strand } from "./cast.js";
import {
  box,
  stage,
  light,
  glow,
  flat,
  materials,
  facade,
  rain,
} from "./night.js";
import { room } from "./room.js";
import { phone } from "./story.js";
import { random } from "./detail.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const { sin, cos, PI } = Math;
async function smoke(w, base, id, r, eye) {
  let n = await noah(w, base);
  n.root.position.set(0.15, -0.092, 0.361);
  n.root.rotation.y = PI;
  n.idle();
  let t = await materials(base),
    rng = random(919);
  facade(w, t, rng);
  w.add(new T.HemisphereLight(0x8ccff4, 0x825438, 0.45));
  w.fog = new T.FogExp2(0x132b3e, 0.134);
  box(w, mat(0x0f1c21), 0, 1.07, -0.51, 3, 0.075, 0.12);
  let drops = rain(w, rng);
  let lighter = group(w),
    paper = mat(0xf6e4c4),
    cig = group(w),
    ember = flat(0xff6323);
  mesh(
    cig,
    new T.CylinderGeometry(0.005, 0.005, 0.103, 20),
    paper,
    0,
    0,
    0.051,
  ).rotation.x = 1.57;
  mesh(
    cig,
    new T.CylinderGeometry(0.0052, 0.0051, 0.032, 20),
    mat(0xb37c39),
    0,
    0,
    0.096,
  ).rotation.x = 1.57;
  mesh(
    cig,
    new T.CylinderGeometry(0.0053, 0.0053, 0.007, 20),
    ember,
  ).rotation.x = PI / 2;
  let chrome = mat(0x93918a, 0.26);
  mesh(
    lighter,
    new RoundedBoxGeometry(0.028, 0.071, 0.017, 4, 0.005),
    mat(0x951d19),
  );
  box(lighter, chrome, 0, 0.034, 0, 0.026, 0.017, 0.016);
  mesh(
    lighter,
    new T.CylinderGeometry(0.006, 0.006, 0.014, 16),
    mat(0x232527),
    0.007,
    0.043,
    0,
  ).rotation.x = PI / 2;
  let flame = group(lighter, -0.006, 0.044, 0);
  let body = oval(flame, flat(0xff9929), 0, 0.015, 0, 0.005, 0.017, 0.006);
  oval(flame, flat(0xfff6c5), 0, 0.009, 0.002, 0.004, 0.01, 0.005);
  let fire = light(flame, 0, 0.027, 0.017, 0xff8f32, 0.01, 0.45),
    halo = glow(flame, 0, 0.014, 0.01, 0xee6a24, 0.12);
  light(w, -0.39, 1.64, 0.11, 0xe2945a, 0.139, 2);
  r.localClippingEnabled = true;
  n.root.traverse((o) => {
    if (o.isMesh) o.material.clippingPlanes = [new T.Plane(V(0, 0, -1), 0.17)];
  });
  return (f, cam) => {
    let s = (a, b) => T.MathUtils.smoothstep(f, a, b),
      go = s(750, 774) - s(807, 833),
      strike = s(776, 779) - s(801, 804),
      sip = s(786, 804),
      breath = 0.003 * sin(f * 0.14);
    lighter.position.set(
      0.021 + 0.112 * (1 - go),
      1.375 + breath - 0.196 * (1 - go),
      -0.118 + 0.07 * (1 - go),
    );
    lighter.rotation.z = -0.134;
    cig.position.set(
      0.019 - 0.156 * s(808, 839),
      1.449 + breath - 0.092 * (1 - s(749, 780)),
      -0.113 + 0.045 * (1 - s(776, 796)),
    );
    cig.rotation.set(-0.34, -0.82, 0.01);
    flame.visible = strike > 0;
    body.rotation.z = 0.1 * sin(f * 0.87);
    flame.scale.y = 0.89 + 0.113 * sin(2 * f);
    halo.material.opacity = 0.7 + 0.15 * sin(f);
    fire.intensity = 0.022 * strike;
    ember.color.set(f > 785 ? 0xff6417 : 0x665241);
    drops.position.y = -((f * 0.12) % 3);
    n.idle();
    for (let [side, prop, x, y, z] of [
      ["Right", lighter, 0.081, -0.077, 0.082],
    ]) {
      let wrist = prop.position.clone().add(V(x, y, z));
      n.reach(
        side,
        wrist,
        new T.Quaternion().setFromUnitVectors(
          V(side === "Right" ? -0.08 : 0.08, -0.083, 0.15).normalize(),
          V(-x, -y, -z).normalize(),
        ),
      );
      for (let key of ["Index", "Middle", "Ring", "Pinky"])
        for (let j = 1; j <= 3; j++)
          n.turn(side + "Hand" + key + j, side === "Right" ? 0.62 : 0.18, 0, 0);
    }
    cam(-0.025, 1.49, 0.194, 0, 1.432 + breath, -0.112, 36 - 5 * go, -0.072);
  };
}
async function home(w, base, id, r, eye) {
  let apt = room(w),
    t = await materials(base);
  let device = id === 4 ? phone(w, false) : null;
  let n = id === 4 || id === 8 ? await noah(w, base) : null;
  let b = (...a) => box(w, ...a);
  let tv = group(w, 2.41, 1.66, 3.184);
  box(tv, mat(0x090e11), 0, 0, 0, 1.67, 0.951, 0.076);
  let el = document.createElement("canvas");
  el.width = 480;
  el.height = 270;
  let ctx = el.getContext("2d"),
    map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  let screen = mesh(
    tv,
    new T.PlaneGeometry(1.613, 0.893),
    new T.MeshBasicMaterial({ map }),
    0,
    0,
    0.04,
  );
  let spill = light(w, 2.66, 1.59, 3.51, 0x94ceff, 0, 3.8);
  let cool = mat(0x777674);
  let back = b(
    t.plaster(2.45, 1.5, 0x7a7264),
    2.47,
    1.33,
    6.51,
    5.28,
    2.83,
    0.11,
  );
  for (let j = 0; j < 3; j++) {
    b(mat(0x5c3828), 3.25 + j * 0.65, 1.68, 6.42, 0.55, 0.72, 0.064);
    b(
      mat([0x447388, 0xb26d42, 0x4b6066][j]),
      3.25 + j * 0.65,
      1.68,
      6.371,
      0.49,
      0.66,
      0.012,
    );
  }
  let mug = mesh(
    w,
    new T.CylinderGeometry(0.041, 0.034, 0.082, 28),
    mat(0x443933),
    3.74,
    0.903,
    3.798,
  );
  mesh(w, new T.TorusGeometry(0.028, 0.006, 6, 22), cool, 3.777, 0.91, 3.79);
  let glowLamp = glow(w, 3.421, 1.323, 4.14, 0xeb983b, 0.85, 0.17);
  let dropped = group(w);
  mesh(
    dropped,
    new RoundedBoxGeometry(0.076, 0.151, 0.011, 5, 0.005),
    mat(0x28353a),
  );
  if (id === 11) {
    const map = await new T.TextureLoader().loadAsync(
      base + "assets/falling.jpg",
    );
    map.colorSpace = T.SRGBColorSpace;
    mesh(
      dropped,
      new T.PlaneGeometry(0.071, 0.146),
      new T.MeshBasicMaterial({ map }),
      0,
      0,
      0.006,
    );
  }
  if (n) {
    n.root.rotation.y = PI;
    n.idle();
  }
  return (f, cam) => {
    let s = (a, b) => T.MathUtils.smoothstep(f, a, b),
      breathe = sin(f * 0.094);
    dropped.visible = id === 11 && f < 2046;
    apt.rain.position.y = -0.00048 * (f % 360);
    let on = f >= 1477;
    ctx.fillStyle = on ? "#366680" : "#070d12";
    ctx.fillRect(0, 0, 480, 270);
    if (on) {
      for (let j = 0; j < 36; j++) {
        let x = j * 17 - ((f * 2) % 68);
        ctx.fillStyle = ["#9bb4bd", "#637782", "#405e7a"][j % 3];
        ctx.fillRect(x, 115 + 57 * sin(j * 0.826), 16, 157);
      }
      ctx.fillStyle = "#cb5d2a";
      ctx.fillRect(0, 214, 480, 45);
      ctx.fillStyle = "#eef7fa";
      ctx.font = "bold 23px Arial";
      ctx.fillText("OVERNIGHT   /   MORE RAIN", 25, 244);
      ctx.font = "bold 26px Arial";
      ctx.fillText("1:13 AM", 24, 45);
    }
    map.needsUpdate = true;
    spill.intensity = on ? 0.66 + 0.17 * sin(0.41 * f) : 0;
    if (id === 4) {
      device(f);
      let turn = s(563, 716);
      n.root.visible = f >= 630;
      n.root.position.set(4.061, 0, 4.41);
      n.root.rotation.y = -2.914 + 0.742 * s(654, 736);
      n.turn("Head", 0.14 - 0.15 * s(681, 730), 0.205 * s(688, 749));
      n.turn("Spine", 0.065 + 0.018 * breathe);
      if (f < 630) {
        let push = s(420, 532);
        cam(
          3.88 - 0.075 * push,
          1.543 - 0.386 * push,
          4.32 - 0.169 * push,
          3.66,
          0.864,
          4,
          48 - 4 * push,
          0.035 - 0.173 * push,
        );
      } else
        cam(
          5.018 - 0.196 * s(630, 749),
          1.58 + 0.112 * s(630, 749) + 0.009 * breathe,
          5.04,
          3.809,
          1.427,
          4.301,
          52,
          -0.04,
        );
    } else if (id === 8) {
      let sit = s(1410, 1461);
      n.idle();
      n.root.position.set(4, -0.444 * sit, 4.716 + 0.39 * sit);
      n.turn("Spine", 0.035 + 0.29 * sin(PI * sit) + 0.012 * breathe);
      n.turn("Neck", 0.01 + 0.16 * s(1528, 1558), 0.49 * s(1450, 1488));
      n.turn("Head", 0.065, 0.115 * s(1477, 1527));
      for (let k of ["Left", "Right"]) {
        n.turn(k + "UpLeg", -1.45 * sit);
        n.turn(k + "Leg", 1.42 * sit);
      }
      cam(
        4.89 - 0.37 * sit,
        1.81 - 0.51 * sit,
        5.97,
        3.23,
        1.38,
        4.08,
        58,
        -0.014 + 0.04 * sin(sit * PI),
      );
    } else {
      let fall = s(2025, 2040),
        turn = s(2040, 2069),
        look = s(2098, 2146);
      dropped.position.set(
        3.946 + 0.16 * fall,
        1.09 - 1.052 * fall ** 2,
        4.73 - 0.33 * fall,
      );
      dropped.rotation.set(-0.23 - 1.34 * fall, 0, -0.074 + fall * 5.9);
      if (f < 2044)
        cam(4, 1.243, 5.01, 4.033, 0.98 - 0.86 * fall, 4.62, 63, 0.21 * fall);
      else if (f < 2104)
        cam(
          3.984,
          1.122 + 0.19 * turn,
          4.411,
          4.08 + sin(PI * turn) * 1.33,
          1.09,
          3.81 + 2.51 * turn,
          78,
          -0.14 * sin(turn * PI),
        );
      else
        cam(
          4.226 + 0.19 * look,
          1.51 + 0.011 * breathe,
          4.71 - 3.27 * look,
          4.42,
          1.31,
          0.066,
          52,
          0.011 * breathe,
        );
    }
  };
}
export const create = (o) => stage(o, o.scene.id === "S05" ? smoke : home);
