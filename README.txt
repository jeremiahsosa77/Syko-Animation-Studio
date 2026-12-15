LUNAR MADNESS   /   V0.5    ·    GRIM
Fictional lunar comedy · 1080 × 1920 · 30 fps · 30 seconds

WATCH

  renders\full05\Lunar-Madness-v05.mp4    Full episode with dialogue
  renders\full05\film.mp4                 Silent clean picture
  renders\H01\H01.mp4 through H05\H05.mp4 Five three-second sound previews
  renders\full05\contact.jpg              Seconds and both sides of cuts
  renders\full05\encoded.jpg              Decoded film at half-second intervals
  renders\hooks.jpg                       Hook comparison
  renders\comet05\sheet.jpg               Optional retro space-serial look

REVIEW.zip contains the sound edition, five hooks, boards, transcripts and
notes. The complete project ZIP also includes the clean video, review PNGs,
hook picture masters, editable sources, runtime modules, WAVs and assets.
Raw intermediate frames and third-party software installations are excluded.

Read PROGRESS.md and both license registers before publication. The
recognizable-character rule remains open. The screen stays caption-free.

PLAY ON WINDOWS

Extract the complete ZIP and open PowerShell in the folder with index.html.
Use 64-bit Python 3.12 and Chrome with hardware acceleration and WebGL2.
Start the local server if needed.

  python -m http.server 8000 --bind 127.0.0.1

  http://localhost:8000/              Episode with Web Audio
  http://localhost:8000/?silent       Clean preview
  http://localhost:8000/?hook=H02     Change to any ID from H01 to H05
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
about 328 MB into .production\kokoro for local inference. No account or
voice service is required. Skip the model download when using the included
WAVs. Keep the Blender GLBs in assets. Playback needs no synthesis install.

DIALOGUE AND SOUND

  python tools/voices.py
  python tools/sound.py

For a single voice retake use python tools/voices.py D04 instead of the
first command. Then run tools/sound.py and tools/deliver.py to update the
mix, captions and MP4s without rendering unchanged pictures. Refresh the
browser after regenerating media.

Edit audio\timeline.json. Start frame is zero-based, with 1,600 samples per
frame at 48 kHz. The active field selects the episode opening. Keep hooks
inside 90 frames. The edit pairs map output frames to original choreography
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

  audio\lines\       12 individual dry WAVs and sample offsets
  audio\stems\       Dialogue, effects, ambience and original music
  audio\mix.wav      Full 48 kHz 24-bit stereo master
  audio\H01.wav      First hook mix, likewise through H05
  audio\transcript.srt and audio\transcript.json    Episode sidecars

The four aligned stems include automation. Sum at unity. Word-level
timestamps in the JSON use seconds relative to the start of the episode.
The display interval is start inclusive, end exclusive. Model durations
are approximate at word boundaries. Verify them before caption animation.

RENDER AND VERIFY

With the server running, allow several GB for all PNGs. Existing takes
with matching names are replaced. Run from the project directory.

  python tools/render.py --name full05 --video 30 --review
  python tools/hooks.py
  python tools/deliver.py
  python tools/check.py
  python tools/render.py --name comet05 --url "http://localhost:8000/?comet" --frames 0 174 210 300 335
  python tools/sheet.py comet05 220 5 0 174 210 300 335
  python tools/package.py

The first two commands regenerate all indexed frames. The next two mux
audio with FFmpeg, verify complete streams and construct the boards.
check.py requires full frame sequences. The downloadable project retains
selected PNGs. Re-render the sequences before a full check on a fresh copy.
To render one hook use python tools/hooks.py H03. For quick testing use

  python tools/render.py --name stills05 --frames 0 55 218 265 484 723 780 899
  python tools/render.py --name player05 --frames 0 55 480 751 899 --record
  python tools/render.py --name product05 --url "http://localhost:8000/?product" --frames 0 112 135 185 240 280 314 385

Use --replace-range FIRST LAST only with a complete prior PNG sequence
and unchanged frames outside the inclusive interval. Every video export
rechecks sampled frames after out-of-order seeks. The silent movie is H.264
CRF 14. The sound edition copies those video packets and adds stereo AAC.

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
