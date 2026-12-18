# What holds up, what still breaks
### Internal assessment • no test audience

**Recommendation • keep the new ending in development. Hold final animation.** The court creates a visual question and the last shot answers it with a recognizable person. The family scene has a clearer exchange of looks. It still needs a more believable performance. Judge the four clips once with sound and again muted.

## Compare.jpg · earlier frame on the left of each pair

| Study | Direct comparison | Remaining issue |
| --- | --- | --- |
| A | 1046 → 809. The previous full-length display reads as a model inspection. An electrical enclosure now leaves one arm and a sliver of head. The restored pool of light holds long enough to check the absence. | The enclosure is unusually clean and conspicuous. The approach is still conspicuously smooth. The kitchen window needs the planned wave in the preceding shot. No cigarette close-up in this sample. |
| B | 1961 → 1563. Reduced fill, less head roll and slower acquisition pull attention off the forehead. The eye shifts roughly two seconds after the face starts resolving. The reaching hand stops when the knocks arrive. | At low brightness the finger merges with the cheek. The hush hand and reaching hand are staged separately and the palm remains stiff. The screen overlay masks part of the gesture. The approach still looks like a rigged effect. |
| C | 2299 → 1808. Mom can look past him as the chin and brows change. Her hand curls around the prop. The reverse on Noah buys the sniff and pause before the second accusation. | Mouth corners and teeth still look drawn at some openings. The lifted brows stay too regular. She can read younger than intended. Hair ridges, a painted neckline and chain contact need work. Noah can appear wide-eyed or slightly cross-eyed, especially in the first reverse. |
| D | 2636 → 2222. Replaces a second notification with the actual Noah asset at the same lamp. The two shots compare ending functions. The shirt and mole supply the identity test. | The large focal length change can feel mechanical. Face lighting flattens near full lift. The copy plays the whistle with very little lip shaping. Without the preceding line the exact meaning is ambiguous. |

## Rig and acting audit

Noah retains the existing 52-bone body, digits, procedural eye controls and five facial channels. General jaw opening was excessive in the first pass. The second pass limits it, offsets eye focus and adds an asymmetric local mouth-corner corrective. Noah.jpg tests five additional directed poses. Exhaustion and fear separate better than denial and confusion. The half smile should remain restrained. These are posed studies, not five additional moving shots.

Mother.jpg samples the actual take. The previous shared skeleton did little to sell the change of thought. Added 17 weighted facial target fields with recalculated normals, separate eye pivots, asymmetric brow rotation, moving lash lines, eyelid closure, a low bun, temple strands, cheek and neck shading. Door panel and actors share depth on opening. The sandal is constrained in palm space using metacarpal axes. Finger segments are aimed around the rim and the thumb opposes them. The forearm follows a directed arc with wrist counter-rotation. The grip is calibrated, without continuous collision or force solving. Strap penetration, a stiff free hand and limited weight shift remain possible. Shoulders and neck lead different beats. Legs, a running entrance and a complete walk are outside these tests.

Dialing up geometry will not fix eye convergence. Next test a short, recorded two-person exchange. Fit eyelid contact to the rotated eyeballs and sculpt corrective lip seals on the strongest consonants. Give the chancla measurable pressure against the fingertips. Hold the face still for one beat before “Noah.”

## Rendering experiment

Hybrid.jpg pairs the stage and an actual single Blender 4.3.0 Cycles render of C frame 2010. Exported posed world-space triangles and vertex colors through the local stage, transferred projection and point-light locations. 149,888 triangles, OptiX on NVIDIA GeForce RTX 4070 SUPER, 540 × 960, 24 samples, denoised. First test 2.42 s, final transfer 2.07 s including render and PNG write. Excludes extraction, startup and construction. Blender reported a denied extension-cache write during the first test. Output was saved locally. No extensions required.

Three.js C took 26.04 s for 420 frames including session startup, stage checks and capture on the final pass. A took 18.31 s, revised B 15.56 s and D 12.53 s. These scopes differ. The transfer isolates the actor with neutral surroundings, a single roughness, scaled light powers and no matching composite. It loses specular detail around the eyes and adds soft chin shadows. It exposes the same angular hair and stiff mouth. There is no demonstrated benefit sufficient to maintain two pipelines. Keep the studio stage. No renderer change.

## Listening notes

- Entry.wav and Answer.wav occupy the two proposed gaps. The opening is crowded. The whistle under “superstitions” reaches the listener before five seconds. The hinge in Answer sounds squeaky enough to risk comedy. Lower it and allow the bolt to carry more of the event in the next pass.
- Voices.wav keeps the D blends. Compare paired reads of the taunt (0 s), smoking (3.8 s), question (7.1 s) and last line (12.27 s). I prefer the split taunt and pause after “you.” The second smoking delivery has a small stress change. Neither has the force implied by the script. The Spanish pickup uses a manual pronunciation string in the English model. Request a fluent performance check before casting.
- Distance.wav jumps between physical sources. Noah at the rail, return below right, Noah again, inside left, right ear, then the copy. Exterior reflections lengthen the reply. The interior answer arrives before his last note has died. The ear whistle follows an abrupt loss of room sound. The same dry tune from the courtyard is intentionally too close at the end. The difference between exterior and interior weakens in mono. The ear whistle and knocks remain distinguishable.
- Dialogue uses local model phoneme-duration estimates, anticipation and smoothed jaw, closure, rounding and spread envelopes. Stress ramps preserve total length but can shift individual phonemes. Noah has a more limited jaw-led rig. No claim of phoneme-perfect synchronization. Breath texture and knocks still sound designed. No score.

## Evidence

**Automated.** Studio capture, frame repeats and decoded FFmpeg checks. A translucent glasses pass changed some pixels by one color level on re-render. Kept frames without translucent lenses, then repeated the entire C test with byte checks enabled. B now samples the previous timing curve continuously. H.264 picture, 30 fps, 540 × 960, stereo AAC 48 kHz. Cross-correlating each decoded mix against its PCM source finds zero sample offset. This tests transport sync only.

| Clip | Frames | Seconds | Mono level change | Peak decoded | Chrome video callbacks, unique |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 315 | 10.5 | −1.21 dB | .290 | 315 |
| B | 240 | 8 | −1.02 dB | .812 | 240 |
| C | 420 | 14 | −.01 dB | .626 | 419 |
| D | 180 | 6 | −.07 dB | .191 | 180 |

An early D run dropped eight frames. Final real-time Chrome runs decoded to the end with zero player-reported drops. C missed a callback at frame zero, present in the file. Web Audio analyzer registered signal in all four clips with output gain muted. Nine black frames in D. No physical device, display calibration or loudness certification.

**Visual inspection.** I examined sampled frames, including the door reveal, hand, expressions, angle changes, light failure and recovery, front camera, ending and comparison grids. Continuous playback was automated. I did not personally watch the whole synchronized sequence uninterrupted.

**Listening.** I listened separately to decoded stereo media via resampled previews, including both halves of the landing scene, and a mono 310–5100 Hz phone approximation for all four. Also reviewed the audio gaps, read pairs and distance cues. Listening took place in segments. No handset or independent viewer testing.
