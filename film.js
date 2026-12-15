import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

import { studio } from "./src/studio.js";
import { episode } from "./src/director.js";

const $ = (id) => document.getElementById(id);
const status = $("status"),
  seek = $("seek"),
  play = $("play"),
  replay = $("replay"),
  record = $("record");
const loop = $("loop");
const product = new URLSearchParams(location.search).has("product");
const alt = new URLSearchParams(location.search).get("hook");
const fps = 30,
  duration = product ? 14 : alt ? 3 : 30;
seek.max = duration;
if (product || alt) {
  record.textContent = `Record ${duration}s`;
  loop.parentElement.hidden = true;
}
async function init() {
  const renderer = new T.WebGLRenderer({
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  $("stage").append(canvas);
  const timeline = await (await fetch("./audio/timeline.json")).json();
  const hook = timeline.hooks.find((h) => h.id === (alt || timeline.active));
  if (!product && !hook) throw Error("Unknown hook");
  const shot = location.search.includes("portrait")
    ? await (await import("./src/pilot.js")).portrait()
    : product
      ? await studio()
      : await episode(timeline, hook);
  const ctx =
    product || new URLSearchParams(location.search).has("silent")
      ? null
      : new AudioContext({ sampleRate: 48000 });
  const bus = ctx?.createMediaStreamDestination();
  let source = null;
  const buffer = ctx
    ? await ctx.decodeAudioData(
        await (await fetch("./audio/" + (alt || "mix") + ".wav")).arrayBuffer(),
      )
    : null;
  function stopAudio() {
    if (source) {
      source.stop();
      source.disconnect();
      source = null;
    }
  }
  function cue(at) {
    if (!ctx) return;
    ctx.resume();
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.connect(bus);
    source.loop = loop.checked && !rec;
    source.loopEnd = 3;
    source.start(0, at);
  }
  const target = new T.WebGLRenderTarget(1080, 1920, {
    type: T.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, target);
  const pass = new RenderPass(shot.scene, shot.camera);
  const bloom = new UnrealBloomPass(
    new T.Vector2(1080, 1920),
    0.27,
    0.48,
    1.14,
  );
  const finish = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      strength: { value: 1 },
      fade: { value: 1 },
    },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float strength,fade;
    void main(){
      vec3 c=texture2D(tDiffuse,v).rgb;
      float vignette=1.-.48*smoothstep(.12,.57,distance(v,vec2(.5,.49)));
      vec3 grade=c*mix(vec3(.88,.92,1.07),vec3(1.08,1.,.97),smoothstep(.08,.9,c.g))*vignette;
      gl_FragColor=vec4(mix(c,grade,strength)*fade,1.);
    }`,
  });
  for (const p of [pass, bloom, finish, new OutputPass()]) composer.addPass(p);
  let time = 0,
    playing = false,
    origin = 0,
    rec = null,
    raf;
  function draw(t) {
    time = Math.max(0, Math.min(duration, t));

    shot.pose(time);
    pass.scene = shot.scene;
    pass.camera = shot.camera;
    renderer.toneMappingExposure = 1.02;
    finish.uniforms.strength.value = 1;
    finish.uniforms.fade.value = 1;
    bloom.strength = 0.195;
    composer.render(1 / fps);
    seek.value = time;
    status.textContent =
      (rec ? "Recording  ·  " : "") +
      time.toFixed(2) +
      " / " +
      duration +
      ".00 s  ·  " +
      (product ? "Studio" : hook.id + (ctx ? " · Grim" : " · Silent"));
  }
  function pause() {
    playing = false;
    stopAudio();
    cancelAnimationFrame(raf);
    play.textContent = "Play";
  }
  function tick(now) {
    const seconds = Math.max(
      0,
      ((ctx ? ctx.currentTime * 1000 : now) - origin) / 1000,
    );
    draw(loop.checked && !rec ? seconds % 3 : seconds);
    if (time >= duration) {
      pause();
      if (rec) rec.stop();
    } else raf = requestAnimationFrame(tick);
  }
  function start(at) {
    pause();
    draw(at);
    cue(at);
    origin = (ctx ? ctx.currentTime * 1000 : performance.now()) - at * 1000;
    playing = true;
    play.textContent = "Pause";
    raf = requestAnimationFrame(tick);
  }
  function enable(enabled) {
    for (const control of [play, replay, record, seek, loop])
      control.disabled = !enabled;
  }
  loop.onchange = () => {
    if (loop.checked) start(0);
    else if (playing) start(time);
  };
  replay.onclick = () => start(0);
  play.onclick = () =>
    playing ? pause() : start(time >= (loop.checked ? 3 : duration) ? 0 : time);
  seek.oninput = () => {
    pause();
    if (+seek.value >= 3) loop.checked = false;
    draw(+seek.value);
  };
  record.onclick = () => {
    const mime =
      window.MediaRecorder &&
      [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ].find((m) => MediaRecorder.isTypeSupported(m));
    if (!canvas.captureStream || !mime) {
      status.textContent = "Use the offline renderer for this browser.";
      return;
    }
    const chunks = [],
      stream = canvas.captureStream(fps);
    if (bus) stream.addTrack(bus.stream.getAudioTracks()[0].clone());
    rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 24000000,
    });
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    rec.onstop = () => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(chunks, { type: mime }));
      link.download = product
        ? "Casita-07.webm"
        : `Lunar-Madness-07-${hook.id}.webm`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 15000);
      stream.getTracks().forEach((track) => track.stop());
      rec = null;
      enable(true);
      status.textContent = "Recording finished";
    };
    enable(false);
    pause();
    draw(0);
    rec.start();
    start(0);
  };
  draw(0);
  enable(true);
  window.film = {
    renderFrame(frame) {
      if (
        rec ||
        !Number.isInteger(frame) ||
        frame < 0 ||
        frame >= fps * duration
      )
        throw Error("Invalid frame or recording active");
      pause();
      draw(frame / fps);
      return canvas.toDataURL("image/png").split(",")[1];
    },
  };
}
init().catch((err) => {
  status.textContent = "Load failed — " + err.message;
  console.error(err);
});
