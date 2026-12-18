import * as T from "three";
const { sin, cos, PI, abs, exp } = Math;
export function random(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function surface(size, paint) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d"), size);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
// Sweep flattened, tapered fibers in a transported local frame along curl guides.
export function groom(head) {
  const rng = random(307),
    v = [],
    idx = [],
    color = [],
    norm = [];
  const vec = (...a) => new T.Vector3(...a);
  function bundle(path, width, count, steps = 36) {
    const curve = new T.CatmullRomCurve3(path.map((p) => vec(...p)));
    const pts = curve.getPoints(steps),
      axis = vec(0, 1, 0),
      frames = [];
    for (let j = 0; j <= steps; j++) {
      const tan = pts[Math.min(steps, j + 1)]
        .clone()
        .sub(pts[Math.max(0, j - 1)])
        .normalize();
      const across = vec().crossVectors(axis, tan).normalize();
      axis.crossVectors(tan, across).normalize();
      frames.push([across, axis.clone()]);
    }
    for (let k = 0; k < count; k++) {
      const phi = rng() * 6.28,
        ph = rng() * 6.28,
        radius = width * (k === 0 ? 0 : k === 1 ? 1.35 : rng() ** 0.6),
        twist = rng() * 3 - 1.5;
      const thick =
        k === 0
          ? width * 0.35
          : k < 5
            ? width * 0.125
            : 0.000085 + rng() * 0.00017;
      const tint = new T.Color(
        [0x160f0d, 0x251813, 0x37221a, 0x42291d, 0x573422][
          k === 0 ? 0 : Math.floor(rng() ** 1.5 * 5)
        ],
      );
      let start = v.length / 3;
      for (let j = 0; j <= steps; j++) {
        let t = j / steps,
          [u, w] = frames[j],
          a = phi + t * twist;
        const taper = 0.012 + Math.pow(sin(PI * (0.18 + 0.82 * t)), 0.7);
        const r = radius * (1 + 0.48 * sin(10 * t + ph)) * (1 - 0.53 * t);
        const p = pts[j]
          .clone()
          .addScaledVector(u, cos(a) * r)
          .addScaledVector(w, sin(a) * r);
        for (let side = 0; side < 3; side++) {
          const angle = a + (side * PI * 2) / 3,
            du = cos(angle),
            dw = sin(angle);
          const normal = u
            .clone()
            .multiplyScalar(du * 0.66)
            .addScaledVector(w, dw)
            .normalize();
          const point = p
            .clone()
            .addScaledVector(u, du * thick * taper)
            .addScaledVector(w, 0.51 * dw * thick * taper);
          v.push(...point);
          norm.push(...normal);
          color.push(...tint);
          if (j) {
            const h = start + j * 3 + side,
              l = start + j * 3 + ((side + 1) % 3);
            idx.push(h - 3, l - 3, h, h, l - 3, l);
          }
        }
      }
    }
  }
  for (let i = 0; i < 148; i++) {
    const az = i * 2.4,
      sign = sin(az) > 0 ? 1 : -1,
      fr = cos(az),
      phase = rng() * 6;
    const span = fr > 0.64 ? 0.98 + rng() * 0.32 : 1.69 + rng() * 0.76;
    const path = [];
    for (let j = 0; j <= 12; j++) {
      let t = j / 12,
        lat = 0.18 + t * span,
        lon = az + sign * (0.52 * t + 0.18 * sin(10 * t + phase));
      const r = 1 + 0.095 * cos(11 * t + phase) + 0.045 * sin(16 * t + phase);
      path.push([
        0.101 * sin(lat) * sin(lon) * r,
        1.678 + 0.107 * cos(lat) * r + 0.009 * sin(t * 11 + phase),
        0.056 + 0.109 * sin(lat) * cos(lon) * r,
      ]);
    }
    bundle(path, 0.005 + rng() * 0.007, 15);
  }
  // A swept, off-center part with flyaways and longer temple curls.
  for (let side of [-1, 1])
    for (let i = 0; i < 25; i++) {
      const x = rng(),
        y = rng() * 0.032,
        z = rng() * 0.023,
        s = side;
      const knots = [
        [-0.021, 1.743, 0.106],
        [-0.02 + 0.025 * s, 1.768 + y * 0.5, 0.121],
        [0.042 * s, 1.75 + y, 0.145],
        [0.066 * s, 1.727 + y, 0.132],
        [0.052 * s, 1.697 + y, 0.143],
        [0.071 * s, 1.675 + y, 0.131],
        [0.086 * s, 1.65 + y, 0.104],
        [0.076 * s, 1.616 + y, 0.11],
      ];
      bundle(
        knots.map(([a, b, c], j) => [
          a + s * 0.023 * (x - 0.5) * sin(j * 0.87) + 0.009 * sin(6 * x + j),
          b + 0.01 * cos(11 * x + j),
          c + z - 0.012,
        ]),
        0.004 + 0.006 * rng(),
        18,
      );
    }
  for (let i = 0; i < 6; i++) {
    let x = 0.021 * rng(),
      y = 0.018 * rng();
    bundle(
      [
        [-0.017, 1.745, 0.116],
        [0.009 + x, 1.754, 0.163],
        [0.022 + x, 1.724, 0.176],
        [0.001 + x, 1.701 + y, 0.182],
        [-0.025 + x, 1.691, 0.173],
        [-0.03 + x, 1.668 + y, 0.163],
        [-0.016 + x, 1.642 + y, 0.158],
      ],
      0.0035,
      13,
    );
  }
  for (let i = 0; i < 32; i++) {
    const a = rng(),
      s = i < 14 ? -1 : 1,
      x = 0.047 * a - 0.019,
      z = 0.014 * rng(),
      y = 0.034 * rng();
    const guide = [
      [x, 1.741, 0.102],
      [x - 0.02 * s, 1.742 + y, 0.148],
      [x + 0.01 * s, 1.731 + y * 0.6, 0.162],
      [x + 0.025 * s, 1.711 + y * 0.4, 0.17],
      [x + 0.006 * s, 1.697 + y * 0.46, 0.173],
      [x + 0.005 * s, 1.679 + y * 0.51, 0.165],
      [x + 0.019 * s, 1.668 + y * 0.55, 0.161],
    ];
    bundle(
      guide.map(([a, b, c], k) => [
        a + 0.006 * sin(4 * k + z * 330),
        b + 0.003 * cos(y * 120 + k),
        c + z,
      ]),
      0.003 + rng() * 0.004,
      11,
    );
  }
  const geo = new T.BufferGeometry();
  for (let [key, arr] of Object.entries({ position: v, normal: norm, color }))
    geo.setAttribute(key, new T.Float32BufferAttribute(arr, 3));
  geo.setIndex(idx);
  const locks = new T.Mesh(
    geo,
    new T.MeshPhysicalMaterial({
      vertexColors: true,
      specularIntensity: 0.31,
      roughness: 0.69,
      side: T.DoubleSide,
    }),
  );
  locks.name = "Chestnut";
  head.add(locks);
}
export function finish(skins) {
  const rng = random(982);
  const pores = surface(1024, (c, d) => {
    c.fillStyle = "#faf8f6";
    c.fillRect(0, 0, d, d);
    for (let i = 0; i < 185000; i++) {
      c.fillStyle = rng() > 0.75 ? "#b7826e32" : "#825c4117";
      c.fillRect(rng() * d, rng() * d, 1.3, 1.3);
    }
    for (let i = 0; i < 5000; i++) {
      const x = rng() * 0.14 - 0.07,
        y = 1.524 + rng() * 0.081;
      if (
        (y > 1.581 && abs(x) < 0.044) ||
        (y > 1.556 && abs(x) < 0.027 && y < 1.576)
      )
        continue;
      if (y > 1.57 && abs(x) > 0.021 && abs(x) < 0.04) continue;
      c.strokeStyle = "rgba(69,43,36," + (0.1 + rng() * 0.35) + ")";
      c.lineWidth = 0.8 + rng();
      c.beginPath();
      c.moveTo((x + 0.128) * 4000, (1.756 - y) * 4000);
      c.lineTo(
        (x + 0.128) * 4000 + Math.sign(x) * rng() * 2,
        (1.756 - y) * 4000 + 1 + rng() * 4,
      );
      c.stroke();
    }
  });
  const weave = surface(256, (c, d) => {
    c.fillStyle = "#cecfd2";
    c.fillRect(0, 0, d, d);
    for (let i = 0; i < d; i += 3)
      for (let j = 0; j < d; j += 3) {
        c.fillStyle = rng() > 0.5 ? "#9e9fa7" : "#77787d";
        c.fillRect(i, j + (i % 2), 1, 2);
      }
  });
  // Fair matching garment and skin border loops together in rest space.
  const links = new Map(),
    key = (a, i) => [a.getX(i), a.getY(i), a.getZ(i)].join(",");
  for (const o of skins) {
    const a = o.geometry.attributes.position,
      ix = o.geometry.index.array,
      edges = new Map();
    for (let i = 0; i < ix.length; i += 3)
      for (let j = 0; j < 3; j++) {
        const u = ix[i + j],
          v = ix[i + ((j + 1) % 3)],
          k = Math.min(u, v) * a.count + Math.max(u, v);
        if (edges.has(k)) edges.delete(k);
        else edges.set(k, [u, v]);
      }
    for (const [u, v] of edges.values())
      for (const [i, j] of [
        [u, v],
        [v, u],
      ]) {
        if (a.getY(i) > 1.495 || a.getY(i) < 0.08) continue;
        const id = key(a, i);
        if (!links.has(id))
          links.set(id, {
            p: new T.Vector3().fromBufferAttribute(a, i),
            to: new Set(),
            verts: [],
          });
        links.get(id).to.add(key(a, j));
        links.get(id).verts.push([a, i]);
      }
  }
  for (let pass = 0; pass < 5; pass++) {
    for (const b of links.values()) {
      const ns = [...b.to].map((k) => links.get(k)).filter(Boolean);
      if (ns.length === 2)
        b.next = b.p.clone().lerp(ns[0].p.clone().lerp(ns[1].p, 0.5), 0.53);
    }
    for (const b of links.values()) if (b.next) b.p = b.next;
  }
  for (const b of links.values())
    for (const [a, i] of b.verts) a.setXYZ(i, ...b.p);
  for (let o of skins) {
    const g = o.geometry,
      m = o.material,
      a = g.attributes.position,
      col = g.attributes.color,
      normal = g.attributes.normal;
    const uv = [],
      skin = m.name === "Skin",
      tee = m.name === "Jersey";
    const smooth = T.MathUtils.smoothstep;
    if (!skin) tailor(o, tee);
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i),
        y = a.getY(i),
        z = a.getZ(i),
        r = abs(x);
      const tint = new T.Color().fromBufferAttribute(col, i);
      if (skin) {
        uv.push(
          (x + 0.128) / 0.256,
          y > 1.51 && z > 0.084
            ? (y - 1.5) / 0.256
            : 0.815 + ((y * 0.52 + z * 0.4) % 1) * 0.145,
        );
        if (y > 1.51 && z > 0.09) {
          const fall = (cx, cy, w, h) =>
            exp(-(((r - cx) / w) ** 2 + ((y - cy) / h) ** 2));
          let lip = fall(0.003, 1.569, 0.024, 0.009);
          let orbital = fall(0.032, 1.639, 0.027, 0.014);
          tint.r *= 1 - 0.04 * orbital;
          tint.g *= 0.99 - 0.075 * orbital - 0.13 * lip;
          tint.b *= 1.04 - 0.08 * orbital;
          // Jaw hinge recedes below the mouth. Tension lifts the lower lid and softens the cheek.
          const [hinge, tension, closure, wide, brow] =
            g.morphAttributes.position;
          const chinMask = fall(0, 1.535, 0.047, 0.027);
          hinge.setZ(i, hinge.getZ(i) - 0.004 * chinMask);
          hinge.setY(i, hinge.getY(i) - 0.003 * chinMask);
          const under = fall(0.031, 1.625, 0.016, 0.005);
          wide.setZ(i, wide.getZ(i) + 0.0011 * under);
          tension.setX(
            i,
            tension.getX(i) +
              Math.sign(x) * 0.004 * fall(0.019, 1.569, 0.011, 0.01),
          );
          closure.setY(
            i,
            closure.getY(i) + 0.0023 * fall(0.021, 1.568, 0.009, 0.007),
          );
          brow.setZ(i, brow.getZ(i) + 0.0014 * fall(0.013, 1.656, 0.013, 0.01));
          const chin = fall(0.01, 1.536, 0.04, 0.018);
          const jaw = fall(0.048, 1.555, 0.024, 0.04);
          a.setXYZ(
            i,
            x * (1 + 0.087 * jaw + 0.043 * chin),
            y - 0.0015 * fall(0, 1.532, 0.032, 0.017),
            z + 0.0019 * lip + 0.001 * fall(0.042, 1.616, 0.02, 0.016),
          );
        }
      } else {
        uv.push((x + z * 0.38) * 7, y * 7);
        const neck = tee && r < 0.118 && y > 1.416;
        const edge = tee
          ? neck
            ? abs(
                y - 1.475 + 0.048 * T.MathUtils.clamp((z - 0.01) / 0.08, 0, 1),
              )
            : r > 0.225
              ? abs(y - 1.28 - 0.35 * (r - 0.3))
              : abs(y - 0.948 - 0.006 * sin(x * 22))
          : Math.min(abs(y - 0.117), abs(y - 0.95));
        let dist = tee ? 0.006 : 0.009;
        const ridge = exp(-(((edge - 0.012) / 0.003) ** 2));
        dist +=
          0.003 * ridge +
          0.003 * sin(y * 49 + sin(x * 21) * 2 + z * 24) +
          0.0024 * cos(117 * y - 24 * x + 20 * z) * sideCrease(x, y);
        dist *= smooth(edge, 0, 0.029);
        const sideFold = exp(-(((r - (tee ? 0.162 : 0.2)) / 0.018) ** 2));
        const val =
          (0.94 +
            0.04 * sin(75 * y + 15 * x + sin(z * 29)) -
            0.23 * ridge -
            0.13 * sideFold) *
          (edge < 0.007 ? 0.67 : 1);
        tint.set(tee ? 0x393941 : 0x949398).multiplyScalar(val);
        const p = new T.Vector3()
          .fromBufferAttribute(a, i)
          .addScaledVector(
            new T.Vector3().fromBufferAttribute(normal, i),
            dist,
          );
        a.setXYZ(i, p.x, p.y, p.z);
      }
      col.setXYZ(i, tint.r, tint.g, tint.b);
    }
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    m.map = skin ? pores : weave;
    m.bumpMap = m.map;
    m.bumpScale = skin ? 0.00009 : 0.00055;
    m.roughnessMap = m.map;
    m.roughness = skin ? 0.63 : 0.99;
    o.name = m.name;
  }
}

function sideCrease(x, y) {
  return 0.28 + 0.7 * Math.pow(sin(x * 26 + y * 4), 2);
}
// Relax interior edges, retain the original skin seam, then bind a separate ribbed welt.
function tailor(o, tee) {
  const g = o.geometry,
    a = g.attributes.position,
    ix = g.index.array;
  const adj = Array.from({ length: a.count }, () => new Set()),
    edges = new Map();
  for (let i = 0; i < ix.length; i += 3)
    for (let j = 0; j < 3; j++) {
      const u = ix[i + j],
        v = ix[i + ((j + 1) % 3)],
        k = Math.min(u, v) * a.count + Math.max(u, v);
      adj[u].add(v);
      adj[v].add(u);
      if (edges.has(k)) edges.delete(k);
      else edges.set(k, [u, v]);
    }
  const boundary = new Set([...edges.values()].flat());
  for (let k = 0; k < 6; k++) {
    const src = a.clone();
    adj.forEach((nb, i) => {
      if (!nb.size || boundary.has(i)) return;
      const p = new T.Vector3();
      nb.forEach((j) => p.add(new T.Vector3().fromBufferAttribute(src, j)));
      const q = new T.Vector3()
        .fromBufferAttribute(src, i)
        .lerp(p.divideScalar(nb.size), 0.52);
      a.setXYZ(i, ...q);
    });
  }
  const pos = [],
    ind = [],
    ii = [],
    ww = [],
    cols = [];
  for (let [u, v] of edges.values()) {
    const start = pos.length / 3;
    for (let i of [u, v]) {
      const p = new T.Vector3().fromBufferAttribute(a, i),
        n = new T.Vector3().fromBufferAttribute(g.attributes.normal, i);
      const collar = tee && p.y > 1.408;
      const along = new T.Vector3(0, p.y > 1.41 ? -1 : 1, 0);
      if (collar) along.set(p.x * 8, -0.6, (p.z - 0.024) * 7).normalize();
      for (let j = 0; j < 4; j++) {
        const z = p
          .clone()
          .addScaledVector(n, [0.0006, 0.003, 0.0038, 0.001][j])
          .addScaledVector(along, [-0.003, 0, 0.008, 0.012][j]);
        pos.push(...z);
        const tint = new T.Color(tee ? 0x292931 : 0x737275).multiplyScalar(
          j === 2 ? 1.45 : 0.78,
        );
        cols.push(...tint);
        for (let k = 0; k < 4; k++) {
          ii.push(g.attributes.skinIndex.getComponent(i, k));
          ww.push(g.attributes.skinWeight.getComponent(i, k));
        }
      }
    }
    for (let k = start; k < start + 3; k++)
      ind.push(k, k + 4, k + 1, k + 1, k + 4, k + 5);
  }
  const hem = new T.BufferGeometry();
  for (let [key, arr] of Object.entries({
    position: pos,
    color: cols,
    skinWeight: ww,
  }))
    hem.setAttribute(
      key,
      new T.Float32BufferAttribute(arr, key === "skinWeight" ? 4 : 3),
    );
  hem.setAttribute("skinIndex", new T.Uint16BufferAttribute(ii, 4));
  hem.setIndex(ind);
  hem.computeVertexNormals();
  const sk = new T.SkinnedMesh(
    hem,
    new T.MeshStandardMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      roughness: 0.87,
    }),
  );
  sk.name = tee ? "Crewneck and sleeve binding" : "Fleece cuffs";
  sk.frustumCulled = false;
  sk.bind(o.skeleton, o.bindMatrix);
  o.parent.add(sk);
}
