import * as T from "three";
const { sin, cos, PI, pow } = Math;
const vec = (...xyz) => new T.Vector3(...xyz);
const clamp = (t) => Math.min(1, Math.max(0, t));

// Continuous parametric patches. Coordinates are in metres around the eye line.
function patch(parent, material, n, m, point) {
  const positions = [],
    uv = [],
    indices = [];
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      positions.push(...point(i / n, j / m));
      uv.push(i / n, j / m);
      if (i < n && j < m) {
        const a = j * (n + 1) + i,
          b = a + n + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const obj = new T.Mesh(g, material);
  parent.add(obj);
  return obj;
}
// Swept, fluted keratin growth with a taper and asymmetric section.
function blade(parent, material, points, radius, depth = 1, grooves = 0) {
  const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)));
  const steps = 48,
    frames = curve.computeFrenetFrames(steps, false);
  const path = curve.getSpacedPoints(steps);
  return patch(parent, material, 24, steps, (u, t) => {
    const i = Math.round(steps * t),
      a = u * PI * 2;
    const r =
      radius *
      pow(1 - t, 0.72) *
      (0.58 + 0.64 * sin(PI * pow(t, 0.52))) *
      (1 + grooves * (0.09 * cos(8 * a) + 0.05 * sin(110 * t + sin(3 * a))));
    return path[i]
      .clone()
      .addScaledVector(frames.normals[i], cos(a) * r)
      .addScaledVector(frames.binormals[i], sin(a) * r * depth)
      .toArray();
  });
}
export function guardian(scene, stone, albedo) {
  const root = new T.Group(),
    head = new T.Group();
  scene.add(root);
  root.add(head);
  const make = (color, roughness, metalness, normal) => {
    const m = new T.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      side: T.DoubleSide,
      normalMap: stone,
      normalScale: new T.Vector2(normal, normal),
    });
    return m;
  };
  const hide = make(0x30293f, 0.63, 0.15, 0.56),
    shell = make(0x514967, 0.43, 0.44, 0.32);
  const horn = make(0x73677f, 0.37, 0.54, 0.26),
    socket = make(0x0c0817, 0.68, 0.09, 0.2);
  hide.map = albedo;
  hide.color.setHex(0x554866);
  shell.map = albedo;
  shell.color.setHex(0x9889b3);
  const eyes = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { fire: { value: 1 } },
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float fire;
      void main(){
        vec2 p=(v-.5)*2.; p.y*=.56;
        float a=atan(p.y,p.x),d=length(p);
        float fibers=.5+.23*sin(61.*a+sin(91.*d))+.2*cos(113.*a-5.*d);
        float iris=1.-smoothstep(.35,.71,d);
        float pupil=smoothstep(.065,.118,length(vec2(p.x,p.y*.23)));
        float caustic=exp(-22.*abs(d-.34));
        vec3 color=mix(vec3(.34,.006,1.8),vec3(1.65,.38,4.5)*(fibers+.64),iris);
        color+=vec3(2.2,1.,3.)*caustic;
        color*=pupil*(1.-.8*pow(abs(v.y*2.-1.),3.));
        gl_FragColor=vec4(color*fire,1.);
      }`,
  });
  // Muzzle tapers into the jaw. Brow and temporal ridges displace the skull itself.
  patch(head, hide, 224, 128, (u, v) => {
    const a = (u - 0.5) * 2 * PI,
      b = (v - 0.5) * PI,
      h = sin(b),
      w = cos(b);
    let x = 6.18 * sin(a) * w * (0.91 + 0.24 * h),
      y = 5.6 * h - 0.21;
    const face = clamp(cos(a) * 2),
      q = Math.abs(x);
    let z =
      4.1 * cos(a) * w +
      face *
        (1.14 * Math.exp(-q * q * 0.42 - (y + 1.3) ** 2 * 0.18) -
          1.18 * Math.exp(-((q - 2.35) ** 2) * 0.52 - y * y * 0.95) +
          0.14 * sin(9 * q + 2 * y) * Math.exp(-0.32 * q));
    const wrinkle =
      0.065 * sin(52 * a + sin(7 * b) * 2) + 0.039 * cos(77 * b + sin(a * 10));
    return [x + wrinkle * sin(a), y, z + wrinkle * w];
  });
  // Shape the reveal independently of the sunlit foreground.
  const reveal = { value: 0 };
  for (const mat of [hide, horn, shell, socket]) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.reveal = reveal;
      shader.fragmentShader =
        "uniform float reveal;\n" +
        shader.fragmentShader.replace(
          "#include <fog_fragment>",
          `
        #include <fog_fragment>
        float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
        gl_FragColor.rgb*=mix(.245,.91,reveal)+.3*edge;
        gl_FragColor.rgb+=edge*vec3(.014,.006,.036);
      `,
        );
    };
  }
  const lids = [];
  for (const s of [-1, 1]) {
    const sweep = (mat, pts, r, d = 1, f = 0.55) =>
      blade(
        head,
        mat,
        pts.map(([x, y, z]) => [x * s, y, z]),
        r,
        d,
        f,
      );
    // Main crescent horns, swept secondary horns and cheek vanes.
    sweep(
      horn,
      [
        [3.63, 2.1, 0.55],
        [5.36, 3.86, 0.36],
        [6.39, 5.35, -0.4],
        [6.45, 7.12, -1.2],
        [5.85, 8.59, -0.55],
      ],
      1.32,
      0.89,
      1,
    );
    sweep(
      shell,
      [
        [3.47, 2.68, 1.45],
        [4.44, 4.17, 1.52],
        [4.49, 5.95, 0.82],
        [4.08, 6.75, 0.63],
      ],
      0.68,
      0.68,
    );
    for (let k = 0; k < 7; k++) {
      const t = k / 6;
      sweep(
        k % 2 ? shell : hide,
        [
          [3.6 - t, -2.7 + 5 * t, 1.28],
          [5.2, -2.9 + 6 * t, 1.26],
          [6.42 + 0.7 * sin(t * PI), -3.3 + 7.3 * t, 0.09],
          [7.1 + sin(t * PI), -4.5 + 10 * t, -1.5],
        ],
        0.77,
        0.49,
      );
    }
    for (let k = 0; k < 5; k++) {
      const x = 0.27 + k * 0.62;
      sweep(
        k % 2 ? shell : hide,
        [
          [x, 0.36 + 0.35 * k, 3.94 - 0.24 * k],
          [x * 1.12, 2.1 + 0.22 * k, 3.5 - 0.25 * k],
          [x * 1.15, 4.2, 2.27 - 0.24 * k],
          [x * 1.23, 5.65 + 0.65 * cos(k * 1.2), 0.2],
        ],
        0.59,
        0.6,
      );
    }
    // Conforming orbital rims with a concave inner corner and raised temple.
    const eye = new T.Group();
    head.add(eye);
    eye.position.set(s * 2.27, 0, 3.95);
    lids.push(eye);
    function lens(m, r, z) {
      patch(eye, m, 64, 20, (u, v) => {
        const x = 2 * u - 1,
          y = (2 * v - 1) * pow(Math.max(0.00001, sin(PI * u)), 0.8);
        return [
          s * r * x,
          0.42 * x + r * 0.455 * y,
          z - 0.39 * x - 0.34 * x * x + 0.19 * (1 - y * y),
        ];
      });
    }
    lens(socket, 1.68, -0.08);
    lens(eyes, 1.285, 0.14);
    sweep(
      shell,
      [
        [0.21, 0.36, 4.42],
        [1.08, 0.51, 4.47],
        [2.59, 1.15, 4],
        [4.38, 1.53, 3.01],
        [6.25, 2.84, 1.36],
      ],
      0.68,
      0.85,
    );
    sweep(
      horn,
      [
        [0.57, -0.41, 4.43],
        [1.52, -0.91, 4.38],
        [2.89, -0.68, 4.03],
        [4.18, 0.04, 3.24],
        [5.54, 1.01, 2.19],
      ],
      0.29,
      0.8,
    );
    for (let k = 0; k < 6; k++) {
      const t = k / 5;
      sweep(
        k % 2 ? shell : hide,
        [
          [0.59 + 0.22 * t, -0.89 - 3.05 * t, 4.78 - 1.65 * t * t],
          [1.74, -1.46 - 2.82 * t, 4.05 - 1.25 * t * t],
          [3.32, -1.15 - 2.48 * t, 3.37 - 0.94 * t],
          [5.33 - 0.62 * t, -0.12 - 3.59 * t, 1.81],
          [6.57 - 1.58 * t, -0.32 - 5.26 * t, 0.3],
        ],
        0.464,
        0.67,
      );
    }
    sweep(
      shell,
      [
        [0.19, 0.17, 4.69],
        [0.36, -1.13, 5.11],
        [0.47, -2.34, 4.85],
        [0.19, -3.5, 4.24],
      ],
      0.38,
      0.68,
    );
    const spill = new T.PointLight(0x9f28ff, 5, 5);
    spill.position.set(s * 2.24, 0, 5.09);
    head.add(spill);
    for (let i = 0; i < 9; i++) {
      const x = i * 0.78;
      blade(
        root,
        i % 2 ? hide : shell,
        [
          [s * (2 + x), -12, -2],
          [s * (3 + x), -7, -0.55],
          [s * (4 + x), -5 - 0.066 * x * x, -1],
          [s * (5.8 + x), -3.3 - 0.13 * x * x, -2.4],
        ],
        1.7,
        0.84,
        0.65,
      );
    }
  }
  const mantle = root.children.filter((o) => o !== head);
  const limbs = [];
  function segment(parent, x, y, z, w, h, d, m) {
    const part = new T.Group();
    parent.add(part);
    part.position.set(x, y, z);
    patch(part, m, 40, 24, (u, v) => {
      const a = u * PI * 2,
        b = (v - 0.5) * PI;
      const r = cos(b) * (1 + 0.031 * cos(12 * a) + 0.017 * sin(v * 53));
      return [w * sin(a) * r, h * sin(b), d * cos(a) * r];
    });
    return part;
  }
  const body = new T.Group();
  root.add(body);
  segment(body, 0, -8, 0, 5.04, 5.72, 3.51, hide);
  for (let i = 0; i < 5; i++) {
    const w = 4.35 - 0.25 * i;
    blade(
      body,
      i % 2 ? shell : hide,
      [
        [-w, -5.8 - i * 1.33, 1],
        [0, -6.4 - i * 1.35, 3.38 - i * 0.135],
        [w, -5.8 - i * 1.33, 1],
      ],
      0.696,
      0.82,
      0.54,
    );
  }
  for (const s of [-1, 1]) {
    const arm = new T.Group(),
      fore = new T.Group(),
      hand = new T.Group();
    body.add(arm);
    arm.position.set(s * 4.02, -6, 0.15);
    arm.add(fore);
    fore.position.set(0, -3.32, 0);
    fore.add(hand);
    hand.position.set(0, -3.39, 0);
    segment(arm, 0, -1.27, 0, 1.75, 2.9, 1.7, hide);
    segment(fore, 0, -1.26, 0, 1.32, 2.47, 1.4, shell);
    segment(hand, 0, 0, 0, 1.24, 1.43, 1.01, hide);
    for (let j = -1; j < 2; j++)
      blade(
        hand,
        horn,
        [
          [j * 0.61, -0.36, 0.19],
          [j * 0.72, -1.23, 0.36],
          [j * 0.6, -(j === 0 ? 2.86 : 1.84), 0.78],
        ],
        0.462,
        1,
        0.52,
      );
    for (let j = 0; j < 3; j++)
      blade(
        arm,
        shell,
        [
          [0, -0.55 - j * 0.94, 0],
          [s * 1.51, -0.23 - j * 0.94, -0.34],
          [s * 2.27, 0.42 - j * 0.94, -0.92],
        ],
        0.83,
        0.78,
        0.44,
      );
    const foot = segment(root, s * 2.08, -13.49, 0.38, 1.96, 1.59, 2.38, hide);
    for (let j = -1; j < 2; j++)
      segment(foot, j * 0.9, -0.5, 1.72, 0.54, 0.7, 0.84, shell);
    limbs.push({ arm, fore, hand, foot, s });
  }
  const base = patch(root, hide, 112, 42, (u, v) => {
    const a = u * 2 * PI,
      span = 6 + 7 * (1 - v);
    return [span * sin(a), -18 + 16 * v, span * 0.49 * cos(a) - 2];
  });
  root.traverse((o) => {
    if (o.isMesh && !o.material.isShaderMaterial) o.castShadow = true;
  });
  const spill = head.children.filter((o) => o.isLight);
  function pose(t, e = 1, compact = false) {
    base.visible = !compact;
    body.visible = compact;
    root.scale.setScalar(1);
    root.rotation.set(0, 0, 0);
    body.rotation.set(0, 0, 0);
    head.position.set(0, 0, 0);
    for (let item of mantle) item.visible = !compact;
    for (const { arm, fore, hand, foot, s } of limbs) {
      foot.visible = compact;
      foot.position.set(s * 2.08, -13.49, 0.38);
      arm.rotation.set(-0.1, 0, s * (0.32 + 0.043 * sin(t * 3)));
      fore.rotation.set(-0.46, 0, -s * 0.2);
      hand.rotation.set(0, 0, 0);
    }
    for (const l of spill) l.intensity = compact ? 0.008 : 5;
    reveal.value = e;
    root.position.set(0.31 - 0.15 * e, 11.54 + 2.69 * e, -29 + 3.5 * e);
    head.rotation.set(0.09 + 0.16 * e, 0.105 - 0.18 * e, -0.058 + 0.121 * e);
    for (const lid of lids) lid.rotation.z = 0;
    for (const lid of lids) lid.scale.y = 0.64 + 0.4 * e + 0.04 * sin(t * 3);
    eyes.uniforms.fire.value = 1.06 + 0.43 * e + 0.085 * sin(6 * t);
  }
  function expression(blink, tilt = 0, fire = 1.22) {
    for (let i = 0; i < 2; i++) {
      lids[i].scale.y = Math.max(0.052, blink);
      lids[i].rotation.z = (i ? 1 : -1) * tilt;
    }
    eyes.uniforms.fire.value = fire;
  }
  return { root, head, body, limbs, pose, expression, spill };
}
