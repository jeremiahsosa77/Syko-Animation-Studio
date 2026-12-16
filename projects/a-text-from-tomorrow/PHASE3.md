# A Text From Tomorrow · Phase 3 review

**Status** · Complete low-resolution animatic. Awaiting creator review. No assets approved as final.

Watch Animatic.mp4 with sound first. Shots.jpg samples all eight shots. Noah-3D.jpg, Entity-3D.jpg and Apartment-3D.png show actual geometry. Reveal-3D.png is decoded frame 719. Comparison.jpg labels the Phase 2 concept images and the actual Phase 3 frames.

## Implementation

The approved story runs for 780 frames, including 30 black frames. The studio preview system rendered the eight scenes at 360 × 640. S01 retains its approved vibration, push and three knocks. S02 expands the date at frame 73. S03 moves from a profile to the closed door. S04 covers the run and quarter-turn. S05 includes the second click at 397 and a moving shadow at 454–468. S06 leaves the bolt fixed while the wrist tries to reverse. S07 shifts sharpness between separately rendered planes, with catchlights appearing at 682. S08 returns to the opening motor. All visuals are 3D or typeset graphics apart from the intentional black.

After the initial five feasibility studies, corrected eye placement, face and cloth smoothing, hair distribution and neck articulation. The revised studies were adequate to test blocking and timing. They do not meet the concept finish. No high-resolution film, expensive refinement or final mix was attempted.

The Blender source and GLB include a 52-bone anatomical rig, individual finger chains and five shape controls. Runtime geometry adds the eyes, brows, mouth inserts and curls. The Entity is a reusable articulated Three.js hierarchy. Characters share apartment coordinates. All three voice auditions remain intact. Both scratch lines use approved voice A. Dialogue, effects, rain, scratch WAV and silent picture remain separate locally.

## Automated evidence

- Studio project validation, full preview and out-of-order endpoint checks passed. Low-resolution offscreen rendering uses single-sample WebGL and a CPU-readable compositor after multisampling produced tiny repeat differences.
- The encoded file decoded to 780 frames, 30 fps, 360 × 640, 26.000 seconds. Only frames 750–779 were black. The persistent edge check passed.
- Both channels decoded to 1,248,000 samples at 48 kHz. Cross-correlation against the scratch bus found zero samples of lag on both channels. Decoded absolute sample peak was 0.813. Three 24-bit stereo stems sum within 0.000001 of the scratch WAV. No music.
- Source checksums verified for 12 MakeHuman inputs. License records describe provenance and pending status.

## Visual review

Inspected the rig studies, staged test frames, decoded half-second grid, phone inserts at preview size, reveal, grip and shadow samples. Reviewed still sequences rather than real-time playback on a physical phone. The sender and tomorrow label are readable. The final message holds together on one screen. The eye shift and two points of light register. Camera and arm changes removed the earlier partition crossing and brought the index finger to the bolt.

Contact remains approximate. Fingers can intersect the handset, the turning motion reads as one-finger pressure, and the failed reversal is subtle. The seated pickup, standing movement and forehead contact are elided or incomplete. The run has foot sliding. Garment seams, bent shoulders, eyelids, lip shapes and wrist twist need corrective work. The screen inserts isolate the phone for readability. The background clue uses a rough shadow card. Lighting lacks natural contact shadows. See COMPARISON.md for the visual gap.

## Listening and timing review

Listened to the whole decoded soundtrack in consecutive sections, then repeated after replacing the pitched lock tones with shorter mechanical transients. The same speaker is identifiable through the door filter. Both bolt clicks, the stopped knocking and the breath before the loop are audible. The voice delivery is restrained. Footfalls, rain and breath still sound synthesized. No physical speaker or headphone comparison.

Compared frame strips and audio for the baseline and two temporary trims. Removing 470–493 skips part of the eyelid recovery after the clue. Removing 750–764 pushes the motor up against the exhale. Neither clearly improved the sequence. Kept the approved four seconds of relief and one second of black.

## Approval requested

Review the story timing and staging independently from character finish. Prioritize the groom, facial correctives, hands, foot plants and closer ear-level reveal before further animation. Confirm whether to retain the baseline holds and scratch performance direction. Voice identity A is already selected.
