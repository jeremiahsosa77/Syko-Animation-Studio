import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mat, mesh, group, V } from "./cast.js";
import { room } from "./room.js";
import { court, landing } from "./exterior.js";
import { create as phoneView } from "./direct.js";
import { random } from "./detail.js";
const { sin, cos, PI } = Math,
  S = T.MathUtils.smoothstep;
export function phone(w, floor) {
  const holder = group(w),
    c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d"),
    map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  mesh(
    holder,
    new RoundedBoxGeometry(0.078, 0.154, 0.012, 5, 0.006),
    mat(0x1e262b, 0.2),
  );
  mesh(
    holder,
    new T.PlaneGeometry(0.072, 0.147),
    new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }),
    0,
    0,
    0.0063,
  );
  holder.rotation.set(-PI / 2, 0, floor ? -0.26 : 0.17);
  const spill = new T.PointLight(0x8fc4ef, 0.005, 0.33);
  holder.add(spill);
  spill.position.z = 0.039;
  return (f) => {
    const voicemail = f >= 1985,
      ring = f < 454;
    const vibrate = ring ? 0.0011 * sin(f * 2.62) : 0;
    if (floor) holder.position.set(4.13 + vibrate, 0.0069, 4.27);
    else holder.position.set(3.66 + vibrate, 0.868, 4.003);
    ctx.clearRect(0, 0, 512, 1024);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 1024, 36);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 360, 1024);
    g.addColorStop(0, voicemail ? "#182d3a" : "#264459");
    g.addColorStop(1, "#040c17");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 1024);
    function label(msg, x, y, size, col = "#f1f5fa") {
      ctx.font = "bold " + size + "px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = col;
      ctx.fillText(msg, x, y);
    }
    function button(x, y, bg, txt) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, 49, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(txt == "Decline" || txt == "End" ? 0.0 : -0.92);
      ctx.strokeStyle = "white";
      ctx.lineCap = "round";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-23, 5);
      ctx.quadraticCurveTo(0, -17, 23, 5);
      ctx.stroke();
      ctx.restore();
      label(txt, x, y + 91, 26);
    }
    label(voicemail ? "1:14" : "1:13", 62, 51, 22);
    label("LTE", 448, 51, 20);
    label(
      voicemail ? "LIVE VOICEMAIL" : ring ? "INCOMING CALL" : "SPEAKER",
      256,
      155,
      30,
      "#b0d2e5",
    );
    label("Mom", 256, 282, 84);
    if (voicemail) {
      label("1 missed call", 256, 352, 32);
      for (let j = 0; j < 39; j++) {
        const h =
          7 +
          (f > 1998 && f < 2123
            ? Math.abs(66 * sin(j * 3.2 + f * 0.24) * sin(j * 0.44 + f * 0.19))
            : 0);
        ctx.fillStyle = "#88d7e3";
        ctx.fillRect(48 + j * 10.8, 548 - h, 6, h * 2);
      }
      label("Recording", 256, 673, 31);
      button(256, 829, "#189666", "Answer");
    } else if (ring) {
      button(119, 829, "#cf4146", "Decline");
      button(393, 829, "#289868", "Answer");
    } else {
      label("00:" + String(Math.floor((f - 454) / 30)), 256, 353, 44);
      label("Speaker on", 256, 570, 38, "#c2dddf");
      button(256, 833, "#d8394a", "End");
    }
    ctx.restore();
    map.needsUpdate = true;
  };
}
