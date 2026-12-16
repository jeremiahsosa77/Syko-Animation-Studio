# Don't Turn Around | Phase 4.6

**Complete creative review pending.** The creator selected Hook B. The 17-second review cut uses the silence gesture. Compare the original slow tilt in the separate seven-second ending. No final production or release approval is assumed.

## Review files

REVIEW-PHASE4.6.zip contains Dont-Turn-Around.mp4, Silent.mp4, Tilt.mp4, Shots.jpg, STORYBOARD.md, timeline.json, QA46.md and this report. The local videos and sheet are under projects/dont-turn-around/exports/phase46. The mix and eight separately editable 48 kHz WAV stems stay there under Mix.wav and stems. No dialogue or score.

## Changes

- Project settings, brief, timeline and storyboard now cover six contiguous ranges, 510 frames at 30 fps. Camera, Hall, Near and Touch join the existing Watch and Glass scene modules.
- shared/direct.js adds the watcher focus marks, shorter hallway move, closer photograph, working camera interface, lens switch and exposure transition. shared/hold.js animates Noah's thumb. shared/intruder.js adds the raised finger, curled hand and alternate head movement. The close-up hand meshes and the fingers in the photograph are shot-specific. Their full arm connections are off camera.
- sound.py separates rain, Noah, the other breath, shutters, phone, handling, pressure and contact. Irregular breathing envelopes replace the repeated pulse. A new spring release separates the shutter from the phone sounds. The final mix and all stems were regenerated in a temporary take and matched byte for byte.
- cut46.py assembles the picture and sound using the existing studio. The 57-frame phone insert at 21-77 came from the Phase 4.5 cache after file integrity checks and exact render comparisons at 21, 40, 59, 60 and 77. Only 321-489 were separately rendered for the tilt. Silent and sound use the same encoded picture. proof.py directs drafts to the new folder. playback46.py and qa46.py record playback and verify the files. See QA46.md for observations and limitations.

## Preservation and rights

Local commit 1f2bb87 preserves Phase 4.5 sources. The project cache also holds phase45-local.zip with the prior review, exports and project files. The previous assets, exports and review archive were compared with that backup after the work. The older film, Lunar Madness and studio engine remain unchanged.

No new external assets. Noah uses the existing MakeHuman Community MPFB CC0 adaptation. The Entity uses the studio's presence35 geometry. licenses.json retains the source references, hashes and review status. New hand geometry, rendered photographs, camera graphics and synthesized sound are local studio work. No paid tools, remote push or full-resolution render.

## Reproduction

Run from the repository root. Use a fresh take directory in cut46.py and a new archive name before repeating delivery. The writers protect completed videos and the review archive.

```
python tools/studio.py dont-turn-around validate
python projects/dont-turn-around/cut46.py picture
python projects/dont-turn-around/cut46.py sound
python projects/dont-turn-around/cut46.py mux
python projects/dont-turn-around/playback46.py Silent Dont-Turn-Around Tilt
python projects/dont-turn-around/qa46.py pack
```

**Next decision** — Judge the film once on mute and once with sound. Choose the gesture or the tilt and decide whether the loop, threat and first-view clarity warrant final production.
