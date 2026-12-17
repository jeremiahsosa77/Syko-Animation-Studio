import * as T from "three";
import { create as insert } from "../shared/story.js";
import { room } from "../shared/room.js";
import { group, noah, mesh, mat } from "../shared/cast.js";
export async function create(opts) {
  const phone = await insert(opts);
  const { canvas, base } = opts,
    c = canvas.getContext("2d");
  const world = new T.Scene(),
    n = await noah(world, base),
    apt = room(group(world));
  const r = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  r.setSize(canvas.width, canvas.height);
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.12;
  const eye = new T.PerspectiveCamera(42, 9 / 16, 0.01, 15);
  const cell = mesh(
    world,
    new T.BoxGeometry(0.079, 0.012, 0.154),
    mat(0x13191b),
    3.66,
    0.868,
    4.003,
  );
  cell.rotation.y = 0.17;
  const a = document.createElement("canvas");
  a.width = 256;
  a.height = 512;
  const screen = a.getContext("2d");
  screen.fillStyle = "#193246";
  screen.fillRect(0, 0, 256, 512);
  screen.textAlign = "center";
  screen.fillStyle = "white";
  screen.font = "bold 44px Arial";
  screen.fillText("Mom", 128, 140);
  screen.font = "20px Arial";
  screen.fillText("Speaker on", 128, 255);
  screen.fillStyle = "#cd3a36";
  screen.beginPath();
  screen.arc(128, 398, 28, 0, 7);
  screen.fill();
  const map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  mesh(
    cell,
    new T.PlaneGeometry(0.074, 0.143),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
    0,
    0.0064,
    0,
  ).rotation.x = -Math.PI / 2;
  function draw(f) {
    if (f < 300) return phone.draw(f);
    const s = (a, b) => T.MathUtils.smoothstep(f, a, b);
    const shrug = s(299, 332) - s(334, 373);
    n.idle();
    n.root.position.set(4, -0.444, 5.1);
    n.root.rotation.y = Math.PI;
    n.turn(
      "Neck",
      0.125 + 0.076 * shrug,
      0.23 + 0.135 * Math.sin(0.18 * f) * shrug,
      0.046,
    );
    n.turn("Spine", 0.05 + 0.081 * s(325, 390));
    for (const side of ["Left", "Right"]) {
      n.turn(side + "UpLeg", -1.45);
      n.turn(side + "Leg", 1.42);
    }
    n.face(0.035, 0.046 + 0.028 * Math.sin(f * 1.23), 0, 0.05, 0.21, 0.16);
    eye.position.set(3.69 + 0.066 * s(300, 390), 1.49, 5.61);
    eye.lookAt(3.887, 1.072, 4.77);
    eye.rotateZ(0.028);
    apt.rain.position.y = -0.00047 * f;
    r.render(world, eye);
    c.drawImage(r.domElement, 0, 0);
  }
  draw(301);
  return {
    draw,
    dispose() {
      phone.dispose();
      r.dispose();
      r.forceContextLoss();
    },
  };
}
