// A mapping in frames keeps the original rig choreography editable independently.
import { story } from "./story.js";
import { smooth } from "./lunar.js";
const beat = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
export async function episode(timeline, hook) {
  const stage = await story();
  const { camera, actor, monster, bed } = stage;
  const { head, root } = monster;
  const helmet = actor.getObjectByName("Helmet");
  const shots = hook.shots;
  function pose(time) {
    const f = Math.min(899.999, time * 30 + 0.000001);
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
    camera.clearViewOffset();
    stage.pose(source / 30);
    if (source < 90) {
      helmet.rotation.z += 0.062 * beat(f, 42, 7);
      head.rotation.z -= 0.053 * beat(f, 59, 7);
      monster.expression(
        0.98 - 0.89 * beat(f, 73, 2.35),
        -0.033,
        1.35 + 0.55 * beat(f, 59, 5),
      );
    } else if (source < 157) {
      // Ten THOUSAND years ... I have suffered.
      head.rotation.x +=
        0.073 * beat(f, 115, 6) -
        0.057 * beat(f, 140, 8) +
        0.076 * beat(f, 164, 8);
      head.rotation.z += 0.049 * beat(f, 137, 10);
    } else if (source < 210) {
      helmet.rotation.z += 0.146 * beat(f, 206, 6) - 0.057 * beat(f, 195, 4);
      helmet.rotation.x -= 0.061 * beat(f, 205, 5);
    } else if (source < 268) {
      // The hand stays in shot while the rack of horns clears the tiny bedding.
      zoom *= 1 + 0.108 * smooth(226, 254, f);
      y -= 0.064 * smooth(226, 254, f);
    } else if (source < 330) {
      const wince = beat(f, 280, 5),
        pain = beat(f, 294, 5);
      head.rotation.z += 0.105 * wince - 0.097 * pain;
      head.rotation.x += 0.114 * pain;
      monster.body.rotation.z -= 0.047 * wince;
      monster.expression(
        0.82 - 0.69 * wince - 0.49 * pain + 0.14 * smooth(298, 310, f),
        -0.49,
        1.18,
      );
      helmet.rotation.x += 0.183 * beat(f, 332, 4.5) - 0.071 * beat(f, 325, 4);
      const punch = smooth(306, 311, f);
      zoom *= 1 + 0.21 * punch;
      x -= 0.048 * punch;
    } else if (source >= 660 && source < 704) {
      head.rotation.z += 0.12 * beat(f, 659, 6);
    } else if (source >= 780 && source < 803) {
      const oh = smooth(750, 757, f);
      head.rotation.y += 0.197 * beat(f, 763, 5) - 0.132 * beat(f, 784, 6);
      head.rotation.z += 0.105 * beat(f, 764, 4);
      head.rotation.x += 0.077 * beat(f, 779, 4);
      monster.expression(
        0.14 + oh * 0.96 - 0.99 * beat(f, 793, 2.3),
        -0.31 + 0.15 * oh,
        1.12 + oh * 0.69,
      );
      zoom += 0.072 * smooth(750, 759, f);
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
  return { ...stage, pose };
}
