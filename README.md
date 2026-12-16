# Syko Animation Studio

Local short-film production with Three.js, Blender, Python, Kokoro and FFmpeg. Each independent short lives under projects/. The repository root remains the working Lunar Madness production.

## Start here

Use Python 3.12, Chrome with WebGL2 and Node 22. In PowerShell at the repository root, install only missing dependencies. Setup downloads packages and optional voice weights. Production runs locally after setup.

```powershell
npm.cmd ci
python -m pip install --target .production -r requirements.txt
# Only for local speech synthesis
python tools/models.py
```

Check the foundation without starting a film.

```powershell
python tools/studio.py a-text-from-tomorrow validate
python tools/test_studio.py -v
```

[A Text From Tomorrow](projects/a-text-from-tomorrow/brief.md) is a locked scaffold. No story or production work has started. For another project, copy the empty scaffold under a unique slug, change the title and brief, reset progress and keep the initial stage at scaffold. Never copy an active project's approvals, cache or exports.

Read the [production playbook](docs/Animation_Studio_Production_Playbook.md), [checklist](docs/PRODUCTION_CHECKLIST.md), [configuration and commands](docs/ARCHITECTURE.md), [asset guide](docs/ASSET_LIBRARY.md) and [lessons](docs/LESSONS_LEARNED.md).

## Lunar Madness

For playback use `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/ or add ?silent. [README.txt](README.txt) and REVIEW.html describe V0.7. The creator reports publishing V1.0. Historic campaign notes remain as recorded. See the [audit](docs/AUDIT.md) before running legacy tools. Some overwrite existing outputs.

Git preserves sources. Keep separate backups of ignored exports, render caches and archives.
