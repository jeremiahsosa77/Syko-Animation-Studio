# Phase 2 · Approved, voice A

Git was clean. Checkpoint/studio-foundation (lowercase checkpoint) marks 5a83b8e. No Lunar source or outputs changed.

## Evidence

- Updated brief, script, eight-shot storyboard, visual direction, project and timeline. Validation covers 780 frames at 30 fps. Only S01 is implemented.
- tools/studio.py previously required every scene file even for isolated previews. A planned flag now permits missing modules only in preview stage. Their ranges still count toward coverage and are skipped during cache enumeration. A selection spanning 59–61 correctly failed before capture. Approved projects reject planned shots.
- Local runs used python tools/studio.py a-text-from-tomorrow with validate, audition --take reads and preview --hook --take review02. The project review_audio.py script assembled temporary audio, muxed Opening.mp4 and captured one high-resolution still at frame 32. Use fresh output names for subsequent takes.
- Inspected designs, expression quadrants, hero compositions and preview contact sheets. Corrected a lamp transparency artifact. Decoded and inspected final frames 0, 32 and 59 at 360 × 640. The main warning remains legible. The smaller sender and date need the planned S02 insert. No physical phone test.
- Decoded 60 frames at 30 fps, 2.000 s, 96,000 mono samples at 48 kHz. AAC sample peak 0.799, measured lag zero. Listened to decoded opening and all three pairs. Motor and three distinct knocks are audible. Knocks still sound synthesized. A is measured, B tense and quicker, C lighter. Prefer B for timing. Test a breathier, less declarative delivery after selection. Punctuation in the audition config directs prosody only.
- No rig, final assets, final dialogue, score, master mix or scenes S02–S08 rendered. Hero concepts differ slightly in cheek mark and hardware placement. Use visual direction and floor plan for continuity.

## Approval needed

Confirm the extra click and failed unlock, hook readability and sound rhythm, designs and expression range, apartment geography, reveal intensity and voice choice. Next gate would be blocking and animatic after authorization.

## Phase 3 · Low-resolution animatic delivered

See PHASE3.md for implementation and separate visual, listening and automated evidence. COMPARISON.md records the remaining quality gap. Voice A is approved for Noah and the outside speaker. Phase 2 approval applies to the art direction. New assets remain provisional.

Local review files live in exports/phase3/. The indexed silent picture lives in exports/animatic03/preview.mp4. Keep both ignored folders backed up with the original reads and exports/review02/temp.wav. REVIEW-PHASE3.zip at repository root is the compact handoff.

To inspect the current cut from the repository root, run python tools/studio.py a-text-from-tomorrow validate and python projects/a-text-from-tomorrow/qa.py. The latter reads the local exports and regenerates check sheets. The render command was python tools/studio.py a-text-from-tomorrow preview --all --take animatic03. Use fresh take names and update the project scratch paths before rebuilding. study.py uses only isolated character and room frames. sheets.py assembles comparisons on Windows.

For a separate mesh rebuild, run mesh_inputs.py with Python 3.12 to verify or download the pinned CC0 data. Run build.py with .blender/python.exe from the repository root. Output goes to a fresh exports/rebuilt-noah directory. Existing assets are untouched. Runtime appearance lives in shared/cast.js. The offline Blender install lacked optional Draco compression, so the GLB is uncompressed. Four strongest skin influences per vertex were retained by the exporter.

## Phase 3.5 | Visual approval pending

Story, staging, baseline timing and Voice A remain approved. See PHASE3.5.md for the visual review and checks, PERFORMANCE.md for matched renderer measurements, and SOURCES.md for asset provenance. The project-local studies are in exports/fidelity/. REVIEW-PHASE3.5.zip is at the repository root. The review includes the real frame 719 and a separate silent expression study. No full rerender or final animation. Keep the Phase 3 exports intact. Await creator direction on the character finish, reveal and lighting.

## Phase 4 | Animation approval pending

Phase 3.5 received conditional approval. The approved 26-second Three.js review pass is now animated through all eight shots. Voice A and the three editable 48 kHz scratch stems remain in exports/phase3/. Independent silent picture and the muxed review are under exports/phase4/animation04/. Start with Tomorrow.mp4 or the repository-root REVIEW-PHASE4.zip.

PHASE4.md describes the performance, framing changes and pending decisions. QA4.md separates visual review, muted playback, numerical sync checks and remaining limits. CHANGES4.md records the file inventory and reproduction commands. Checkpoint codex/phase35-checkpoint preserves the starting commit. No further production is authorized by this review.
