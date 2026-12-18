import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { V, mat, mesh, group, noah, entity, strand } from "./cast.js";
import { room } from "./room.js";
import { hold } from "./hold.js";
import { random } from "./detail.js";
import { intruder } from "./intruder.js";
const { sin, cos, PI } = Math;
const ease = T.MathUtils.smoothstep;
function paper(w, h) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el.getContext("2d", { willReadFrequently: true });
}
export function handset(world, last = false) {
  const phone = group(world);
  mesh(
    phone,
    new RoundedBoxGeometry(0.075, 0.151, 0.011, 6, 0.005),
    mat(0x182027, 0.28),
  );
  const c = paper(720, 1480),
    t = new T.CanvasTexture(c.canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  mesh(
    phone,
    new T.PlaneGeometry(0.071, 0.147),
    new T.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true }),
    0,
    0,
    0.0057,
  );
  function draw(a, b, p, tap = 0, controls = 0) {
    c.clearRect(0, 0, 720, 1480);
    c.save();
    function box(x, y, w, h, r, col) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fillStyle = col;
      c.fill();
    }
    box(0, 0, 720, 1480, 62, "#0b1016");
    c.clip();
    function label(msg, x, y, font, col = "#f3f6fc") {
      c.font = font + "px Arial";
      c.fillStyle = col;
      c.fillText(msg, x, y);
    }
    label("01:13", 62, 63, "bold 29");
    box(269, 20, 182, 47, 24, "#010203");
    for (let j = 0; j < 4; j++)
      box(532 + j * 11, 56 - j * 6, 7, 6 + j * 6, 2, "#c7d0d6");
    box(601, 40, 51, 23, 6, "#798593");
    box(604, 43, 37, 17, 4, "#d4dce0");
    c.strokeStyle = "#a8c4d1";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(67, 117);
    c.lineTo(47, 138);
    c.lineTo(67, 159);
    c.stroke();
    label("Unknown sender", 196, 151, "bold 40", "#d9e5ec");
    box(41, 188, 638, 2, 1, "#28343b");
    const y = 218 - 803 * p;
    function photo(src, Y) {
      c.save();
      box(32, Y, 656, 820, 31, "#18222e");
      c.clip();
      c.drawImage(src, 32, Y, 656, 820);
      c.restore();
    }
    c.save();
    c.beginPath();
    c.rect(0, 191, 720, 1048);
    c.clip();
    if (a) photo(a, y);
    box(32, y + 814, 621, 115, 46, "#24303a");
    label(last ? "Just now" : "Don't turn around.", 63, y + 893, "bold 64");
    if (b && p > 0) photo(b, y + 968);
    c.restore();
    if (controls) {
      c.save();
      c.translate(168, 1317);
      c.scale(controls, controls);
      c.fillStyle = tap > 0.85 ? "#ffe9a3" : "#344859";
      c.beginPath();
      c.arc(0, 0, 62, 0, 7);
      c.fill();
      const ink = tap > 0.85 ? "#202832" : "#f4f9ff";
      box(-37, -23, 74, 49, 9, ink);
      box(-18, -32, 36, 18, 5, ink);
      c.fillStyle = "#19232d";
      c.beginPath();
      c.arc(0, 1, 17, 0, 7);
      c.fill();
      label("Camera", 94, 17, "bold 52");
      c.restore();
    } else {
      box(37, 1284, 646, 105, 54, "#19232d");
      label("Message", 98, 1351, "38", "#8896a2");
    }
    box(225, 1443, 270, 9, 5, "#b7c2cc");
    c.restore();
    t.needsUpdate = true;
  }
  return { phone, draw, c, t };
}
export async function create({ canvas, base, scene }) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const W = canvas.width,
    H = canvas.height;
  const renderer = new T.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    alpha: true,
  });
  renderer.setSize(W, H);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(38, W / H, 0.01, 25);
  const set = group(world),
    apt = room(set),
    n = await noah(world, base),
    h = handset(world);
  const phone = h.phone,
    final = scene.start >= 210,
    hook = scene.hook || "B";
  const front = apt.light(4, 1, 4.92, 0x94def6, 0.08, 1.3);
  const shutter = apt.light(4.45, 1.83, 5.99, 0xc8e4ef, 0, 6);
  const e = await intruder(world, base,scene.design||2);
  e.show(false);
  if(scene.id==="Mirror")set.position.y=-.444;
  const noise = paper(360, 640),
    rng = random(271);
  const film = noise.createImageData(360, 640);
  for (let i = 0; i < film.data.length; i += 4) {
    const a = rng() * 255;
    film.data.set([a, a, a, 255], i);
  }
  noise.putImageData(film, 0, 0);
  function texture(c, w, h, f, strength = 0.065) {
    c.save();
    c.globalAlpha = strength;
    c.globalCompositeOperation = "soft-light";
    c.drawImage(
      noise.canvas,
      -((f * 47) % 121),
      -((f * 53) % 182),
      w + 121,
      h + 182,
    );
    c.restore();
    const v = c.createRadialGradient(
      w * 0.5,
      h * 0.44,
      h * 0.22,
      w * 0.51,
      h * 0.46,
      h * 0.65,
    );
    v.addColorStop(0, "rgba(0,4,7,0)");
    v.addColorStop(1, "rgba(0,4,9,.53)");
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
  }
  function pose(f, look = 0, tap = 0) {
    const L = (a, b) => ease(f, a, b),
      lift = L(143, 166);
    const buzz =
      f < 14
        ? sin((PI * f) / 14) * sin(f * 2.24)
        : f >= 160 && f < 173
          ? sin((f - 160) * 2.2) * sin((PI * (f - 160)) / 13)
          : 0;
    const drift = 0.0012 * sin(f * 0.086) + 0.0006 * cos(f * 0.25);
    n.idle();
    n.root.position.set(4, -0.444, 5.1);
    n.root.rotation.y = PI;
    n.turn("Spine", 0.033 + 0.012 * sin(f * 0.063));
    n.turn("Neck", 0.194 - 0.19 * look - 0.14 * lift, -0.23 * look, -0.061);
    n.turn("Head", 0.035, -0.065 * look, 0.026);
    if(scene.id!=="Mirror")for (const s of ["Left", "Right"]) {
      n.turn(s + "UpLeg", -1.45);
      n.turn(s + "Leg", 1.42);
    }
    n.face(0.08, 0.012, 0, 0, 0.16, 0.22);
    phone.position.set(
      3.927 + drift + 0.0019 * buzz,
      1.054 - 0.137 * look + 0.036 * lift + drift,
      4.74 + 0.03 * look,
    );
    phone.rotation.set(
      -0.346 - 0.13 * look + 0.141 * lift,
      -0.07 + 0.01 * sin(f * 0.076),
      -0.069 + 0.011 * buzz + drift * 7,
    );
    hold(n, phone, tap);
    front.position.copy(phone.position).add(V(0, -set.position.y, 0.056));
    front.intensity = 0.015 + 0.003 * lift;
  }
  function camera(x, y, z, X, Y, Z, field, roll = 0, near = 0.012) {
    cam.position.set(x, y, z);
    cam.fov = field;
    cam.near = near;
    cam.aspect = renderer.domElement.width / renderer.domElement.height;
    cam.updateProjectionMatrix();
    cam.lookAt(X, Y, Z);
    cam.rotateZ(roll);
  }
  function pass(c = ctx, blur = 0) {
    renderer.render(world, cam);
    c.save();
    if (blur > 0.08) c.filter = "blur(" + blur + "px)";
    c.drawImage(renderer.domElement, 0, 0);
    c.restore();
  }
  function rear(close, slide = 0) {
    if (close) camera(3.814, 1.314, 5.464, 4.014, 1.167, 5.099, 46, -0.091);
    else camera(3.772 + slide, 1.763, 6.398, 3.91, 1.144, 4.97, 52, 0.043);
  }
  let a, b;
  if (scene.start < 300) {
    renderer.setSize(656, 820);
    for (const close of [false, true]) {
      pose(close ? 132 : 0, close ? 0.97 : 0);
      const shot = paper(656, 820);
      const glove = group(world);
      if (close) {
        h.draw(a, null, 0);
        const ash = mat(0x77695f, 0.71);
        for (let j = 0; j < 3; j++) {
          const x = [4.044, 4.058, 4.096][j];
          const y = [1.144, 1.11, 1.09][j];
          const depth = 5.128 - 0.006 * j;
          strand(
            glove,
            ash,
            [
              [4.275, 1.17, 5.21],
              [4.198, 1.139 - 0.014 * j, 5.158],
              [x + 0.072, y + 0.031, depth],
              [x + 0.026, y + [0.026, 0.021, 0.008][j], depth + 0.007],
              [x + 0.007, y + 0.006, depth + 0.005],
              [x, y - 0.011, depth],
            ],
            (t) => 0.004 + 0.009 * (1 - t) ** 0.55 + 0.002 * sin(t * 15) ** 6,
          );
          strand(
            glove,
            mat(0x362c28, 0.48),
            [
              [x + 0.006, y + 0.003, depth + 0.01],
              [x - 0.003, y - 0.009, depth + 0.004],
              [x - 0.004, y - 0.023, depth - 0.004],
            ],
            (t) => 0.00035 + 0.0041 * (1 - t),
          );
        }
      }
      renderer.toneMappingExposure = 1.52;
      shutter.intensity = close ? 1.52 : 1.85;
      rear(close);
      pass(shot);
      glove.visible = false;
      texture(shot, 656, 820, 42, 0.29);
      if (close) b = shot.canvas;
      else a = shot.canvas;
    }
    renderer.setSize(W, H);
  }
  // Keep the approved hook timing. Accelerate the empty hall, then linger on the fingertips.
  function draw(frame, story = 0) {
    const fall = ease(story, 1876, 1906);
    const selfie = frame >= 278;
    const tap = ease(frame, 208, 218) - ease(frame, 222, 229);
    const f = selfie
      ? frame + 60
      : frame <= 77
        ? frame
        : frame <= 108
          ? 77 + Math.round((52 * (frame - 77)) / 31)
          : frame + 21;
    if (e) e.show(selfie);

    const s = (a, b) => ease(f, a, b);
    const shake = 0.0022 * sin(0.131 * f) + 0.0013 * sin(0.284 * f);
    const shock = s(129, 131) - s(131, 141);
    const look = s(55, 95) - s(140, 165);
    shutter.intensity = 0;
    apt.leak.color.set(0xffc483).multiplyScalar(1 - 0.963 * s(102, 114));
    apt.hall.intensity = 0.085 * (1 - 0.9 * s(102, 114));
    apt.rain.position.y = -0.00057 * f;
    n.root.visible = phone.visible = set.visible = true;
    pose(f, look, tap);
    renderer.toneMappingExposure = 1.15;
    ctx.fillStyle = f >= 550 ? "#000000" : "#02050a";
    ctx.fillRect(0, 0, W, H);
    if (frame >= 230 && frame < 278) {
      phone.visible = n.root.visible = false;
      const rise = ease(frame, 227, 251),
        flip = ease(frame, 269, 278);
      camera(
        3.927 + shake,
        1.102 + 0.088 * rise,
        4.74,
        4.17 + 0.24 * rise,
        1.23,
        0.14,
        67 - 9 * rise + 7 * flip,
        -0.055 + 0.072 * rise + shake * 3,
      );
      pass(ctx, H * (0.007 * (1 - rise) + 0.018 * flip));
      e.ui(ctx, W, H, frame);
    } else if (selfie) {
      phone.visible = false;
      if (f < 550 || story >= 1870) {
        const boost = ease(frame, 302, 375);
        const settle = 1 - ease(frame, 278, 293);
        const lift = ease(frame, 278, 323);
        camera(
          3.92 + shake,
          1.202 - 0.023 * (1 - lift) + 0.004 * sin(f * 0.069),
          4.711,
          3.916,
          1.291 - 0.069 * (1 - lift),
          5.11,
          71,
          0.043 + 0.015 * sin(f * 0.071),
        );
        n.face(
          0.053 + 0.43 * s(449, 494),
          0.012 + 0.062 * s(455, 512),
          s(364, 366) - s(366, 370)+s(493,495)-s(495,499),
          -0.055 + 0.36 * s(437, 442)-.073*s(459,462),
          0.025 - 0.113 * s(440, 447),
          0.22,
        );
        e.pose(frame, scene.tilt, story)
        const recoil=ease(frame,436,439)-ease(frame,439,451),drop=ease(frame,443,460)
        cam.rotateZ(.063*recoil-.29*drop)
        cam.rotateX(.034*recoil-.28*drop)
        if (story > 1870) {
          const dt = Math.max(0, story - 1881) / 30;
          cam.position.y -= Math.min(1.12, 4.9 * dt * dt);
          cam.position.x += 0.19 * fall;
          cam.position.z -= 0.41 * fall;
          cam.rotateX(fall * 1.6);
          cam.rotateZ(fall * 3.71);
        }
        front.intensity = 0.018 + 0.012 * boost;
        renderer.toneMappingExposure = 0.38 + 1.029 * boost;
        pass(
          ctx,
          ((1 - boost) * 0.00086 +
            settle * 0.015 +
            ease(frame, 478, 490) * 0.006 +
            fall * 0.008) *
            H,
        );
        if (story < 1887) e.ui(ctx, W, H, frame);
        if (story >= 1905) {
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, W, H);
        }
      }
    } else if (hook === "B" && f < 21) {
      h.draw(null, null, 0);
      shutter.intensity = 0.61 + 2.14 * (s(15, 16) - s(16, 19));
      rear(false, 0.108 - 0.00675 * f);
      pass(ctx, (1 - s(0, 7)) * H * 0.0012);
      const veil = ctx.createLinearGradient(0, 0, W, 0);
      for (const [t, col] of [
        [0, "#020509"],
        [0.175 - 0.08 * s(0, 17), "#020509fa"],
        [0.28 - 0.08 * s(0, 16), "#040a0b22"],
        [0.82, "#00000000"],
        [1, "#000002ed"],
      ])
        veil.addColorStop(t, col);
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
      // Fleeting autofocus marks in the photographer's view.
      ctx.save();
      ctx.scale(W / 540, H / 960);
      ctx.translate(333 - 18 * s(0, 16), 495);
      ctx.strokeStyle = "rgba(219,228,215," + 0.59 * (1 - s(14, 17)) + ")";
      ctx.lineWidth = 2;
      for (const side of [-1, 1])
        for (const edge of [-1, 1]) {
          const k = 99 - 23 * s(0, 13);
          ctx.beginPath();
          ctx.moveTo(side * (k - 23), edge * k);
          ctx.lineTo(side * k, edge * k);
          ctx.lineTo(side * k, edge * (k - 23));
          ctx.stroke();
        }
      ctx.restore();
    } else {
      const flash = hook === "C" && f < 16;
      const start = hook === "C" ? 15 : hook === "B" ? 21 : 0;
      const arrive = s(start, start + 6);
      h.draw(a, null, 0, tap, ease(frame, 188, 203));
      const beat = sin(f * 0.087) * 0.002;
      const peek = s(58, 98) - s(135, 157);
      const focus = s(66, 87) - s(139, 154);
      const zoom =
        0.023 * arrive +
        0.015 * s(12, 55) +
        0.017 * s(162, 214) -
        0.017 * ease(frame, 192, 214) +
        0.025 * ease(frame, 221, 230);
      const pos = V(3.958 + shake, 1.165 + beat, 4.993 - zoom);
      const target = V(
        3.93,
        1.068 + 0.015 * s(171, 211) - 0.007 * ease(frame, 192, 214),
        4.74,
      );
      pos.lerp(V(4, 1.223, 4.901), peek);
      target.lerp(
        V(
          4.393 - 1.49 * (1 - s(73, 95)) + shock * 0.17,
          1.22 + shock * 0.16,
          0.142,
        ),
        peek,
      );
      if (flash) {
        shutter.intensity = 42 * (s(0, 2) - s(2, 9));
        renderer.toneMappingExposure = 0.66 + 1.25 * (s(0, 2) - s(2, 10));
        camera(4, 1.26, 5, 3.76, 1.22, 3.9, 84, -0.08);
        n.root.visible = phone.visible = false;
        pass();
      } else {
        camera(
          ...pos,
          ...target,
          43 + 28 * peek - 32 * focus + 0.45 * shock,
          0.015 + shake * 3 + 0.034 * shock,
          0.143,
        );
        n.root.visible = phone.visible = false;
        shutter.intensity = 20 * shock;
        renderer.toneMappingExposure += 1.35 * shock;
        pass(ctx, (0.0005 + 0.003 * (1 - focus)) * H);
        set.children.forEach((o) => {
          if (!o.isLight) o.visible = false;
        });
        phone.visible = n.root.visible = true;
        pass(ctx, focus * 0.005 * H);
        set.children.forEach((o) => (o.visible = true));
      }
    }
    if (f < 550) texture(ctx, W, H, f, selfie ? 0.22 : 0.135);
  }
  if (scene.start < 300) {
    draw(28);
    draw(175);
  }
  draw(scene.start);
  return {
    draw,
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
