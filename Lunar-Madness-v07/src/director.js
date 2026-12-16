// A mapping in frames keeps the original rig choreography editable independently.
import { cockpit } from "./cockpit.js";
import { story } from "./story.js";
import { smooth } from "./lunar.js";
const beat = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
export async function episode(timeline, hook) {
  const stage = await story();
  const { camera, actor, monster, bed } = stage;
  const { head, root } = monster;
  const helmet = actor.getObjectByName("Helmet");
  const shots = hook.shots;
  const flight = await cockpit(stage);
  let renderStage = stage;
  function pose(time) {
    const f = Math.min(899.999, time * 30 + 0.000001);
    renderStage = stage;
    if (f >= 280 && f < 321) {
      renderStage = flight;
      flight.pose((f - 280) / 41);
      return;
    }
    let source,
      zoom = 1,
      x = 0,
      y = 0;
    if (f < 90) {
      const i = shots.findLastIndex((s) => f >= s[0]);
      const [start, from, to, wide, tight, left, up] = shots[i];
      const u = (f - start) / ((shots[i + 1]?.[0] ?? 90) - start);
      source = from + (to - from) * u;
      zoom = wide + (tight - wide) * smooth(0, 1, u);
      x = left;
      y = up;
    } else {
      const i = timeline.edit.findLastIndex((s) => f >= s[0]);
      const [start, from] = timeline.edit[i],
        [end, to] = timeline.edit[i + 1];
      source = from + ((to - from) * (f - start)) / (end - start);
    }
    // The cutaway compresses the descent. Then hold the grounded unit for the exchange.
    if (f >= 385 && f < 435) source = 449;
    if (f >= 590 && f < 647)
      source = Math.max(640, 640 + ((f - 598) * 20) / 49);
    camera.clearViewOffset();
    stage.pose(source / 30);
    if (f >= 385 && f < 435) {
      const u = smooth(385, 432, f);
      stage.freighter.visible = false;
      stage.plume.visible = false;
      stage.exhaust.intensity = 0;
      monster.root.visible = true;
      monster.pose(4.4, 1, false);
      monster.root.position.set(12.25, 10.54 - 0.64 * u, -19.6);
      monster.root.rotation.y = -0.925;
      head.rotation.set(0.34 + 0.064 * u, 0.11, 0.145 - 0.27 * u);
      monster.expression(0.9 - 0.83 * beat(f, 412, 2.4), -0.12, 1.4);
      camera.position.set(-9.5 + u, 0.99 + 0.18 * u, -2.21);
      camera.lookAt(1.11, 3.88, -10);
      camera.fov = 63;
      camera.updateProjectionMatrix();
    } else if (source < 90) {
      helmet.rotation.z += 0.062 * beat(f, 24, 7);
      head.rotation.z -= 0.053 * beat(f, 38, 7);
      monster.expression(
        0.98 - 0.89 * beat(f, 51, 2.35),
        -0.033,
        1.35 + 0.55 * beat(f, 38, 5),
      );
    } else if (source < 157) {
      // Ten THOUSAND years ... I have suffered.
      head.rotation.x +=
        0.073 * beat(f, 91, 6) -
        0.057 * beat(f, 116, 8) +
        0.076 * beat(f, 137, 8);
      head.rotation.z += 0.049 * beat(f, 137, 10);
    } else if (source < 210) {
      helmet.rotation.z += 0.146 * beat(f, 174, 6) - 0.057 * beat(f, 162, 4);
      helmet.rotation.x -= 0.061 * beat(f, 205, 5);
    } else if (source < 268) {
      // The hand stays in shot while the rack of horns clears the tiny bedding.
      zoom *= 1 + 0.108 * smooth(189, 215, f);
      y -= 0.064 * smooth(189, 215, f);
    } else if (source < 330) {
      const wince = beat(f, 229, 5),
        pain = beat(f, 247, 5);
      head.rotation.z += 0.105 * wince - 0.097 * pain;
      head.rotation.x += 0.114 * pain;
      monster.body.rotation.z -= 0.047 * wince;
      monster.expression(
        0.82 - 0.69 * wince - 0.49 * pain + 0.14 * smooth(298, 310, f),
        -0.49,
        1.18,
      );
      helmet.rotation.x += 0.183 * beat(f, 275, 4.5) - 0.071 * beat(f, 268, 4);
      const punch = smooth(256, 261, f);
      zoom *= 1 + 0.21 * punch;
      x -= 0.048 * punch;
    } else if (source >= 660 && source < 704) {
      head.rotation.z += 0.12 * beat(f, 671, 6);
    } else if (source >= 780 && source < 803) {
      const oh = smooth(765, 772, f);
      head.rotation.y += 0.197 * beat(f, 778, 5) - 0.132 * beat(f, 799, 6);
      head.rotation.z += 0.105 * beat(f, 764, 4);
      head.rotation.x += 0.077 * beat(f, 794, 4);
      monster.expression(
        0.14 + oh * 0.96 - 0.99 * beat(f, 808, 2.3),
        -0.31 + 0.15 * oh,
        1.12 + oh * 0.69,
      );
      zoom += 0.072 * smooth(765, 774, f);
    }
    if (f >= 435 && f < 474) {
      stage.freighter.visible = stage.plume.visible = false;
      stage.exhaust.intensity = 0;
    }
    if (f >= 590 && f < 647) {
      camera.fov = 62;
      camera.updateProjectionMatrix();
      x = 0.053;
    }
    if (f >= 506 && f < 551) {
      camera.fov = 59;
      camera.updateProjectionMatrix();
      x = 0.041;
    }
    if (zoom !== 1 || x || y)
      camera.setViewOffset(
        1080,
        1920,
        1080 * (0.5 - 0.5 / zoom + x),
        1920 * (0.5 - 0.5 / zoom - y),
        1080 / zoom,
        1920 / zoom,
      );
  }
  return {
    get scene() {
      return renderStage.scene;
    },
    get camera() {
      return renderStage.camera;
    },
    pose,
  };
}
