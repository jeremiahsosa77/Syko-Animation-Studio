# Rendering feasibility | Phase 3.5

**Keep the current Three.js workflow for the next review.** Cycles gives softer facial shadow transitions and better separation within the curls. Neither Blender trial resolves the eyelid, iris or garment issues sufficiently to warrant moving animation into Blender.

## Local still measurements

720 by 1080 pixels for each camera and renderer. Wall seconds, rounded to milliseconds. Portrait ran first in each process. The reveal benefited from initialized shaders and device caches. Three.js warm times are the median of three further captures.

| Renderer | Portrait | Reveal | Additional setup |
| --- | ---: | ---: | --- |
| Three.js, first capture | 0.501 | 0.683 | 1.127 s initial scene load |
| Three.js, repeated | 0.051 | 0.040 | Same live browser scene |
| Blender 4.3 Eevee, 16 samples | 27.610 | 1.050 | GLB import 0.626 / 0.632 s |
| Blender 4.3 Cycles, 16 samples, denoised | 2.679 | 1.991 | GLB import 0.631 / 0.646 s |

Chrome reported Direct3D 11 via ANGLE on NVIDIA GeForce RTX 4070 SUPER. The local driver reported 12,282 MiB of VRAM. Cycles selected only the 4070 SUPER through OptiX with GPU rendering. Eevee used Blender's default graphics device. Adapter identity for Eevee, utilization and peak board memory were not instrumented. The first Eevee render also took 27.429 seconds in the exploratory pass. This large startup cost should not be applied to each frame.

Three.js timing includes drawing, readback, PNG conversion, browser transfer and base64 decoding. Blender timing covers the render operator through PNG write. These are practical capture costs with different overheads. Python startup, snapshot export, background assembly, JPEG conversion and packing are excluded. Two shots cannot predict sequence cost or temporal stability.

## What the comparison controls

The Three.js study bakes the active morphs, joint pose and world transforms into static GLBs. Both Blender engines use those same meshes, matched vertical field of view, camera transform, light directions and colors. The cast is rendered against transparency in Blender and placed over the same project-rendered background in package35.py. Raw local Blender PNGs have alpha. No concept plates were used.

The lighting is approximate. Blender uses a world fill, broadened sun lights at 1.35 times the Three light values and its own color management. Three uses a hemisphere, directional lights and ACES filmic mapping. Layer focus in the Three reveal softens Noah slightly. A static GLB does not carry that filter, all procedural bump responses, or the live character controls. Moving to Blender would require shader work and an animation transfer strategy.

## Visual inspection

- Three.js keeps a strong warm key and blue rim, a dark Entity and clear pupil contrast. Hair edges and the lower lip look hard in close-up.
- Eevee softens the portrait and picks up cooler reflections. The jaw stubble is conspicuous and Noah's eyes look cloudy in the reveal.
- Cycles shades the nose, brow and curls more gradually. The cornea still washes out at the reveal angle. The creature picks up more surface fill than in Three. The difference from Eevee is smaller than the difference from Three.
- Compare the two engine sheets and the individual 720 by 1080 files. Frame719 is the production camera check, separate from the renderer experiment.
