# A Text From Tomorrow | Phase 3.5

**Visual decision pending.** The creator approved the story, staging, timing and Voice A. No final animation or audio work has begun. The look remains below the Phase 2 target, particularly in facial softness, curl grouping, hands and fabric.

## Viewing order

1. Open 02-Changes/Compare-Payoff.jpg for the same story frame before and after. Then inspect 01-Three/Frame719.jpg at 720 by 1280. Both glints now sit beside Noah's temple. His eyes shift first, while the head stays almost still.
2. Review Noah.jpg, Body.jpg, Entity.jpg and Apartment.jpg under 01-Three. Expressions.mp4 is a silent three-second performance study, independent of the episode. The apartment overview is 1440 by 810.
3. Compare Faces, Figures and Rooms under 02-Changes. The Phase 3 originals have lower native resolution and different study framing. These sheets show the combined modeling, framing and lighting changes. All images are rendered 3D, including the earlier work.
4. Compare the matched portrait and reveal studies under 03-Renderers with Portrait.jpg and Reveal.jpg in 01-Three. PERFORMANCE.md covers costs, compositing and limitations.

## Changes and visual findings

- Noah retains the original 52 bones and five facial targets. Runtime sculpt adjustments shape the jaw, mouth corners, lower lids, brows and cheek tension. Seeded tapered fibers follow asymmetric curl guides. Iris detail, corneal glints, fine skin mottling and stubble break up the original uniform materials. The eyes close in the blink and reopen into the recoil. The expression test shows a readable change from uncertainty to fear to a long exhale. The upper curls still cluster in thick bands and the teeth read as a strip. Skin lacks convincing subsurface scattering.
- The jersey and fleece retain their original skinned topology. Their boundaries are smoothed against the body. New skinned binding meshes follow the collar, sleeves and cuffs. Weave and shallow sculpted folds add structure. The arm solver elevates the clavicle during reach and spreads twist into the forearm. Sleeve volume, waistband and wrist creasing still need pose-specific corrections. These are fitted surfaces without cloth simulation.
- A continuous remeshed Entity replaces separate limb sections. Eleven bones blend the shoulders, elbows, hips, knees, neck and skull. The bent profile and tilted head carry the threat. The smooth oval face is deliberate, though the neck base still pinches in profile and limbs are very straight.
- The room keeps the floor plan, prop pivots and door hardware motion. Updates include wood grain and roughness, soft contact shading, textile piping, window beads and city lights, a lower lamp hotspot, framed landscapes, books, a plant, fasteners and a peephole. Contact shading uses fixed gradients. The window reflection and city are painted procedurally. Moving occlusion and full reflections remain limited.
- S07 brings the head down toward the ear with a shorter projected gap, holds back wall highlights, and separates the room, creature and face in the focus pull. Layer blur approximates optical depth of field. The actual shot has cooler skin and a tighter crop than the benchmark portrait. The S05 shadow cue, second click, failed release and final line remain in place.

## Evidence and limits

Visually inspected character and room renders, the renderer comparisons, ten sampled performance poses, the reach study, and selected production-camera tests including 122, 383, 681 and the payoff. Earlier tests informed lighting and pose adjustments. At 383 the index reaches the bolt, but the other fingers do not sell a firm grip. The phone hand also needs contact refinement. No continuous playback, listening review, exhaustive collision pass or full episode render was performed.

Studio validation passed. The original eight entries match the checkpoint after removing just the added asset dependency. Boundaries remain 0, 60, 150, 270, 390, 510, 630, 750 and 780 at 30 fps. The GLB and Blender base, script, storyboard, cast, reads, original sound stems, scratch WAV and studio tool matched the local checkpoint. No changes to Lunar Madness or the studio engine. All 11 registered file hashes and 12 local MPFB input hashes verified.

The study found 52 Noah bones with 30 finger joints, five facial targets and finite bone matrices. The Entity mesh has one connected component, 24,789 vertices, 49,582 triangles and two incident triangles per edge. Portrait and reveal repeated exactly across three captures and an independent browser load. Caching the generated backdrop eliminated an initial one-level rounding difference. The studio checked the motion endpoints and the frame 719 repeat. FFmpeg counted 90 frames in 3.0 seconds at 432 by 648.

## Project files and reproducibility

Shared changes live in cast.js, detail.js, room.js, interior.js, blocking.js and snapshot.js under shared/. The study entry points are scenes/study.js and scenes/fidelity.js. New geometry lives in assets/presence35.bin. The timeline lists it for cache invalidation. See SOURCES.md and licenses.json for provenance. Local outputs live under exports/fidelity/ and the benchmark cache under .cache/bench/. Preserve earlier takes and use fresh output destinations for new revisions.

From the repository root, the relevant commands were

    python tools/studio.py a-text-from-tomorrow validate
    python projects/a-text-from-tomorrow/fidelity.py compare 0 8 1 2 3 4 5 6 7 9
    python projects/a-text-from-tomorrow/fidelity.py plates 0 8
    python projects/a-text-from-tomorrow/fidelity.py check 0 8
    python projects/a-text-from-tomorrow/motion35.py motion
    python projects/a-text-from-tomorrow/motion35.py payoff

From the project folder, the local still tests and packaging used

    ../../.blender/python.exe presence.py
    ../../.blender/python.exe benchmark.py Cycles Portrait Reveal
    ../../.blender/python.exe benchmark.py Eevee Portrait Reveal
    python package35.py pack

The geometry builder, motion encoder and ZIP writer refuse existing targets. The last benchmark reran only the two cameras and Entity views. Existing Phase 3 study.py targets the old exports and should stay archived.

**Decision requested** — Review Noah's likeness and expressions, the Entity profile and distance, apartment light balance and final framing. Recommend retaining Three.js and addressing the eyes, curls and hand contact before final animation.
