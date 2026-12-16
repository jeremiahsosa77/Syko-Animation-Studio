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
function handset(world) {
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
  function draw(a, b, p) {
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
    if (a) photo(a, y);
    box(32, y + 814, 621, 115, 46, "#24303a");
    label("Don't turn around.", 63, y + 893, "bold 64");
    if (b && p > 0) photo(b, y + 968);
    box(37, 1284, 646, 105, 54, "#19232d");
    label("Message", 98, 1351, "38", "#8896a2");
    box(225, 1443, 270, 9, 5, "#b7c2cc");
    c.restore();
    t.needsUpdate = true;
  }
  return { phone, draw };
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
    final = scene.id === "Glass",
    hook = scene.hook || "A";
  const front = apt.light(4, 1, 4.92, 0x94def6, 0.08, 1.3);
  const shutter = apt.light(4.45, 1.83, 5.99, 0xc8e4ef, 0, 6);
  const e = final ? await intruder(world, base) : null;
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
  function pose(f, look = 0) {
    const L = (a, b) => ease(f, a, b),
      lift = final ? 1 : L(143, 166);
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
    for (const s of ["Left", "Right"]) {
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
    hold(n, phone);
    front.position.copy(phone.position).add(V(0, 0, 0.056));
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
  if (!final) {
    renderer.setSize(656, 820);
    for (const close of [false, true]) {
      pose(close ? 132 : 0, close ? 0.97 : 0);
      const shot = paper(656, 820);
      const glove = group(world);
      if (close) {
        const ash = mat(0x433f39, 0.81);
        for (let j = 0; j < 3; j++) {
          const x = 4.061 + j * 0.022;
          strand(
            glove,
            ash,
            [
              [4.275, 1.17, 5.21],
              [x + 0.124, 1.14, 5.158],
              [x + 0.072, 1.163 - 0.021 * j, 5.112],
              [x + 0.021, 1.167 - 0.028 * j, 5.117],
              [x, 1.144 - 0.029 * j, 5.119],
            ],
            (t) => 0.00032 + 0.012 * (1 - t) ** 0.39 + 0.002 * sin(t * 13) ** 4,
          );
        }
      }
      renderer.toneMappingExposure = 1.52;
      shutter.intensity = close ? 0.92 : 1.85;
      rear(close);
      pass(shot);
      glove.visible = false;
      texture(shot, 656, 820, 42, 0.29);
      if (close) b = shot.canvas;
      else a = shot.canvas;
    }
    renderer.setSize(W, H);
  }
  function draw(f) {
    const s = (a, b) => ease(f, a, b);
    const shake = 0.0022 * sin(0.131 * f) + 0.0013 * sin(0.284 * f);
    const shock = s(129, 131) - s(131, 141);
    const look = s(55, 95) - s(140, 165);
    shutter.intensity = 0;
    apt.leak.color.set(0xffc483).multiplyScalar(1 - 0.963 * s(102, 114));
    apt.hall.intensity = 0.085 * (1 - 0.9 * s(102, 114));
    apt.rain.position.y = -0.00057 * f;
    n.root.visible = phone.visible = set.visible = true;
    pose(f, look);
    renderer.toneMappingExposure = 1.15;
    ctx.fillStyle = f>=550 ? "#000000" : "#02050a";
    ctx.fillRect(0, 0, W, H);
    if (final) {
      phone.visible = false;
      if (f < 550) {
        const boost = s(426, 465);
        camera(
          3.92 + shake,
          1.202 + 0.004 * sin(f * 0.069),
          4.711,
          3.916,
          1.291,
          5.11,
          71,
          0.043 + 0.015 * sin(f * 0.071),
        );
        n.face(
          0.21 + 0.67 * s(472, 495),
          0.015 + 0.041 * s(478, 500),
          s(429, 432) - s(432, 436),
          -0.055 + 0.31 * s(471, 478),
          0.025 - 0.113 * s(467, 476),
          0.22,
        );
        e.pose(f, cam);
        front.intensity = 0.018 + 0.012 * boost;
        renderer.toneMappingExposure = 0.27 + 0.91 * boost;
        pass(ctx, (1 - boost) * H * 0.0012);
        e.ui(ctx, W, H, f);
      }
    } else if (hook === "B" && f < 21) {
      h.draw(null, null, 0);
      shutter.intensity = 0.37 + 2.14 * (s(15, 16) - s(16, 19));
      rear(false, 0.064 - 0.004 * f);
      pass();
      const veil = ctx.createLinearGradient(0, 0, W, 0);
      for (const [t, col] of [
        [0, "#020509"],
        [0.135, "#020509fa"],
        [0.22, "#040a0b22"],
        [0.82, "#00000000"],
        [1, "#000002ed"],
      ])
        veil.addColorStop(t, col);
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
    } else {
      const flash = hook === "C" && f < 16;
      const start = hook === "C" ? 15 : hook === "B" ? 21 : 0;
      const arrive = s(start, start + 6);
      h.draw(a, b, s(160, 171));
      const beat = sin(f * 0.087) * 0.002;
      const peek = s(58, 98) - s(138, 165);
      const focus = s(66, 87) - s(146, 161);
      const zoom = 0.023 * arrive + 0.015 * s(12, 55) + 0.011 * s(162, 226);
      const pos = V(3.958 + shake, 1.165 + beat, 4.993 - zoom);
      const target = V(3.93, 1.068 + 0.015 * s(171, 211), 4.74);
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
        pass(ctx, (0.0005 + 0.003 * (1 - focus)) * H);
        set.children.forEach((o) => {
          if (!o.isLight) o.visible = false;
        });
        phone.visible = n.root.visible = true;
        pass(ctx, focus * 0.005 * H);
        set.children.forEach((o) => (o.visible = true));
      }
    }
    if (f < 550) texture(ctx, W, H, f, final ? 0.22 : 0.135);
  }
  if (!final) {
    draw(28);
    draw(175);
  }
  draw(final ? 420 : 0);
  return {
    draw,
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
