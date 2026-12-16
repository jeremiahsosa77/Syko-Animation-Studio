import * as T from "three";
import { stage } from "./opening.js";
import { props, roommates } from "./props.js";
import { smooth as S } from "./lunar.js";
const { PI, sin, cos } = Math;
const pulse = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
const vec = (...p) => new T.Vector3(...p);
export const cuts = [
  0, 90, 157, 210, 268, 330, 391, 450, 496, 515, 536, 587, 640, 660, 704, 736,
  756, 780, 803, 900,
];
export async function story() {
  const set = await stage();
  const {
    scene,
    camera,
    actor,
    home,
    terrain,
    monster: m,
    key,
    edgeLight,
  } = set;
  const { freighter, land, exhaust, plume, bed, mug, spiral } = await props(
    scene,
    terrain,
    m,
    actor,
  );
  const crowd = roommates(scene, m, terrain);
  const rest = {};
  const occlusion = new T.Mesh(
    new T.PlaneGeometry(1.1, 0.81),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;void main(){gl_FragColor=vec4(.017,.009,.013,.78*(1.-smoothstep(.16,.51,length(st-.5))));}`,
    }),
  );
  scene.add(occlusion);
  occlusion.rotation.x = -PI / 2;
  occlusion.position.set(-1.51, 0.687, -9.207);
  actor.traverse((o) => {
    if (o.isBone) rest[o.name] = o.quaternion.clone();
  });
  function joint(name, x = 0, y = 0, z = 0) {
    actor
      .getObjectByName(name)
      .quaternion.setFromEuler(new T.Euler(x, y, z))
      .multiply(rest[name]);
  }
  function lens(pos, target, fov, roll = 0) {
    camera.position.set(...pos);
    camera.rotation.set(0, 0, 0, "YXZ");
    camera.lookAt(...target);
    camera.rotateZ(roll);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  function suit(t) {
    actor.position.set(-0.696, 0, 0);
    actor.rotation.y = 2.32;
    const flinch = pulse(t, 5.69, 0.26),
      look = S(6.12, 6.99, t),
      point = S(9.14, 9.72, t);
    const step = S(5.32, 5.94, t),
      follow = S(5.95, 6.54, t);
    const advance = 0.133 * (step + follow);
    actor.position.add(
      vec(
        0,
        -0.026 * (sin(step * PI) + sin(follow * PI)),
        advance,
      ).applyQuaternion(actor.quaternion),
    );
    for (let [name, q] of Object.entries(rest))
      actor.getObjectByName(name).quaternion.copy(q);
    for (let s of [-1, 1]) {
      const u = s < 0 ? step : follow,
        k = sin(PI * u),
        offset = 0.266 * u - advance;
      joint("Thigh" + (s < 0 ? "L" : "R"), -offset / 0.79 - 0.28 * k);
      joint("Shin" + (s < 0 ? "L" : "R"), 0.54 * k);
    }
    joint(
      "Spine",
      -0.091 - 0.17 * flinch + 0.19 * look,
      0.13 - 0.22 * look,
      0.034 * sin(3 * t),
    );
    joint(
      "Helmet",
      -0.322 - 0.21 * flinch + 0.56 * look - 0.44 * point,
      0.15 - 0.52 * look + 0.42 * point,
      0.043 + 0.142 * look,
    );
    joint(
      "ArmL",
      -0.31 - 0.62 * flinch - 0.85 * point,
      0,
      -0.32 - 0.15 * flinch,
    );
    joint("ElbowL", -0.35 - 0.43 * flinch + 0.28 * point);
    joint("ArmR", -0.17 - 0.55 * flinch, 0, 0.18 + 0.36 * flinch);
    joint("ElbowR", -0.31 - 0.6 * flinch);
  }
  // Two-bone solve in guardian space with an outward elbow pole.
  function hold({ arm, fore, hand, s }, target) {
    const axis = target.clone().sub(arm.position),
      d = axis.length();
    axis.normalize();
    const pole = vec(s, -1, -0.31);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    const reach = (3.32 ** 2 - 3.39 ** 2 + d * d) / (2 * d);
    const upper = axis
      .clone()
      .multiplyScalar(reach)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 3.32 ** 2 - reach ** 2)));
    const lower = target.clone().sub(arm.position).sub(upper);
    const down = vec(0, -1, 0);
    arm.quaternion.setFromUnitVectors(down, upper.normalize());
    fore.quaternion
      .setFromUnitVectors(down, lower.normalize())
      .premultiply(arm.quaternion.clone().invert());
    hand.quaternion
      .setFromUnitVectors(down, vec(-s, 0.14, 0.71).normalize())
      .premultiply(arm.quaternion.clone().multiply(fore.quaternion).invert());
  }
  function pose(t) {
    const f = Math.floor(t * 30 + 0.0001),
      intro = f < 90,
      inside = f >= 736 && f < 803;
    const ship = f >= 330 && f < 496;
    const { sun, edge, earth } = terrain;
    crowd(t);
    actor.visible = f < 210 || (f >= 268 && f < 330);
    m.root.visible = f < 330 || f >= 660;
    home.root.visible = intro || f >= 330;
    bed.visible = f >= 210 && f < 330;
    freighter.visible = plume.visible = ship;
    occlusion.visible = mug.visible = inside || f >= 803;
    spiral.visible = f >= 660 && f < 704;
    edgeLight.intensity = f < 210 ? 3 : 0;
    exhaust.intensity = 0;
    sun.position.set(-18, 10, -9);
    sun.target.position.set(0, 0, f < 330 ? -5 : -9);
    sun.intensity = inside ? 0.35 : ship ? 2.1 : 4.6;
    edge.intensity = inside ? 0.16 : 2.65;
    key.intensity = inside ? 0.14 : ship ? 0.83 : f >= 330 ? 1.03 : 0.87;
    scene.environmentIntensity = inside ? 0.105 : 0.185;
    earth.position.set(-7, 76.55, -96);
    if (f >= 803) earth.position.set(-16, 27.9, -96);
    camera.fov = 59;
    camera.updateProjectionMatrix();
    home.root.rotation.set(0, 0, 0);
    home.root.position.set(0, -0.005, -9);
    home.pose(t, S(23.02, 23.65, t) * (1 - S(24.53, 25.38, t)));
    m.pose(t, 1, f >= 210);
    m.expression(1, 0, 1.32);
    if (f >= 330 && f < 660) for (const lamp of m.spill) lamp.intensity = 0;
    for (const s of ["L", "R"])
      for (let i = 0; i < 4; i++) {
        const digit = actor.getObjectByName(s + "digit" + i);
        const reach = s === "L" && i === 0 && f >= 268 ? S(9.14, 9.72, t) : 0;
        digit.scale.y = 1 + 0.34 * reach;
        digit.rotation.z = (s === "L" ? 1 : -1) * (0.67 - 0.7 * reach);
      }
    if (intro) {
      for (const [name, q] of Object.entries(rest))
        actor.getObjectByName(name).quaternion.copy(q);
      set.pose(t);
      return;
    }
    if (f < 330) suit(t);
    if (f < 157) {
      const u = S(3.22, 5.37, t),
        rise = pulse(t, 3.42, 0.35);
      m.root.position.set(
        -0.11,
        14.23 + rise * 0.59 - u * 6.2,
        -25.5 + u * 6.2,
      );
      m.head.rotation.set(
        0.25 + 0.123 * u,
        -0.075 + 0.11 * u,
        0.064 - 0.22 * u,
      );
      m.expression(1 - 0.9 * pulse(t, 4.12, 0.067) - 0.21 * u, -0.17 * u, 1.51);
      lens(
        [-0.78 + 0.67 * u, 1.31 + 0.34 * u, 2.14 + 0.25 * u],
        [0.14, 8.1 - u * 3.33, -18],
        61 - 0.91 * u,
      );
    } else if (f < 210) {
      const u = (t - 157 / 30) / 1.77;
      m.root.visible = false;
      lens(
        [0.14 + 0.14 * u, 1.18 + 0.44 * u, -1.87 + 0.18 * u],
        [-0.618 + 0.135 * u, 1.53 + u * 0.026, -0.155],
        52,
        -0.036,
      );
    } else if (f < 330) {
      const wide = f >= 268,
        u = S(7, 8.72, t),
        sag = S(8.82, 9.53, t),
        glance = S(9.6, 10.5, t);
      m.root.position.set(-0.35, 3.86 - 0.21 * sag + 0.19 * glance, -6.19);
      m.root.scale.setScalar(0.255);
      m.root.rotation.y = 0.08;
      m.head.rotation.set(
        0.54 - 0.47 * glance,
        0.14 - 0.28 * glance,
        -0.18 - 0.16 * sag + 0.46 * glance,
      );
      m.body.rotation.z = -0.08 * sag;
      m.head.position.y = -0.55 * sag;
      m.expression(
        0.72 - 0.58 * pulse(t, 9.43, 0.21) + 0.22 * glance,
        -0.51,
        0.98,
      );
      m.limbs.forEach(
        ({ foot }) => (foot.position.y = -m.root.position.y / 0.255 + 1.54),
      );
      const arm = m.limbs[1];
      arm.arm.rotation.set(-0.59 - 0.18 * u, 0, 0.08);
      arm.fore.rotation.set(0.36 + 0.13 * u, 0, -0.19);
      arm.hand.rotation.set(0.126, 0, -0.24);
      m.limbs[0].arm.rotation.z = -0.65 + 0.36 * sag;
      m.limbs[0].fore.rotation.x = -1.25 - 0.63 * sag;
      if (!wide) {
        const lift = S(7.42, 8.37, t);
        m.head.position.set(
          0.31 * (1 - lift),
          -8.35 * (1 - lift),
          8.84 * (1 - lift),
        );
        m.head.rotation.set(0.08 + 0.39 * lift, 0.065, -0.52 + 0.45 * lift);
        m.expression(0.045 + 0.91 * S(7.45, 7.71, t), -0.23);
        lens(
          [0.45 + 0.66 * u, 1.017 + 0.5 * u, 0.43],
          [0.38, 1.376 - 0.39 * u, -2.91],
          60,
          0.039 - 0.05 * u,
        );
      } else {
        actor.position.set(-1.12, 0, -1.68);
        actor.rotation.y = 2.67;
        lens([0.49 - 0.42 * glance, 1.31, 3.63], [-0.18, 2.21, -4.68], 63);
      }
    } else if (f < 450) {
      land(t, home);
      if (f < 391) {
        const u = S(11, 13.03, t);
        lens(
          [-9 + u * 2, 0.73 + 0.12 * u, 6.13],
          [1.79, 12.86 - 6.31 * u, -9],
          57,
          -0.074 + 0.055 * u,
        );
      } else {
        const u = S(13, 15, t);
        lens(
          [-13.36 + 1.52 * u, 2.12 - u * 0.26, -1.43 - u * 1.29],
          [1.58, 4.57 - 1.78 * u, -9],
          57,
        );
      }
    } else if (f < 660) {
      if (ship) land(t, home);
      const u = S(15, 22, t);
      if (f < 496)
        lens([-13.88, 6.84 + 3 * u, -1.02 + 6 * u], [0.4, 1.84, -9], 55);
      else if (f < 515)
        lens(
          [-4.23, 1.25 + S(16.53, 17.16, t) * 0.35, -4.69],
          [-2.57, 0.61, -6.68],
          59,
        );
      else if (f < 536) lens([-10.21, 2.4 + 2 * u, 0.47], [0, 1.62, -9], 63);
      else if (f < 587) lens([-6.66 + 4.2 * u, 4.63, 5.37], [0, 1.54, -9], 56);
      else if (f < 640) lens([-8.93, 6.42 - 0.92 * u, 3.91], [0, 2.63, -9], 61);
      else
        lens([-6.72 + S(21.33, 22, t) * 0.46, 2.05, 3.61], [0, 1.53, -9], 59);
    } else if (f < 736) {
      const u = S(22.18, 23.36, t),
        turn = S(23.04, 23.74, t),
        walk = S(23.4, 24.58, t);
      const size = 0.238 - 0.192 * u + 0.016 * pulse(t, 22.21, 0.124);
      // Alternating stance intervals in world metres. Step targets include each stair.
      const phase = walk * PI * 12;
      const groundAt = (distance) =>
        0.073 *
        (S(1.37, 1.55, distance) +
          S(1.67, 1.86, distance) +
          S(2, 2.16, distance));
      const ground = groundAt(2.79 * walk);
      m.root.scale.setScalar(size);
      m.root.position.set(
        -0.27 + 0.27 * turn,
        ground + 14.95 * size + 0.013 * Math.abs(sin(phase)),
        -4.03 - 2.79 * walk,
      );
      m.root.rotation.y = turn * PI;
      m.head.rotation.set(
        0.16 - 0.29 * turn,
        0.23 * sin(t * 6),
        -0.13 + 0.16 * u,
      );
      m.expression(0.95 - 0.8 * pulse(t, 22.76, 0.16), -0.26);
      for (let { arm, foot, s } of m.limbs) {
        arm.rotation.z = s * (0.31 + 0.8 * sin(PI * u));
        arm.rotation.x = -0.23 + 0.33 * sin(phase) * s;
        const step = walk * 12,
          sign = s > 0 ? 0 : 1;
        const n = Math.floor((step - sign) * 0.5) * 2 + sign;
        const start = n >= 12 ? 12 : Math.max(0, n - 0.5),
          finish = n >= 10 ? 12 : n + 1.5;
        const swing = S(n, n + 1, step),
          distance = (2.79 * (start + (finish - start) * swing)) / 12;
        const lift = Math.sin(PI * swing) * 0.113;
        foot.position.y +=
          (lift + groundAt(distance) - ground - 0.013 * Math.abs(sin(phase))) /
          size;
        foot.position.z += (distance - 2.79 * walk) / size;
      }
      spiral.position.copy(m.root.position);
      spiral.position.y = ground - 0.046;
      spiral.scale.set(10 * size, 23.54 * size, 10 * size);
      spiral.rotation.y = t * 8;
      for (let item of spiral.children)
        item.material.opacity = sin(u * PI) * 0.88;
      if (f < 704)
        lens(
          [-1.33 + 0.89 * u, 1.55 - 0.67 * u, 5.85 - 2.82 * u],
          [-0.18, 2.8 - 1.79 * u, -4.73],
          54,
        );
      else
        lens(
          [0.57 - 0.23 * walk, 0.668 + 0.26 * walk, -0.62 - 2.83 * walk],
          [0, 0.835, -5.82 - walk * 0.78],
          48,
        );
    } else {
      const u = S(24.55, 25.53, t),
        surprise = S(26.15, 26.68, t),
        sip = pulse(t, 25.4, 0.49);
      m.root.scale.setScalar(0.058);
      m.root.position.set(-1.514, 1.326 - 0.044 * u + 0.032 * surprise, -9.305);
      m.head.rotation.set(
        0.043 - 0.16 * u + 0.23 * surprise,
        0.22 - 0.46 * surprise,
        0.15 - 0.34 * u + 0.19 * surprise,
      );
      m.expression(
        0.76 - 0.63 * u + surprise * 0.96,
        -0.31,
        1.08 + surprise * 0.83,
      );
      for (const { foot, s, arm, fore } of m.limbs) {
        foot.position.set(s * 2.39, -9.36, 5.05);
        arm.rotation.set(-0.28 - sip * 0.55, 0, s * 0.36);
        fore.rotation.set(-1.03 - sip * 0.26, 0, -s * 0.94);
      }
      mug.position
        .copy(m.root.position)
        .add(vec(0.017, -0.393 + 0.124 * sip, 0.36));
      for (const arm of m.limbs)
        hold(arm, vec(arm.s * 2.41 + 0.29, -5.94 + 2.12 * sip, 5.48));
      mug.rotation.set(-0.23 * sip, 0, -0.054);
      if (f < 756)
        lens(
          [-2.56, 1.45, -8.48],
          [1.55, 1.46, -7.36 - S(24.53, 25.2, t) * 0.76],
          75,
        );
      else if (f < 780)
        lens(
          [-0.462 - 0.19 * u, 1.164 + 0.063 * u, -7.53],
          [-1.51, 1.153, -9.31],
          65,
        );
      else if (f < 803)
        lens([-1.52, 1.34, -7.48 + 0.44 * surprise], [-1.5, 1.31, -9.3], 53);
      else {
        const d = Math.pow(S(26.74, 29.98, t),.58),
          z = -5.11 + 16.46 * d;
        lens(
          [-1.53 + 1.43 * d, 1.41 + 5.09 * d, z],
          [-1.53 + 1.56 * d, 1.25 + 3.53 * d, -9.25],
          59,
        );
      }
    }
  }
  return {
    scene,
    camera,
    pose,
    actor,
    terrain,
    monster: m,
    bed,
    freighter,
    plume,
    exhaust,
  };
}
