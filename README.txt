LUNAR MADNESS  /  V0.4
Windows · silent · 1080 × 1920 · 30 fps · 30 seconds

WATCH

  renders\full04\film.mp4       Complete film, frames 0000–0899
  renders\opening04\film.mp4    Opening teaser, frames 0000–0089
  renders\product04\film.mp4    14-second independent Casita demonstration
  renders\full04\contact.jpg    All whole seconds and both sides of every cut
  renders\product04\contact.jpg Transport, unfolding, finished home and rooms
  renders\comet\sheet.jpg       Alternate original astronaut costume test

REVIEW.zip contains movies, review boards, ten selected PNGs and documents.
Lunar-Madness-v04.zip also contains the player, Three.js runtime, source,
Blender files, textures, build scripts and full-resolution review set.
The working directory has all frame sequences. The ZIPs omit intermediate
frames. Re-render the sequences before using check.py on a fresh extraction.

This is fictional lunar comedy. See PROGRESS.md for creative assumptions
and open review items. Include the two credit lines from ASSET_LICENSES.md
in accompanying copy when sharing the work.

PLAY

Extract the full project ZIP first. In PowerShell, from the folder with
index.html, start a server if one is not already running.

  python -m http.server 8000 --bind 127.0.0.1

Use Chrome with WebGL2 and hardware acceleration.

  http://localhost:8000/            Main film
  http://localhost:8000/?product    Isolated studio
  http://localhost:8000/?comet      Optional costume in the main film

Play/Pause holds a frame. Replay returns to the start. Drag the timeline
to scrub. Loop opening repeats the first three seconds. Record saves a
silent real-time WebM of the entire selected program. Keep the tab visible.
Real-time capture may skip frames. Use the offline command for the master.
Ctrl+C stops a server started in your terminal. Only the archived /v02/
prototype needs a CDN.

SETUP ON ANOTHER WINDOWS PC

Use free 64-bit Python 3.12 and Google Chrome. For a source-only copy
without node_modules install Node.js 22 and run npm.cmd ci. The full ZIP
includes the modules for offline playback. For rendering, run

  python -m pip install --target .production playwright==1.55.0 imageio-ffmpeg==0.8.2 pillow==13.0.0
  python tools/fetch.py

The last command checks 22 SHA-256 digests and can retrieve missing
external sources. It does not recreate the two authored GLBs.

RENDER

Keep the server running. In a second PowerShell at project root, run

  python tools/render.py --video 3 --name opening04 --frames 0 15 30 45 60 75 89
  python tools/render.py --video 14 --name product04 --url "http://localhost:8000/?product" --frames 0 60 110 128 173 218 280 314 386
  python tools/render.py --video 30 --name full04 --review
  python tools/check.py
  python tools/render.py --name comet --url "http://localhost:8000/?comet" --frames 0 159 201 302
  python tools/sheet.py comet 210 4 0 159 201 302
  python tools/package.py

Playwright drives Chrome at n/30. Each clean canvas frame is saved to
renders\<name>\NNNN.png. FFmpeg produces silent H.264, CRF 14, yuv420p.
Allow several GB for frames. Matching names are overwritten. Use another
--name for experiments. check.py decodes all three exports and makes
the contact sheets. package.py builds and CRC-tests the ZIPs.

For quick tests, use one of the following commands. The last command
requires an existing complete sequence and replaces the inclusive range
before encoding again. Use only if all other frames are unchanged.

  python tools/render.py --name stills --frames 0 45 89 90 329 450 659 780 899
  python tools/render.py --name test --review --record
  python tools/render.py --name full04 --video 30 --review --replace-range 803 899

AUTHORING

The editable EVA.blend and Freighter.blend were generated using Blender
4.3.0 through its Python module in .blender. To regenerate on this PC

  .\.blender\python.exe tools\suit.py
  .\.blender\python.exe tools\lander.py

Alternatively install free Blender 4.3 from https://www.blender.org/download/releases/4-3/
and run the following from the project root, adjusting the executable path
if installed elsewhere. Regeneration replaces the named .blend and .glb
files. Save manual edits separately first.

  & "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe" --background --factory-startup --python tools\suit.py
  & "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe" --background --factory-startup --python tools\lander.py

The procedural Casita lives in src/casita.js. Its moving parts are shared
by src/studio.js and the film. src/story.js controls the edit and character
animation. src/opening.js loads the shared stage and drives the initial
AnimationMixer pose. src/guardian.js contains the creature and src/props.js
the ship animation, props, effects, optional costume and crowd. src/lunar.js
builds the environment. film.js owns playback, rendering and capture.
