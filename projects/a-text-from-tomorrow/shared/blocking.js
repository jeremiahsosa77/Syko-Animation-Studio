import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { noah, entity, V, group, mesh, mat } from "./cast.js";
import { room } from "./room.js";
const { sin, cos, PI } = Math;
const Q = () => new T.Quaternion();
function handset(world) {
  const g = group(world);
  mesh(g, new RoundedBoxGeometry(0.074, 0.151, 0.009, 6, 0.004), mat(0x191d26));
  const el = document.createElement("canvas");
  el.width = 720;
  el.height = 1480;
  const c = el.getContext("2d"),
    tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  mesh(
    g,
    new T.PlaneGeometry(0.069, 0.145),
    new T.MeshBasicMaterial({ map: tex }),
    0,
    0,
    0.0047,
  );
  function draw(f) {
    c.fillStyle = "#101f32";
    c.fillRect(0, 0, 720, 1480);
    const text = (s, y, h, col = "#182432", bold = 600) => {
      c.font = bold + " " + h + "px Arial";
      c.fillStyle = col;
      c.fillText(s, 62, y, 596);
    };
    text("Tuesday, October 13", 213, 53, "#c4d9ee", 400);
    text("11:58", 385, 148, "#edf5ff", 400);
    c.fillStyle = "#dceeff";
    c.beginPath();
    c.roundRect(24, 477, 672, 605, 48);
    c.fill();
    text("Me   (312) 555-0147", 584, 62);
    text(f < 73 ? "Tomorrow" : "Tomorrow · Wed, Oct 14", 666, 52, "#963824");
    const lines =
      f < 270
        ? ["DON'T OPEN", "THE DOOR."]
        : f < 510
          ? ["LOCK IT.", "NOW."]
          : ["Perfect.", "Now you can't", "get out."];
    lines.forEach((s, i) =>
      text(s, 806 + i * 103, lines.length === 3 ? 85 : 98),
    );
    tex.needsUpdate = true;
  }
  return { g, draw };
}
export async function create({ canvas, base, scene }) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (scene.id === "S08")
    return {
      draw() {
        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      },
    };
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(canvas.width, canvas.height);
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(36, canvas.width / canvas.height, 0.01, 15);
  const apt = room(world),
    n = await noah(world, base),
    e = await entity(world, base),
    phone = handset(world);
  const fill = apt.light(0, 0, 0, 0xc3daff, 0.32, 1.6);
  const key = apt.light(4.55, 1.46, 0.46, 0xffc088, 0.32, 1.5);
  const clue = apt.light(4.93, 1.32, 2.02, 0x659fff, 0.61, 1.2);
  const shade = mesh(
    world,
    new T.PlaneGeometry(0.33, 1.7),
    new T.MeshBasicMaterial({
      color: 0x070c1a,
      transparent: true,
      opacity: 0.55,
      side: T.DoubleSide,
    }),
    3.99,
    1.56,
    2.35,
  );
  shade.rotation.z = -0.24;
  const bg = world.children.filter(
    (o) => !o.isLight && o !== n.root && o !== phone.g,
  );
  const layer = (radius) => {
    renderer.render(world, cam);
    ctx.filter = radius > 0.1 ? "blur(" + radius + "px)" : "none";
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.filter = "none";
  };
  return {
    draw(f) {
      const ease = (a, b) => T.MathUtils.smoothstep(f, a, b);
      const move = ease(304, 370),
        rise = ease(239, 268),
        run = Math.sin(move * PI),
        cycle = (f - 304) * 0.31;
      const door = f >= 352,
        lock = ease(372, 389),
        strain = ease(589, 602) - ease(607, 619);
      const relax = ease(408, 448) - ease(510, 525),
        fear = ease(161, 201) * 0.43 - 0.38 * relax + 0.57 * ease(562, 636);
      const reveal = ease(631, 731),
        rack = ease(654, 683);
      let at = V(
        1.07 + 0.32 * rise + 2.77 * ease(302, 342),
        -0.435 * (1 - rise) +
          run * 0.043 * Math.sin(2 * cycle) +
          0.004 * sin(f * 0.095),
        4.98 - 4.5 * ease(326, 369) + 0.107 * ease(612, 642),
      );
      n.idle();
      n.root.position.copy(at);
      n.root.rotation.y =
        1.72 +
        ease(150, 214) * 0.83 +
        ease(325, 362) * 0.59 -
        0.88 * (ease(300, 310) - ease(322, 343));
      n.turn(
        "Spine",
        0.1 * (1 - rise) + 0.15 * run + 0.04 * relax + 0.02 * strain,
      );
      n.turn(
        "Neck",
        0.17 * (1 - ease(151, 178)) +
          0.09 * relax +
          0.24 * (ease(505, 532) - ease(584, 616)),
        0.33 * (ease(147, 182) - ease(240, 269)),
        0.05 * relax,
      );
      n.turn("Head", -0.045 * reveal, -0.1 * reveal, -0.06 * fear);
      for (let [side, s] of [
        ["Left", 1],
        ["Right", -1],
      ]) {
        n.turn(
          side + "UpLeg",
          -1.35 * (1 - rise) + run * s * 0.56 * cos(cycle),
          0,
          s * 0.058,
        );
        n.turn(
          side + "Leg",
          1.39 * (1 - rise) + run * 0.81 * Math.max(0, s * sin(cycle)),
        );
      }
      const blink =
        (ease(419, 428) - ease(472, 484)) * 0.84 +
        (ease(135, 138) - ease(139, 143)) * 0.8;
      const speech =
        (ease(101, 106) - ease(132, 137)) *
        (0.18 + 0.095 * cos((f - 107) * 0.63));
      n.face(
        fear,
        0.034 + 0.255 * fear + speech,
        blink,
        0.345 * ease(639, 651) + 0.24 * (ease(143, 148) - ease(180, 198)),
        0.16 * (1 - ease(141, 162)) - 0.11 * reveal,
        ease(81, 102) - ease(144, 172),
      );
      const ins = f < 101 || (f >= 270 && f < 309) || (f >= 510 && f < 588);
      const held = V(0.165, 1.37 - 0.15 * relax - 0.19 * reveal, 0.291);
      phone.g.position.copy(n.root.localToWorld(held));
      phone.g.quaternion
        .copy(n.root.quaternion)
        .multiply(Q().setFromEuler(new T.Euler(0, PI, 0)))
        .multiply(
          Q().setFromEuler(new T.Euler(-0.32, -0.21, 0.08 * sin(f * 0.051))),
        );
      const handQ = phone.g.quaternion
        .clone()
        .multiply(
          Q().setFromUnitVectors(
            V(0.05, -0.05, 0.09).normalize(),
            V(0.55, 0.83, 0).normalize(),
          ),
        );
      const wrist = phone.g.localToWorld(V(-0.064, -0.132, -0.047));
      n.reach("Left", wrist, handQ);
      phone.draw(f);
      if (door) {
        const step = ease(352, 371);
        const q = Q()
          .setFromUnitVectors(V(0.03, 0.096, -0.169).normalize(), V(0, 0, 1))
          .invert();
        const spin = -1.61 - 0.79 * lock + 0.38 * strain;
        const orientation = Q()
          .setFromEuler(new T.Euler(0.64, 0.17, spin))
          .multiply(q);
        const tip = V(
          4.134,
          1.165 - 0.002 * strain,
          0.157 + 0.139 * (1 - step),
        );
        const wrist = tip.sub(
          V(-0.03, -0.088, 0.166).applyQuaternion(orientation),
        );
        n.reach("Right", wrist, orientation);
        for (let finger of ["Middle", "Ring", "Pinky"])
          for (let i of [1, 2, 3])
            n.turn("RightHand" + finger + i, 0.22 * step, 0.33 * step, 0);
        n.turn("RightHandIndex1", -0.06, 0, 0);
        n.turn("RightHandThumb1", -0.15, -0.38, 0);
        n.turn("RightHandThumb2", -0.05, -0.38, 0);
      }
      apt.bolt.rotation.z = (-lock * PI) / 2;
      apt.rain.position.y = -0.002 * (f % 60);
      e.root.position.set(3.899, 0, 1.128 - 0.16 * reveal);
      e.root.rotation.y = PI;
      e.neck.rotation.set(1.27 + 0.536 * reveal, 0, 0.19 + 0.045 * reveal);
      e.skull.quaternion
        .copy(e.neck.quaternion)
        .invert()
        .multiply(
          Q().setFromEuler(new T.Euler(0.13 + 0.12 * reveal, -0.235, -0.46)),
        );
      e.limbs[0].el.rotation.x = -0.17 * reveal;
      e.limbs[1].a.rotation.z = 0.07 * reveal;
      e.eyes.forEach((o) => (o.visible = f >= 682));
      const shadow = ease(454, 460) - ease(462, 469);
      shade.position.x = 3.46 + 0.49 * ease(454, 468);
      shade.material.opacity = 0.52 * shadow;
      clue.intensity = 0.66 - 0.63 * shadow;
      apt.lightStrip.intensity = 1.2 * (1 - 0.9 * shadow);
      fill.position.copy(phone.g.position).add(V(0, 0.06, 0));
      fill.intensity = door ? 0.014 : 0.087;
      key.intensity = door ? 0.145 : 0;
      let backBlur = 0,
        frontBlur = 0;
      function camera(pos, target, fov = 36, near = 0.008) {
        cam.position.copy(pos);
        cam.lookAt(target);
        cam.fov = fov;
        cam.near = near;
        cam.updateProjectionMatrix();
      }
      if (ins) {
        const dest = phone.g.localToWorld(V(0.002, 0.002, 0));
        camera(
          phone.g.localToWorld(V(0.008, 0.004, 0.235 - 0.026 * ease(60, 83))),
          dest,
          37,
        );
      } else if (f < 150) {
        camera(
          at.clone().add(V(0.73, 1.587, 0.13)),
          at.clone().add(V(0.081, 1.612, -0.057)),
          34,
        );
      } else if (f < 270) {
        camera(
          V(1.57 + 2.91 * ease(152, 194), 1.203 + 0.25 * rise, 5.41),
          V(
            1.178 + 3.282 * ease(152, 194),
            1.29,
            0.085 + 4.88 * (1 - ease(152, 194)),
          ),
          46 - 12 * ease(196, 266),
        );
        backBlur = 6 * (1 - ease(170, 194));
        frontBlur = 3 * ease(158, 178);
      } else if (f < 352) {
        camera(
          V(4.94, 1.39, 6.39),
          at.clone().add(V(0, 1.12, 0)),
          51 - 16 * ease(329, 352),
        );
      } else if (f < 390 || (f >= 588 && f < 630)) {
        camera(V(4.66, 1.217, 0.331), V(4.122, 1.16, 0.189), f < 390 ? 38 : 32);
      } else if (f < 510) {
        camera(V(4.12, 1.68, -0.296), V(4.135, 1.58, 0.58), 43, 0.47);
      } else {
        camera(
          V(4.1, 1.73, -0.459 + 0.055 * reveal),
          V(4.064, 1.699, 0.58),
          33,
          0.62,
        );
        backBlur = 7 * (1 - rack);
        frontBlur = 0.82 * rack;
      }
      ctx.fillStyle = "#060b12";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let obj of bg) obj.visible = true;
      apt.spare.visible = false;
      e.root.visible = f >= 630;
      n.root.visible = !ins;
      phone.g.visible = true;
      if (backBlur || frontBlur) {
        n.root.visible = phone.g.visible = false;
        if (f >= 630) {
          e.root.visible = false;
          layer(3.2);
          ctx.fillStyle = "rgba(4,17,36,.51)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          for (const o of bg) o.visible = false;
          e.root.visible = true;
        }
        layer(backBlur);
        for (let obj of bg) obj.visible = false;
        n.root.visible = phone.g.visible = true;
        layer(frontBlur);
      } else layer(0);
    },
    dispose() {
      world.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
