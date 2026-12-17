import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mat, mesh, group, V } from "./cast.js";
import { room } from "./room.js";
import { court, landing } from "./exterior.js";
import { create as phoneView } from "./direct.js";
import { random } from "./detail.js";
const { sin, cos, PI } = Math,
  S = T.MathUtils.smoothstep;
function phone(w, floor) {
  const holder = group(w),
    c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d"),
    map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  mesh(
    holder,
    new RoundedBoxGeometry(0.078, 0.154, 0.012, 5, 0.006),
    mat(0x1e262b, 0.2),
  );
  mesh(
    holder,
    new T.PlaneGeometry(0.072, 0.147),
    new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }),
    0,
    0,
    0.0063,
  );
  holder.rotation.set(-PI / 2, 0, floor ? -0.26 : 0.17);
  const spill = new T.PointLight(0x8fc4ef, 0.005, 0.33);
  holder.add(spill);
  spill.position.z = 0.039;
  return (f) => {
    const voicemail = f >= 1985,
      ring = f >= 1920 && f < 1982;
    const vibrate = ring ? 0.0011 * sin(f * 2.62) : 0;
    if (floor) holder.position.set(4.13 + vibrate, 0.0069, 4.27);
    else holder.position.set(3.66, 0.868, 4.003);
    ctx.clearRect(0, 0, 512, 1024);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 1024, 36);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 360, 1024);
    g.addColorStop(0, voicemail ? "#182d3a" : "#264459");
    g.addColorStop(1, "#040c17");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 1024);
    function label(msg, x, y, size, col = "#f1f5fa") {
      ctx.font = "bold " + size + "px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = col;
      ctx.fillText(msg, x, y);
    }
    function button(x, y, bg, txt) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, 49, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(txt == "Decline" || txt == "End" ? 0.0 : -0.92);
      ctx.strokeStyle = "white";
      ctx.lineCap = "round";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-23, 5);
      ctx.quadraticCurveTo(0, -17, 23, 5);
      ctx.stroke();
      ctx.restore();
      label(txt, x, y + 91, 26);
    }
    label(voicemail ? "1:14" : "1:13", 62, 51, 22);
    label("LTE", 448, 51, 20);
    label(
      voicemail ? "LIVE VOICEMAIL" : floor ? "INCOMING CALL" : "SPEAKER",
      256,
      155,
      30,
      "#b0d2e5",
    );
    label("Mom", 256, 282, 84);
    if (voicemail) {
      label("1 missed call", 256, 352, 32);
      for (let j = 0; j < 39; j++) {
        const h =
          7 +
          (f > 1998 && f < 2123
            ? Math.abs(66 * sin(j * 3.2 + f * 0.24) * sin(j * 0.44 + f * 0.19))
            : 0);
        ctx.fillStyle = "#88d7e3";
        ctx.fillRect(48 + j * 10.8, 548 - h, 6, h * 2);
      }
      label("Recording", 256, 673, 31);
      button(256, 829, "#189666", "Answer");
    } else if (floor) {
      button(119, 829, "#cf4146", "Decline");
      button(393, 829, "#289868", "Answer");
    } else {
      label("00:" + String(37 + Math.floor((f - 165) / 30)), 256, 353, 44);
      label("Speaker on", 256, 570, 38, "#c2dddf");
      button(256, 833, "#d8394a", "End");
    }
    ctx.restore();
    map.needsUpdate = true;
  };
}
function inside(w, shot) {
  const apt = room(w),
    device = phone(w, shot === 10);
  const trail = mesh(
    w,
    new T.CircleGeometry(1, 42),
    new T.MeshBasicMaterial({
      color: 0x020406,
      transparent: true,
      opacity: 0.93,
    }),
    4.42,
    0.032,
    0.19,
  );
  trail.rotation.x = -PI / 2;
  if (shot === 6) apt.light(4.37, 1.24, 0.43, 0x92a7b8, 0.068, 1.2);
  if (shot === 10) apt.light(4.15, 0.54, 4.2, 0x8facca, 0.093, 2);
  return (f, cam) => {
    const s = (a, b) => S(f, a, b);
    apt.rain.position.y = -0.00053 * (f % 360);
    trail.visible = f >= 1190 && f < 1290;
    trail.scale.set(
      0.22 + 0.12 * s(1200, 1290),
      0.13 + 1.47 * s(1192, 1284),
      1,
    );
    trail.position.z = 0.1 + 1.43 * s(1192, 1284);
    apt.hall.intensity = 0.14 * (1 - s(1201, 1254));
    apt.leak.color.set(0xffcd8a).multiplyScalar(1 - 0.96 * s(1205, 1246));
    apt.bolt.rotation.z = 1.54 - 0.13 * (s(1150, 1163) - s(1163, 1174));
    if (shot === 2) {
      device(f);
      let q = s(167, 375);
      cam(
        3.84 - 0.16 * q,
        1.53 - 0.428 * q,
        4.31 - 0.14 * q,
        3.654,
        0.88,
        4,
        46,
        0.09 - 0.15 * q,
      );
    } else if (shot === 10) {
      device(f);
      let q = s(1920, 1982),
        z = s(1985, 2173);
      if (f < 1985)
        cam(
          4.148 - 0.012 * q,
          0.22 + 0.024 * q,
          4.48 - 0.053 * q,
          4.13,
          0.01,
          4.27,
          48,
          0.08,
        );
      else
        cam(
          4.119 + 0.013 * z,
          0.215 + 0.07 * z,
          4.374 + 0.054 * z,
          4.13,
          0.016,
          4.27 - 0.012 * z,
          48,
          -0.036,
        );
    } else if (f < 1080)
      cam(4.24, 1.47, 3.11 - 1.49 * s(996, 1080), 4.48, 1.3, 0.14, 57, -0.03);
    else if (f < 1187)
      cam(4.23, 1.26, 0.66 - 0.18 * s(1134, 1173), 4.13, 1.13, 0.13, 39, 0.04);
    else
      cam(
        4.49,
        0.19 + 0.31 * s(1187, 1289),
        1.72 + 1.66 * s(1187, 1289),
        4.47,
        0.08,
        0.42,
        64,
        0.04,
      );
  };
}
export async function create(opts) {
  const { canvas, base, scene } = opts,
    shot = Number(scene.id.slice(1));
  const W = canvas.width,
    H = canvas.height,
    c = canvas.getContext("2d", { willReadFrequently: true });
  if (shot === 7 || shot === 8 || shot === 9) {
    const v = await phoneView({
      ...opts,
      scene: {
        ...scene,
        id: shot === 9 ? "Glass" : "Watch",
        start: shot === 9 ? 300 : 0,
        hook: "B",
      },
    });
    return {
      dispose: () => v.dispose(),
      draw(f) {
        const m =
          shot === 7
            ? ((f - 1290) * 109) / 180
            : shot === 8
              ? 109 + ((f - 1470) * 191) / 210
              : f < 1800
                ? f - 1380
                : f < 1864
                  ? 420 + (f - 1800) * 0.5
                  : 452 + (f - 1864) * 0.95;
        v.draw(Math.round(m), f);
      },
    };
  }
  const r = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  r.setSize(W, H);
  r.toneMapping = T.ACESFilmicToneMapping;
  const eye = new T.PerspectiveCamera(48, W / H, 0.01, 60);
  const shotCam = (x, y, z, X, Y, Z, F, roll = 0) => {
    eye.position.set(x, y, z);
    eye.lookAt(X, Y, Z);
    eye.rotateZ(roll);
    eye.fov = F;
    eye.updateProjectionMatrix();
  };
  const bank = {};
  for (const key of shot === 5 || shot === 6
    ? ["stairs", "home"]
    : shot === 2 || shot === 10
      ? ["home"]
      : ["court"]) {
    let w = new T.Scene();
    w.background = new T.Color(0x071420);
    bank[key] = [
      w,
      key === "stairs"
        ? landing(w)
        : key === "home"
          ? inside(w, shot)
          : await court(w, base),
    ];
  }
  const grain = document.createElement("canvas");
  grain.width = 360;
  grain.height = 640;
  const g = grain.getContext("2d"),
    buf = g.createImageData(360, 640),
    rng = random(128);
  for (let i = 0; i < buf.data.length; i += 4) {
    let m = rng() * 255;
    buf.data.set([m, m, m, 255], i);
  }
  g.putImageData(buf, 0, 0);
  function draw(f) {
    const peephole = f >= 1080 && f < 1134;
    const [world, act] =
      bank[
        peephole || (f >= 840 && f < 994)
          ? "stairs"
          : f < 165 || (f >= 390 && f < 840)
            ? "court"
            : "home"
      ];
    act(f, shotCam);
    r.toneMappingExposure = world.fog ? 1.39 : 1.24;
    r.render(world, eye);
    c.drawImage(r.domElement, 0, 0);
    const grad = c.createRadialGradient(
      W * 0.5,
      H * 0.49,
      peephole ? W * 0.3 : W * 0.36,
      W * 0.5,
      H * 0.49,
      peephole ? W * 0.48 : H * 0.65,
    );
    grad.addColorStop(0, "#01030500");
    grad.addColorStop(0.88, peephole ? "#01030698" : "#01040872");
    grad.addColorStop(1, peephole ? "#000" : "#010409dd");
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = 0.15;
    c.globalCompositeOperation = "soft-light";
    c.drawImage(grain, -((f * 47) % 120), -((f * 67) % 130), W + 120, H + 130);
    c.restore();
    if (f >= 2181) {
      c.fillStyle = "black";
      c.fillRect(0, 0, W, H);
    }
  }
  if(shot===3)draw(440);
  if(shot===1)draw(104);
  draw(scene.start);
  return {
    draw,
    dispose() {
      r.dispose();
      r.forceContextLoss();
    },
  };
}

