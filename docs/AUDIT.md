# Repository audit

The starting tree was clean on main at 7dfcae1. The local checkpoint/pre-studio-foundation branch protects the 292 tracked files. Ignored files remain on disk outside this checkpoint. Inventory covered local project trees, archive entry lists, tools, dependency and output directories. No archive restoration or deletion was performed.

| Area | Findings and safeguards |
| --- | --- |
| index.html and film.js | Player, Web Audio, seek, recording and indexed canvas capture are useful reference implementations. Fixed UI duration, 3/14/30 second branches, timeline URL, exposure, bloom and shader grade belong to Lunar. Keep the original player in place. |
| src/ | Ten modules. director and opening remap choreography. story, guardian, pilot, cockpit, props and casita bind story and cast. lunar has geometry and material helpers mixed with world design. studio is a product set. Extract small helpers only when another shot needs them. |
| tools/ | 18 original Python scripts. render uses absolute frames but has named polish ranges and unchecked carry-forward. sequence, hooks, captions, sound, check and casting bind cuts, line IDs, score and character tests. Blender suit/lander, fetch, packaging, audit and review scripts target specific assets or versions. Keep them local to Lunar. Reuse Kokoro inference and phoneme generation with explicit profiles. |
| assets/ and audio/ | 32 and 70 tracked files respectively. Keep editable Blender files, meshes, textures, source recordings, cues and stems. Preserve both root license registers. A .blend1 backup is ignored. |
| Archives | Of 241 files in Lunar-Madness-v07, 232 matched same-relative-path root files by SHA-256 including local ignored copies. Only 146 archive files are tracked. v02 has three prototype files and relies on a CDN. Leave both untouched. Ten root ZIPs include source checkpoints and review bundles. |
| Local runtime | About 17,010 MiB of renders in 6,702 files at audit time. .production stores dependencies, models and working references. .blender, node_modules and .ruff_cache are local installations or caches. None should be treated as a project template. |
| Documentation and skill | README.txt, the historic skill and REVIEW.html target V0.7. PROGRESS.md records prior checks. CAMPAIGN_CHECKLIST.md retains an internal hold even though the creator reports publication. These records do not establish current rights or posted-file properties. |

## Version risk

tools/deliver.py points at full10 but can use full07 PNGs for the captioned edition. tools/check.py expects a full10 clean file missing from this checkout. REVIEW.html switches between full07 editions. Never assume that similarly named files represent the same cut. The existing V1.0 file measured −17.04 LUFS and −4.13 dBTP locally. Historical progress figures may describe other mixes. Verify the file actually being released.

The new front end keeps the root URLs and command lines intact. Future productions have their own configuration, inputs, caches and take directories. This avoids moving archived files or inheriting the old campaign.

## Phase 1 change list

- Added AGENTS.md, README.md and docs/{ARCHITECTURE,ASSET_LIBRARY,AUDIT,Animation_Studio_Production_Playbook,LESSONS_LEARNED,PRODUCTION_CHECKLIST}.md. The supplied playbook matched by SHA-256.
- Added .agents/skills/syko-animation/SKILL.md and narrowed only the description in .agents/skills/lunar-animation/SKILL.md.
- Added tools/studio.py, tools/stage.html and tools/test_studio.py. Updated tools/voices.py, tools/casting.py and tools/english.py to separate local audition profiles and legacy pronunciation. Updated .gitignore for generated project data.
- Added projects/a-text-from-tomorrow/ with project.json, brief.md, script.md, storyboard.md, progress.md, timeline.json, licenses.json, captions/events.json, audio/cast.json and .gitkeep files under assets/, scenes/, audio/stems/ and exports/.

## Regression evidence

All three tests in tools/test_studio.py passed. The synthetic pipeline used temporary 15-frame 360 × 640 patterns and tones at 25 and 30 fps. It exercised Chrome, local Three.js import, frame repeat failure, changed code, damaged PNGs, missing modules and rights records, range limits, sheets, stem summation, matched AAC, caption timing and silent encode reuse. The Lunar check verified registered source checksums, timeline bounds, existing full10 captioned file and mix alignment at zero samples of lag. The separate V0.7 review_test.py run used temporary screenshot destinations and passed edition changes, three ending auditions, cue jumps and auto-pause. Ruff, git diff --check, scaffold validation and blocked preview checks passed.

No new production renders or speech synthesis. New full-resolution 3D scenes, GPU portability, fresh Kokoro inference, live recording, external editor exports and physical phone playback remain unverified. The missing full10 clean master prevents a full matched-edition regression for that version.
