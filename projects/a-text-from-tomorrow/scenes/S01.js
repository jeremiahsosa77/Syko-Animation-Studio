import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export function create({ canvas, scene }) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  const world = new T.Scene(),
    phone = new T.Group(),
    cam = new T.PerspectiveCamera(32, 9 / 16, 0.1, 100);
  world.add(phone);
  let seed = 12;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function texture(w, h, draw) {
    let el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    draw(el.getContext("2d",{willReadFrequently:true}));
    let t = new T.CanvasTexture(el);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return new T.MeshBasicMaterial({ map: t, transparent: true });
  }
  function add(parent, geo, mat, x, y, z) {
    let m = new T.Mesh(geo, mat);
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const plane = (w, h) => new T.PlaneGeometry(w, h);
  const metal = (color) =>
    new T.MeshPhongMaterial({ color, specular: 0xd8dee9, shininess: 60 });
  const wood = texture(1400, 1400, (c) => {
    c.fillStyle = "#643421";
    c.fillRect(0, 0, 1400, 1400);
    for (let i = 0; i < 27000; i++) {
      let x = rand() * 1400,
        y = rand() * 1400,
        l = rand() * 240;
      c.strokeStyle = rand() > 0.49 ? "#f1af6021" : "#10091747";
      c.lineWidth = 0.3 + rand() ** 5 * 3;
      c.beginPath();
      for (let j = 0; j < l; j += 7)
        c.lineTo(
          x + j,
          y + 9 * Math.sin((x + j) / 160 + y / 65) + rand() * 0.8,
        );
      c.stroke();
    }
    let g = c.createRadialGradient(405, 280, 30, 580, 570, 780);
    ["#ffbf56ee", "#e6772320", "#07142c9a", "#030813fa"].forEach((v, i) =>
      g.addColorStop(i / 3, v),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, 1400, 1400);
  });
  add(world, plane(36, 36), wood, 0, 0, 0).rotation.z = 0.33;
  const shadow = texture(512, 1024, (c) => {
    c.shadowBlur = 31;
    c.shadowColor = "black";
    c.beginPath();
    c.roundRect(44, 62, 424, 890, 54);
    c.fill();
  });
  add(phone, plane(8.8, 17.5), shadow, 0.18, -0.22, 0.01);
  function shell(w, h, d, bevel) {
    const x = w / 2 - bevel,
      y = h / 2 - bevel,
      r = 0.72;
    const path = new T.Shape();
    path.absarc(x - r, y - r, r, 0, Math.PI / 2);
    path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    path.absarc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2);
    return new T.ExtrudeGeometry(path, {
      depth: d - 2 * bevel,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 6,
    }).center();
  }
  add(phone, shell(7.3, 14.9, 0.72, 0.1), metal(0x41434b), 0, 0, 0.37);
  add(phone, shell(7.2, 14.8, 0.17, 0.055), metal(0x070910), 0, 0, 0.72);
  for (let y of [2, 3.6])
    add(
      phone,
      new RoundedBoxGeometry(0.14, 1.12, 0.22, 3, 0.05),
      metal(0x717680),
      -3.66,
      y,
      0.37,
    );
  const glass = texture(900, 1860, (c) => {
    c.beginPath();
    c.roundRect(0, 0, 900, 1860, 85);
    c.clip();
    let g = c.createLinearGradient(0, 0, 350, 1860);
    g.addColorStop(0, "#263c55");
    g.addColorStop(1, "#02070f");
    c.fillStyle = g;
    c.fillRect(0, 0, 900, 1860);
    c.fillStyle = "#050911";
    c.beginPath();
    c.arc(450, 48, 18, 0, 7);
    c.fill();
    function line(t, size, x, y, color = "#f2faff", weight = 400) {
      c.font = weight + " " + size + "px Arial";
      c.fillStyle = color;
      c.fillText(t, x, y);
    }
    c.textAlign = "center";
    line("Tuesday, October 13", 44, 450, 244);
    line("11:58", 180, 450, 422);
    c.textAlign = "left";
    c.fillStyle = "#dceeff";
    c.beginPath();
    c.roundRect(34, 578, 832, 523, 54);
    c.fill();
    c.fillStyle = "#204e67";
    c.beginPath();
    c.roundRect(82, 638, 64, 48, 14);
    c.fill();
    c.beginPath();
    c.moveTo(96, 672);
    c.lineTo(93, 699);
    c.lineTo(125, 677);
    c.fill();
    line("Me", 52, 170, 681, "#152639", 700);
    line("Tomorrow", 45, 594, 681, "#923021", 700);
    line("(312) 555-0147", 46, 85, 758, "#384e68");
    const words = scene.beat.split(" ");
    line(words.slice(0, 2).join(" "), 103, 80, 908, "#091522", 700);
    line(words.slice(2).join(" "), 103, 80, 1025, "#091522", 700);
    for (let i = 0; i < 32; i++) {
      let x = rand() * 900,
        y = 1260 + rand() * 560,
        r = rand() * 90 + 21;
      const b = c.createRadialGradient(x, y, 0, x, y, r);
      b.addColorStop(0, "#719dde10");
      b.addColorStop(0.84, "#78caff29");
      b.addColorStop(1, "#538ad000");
      c.fillStyle = b;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 260; i++) {
      let x = rand() * 900,
        y = rand() * 1860;
      if (y > 480 && y < 1180) continue;
      c.fillStyle = "#b5dfff20";
      c.beginPath();
      c.ellipse(x, y, rand() * 4, rand() * 11, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = "#afc7e2";
    c.beginPath();
    c.roundRect(300, 1780, 300, 12, 6);
    c.fill();
  });
  add(phone, plane(6.93, 14.45), glass, 0, 0, 0.82);
  for (let i = 0; i < 3; i++) {
    let r = 3.5 - i * 0.21;
    add(
      world,
      new T.CylinderGeometry(r - 0.15, r, 0.29, 128),
      metal(0x583415),
      -6.9,
      10,
      0.16 + i * 0.27,
    ).rotation.x = Math.PI / 2;
  }
  const glow = texture(512, 512, (c) => {
    let g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, "#fff6baff");
    g.addColorStop(0.34, "#ffb13bce");
    g.addColorStop(0.55, "#ff7c1f50");
    g.addColorStop(1, "#ff902000");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  glow.depthWrite = false;
  add(world, plane(13, 13), glow, -6.45, 9.55, 1.2).renderOrder = 2;
  for (let [x, y, col] of [
    [-4, 7, 0xffae58],
    [4, -6, 0x99cfff],
  ]) {
    let light = new T.PointLight(col, 93);
    light.position.set(x, y, 5);
    world.add(light);
  }
  world.add(new T.AmbientLight(0xb0ccff, 0.32));
  return {
    draw(f) {
      let t = f / 59,
        buzz = f < 14 ? Math.sin((Math.PI * f) / 14) * Math.sin(f * 2.45) : 0;
      const knock = [20, 33, 46].reduce(
        (v, n) =>
          v + (f >= n ? Math.exp(-(f - n) / 2) * Math.cos((f - n) * 1.9) : 0),
        0,
      );
      phone.rotation.z = -0.145 + 0.009 * buzz;
      phone.position.x = buzz * 0.09;
      phone.position.y = 0.021 * buzz + 0.012 * knock;
      glow.opacity = 1 - 0.055 * Math.abs(knock);
      glass.color.setScalar(0.6 + 0.4 * Math.min(1, f / 4));
      cam.position.set(1.8 - t * 1.7, -10 + t * 2, 32 - t * 4.7);
      cam.lookAt(0.075 * knock, 0.63 + 0.04 * knock, 0.6);
      renderer.render(world, cam);
    },
    dispose() {
      world.traverse((m) => {
        m.geometry?.dispose();
        m.material?.map?.dispose();
        m.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
