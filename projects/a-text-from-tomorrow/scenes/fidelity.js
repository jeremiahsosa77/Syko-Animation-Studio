import * as T from "three";
import { noah, entity, V } from "../shared/cast.js";
import { room } from "../shared/room.js";
export async function create({ canvas, base, scene }) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const renderer = new T.WebGLRenderer({
    alpha: true,
    preserveDrawingBuffer: true,
    antialias: true,
  });
  renderer.setSize(canvas.width, canvas.height);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(32, canvas.width / canvas.height, 0.005, 35);
  const set = new T.Group();
  world.add(set);
  const apt = room(set);
  const n = await noah(world, base),
    e = await entity(world, base);
  const lamps = new T.Group();
  world.add(lamps);
  const sky = new T.HemisphereLight(0xffefdf, 0x946878, 0.77);
  lamps.add(sky);
  const lights = [];
  for (let [x, y, z, c, p] of [
    [-2, 3, 2, 0xffdabc, 1.58],
    [1, 0.1, 2, 0x8eb9ee, 0.65],
    [2, 2, -2, 0x76c6ff, 3.17],
    [-2, 1, -1, 0xff9957, 1.85],
  ]) {
    const l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    lamps.add(l);
    lights.push(l);
  }
  const gl = renderer.getContext(),
    ext = gl.getExtension("WEBGL_debug_renderer_info");
  window.bench = {
    world,
    cam,
    gl,
    renderer,
    gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
  };
  function layer(r) {
    renderer.render(world, cam);
    ctx.filter = r ? "blur(" + r + "px)" : "none";
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.filter = "none";
  }
  const backdrop = ctx.createRadialGradient(
    canvas.width * 0.35,
    canvas.height * 0.38,
    0,
    canvas.width * 0.55,
    canvas.height * 0.45,
    canvas.height * 0.72,
  );
  backdrop.addColorStop(0, "#647784");
  backdrop.addColorStop(1, "#141d28");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const plate = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return {
    draw(frame) {
      const moving = scene.mode === "motion",
        i = moving ? 0 : frame;
      const reveal = i === 8,
        env = i === 9;
      const smooth = (a, b) => T.MathUtils.smoothstep(frame, a, b);
      n.root.visible = i <= 4 || reveal || i === 10;
      e.root.visible = i >= 5 && i <= 8;
      set.visible = env || reveal;
      lamps.visible = !env;
      const fear = moving
        ? smooth(26, 37) - smooth(54, 66)
        : +(i === 2 || reveal);
      const worry = moving ? smooth(7, 21) - smooth(26, 35) : +(i === 1);
      const relief = moving ? smooth(53, 69) : +(i === 3);
      const blink = moving
        ? smooth(20, 22) - smooth(22, 25) + smooth(58, 64) - smooth(78, 84)
        : relief;
      n.idle();
      n.root.position.set(0, 0, 0);
      n.turn(
        "Neck",
        0.11 * worry - 0.103 * relief,
        reveal ? -0.105 : -0.05,
        -0.055 * worry + 0.07 * relief,
      );
      n.turn("Head", -0.038 * fear, 0.072 * worry, reveal ? -0.054 : 0);
      n.face(
        fear,
        0.01 + 0.045 * worry + 0.32 * fear + 0.052 * relief,
        blink,
        reveal
          ? 0.345
          : moving
            ? 0.16 * smooth(8, 14) - 0.31 * smooth(25, 30)
            : 0.134,
        0.105 * worry - (reveal ? 0.11 : 0.02),
        worry,
      );
      e.root.position.set(0, 0, 0);
      e.neck.rotation.set(i === 6 ? 0.82 : 0.31, 0, -0.066);
      e.skull.rotation.set(i === 6 ? -0.43 : 0, 0, -0.34);
      let pos = [0.16, 1.65, 0.746],
        target = [0, 1.635, 0.088],
        fov = 34;
      if (i === 4) {
        pos = [0.83, 1.1, 3.27];
        target = [0, 0.902, 0];
      }
      if (i === 5 || i === 6) {
        pos = i === 5 ? [0.48, 1.25, 4.57] : [4.56, 1.32, 0.68];
        target = [0, 1.17, 0.03];
      }
      if (i === 7) {
        pos = [0.25, 2.133, 0.99];
        target = [0, 2.055, 0.122];
      }
      if (reveal) {
        n.root.position.set(-0.047, 0, 0);
        e.root.position.set(0.223, 0, -0.381);
        e.neck.rotation.set(1.806, 0, 0.235);
        e.skull.quaternion
          .copy(e.neck.quaternion)
          .invert()
          .multiply(
            new T.Quaternion().setFromEuler(new T.Euler(0.25, -0.235, -0.46)),
          );
        pos = [0.04, 1.68, 0.82];
        target = [0.039, 1.68, 0.09];
        fov = 37;
      }
      if (i === 10) {
        n.reach(
          "Right",
          V(-0.115, 1.185, 0.25),
          new T.Quaternion().setFromEuler(new T.Euler(-0.4, 0.35, 0.18)),
        );
        pos = [-0.55, 1.32, 0.83];
        target = [-0.125, 1.29, 0.15];
      }
      if (env) {
        pos = [4.72, 1.54, 6.48];
        target = [2.36, 1.29, 3.6];
        fov = 67;
      }
      set.position.set(reveal ? 4.16 : 0, 0, reveal ? 0.587 : 0);
      set.rotation.y = reveal ? Math.PI : 0;
      cam.fov = fov;
      cam.near = reveal ? 0.34 : 0.005;
      cam.updateProjectionMatrix();
      cam.position.set(...pos);
      cam.lookAt(...target);
      ctx.putImageData(plate, 0, 0);
      if (reveal) {
        n.root.visible = e.root.visible = false;
        layer(canvas.height * 0.009);
        ctx.fillStyle = "rgba(7,21,39,.62)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (scene.mode === "plates") return;
        set.visible = false;
        e.root.visible = true;
        layer(0);
        e.root.visible = false;
        n.root.visible = true;
        layer(canvas.height * 0.00065);
        e.root.visible = true;
      } else if (scene.mode !== "plates") layer(0);
    },
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
