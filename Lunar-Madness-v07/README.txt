LUNAR MADNESS   /   V0.7    ·    GRIM
Fictional lunar comedy · 1080 × 1920 · 30 fps · 30 seconds

WATCH

Extract either ZIP first. Open REVIEW.html directly in Chrome. Switch
editions at the current frame, jump to a scene or compare the three endings.
Read CAMPAIGN_CHECKLIST.md before any release. This is an internal cut.

  renders/full07/Lunar-Madness-v07.mp4         Captioned with stereo mix
  renders/full07/Lunar-Madness-v07-clean.mp4   Same mix without captions
  renders/full07/contact.jpg                   Cut pairs and whole seconds
  renders/full07/words.jpg                     All 33 captions
  renders/full07/encoded.jpg                   Half-second overview
  audio/endings/                               Three 4.5-second comparisons
  renders/portrait07/0045.png                  Pilot lighting study
  renders/full07/cockpit.mp4                   Silent cockpit insert
  audio/casting/                               Five samples and audition reel
  audio/stems/                                 Four 48 kHz, 24-bit stereo WAVs
  audio/transcript.srt and .json               Ten spoken lines and word times
  audio/words.srt and captions.json            Word cues and exact frame ranges
  audio/captions.ass                           Styled FFmpeg burn-in source

REVIEW.zip contains the above, timeline, credits and notes. The complete
Lunar-Madness-v07.zip adds source, playable Three.js modules, editable assets,
selected source frames, dry lines, full WAV and renders/full07/film.mp4
(silent picture). Only the complete project supports the steps below.

PLAY ON WINDOWS

Extract the complete ZIP and open PowerShell in the folder with index.html.
Use 64-bit Python 3.12 and Chrome with hardware acceleration and WebGL2.
Start the local server if needed.

  python -m http.server 8000 --bind 127.0.0.1

  http://localhost:8000/              Uncaptioned episode with Web Audio
  http://localhost:8000/?silent       Clean preview
  http://localhost:8000/?hook=H06     Isolated hook, H01 through H06
  http://localhost:8000/?comet        Optional alternate original costume
  http://localhost:8000/?product      Silent 14-second Casita studio

Click Play or Replay. Drag to seek. Loop opening repeats the first three
seconds. Record saves the program to WebM with sound when enabled. Keep
the tab visible. The indexed offline export is frame accurate. Browser
capture can skip frames. Ctrl+C stops a server you started in PowerShell.
Only the archived v02 prototype depends on a CDN.

AUTHORING SETUP

In a second PowerShell at the project root, run the following once.
The ZIP includes the imported Three.js modules. For a Git-only checkout
without node_modules use free Node.js 22 and npm.cmd ci.

  python -m pip install --target .production -r requirements.txt
  python tools/fetch.py
  python tools/models.py

The asset and speech fetchers verify SHA-256. The speech fetcher downloads
the pinned files into .production\kokoro for local inference. No account or
voice service is required. Skip the model download when using the included
WAVs. Keep the Blender GLBs in assets. Playback needs no synthesis install.

DIALOGUE AND SOUND

  python tools/casting.py
  python tools/voices.py
  python tools/sound.py

The casting step only builds auditions. The default voice pass renders the
active hook and episode. The older H01 to H05 previews retain their V0.5
voices until requested by ID. For a single voice retake use python tools/voices.py D04 instead of the
first command. Then run tools/sound.py and tools/deliver.py to update the
mix, captions and MP4s without rendering unchanged pictures. Refresh the
browser after regenerating media.

Edit audio\timeline.json. Start frame is zero-based, with 1,600 samples per
frame at 48 kHz. The active field selects the episode opening. Keep hooks
inside 90 frames and clear of the first Grim line starting at frame 62. The edit pairs map output frames to original choreography
frames. Hook shots contain output start, source start, source end, starting
zoom, ending zoom, horizontal offset and upward offset in frame fractions.
The fx field selects an opening cue arrangement in tools\sound.py. Regenerate
picture and sound after changing the selected hook, camera timing or edit.

Keep text and phones synchronized. For new English dialogue remove phones,
cut, tail, punch and lift from the changed line to use the automatic draft.
Spell out numbers and avoid abbreviations in draft mode. Audition the result.
Manual phones use the Kokoro tokenizer alphabet, one group per spoken word.
Speed sets pace. The voice rate also affects pitch. Lift bends a question
upward. Cut removes a source tail before the lift. Tail trims after it.
Punch replaces a phrase with a separately synthesized take after a pause.

The four stems include automation. Sum at unity. Model-derived word times
are in seconds. Display frames start at zero and exclude the end index.
Update per-line heights and highlight words in tools/captions.py. Recheck
for face and logo clearance after re-editing. The bundled OFL font loads
directly. Browser playback and live WebM capture stay caption-free.

RENDER AND VERIFY

With the server running, allow several GB for the complete PNG sequence.
Render from the project root. Existing takes with matching names are replaced.

  python tools/render.py --name full07 --video 30 --review
  python tools/deliver.py
  python tools/check.py
  python tools/review_test.py
  python tools/render.py --name portrait07 --url "http://localhost:8000/?portrait" --frames 0 45
  python tools/package.py

The first command regenerates all 900 PNGs and the silent H.264 at CRF 14.
Skip that step for sound-only or caption-only edits. FFmpeg uses PNGs when
all are available, otherwise it burns captions over the bundled clean picture.
The clean edition always copies the silent video stream. Both share AAC.
The checker decodes every frame, compares streams and caption placement
times, verifies audio alignment and builds review boards. Inspect these and
listen to the final sound before packaging. The review test uses local Chrome.
Packaging checks both archives for CRC errors. The review ZIP omits runtime
assets, model downloads, raw sound sources and uncompressed picture files.

  python tools/render.py --name stills06 --frames 0 31 182 300 400 478 735 899
  python tools/render.py --name play06 --frames 0 45 302 406 633 878 899 --record
  python tools/render.py --name product06 --url "http://localhost:8000/?product" --frames 0 112 135 185 240 280 314 385

Use --replace-range FIRST LAST only with an existing complete frame sequence
and unchanged frames outside the inclusive interval. Use tools/hooks.py H06
for a silent hook picture test. The isolated hook WAV omits Grim's next line.
The pilot scene uses src/cockpit.js and src/pilot.js. Select the ending in tools/sound.py using main(version=2) for C, 0 for A or 1 for B. Keep the preview selection in sync. See PROGRESS.md for checks and limitations.

BLENDER SOURCES

The editable EVA.blend and Freighter.blend were generated using Blender
4.3.0 through its Python module in .blender. To regenerate in the original workspace

  .\.blender\python.exe tools\suit.py
  .\.blender\python.exe tools\lander.py

Alternatively install free Blender 4.3 from https://www.blender.org/download/releases/4-3/
and run the following from the project root, adjusting the executable path
if installed elsewhere. Regeneration replaces the named .blend and .glb
files. Save manual edits separately first.

  & "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe" --background --factory-startup --python tools\suit.py
  & "C:\Program Files\Blender Foundation\Blender 4.3\blender.exe" --background --factory-startup --python tools\lander.py

src/casita.js and src/studio.js share the modular product. src/director.js
maps the performance to src/story.js source time. src/opening.js loads the
stage and AnimationMixer. src/guardian.js, src/props.js and src/lunar.js
build Grim, the crowd and lunar environment. film.js handles the shared
renderer, Web Audio clock, seeking and MediaRecorder.
