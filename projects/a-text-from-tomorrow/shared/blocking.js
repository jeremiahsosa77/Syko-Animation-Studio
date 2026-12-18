import { act, contacts } from "./performance.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { noah, entity, V, group, mesh, mat } from "./cast.js";
import { room } from "./room.js";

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
    new T.PlaneGeometry(0.84, 2.45),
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
  shade.rotation.set(0, Math.PI / 2, -0.19);
  const shadows = contacts(world);
  shade.material.map = shadows[0].material.map;
  const bounce = new T.DirectionalLight(0xffd7b6, 0),
    edge = new T.DirectionalLight(0x9aceff, 0);
  world.add(bounce, edge);
  const hair = n.head.getObjectByName("Chestnut").geometry.attributes.position;
  const loose = [];
  if (scene.id === "S07")
    for (let i = 0; i < hair.count; i++) {
      const x = hair.getX(i),
        y = hair.getY(i),
        z = hair.getZ(i);
      if (x > 0.043 && y < 1.701 && z > 0.064)
        loose.push([
          i,
          x,
          y,
          Math.min(1, (x - 0.043) * 32) *
            Math.min(1, (1.701 - y) * 23) *
            Math.min(1, (z - 0.064) * 28),
        ]);
    }
  world.add(new T.HemisphereLight(0xffefdf, 0x765f69, 0.21));
  const bg = world.children.filter(
    (o) => !o.isLight && o !== n.root && o !== phone.g,
  );
  const layer = (radius) => {
    renderer.render(world, cam);
    ctx.filter =
      radius > 0.1 ? "blur(" + (radius * canvas.height) / 640 + "px)" : "none";
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.filter = "none";
  };
  return {
    draw(f) {
      const ease = (a, b) => T.MathUtils.smoothstep(f, a, b);
      const { at, door, reveal, rack, pick } = act(
        n,
        e,
        phone.g,
        apt,
        shadows,
        f,
      );
      phone.draw(f);
      apt.rain.position.y = -0.0012 * (f - 60);
      const ins = f < 90 || (f >= 270 && f < 308) || (f >= 510 && f < 563);
      const shadow = ease(454, 460) - ease(462, 469);
      shade.position.set(3.81, 1.72, 1.83 - 0.87 * ease(454, 469));
      shade.material.opacity = 0.69 * shadow;
      clue.intensity = 0.66 - 0.63 * shadow;
      apt.lightStrip.intensity = 1.2 * (1 - 0.9 * shadow);
      fill.position.copy(phone.g.position).add(V(0, 0.06, 0));
      fill.intensity = door ? 0.003 + 0.011 * ease(510, 529) : 0.086;
      key.intensity = door ? 0.115 : 0;
      const breath =
        ease(704, 714) -
        ease(715, 727) -
        0.28 * (ease(724, 730) - ease(730, 741));
      for (const [i, x, y, w] of loose)
        hair.setXY(i, x - 0.0031 * w * breath, y + 0.0036 * w * breath);
      if (loose.length) hair.needsUpdate = true;
      bounce.position.set(door ? 0.86 : 1, 0.8, door ? -1.3 : 0.51);
      edge.position.set(door ? -1.36 : -1.4, 1.5, door ? 0.4 : -0.96);
      bounce.intensity = 0;
      edge.intensity = 0;
      let backBlur = 0,
        frontBlur = 0;
      function camera(pos, target, fov = 36, near = 0.008) {
        cam.position.copy(pos);
        cam.lookAt(target);
        cam.fov = fov;
        cam.near = near;
        cam.updateProjectionMatrix();
      }
      cam.up.set(0, 1, 0);
      let portrait = false;
      if (ins) {
        const g = phone.g;
        cam.up.applyQuaternion(g.quaternion);
        const pull = f < 90 ? pick : ease(scene.start, scene.start + 21);
        camera(
          g.localToWorld(
            V(
              0.018 - 0.012 * pull + 0.02 * (1 - ease(62, 71)),
              -0.039 + 0.041 * pull,
              0.228 - 0.027 * pull + 0.069 * (1 - pick),
            ),
          ),
          g.localToWorld(V(0.001, 0.001, 0)),
          37,
          0.142,
        );
      } else if (f < 206) {
        const turn = ease(184, 205);
        camera(
          at
            .clone()
            .add(
              V(
                0.837 - 0.076 * ease(91, 147),
                1.563 + 0.062 * turn,
                0.118 + 0.264 * turn,
              ),
            ),
          at.clone().add(V(0.137, 1.565 + 0.05 * turn, -0.036 - 0.092 * turn)),
          37,
        );
        portrait = true;
      } else if (f < 270) {
        const push = ease(207, 266);
        camera(
          V(4.41 + 0.046 * push, 1.38 + 0.129 * push, 5.38 - 1.79 * push),
          V(4.47, 1.24, 0.08),
          39 - 8 * push,
        );
        backBlur = 5 * (1 - ease(206, 221));
      } else if (f < 350) {
        const track = ease(308, 346);
        camera(
          V(4.966 - 0.19 * track, 1.24 + 0.19 * track, 6.38 - 0.74 * track),
          at.clone().add(V(0.16 * (1 - track), 0.976 + 0.13 * track, -0.23)),
          52 - 14 * track,
        );
      } else if (f < 390 || (f >= 588 && f < 615)) {
        camera(
          V(3.896, 1.295, 0.45),
          V(4.105, 1.151, 0.202),
          f < 390 ? 35 : 33,
          0.19,
        );
      } else if (f < 630) {
        const close = ease(554, 585);
        camera(
          V(4.28 - 0.116 * close, 1.646, -0.346 + 0.086 * close),
          V(4.188, 1.576 + 0.038 * close, 0.5),
          39 - 4 * close,
          0.488,
        );
        portrait = true;
      } else {
        camera(
          V(4.102, 1.704, -0.51 + 0.065 * reveal),
          V(4.066, 1.687, 0.58),
          33,
          0.62,
        );
        backBlur = 8 * (1 - rack);
        frontBlur = 0.73 * rack;
      }
      ctx.fillStyle = "#060b12";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let obj of bg) obj.visible = true;
      apt.spare.visible = false;
      e.root.visible = f >= 630;
      n.root.visible = true;
      phone.g.visible = true;
      if (backBlur || frontBlur || portrait) {
        n.root.visible = phone.g.visible = false;
        if (f >= 630) {
          e.root.visible = false;
          layer(3.2);
          ctx.fillStyle = "rgba(4,17,36,.51)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          for (const o of bg) o.visible = false;
          e.root.visible = true;
        }
        layer(portrait ? (f < 206 ? 3.6 : 1.8) : backBlur);
        for (let obj of bg) obj.visible = false;
        n.root.visible = phone.g.visible = true;
        bounce.intensity = door ? 0.76 : 0.52;
        edge.intensity = door ? 1.27 : 0.84;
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
