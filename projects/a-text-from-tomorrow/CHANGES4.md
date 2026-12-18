# Phase 4 change list

All paths below are in projects/a-text-from-tomorrow. The starting commit a63268a is preserved by the local codex/phase35-checkpoint branch. The working tree holds the Phase 4 changes.

| File | Work |
| --- | --- |
| scenes/S01.js | Motor movement on a second axis, small practical response to the three impacts and reproducible texture sampling |
| shared/performance.js | New absolute-frame acting curves, arm and leg posing, finger targets, wrist strain, foot and phone shadows, dialogue and breath cues, Entity movement |
| shared/blocking.js | Production camera edits, mobile inserts, focus layers, light cues, shadow crossing and curl movement |
| shared/cast.js | Rig controls for IK, shoulder response, eyelid, iris and tooth adjustments, reflective eye placement |
| shared/detail.js | Narrower hair clumps |
| shared/interior.js | Removed fixed spare-phone shadow in favor of moving contact |
| shared/room.js | Repositioned hall lights and controlled face hotspots |
| phase4.py | Local selection, isolated tests, silent takes, scratch mux and high-resolution production camera studies |
| playback4.py | Local Chrome playback with frame callbacks and visual logs |
| qa4.py | Review checks, sheets, side-by-side encode and ZIP assembly |
| storyboard.md, progress.md | Current shot coverage and gate |
| PHASE4.md, QA4.md, CHANGES4.md | Handoff, review evidence and file inventory |

Generated review files are under exports/phase4/animation04/. Earlier motion tests remain in exports/phase4/ and exports/phase4/review/. Internal PNGs and playback logs stay out of the review ZIP. The repository root contains REVIEW-PHASE4.zip.

## Reproducing a take

Run from the repository root with a fresh local folder name, for example in PowerShell.

    $env:SYKO_TAKE = "animation04-check"
    python tools/studio.py a-text-from-tomorrow validate
    python projects/a-text-from-tomorrow/phase4.py clips
    python projects/a-text-from-tomorrow/playback4.py Hall Bolt Pickup Trapped Reveal
    python projects/a-text-from-tomorrow/phase4.py cut
    python projects/a-text-from-tomorrow/phase4.py stills
    python projects/a-text-from-tomorrow/qa4.py
    python projects/a-text-from-tomorrow/playback4.py Tomorrow

The package command is python projects/a-text-from-tomorrow/qa4.py pack. It uses exclusive ZIP creation to protect the completed handoff. Playback logs are muted. Review the audio in the actual MP4 separately. No new third-party assets or licenses were needed for this pass. Existing project geometry, the local renderer, original procedural work and approved scratch recordings supplied all content.
