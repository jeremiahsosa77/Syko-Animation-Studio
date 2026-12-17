# Architecture and operations

The root is a preserved Lunar production. Independent shorts use tools/studio.py and a minimal canvas host in tools/stage.html. They share the installed Three.js, local Chrome, Python libraries, Kokoro weights and bundled FFmpeg. Blender remains a source asset editor. No persistent server is required.

## Project contract

Use projects/ID with alphanumeric, dash or underscore IDs. Keep brief.md, script.md, storyboard.md and progress.md next to project.json. Store approvals and test evidence in progress.md.

- project.json contains title, stage, frames and optional width, height, fps and look. Defaults are 1080 × 1920 and 30 fps. Use even 9:16 dimensions, positive integer fps through 60 and a positive integer frame count chosen for the story. Runtime is frames divided by fps. Record approval before changing stage. scaffold allows validation alone. preview enables auditions and preview renders. approved also enables master frames and delivery.
- timeline.json is an ordered array of unique shots like `{"id":"S01","start":0,"end":48,"assets":["assets/set.glb"],"seed":1}`. Cover the whole timeline without gaps or overlaps once staged for picture. All intervals use zero-based start and exclusive end, including command-line ranges. Auditions may precede scene implementation.
- scenes/S01.js exports async create({canvas, base, scene, fps, look}). Return an object with draw(absoluteFrame, localFrame) and optional dispose(). Await loaders before drawing. Import three or three/addons/ through the local import map. Resolve assets against base. Use canvas dimensions, deterministic seeds and absolute poses. Choose exposure, grade and bloom in the project. The host applies no look. Keep shared JS inside the project's shared/ directory. Release GPU resources on dispose.
- assets/ contains local source and runtime files. Declare every scene dependency including textures and GLTF sidecars. Use [licenses.json](ASSET_LIBRARY.md) for visual and audio records. Example entry for a project-owned file, before approval, is `"assets/set.glb": {"source":"Creator, source file set.blend","license":"Original","credit":"Creator","approved":false}`. After review add the lowercase sha256 and set approved to true.
- audio/cast.json contains voices keyed by speaker, each with styles (local Kokoro model names mapped to blend weights) and rate. Each lines entry needs a unique id, speaker, text and speed. Optional accent en-us or manual phones can guide pronunciation. Use a separate speaker key for each profile. Auditions produce WAVs and sample offsets in audio/auditions/TAKE. Place approved material in the production mix separately.
- audio/stems/ holds dialogue.wav, music.wav, effects.wav and ambience.wav. Provide silent tracks for unused stems. Supply stereo 48 kHz files of round(frames × 48000 / fps) samples per channel, pre-automated to sum at unity. Keep the mix below clipping.
- captions/events.json holds ordered nonoverlapping entries like `{"start":2,"end":11,"text":"Example"}`. Use one plain-text line per cue. The tool writes SRT and burns at frame centers. Empty events omit the captioned edition.

## Commands for a future authorized project

Run from the repository root. Substitute the project ID, shot and take names. Each new take must have a fresh name. Validate first. Use master only after approval and select the smallest necessary range.

```powershell
python tools/studio.py ID validate
python tools/studio.py ID audition --take cast01
python tools/studio.py ID preview --hook --take hook01
python tools/studio.py ID preview --scene S01 --take shot01
python tools/studio.py ID preview --range 46 50 --take cut01
python tools/studio.py ID master --scene S01
python tools/studio.py ID master --range 46 50 --refresh
python tools/studio.py ID deliver --take v01
python tools/studio.py ID verify --take v01
```

Preview defaults to the first two seconds. It creates a silent 360 × 640 MP4 and numbered contact sheet under exports/TAKE. Both preview and master accept --all for an explicitly requested full pass. Master only populates .cache. Delivery requires every compatible master frame, produces picture.mp4, mix.wav, clean.mp4, captions.srt and, with cues, captioned.mp4. It runs verify automatically. For external edits check a separate take against the corresponding approved timeline and stems. Preserve completed takes separately from Git.

## Reuse and QA boundaries

Frame keys include project config, size, scene data and code, declared asset hashes, shared JS, lockfile, host and tool. The renderer checks PNG hashes and dimensions and repeats selection and scene endpoints out of order. Failed repeats invalidate stamps. A changed scene invalidates that scene as a unit. Render its complete range before delivery. Unchanged PNGs and a hashed silent encode survive caption and stem edits. Use --refresh after driver, browser or local dependency changes. Undeclared imports and hardware versions are outside the cache key. Use trusted local modules only.

Verification checks decoded dimensions, nominal rate, frame count, persistent dark edge strips, sample count, peak, waveform correlation and lag, matching decoded audio and caption differences on every downscaled frame. Border and caption thresholds are heuristics. Dark compositions or compression can trigger false positives. Review adjacent word swaps, font coverage, geometry, UI clearance, loudness, real playback and final publication files manually. Validation alone cannot certify the edit or rights.
